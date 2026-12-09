import xlsx from "xlsx";
import RawMaterial from "../models/RawMaterial.model.js";
import Supplier from "../models/Supplier.model.js";
import PurchaseOrder from "../models/PurchaseOrder.model.js";
import StockIn from "../models/StockIn.model.js";
import StockOut from "../models/StockOut.model.js";
import StockLedger from "../models/StockLedger.model.js";
import StockAdjustment from "../models/StockAdjustment.model.js";
import SystemSetting from "../models/SystemSetting.model.js";
import { nextCode } from "../utils/codeGenerator.js";
import { getPagination, getMeta } from "../utils/pagination.js";
import { escapeRegex } from "../utils/sanitize.js";
import { writeAudit } from "../utils/auditLogger.js";
import { emitAlert } from "../utils/alertEngine.js";
import ApiError from "../utils/ApiError.js";

export async function evaluateStockAlert(material) {
  if (!material) return;
  if (material.currentStock <= material.minStock) {
    await emitAlert({
      type: "CRITICAL_STOCK",
      severity: "critical",
      title: `Critical Stock: ${material.name} (${material.code})`,
      message: `Available stock ${material.currentStock} ${material.unit} is at or below minimum threshold (${material.minStock} ${material.unit}).`,
      route: "/raw-materials",
      entityType: "RawMaterial",
      entityId: material._id,
      targetRoles: ["Admin/Owner", "Store Manager", "Purchase User"],
    });
  } else if (material.currentStock <= material.reorderLevel) {
    await emitAlert({
      type: "LOW_STOCK",
      severity: "warning",
      title: `Low Stock Alert: ${material.name} (${material.code})`,
      message: `Current stock ${material.currentStock} ${material.unit} reached reorder level (${material.reorderLevel} ${material.unit}). Raise PO soon.`,
      route: "/purchase-orders",
      entityType: "RawMaterial",
      entityId: material._id,
      targetRoles: ["Admin/Owner", "Store Manager", "Purchase User"],
    });
  }
}

export async function listRawMaterials(q = {}) {
  const { page, limit, skip } = getPagination(q);
  const f = { isDeleted: false };
  if (q.search) {
    const re = new RegExp(escapeRegex(q.search), "i");
    f.$or = [{ code: re }, { name: re }, { rackLocation: re }];
  }
  if (q.category) f.category = q.category;
  if (q.alertOnly === "true") {
    f.$expr = { $lte: ["$currentStock", "$reorderLevel"] };
  }

  const [data, total] = await Promise.all([
    RawMaterial.find(f).populate("defaultSupplier", "name code").sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    RawMaterial.countDocuments(f),
  ]);
  return { data, meta: getMeta(page, limit, total) };
}

export async function createRawMaterial(body, req) {
  const code = body.code ? body.code.trim().toUpperCase() : await nextCode("rm_code", "RM");
  const exists = await RawMaterial.findOne({ code, isDeleted: false });
  if (exists) throw new ApiError(400, `Material code ${code} already exists`);

  const openingQty = Number(body.currentStock || 0);
  const avgRate = Number(body.avgRate || 0);
  const mat = await RawMaterial.create({
    ...body,
    code,
    currentStock: openingQty,
    avgRate,
    createdBy: req.user._id,
  });

  if (openingQty > 0) {
    await StockLedger.create({
      material: mat._id,
      txnType: "OPENING",
      refModel: "RawMaterial",
      refId: mat._id,
      refNumber: mat.code,
      openingBalance: 0,
      inQty: openingQty,
      outQty: 0,
      closingBalance: openingQty,
      rate: avgRate,
      valueImpact: openingQty * avgRate,
      remarks: "Opening stock on material creation",
      actionBy: req.user._id,
    });
  }

  await writeAudit({ req, module: "raw-materials", entityType: "RawMaterial", entityId: mat._id, action: "CREATE", newValues: mat.toObject() });
  await evaluateStockAlert(mat);
  return mat;
}

export async function updateRawMaterial(id, body, req) {
  const mat = await RawMaterial.findOne({ _id: id, isDeleted: false });
  if (!mat) throw new ApiError(404, "Raw material not found");
  delete body.currentStock;
  Object.assign(mat, body, { updatedBy: req.user._id });
  await mat.save();
  await writeAudit({ req, module: "raw-materials", entityType: "RawMaterial", entityId: id, action: "UPDATE", newValues: body });
  await evaluateStockAlert(mat);
  return mat;
}

export async function deleteRawMaterial(id, req) {
  const mat = await RawMaterial.findOne({ _id: id, isDeleted: false });
  if (!mat) throw new ApiError(404, "Raw material not found");
  if (mat.currentStock > 0) throw new ApiError(400, "Cannot delete material with positive stock balance");
  mat.isDeleted = true;
  mat.deletedAt = new Date();
  mat.deletedBy = req.user._id;
  await mat.save();
  return mat;
}

export async function importRawMaterials(file, req) {
  if (!file) throw new ApiError(400, "Upload .xlsx or .csv file");
  const wb = xlsx.readFile(file.path);
  const rows = xlsx.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { defval: "" });
  let inserted = 0, skipped = 0;
  const errors = [];
  for (let i = 0; i < rows.length; i++) {
    const r = rows[i];
    const name = String(r.name || r.Name || "").trim();
    const category = String(r.category || r.Category || "EVA compound").trim();
    if (!name) {
      skipped++;
      errors.push({ row: i + 2, reason: "Material Name is required" });
      continue;
    }
    try {
      await createRawMaterial(
        {
          code: String(r.code || r.Code || "").trim(),
          name,
          category,
          unit: String(r.unit || r.Unit || "KG").trim(),
          minStock: Number(r.minStock || r["Min Stock"] || 0),
          reorderLevel: Number(r.reorderLevel || r["Reorder Level"] || 0),
          maxStock: Number(r.maxStock || r["Max Stock"] || 0),
          currentStock: Number(r.openingStock || r["Opening Stock"] || 0),
          avgRate: Number(r.rate || r.Rate || 0),
          rackLocation: String(r.rackLocation || r.Rack || "").trim(),
        },
        req,
      );
      inserted++;
    } catch (e) {
      skipped++;
      errors.push({ row: i + 2, reason: e.message });
    }
  }
  return { totalRows: rows.length, inserted, skipped, errors };
}

export async function listSuppliers(q = {}) {
  const { page, limit, skip } = getPagination(q);
  const f = { isDeleted: false };
  if (q.search) {
    const re = new RegExp(escapeRegex(q.search), "i");
    f.$or = [{ code: re }, { name: re }, { phone: re }, { city: re }];
  }
  const [data, total] = await Promise.all([
    Supplier.find(f).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    Supplier.countDocuments(f),
  ]);
  return { data, meta: getMeta(page, limit, total) };
}

export async function createSupplier(body, req) {
  const code = body.code ? body.code.trim().toUpperCase() : await nextCode("sup_code", "SUP");
  const sup = await Supplier.create({ ...body, code, createdBy: req.user._id });
  await writeAudit({ req, module: "suppliers", entityType: "Supplier", entityId: sup._id, action: "CREATE", newValues: sup.toObject() });
  return sup;
}

export async function updateSupplier(id, body, req) {
  const sup = await Supplier.findOneAndUpdate(
    { _id: id, isDeleted: false },
    { $set: { ...body, updatedBy: req.user._id } },
    { new: true },
  );
  if (!sup) throw new ApiError(404, "Supplier not found");
  return sup;
}

export async function deleteSupplier(id, req) {
  const sup = await Supplier.findOneAndUpdate(
    { _id: id, isDeleted: false },
    { $set: { isDeleted: true, deletedAt: new Date(), deletedBy: req.user._id } },
    { new: true },
  );
  if (!sup) throw new ApiError(404, "Supplier not found");
  return sup;
}

export async function listPurchaseOrders(q = {}) {
  const { page, limit, skip } = getPagination(q);
  const f = { isDeleted: false };
  if (q.search) {
    const re = new RegExp(escapeRegex(q.search), "i");
    f.$or = [{ poNumber: re }, { remarks: re }];
  }
  if (q.status) f.status = q.status;

  const [data, total] = await Promise.all([
    PurchaseOrder.find(f)
      .populate("supplier", "name code phone")
      .populate("items.material", "code name unit")
      .populate("approvedBy", "fullName")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    PurchaseOrder.countDocuments(f),
  ]);
  return { data, meta: getMeta(page, limit, total) };
}

export async function createPurchaseOrder(body, req) {
  const poNumber = await nextCode("po_num", "PO");
  const items = (body.items || []).map((it) => {
    const orderedQty = Number(it.orderedQty);
    const rate = Number(it.rate);
    return {
      material: it.material,
      orderedQty,
      receivedQty: 0,
      pendingQty: orderedQty,
      shortQty: 0,
      excessQty: 0,
      rate,
      amount: orderedQty * rate,
    };
  });
  if (!items.length) throw new ApiError(400, "At least one material item is required in PO");
  const totalAmount = items.reduce((acc, i) => acc + i.amount, 0);

  const po = await PurchaseOrder.create({
    poNumber,
    supplier: body.supplier,
    poDate: body.poDate || new Date(),
    expectedDeliveryDate: body.expectedDeliveryDate,
    items,
    totalAmount,
    remarks: body.remarks || "",
    status: body.status || "Submitted",
    createdBy: req.user._id,
  });

  await writeAudit({ req, module: "purchase-orders", entityType: "PurchaseOrder", entityId: po._id, action: "CREATE", newValues: { poNumber, totalAmount } });
  return po;
}

export async function approvePurchaseOrder(id, req) {
  const po = await PurchaseOrder.findOne({ _id: id, isDeleted: false });
  if (!po) throw new ApiError(404, "PO not found");
  if (!["Draft", "Submitted"].includes(po.status)) {
    throw new ApiError(400, `Cannot approve PO in ${po.status} status`);
  }
  po.status = "Approved";
  po.approvedBy = req.user._id;
  po.approvedAt = new Date();
  await po.save();
  await writeAudit({ req, module: "purchase-orders", entityType: "PurchaseOrder", entityId: id, action: "APPROVE" });
  return po;
}

export async function listStockIns(q = {}) {
  const { page, limit, skip } = getPagination(q);
  const f = { isDeleted: false };
  if (q.search) {
    const re = new RegExp(escapeRegex(q.search), "i");
    f.$or = [{ grnNumber: re }, { invoiceNumber: re }];
  }
  if (q.status) f.status = q.status;

  const [data, total] = await Promise.all([
    StockIn.find(f)
      .populate("supplier", "name code")
      .populate("poRef", "poNumber")
      .populate("items.material", "code name unit")
      .populate("approvedBy", "fullName")
      .populate("postedBy", "fullName")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    StockIn.countDocuments(f),
  ]);
  return { data, meta: getMeta(page, limit, total) };
}

export async function createStockIn(body, req) {
  const rules = await SystemSetting.findOne({ key: "HMQ_FACTORY_RULES" }).lean();
  if (rules && !rules.allowGrnWithoutPo && !body.poRef) {
    throw new ApiError(400, "Factory policy requires a valid Purchase Order (PO) before Stock In");
  }

  const grnNumber = await nextCode("grn_num", "GRN");
  const items = (body.items || []).map((it) => {
    const invoiceQty = Number(it.invoiceQty || 0);
    const physicalQty = Number(it.physicalQty || 0);
    const acceptedQty = Number(it.acceptedQty || 0);
    const damagedQty = Number(it.damagedQty || 0);
    const rejectedQty = Number(it.rejectedQty || 0);
    const inspectionPendingQty = Number(it.inspectionPendingQty || 0);

    if (acceptedQty + damagedQty + rejectedQty + inspectionPendingQty > physicalQty) {
      throw new ApiError(400, "Accepted + Damaged + Rejected + Pending cannot exceed Physical Received Qty");
    }

    const shortQty = Math.max(0, invoiceQty - physicalQty);
    const excessQty = Math.max(0, physicalQty - invoiceQty);

    return {
      material: it.material,
      invoiceQty,
      physicalQty,
      acceptedQty,
      inspectionPendingQty,
      shortQty,
      excessQty,
      damagedQty,
      rejectedQty,
      rate: Number(it.rate || 0),
      batchNo: it.batchNo || "",
      rackLocation: it.rackLocation || "",
      conditionRemarks: it.conditionRemarks || "",
    };
  });

  if (!items.length) throw new ApiError(400, "At least one material row is required");

  const doc = await StockIn.create({
    grnNumber,
    poRef: body.poRef || null,
    supplier: body.supplier,
    invoiceNumber: body.invoiceNumber,
    invoiceDate: body.invoiceDate || new Date(),
    receivedDate: body.receivedDate || new Date(),
    items,
    remarks: body.remarks || "",
    status: body.status === "Submitted" ? "Submitted" : "Draft",
    submittedBy: body.status === "Submitted" ? req.user._id : null,
    createdBy: req.user._id,
  });

  await writeAudit({ req, module: "stock-in", entityType: "StockIn", entityId: doc._id, action: "CREATE", newValues: { grnNumber } });
  return doc;
}

export async function transitionStockIn(id, action, req) {
  const grn = await StockIn.findOne({ _id: id, isDeleted: false });
  if (!grn) throw new ApiError(404, "Stock In record not found");

  if (action === "submit") {
    if (grn.status !== "Draft") throw new ApiError(400, "Only Draft GRN can be submitted");
    grn.status = "Submitted";
    grn.submittedBy = req.user._id;
    await grn.save();
    return grn;
  }

  if (action === "approve") {
    if (!["Draft", "Submitted"].includes(grn.status)) {
      throw new ApiError(400, `Cannot approve GRN in ${grn.status} status`);
    }
    grn.status = "Approved";
    grn.approvedBy = req.user._id;
    grn.approvedAt = new Date();
    await grn.save();
    await writeAudit({ req, module: "stock-in", entityType: "StockIn", entityId: id, action: "APPROVE" });
    return grn;
  }

  if (action === "post") {
    if (grn.status === "Posted") {
      throw new ApiError(400, "GRN is already Posted — duplicate stock posting prevented");
    }
    if (grn.status !== "Approved") {
      throw new ApiError(400, "GRN must be Approved before Posting to stock");
    }

    for (const item of grn.items) {
      if (item.acceptedQty <= 0) continue;

      const mat = await RawMaterial.findById(item.material);
      if (!mat) throw new ApiError(404, "Material not found during GRN posting");

      const opening = mat.currentStock;
      const closing = opening + item.acceptedQty;
      const totalVal = opening * mat.avgRate + item.acceptedQty * item.rate;
      const newAvgRate = closing > 0 ? Number((totalVal / closing).toFixed(2)) : item.rate;

      mat.currentStock = closing;
      mat.avgRate = newAvgRate;
      if (item.rackLocation) mat.rackLocation = item.rackLocation;
      await mat.save();

      await StockLedger.create({
        material: mat._id,
        txnType: "INWARD",
        refModel: "StockIn",
        refId: grn._id,
        refNumber: grn.grnNumber,
        batchNo: item.batchNo,
        openingBalance: opening,
        inQty: item.acceptedQty,
        outQty: 0,
        closingBalance: closing,
        rate: item.rate,
        valueImpact: item.acceptedQty * item.rate,
        remarks: `GRN Posted (Invoice: ${grn.invoiceNumber}) | Damaged: ${item.damagedQty}, Rejected: ${item.rejectedQty}`,
        actionBy: req.user._id,
      });

      await evaluateStockAlert(mat);
    }

    if (grn.poRef) {
      const po = await PurchaseOrder.findById(grn.poRef);
      if (po) {
        for (const grnItem of grn.items) {
          const poItem = po.items.find((p) => String(p.material) === String(grnItem.material));
          if (poItem) {
            poItem.receivedQty += grnItem.acceptedQty;
            poItem.pendingQty = Math.max(0, poItem.orderedQty - poItem.receivedQty);
            poItem.shortQty = Math.max(0, poItem.orderedQty - poItem.receivedQty);
            poItem.excessQty = Math.max(0, poItem.receivedQty - poItem.orderedQty);
          }
        }
        const allComplete = po.items.every((i) => i.pendingQty === 0);
        po.status = allComplete ? "Completed" : "Partially Received";
        await po.save();
      }
    }

    grn.status = "Posted";
    grn.postedBy = req.user._id;
    grn.postedAt = new Date();
    await grn.save();

    await writeAudit({ req, module: "stock-in", entityType: "StockIn", entityId: id, action: "POST" });
    await emitAlert({
      type: "STOCK_IN_POSTED",
      severity: "info",
      title: `Stock In Posted: ${grn.grnNumber}`,
      message: `Approved usable stock added to inventory ledger against Invoice ${grn.invoiceNumber}.`,
      route: "/stock-ledger",
      entityType: "StockIn",
      entityId: grn._id,
      targetRoles: ["Admin/Owner", "Store Manager", "Production Head"],
    });
    return grn;
  }

  if (action === "reverse") {
    if (grn.status !== "Posted") throw new ApiError(400, "Only Posted GRN can be reversed");
    for (const item of grn.items) {
      if (item.acceptedQty <= 0) continue;
      const mat = await RawMaterial.findById(item.material);
      if (!mat || mat.currentStock < item.acceptedQty) {
        throw new ApiError(400, `Cannot reverse GRN: stock for ${mat?.name || "material"} already consumed`);
      }
      const opening = mat.currentStock;
      const closing = opening - item.acceptedQty;
      mat.currentStock = closing;
      await mat.save();

      await StockLedger.create({
        material: mat._id,
        txnType: "REVERSAL",
        refModel: "StockIn",
        refId: grn._id,
        refNumber: grn.grnNumber,
        batchNo: item.batchNo,
        openingBalance: opening,
        inQty: 0,
        outQty: item.acceptedQty,
        closingBalance: closing,
        rate: item.rate,
        valueImpact: -(item.acceptedQty * item.rate),
        remarks: `GRN Reversed: ${req.body?.reason || "Store reversal"}`,
        actionBy: req.user._id,
      });
      await evaluateStockAlert(mat);
    }
    grn.status = "Reversed";
    grn.reversalReason = req.body?.reason || "Reversed by authorized user";
    await grn.save();
    await writeAudit({ req, module: "stock-in", entityType: "StockIn", entityId: id, action: "REVERSE", description: grn.reversalReason });
    return grn;
  }

  throw new ApiError(400, "Invalid action");
}

export async function listStockOuts(q = {}) {
  const { page, limit, skip } = getPagination(q);
  const f = { isDeleted: false };
  if (q.search) f.issueNumber = new RegExp(escapeRegex(q.search), "i");
  const [data, total] = await Promise.all([
    StockOut.find(f)
      .populate("jobCard", "jobCardNumber shift")
      .populate("machine", "code name")
      .populate("items.material", "code name unit currentStock")
      .populate("postedBy", "fullName")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    StockOut.countDocuments(f),
  ]);
  return { data, meta: getMeta(page, limit, total) };
}

export async function createAndPostStockOut(body, req) {
  const issueNumber = await nextCode("iss_num", "ISS");
  if (!body.items?.length) throw new ApiError(400, "Select at least one material to issue");

  const preparedItems = [];
  for (const item of body.items) {
    const mat = await RawMaterial.findOne({ _id: item.material, isDeleted: false });
    if (!mat) throw new ApiError(404, "Material not found");
    const qty = Number(item.issuedQty || 0);
    if (qty <= 0) throw new ApiError(400, "Issued quantity must be greater than 0");
    if (qty > mat.currentStock) {
      throw new ApiError(
        400,
        `Negative stock blocked: ${mat.name} has only ${mat.currentStock} ${mat.unit} available (requested ${qty} ${mat.unit})`,
      );
    }
    preparedItems.push({ mat, qty, batchNo: item.batchNo || "" });
  }

  const doc = await StockOut.create({
    issueNumber,
    jobCard: body.jobCard,
    machine: body.machine,
    issueDate: body.issueDate || new Date(),
    items: preparedItems.map((p) => ({
      material: p.mat._id,
      batchNo: p.batchNo,
      issuedQty: p.qty,
      returnedQty: 0,
      consumedQty: p.qty,
      rateAtIssue: p.mat.avgRate,
    })),
    issuedToUser: body.issuedToUser || req.user._id,
    remarks: body.remarks || "",
    status: "Posted",
    postedBy: req.user._id,
    postedAt: new Date(),
    createdBy: req.user._id,
  });

  for (const p of preparedItems) {
    const opening = p.mat.currentStock;
    const closing = opening - p.qty;
    p.mat.currentStock = closing;
    await p.mat.save();

    await StockLedger.create({
      material: p.mat._id,
      txnType: "OUTWARD",
      refModel: "StockOut",
      refId: doc._id,
      refNumber: doc.issueNumber,
      batchNo: p.batchNo,
      openingBalance: opening,
      inQty: 0,
      outQty: p.qty,
      closingBalance: closing,
      rate: p.mat.avgRate,
      valueImpact: -(p.qty * p.mat.avgRate),
      remarks: `Issued against Job Card`,
      actionBy: req.user._id,
    });

    await evaluateStockAlert(p.mat);
  }

  await writeAudit({ req, module: "stock-out", entityType: "StockOut", entityId: doc._id, action: "POST", newValues: { issueNumber } });
  return doc;
}

export async function returnUnusedMaterial(stockOutId, { materialId, returnQty, remarks }, req) {
  const doc = await StockOut.findOne({ _id: stockOutId, isDeleted: false, status: "Posted" });
  if (!doc) throw new ApiError(404, "Posted Material Issue record not found");

  const line = doc.items.find((i) => String(i.material) === String(materialId));
  if (!line) throw new ApiError(404, "Material line not found in this issue");

  const qty = Number(returnQty || 0);
  const maxReturnable = line.issuedQty - line.returnedQty;
  if (qty <= 0 || qty > maxReturnable) {
    throw new ApiError(400, `Return quantity must be between 0 and ${maxReturnable}`);
  }

  const mat = await RawMaterial.findById(materialId);
  const opening = mat.currentStock;
  const closing = opening + qty;
  mat.currentStock = closing;
  await mat.save();

  line.returnedQty += qty;
  line.consumedQty = line.issuedQty - line.returnedQty;
  await doc.save();

  await StockLedger.create({
    material: mat._id,
    txnType: "RETURN",
    refModel: "StockOut",
    refId: doc._id,
    refNumber: doc.issueNumber,
    batchNo: line.batchNo,
    openingBalance: opening,
    inQty: qty,
    outQty: 0,
    closingBalance: closing,
    rate: line.rateAtIssue,
    valueImpact: qty * line.rateAtIssue,
    remarks: remarks || `Unused material returned from floor (${doc.issueNumber})`,
    actionBy: req.user._id,
  });

  await writeAudit({ req, module: "stock-out", entityType: "StockOut", entityId: doc._id, action: "RETURN", newValues: { materialId, qty } });
  return doc;
}

export async function listStockLedger(q = {}) {
  const { page, limit, skip } = getPagination(q);
  const f = {};
  if (q.material) f.material = q.material;
  if (q.txnType) f.txnType = q.txnType;
  if (q.fromDate || q.toDate) {
    f.createdAt = {};
    if (q.fromDate) f.createdAt.$gte = new Date(q.fromDate);
    if (q.toDate) {
      const end = new Date(q.toDate);
      end.setHours(23, 59, 59, 999);
      f.createdAt.$lte = end;
    }
  }
  const [data, total] = await Promise.all([
    StockLedger.find(f)
      .populate("material", "code name unit")
      .populate("actionBy", "fullName employeeCode")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    StockLedger.countDocuments(f),
  ]);
  return { data, meta: getMeta(page, limit, total) };
}

export async function createStockAdjustment({ materialId, physicalQty, reason }, req) {
  if (!reason?.trim()) throw new ApiError(400, "Adjustment reason is mandatory");
  const mat = await RawMaterial.findOne({ _id: materialId, isDeleted: false });
  if (!mat) throw new ApiError(404, "Material not found");

  const phys = Number(physicalQty);
  if (phys < 0) throw new ApiError(400, "Physical count cannot be negative");

  const adjNumber = await nextCode("adj_num", "ADJ");
  const diffQty = phys - mat.currentStock;

  const adj = await StockAdjustment.create({
    adjNumber,
    material: mat._id,
    systemQty: mat.currentStock,
    physicalQty: phys,
    diffQty,
    reason: reason.trim(),
    status: "Posted",
    approvedBy: req.user._id,
    postedBy: req.user._id,
    postedAt: new Date(),
    createdBy: req.user._id,
  });

  const opening = mat.currentStock;
  mat.currentStock = phys;
  await mat.save();

  await StockLedger.create({
    material: mat._id,
    txnType: "ADJUSTMENT",
    refModel: "StockAdjustment",
    refId: adj._id,
    refNumber: adj.adjNumber,
    openingBalance: opening,
    inQty: diffQty > 0 ? diffQty : 0,
    outQty: diffQty < 0 ? Math.abs(diffQty) : 0,
    closingBalance: phys,
    rate: mat.avgRate,
    valueImpact: diffQty * mat.avgRate,
    remarks: `Stock Adjustment: ${reason.trim()}`,
    actionBy: req.user._id,
  });

  await writeAudit({ req, module: "stock-ledger", entityType: "StockAdjustment", entityId: adj._id, action: "POST", newValues: { adjNumber, diffQty, reason } });
  await evaluateStockAlert(mat);
  return adj;
}
