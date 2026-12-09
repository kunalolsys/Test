import Machine from "../models/Machine.model.js";
import SoleProduct from "../models/SoleProduct.model.js";
import Colour from "../models/Colour.model.js";
import DieMould from "../models/DieMould.model.js";
import CustomerOrder from "../models/CustomerOrder.model.js";
import ProductionPlan from "../models/ProductionPlan.model.js";
import JobCard from "../models/JobCard.model.js";
import ShiftClosing from "../models/ShiftClosing.model.js";
import PackingEntry from "../models/PackingEntry.model.js";
import Dispatch from "../models/Dispatch.model.js";
import RawMaterial from "../models/RawMaterial.model.js";
import StockLedger from "../models/StockLedger.model.js";
import SystemSetting from "../models/SystemSetting.model.js";
import { nextCode } from "../utils/codeGenerator.js";
import { getPagination, getMeta } from "../utils/pagination.js";
import { escapeRegex } from "../utils/sanitize.js";
import { writeAudit } from "../utils/auditLogger.js";
import { emitAlert } from "../utils/alertEngine.js";
import ApiError from "../utils/ApiError.js";

export async function listMaster(Model, q = {}, populate = []) {
  const { page, limit, skip } = getPagination(q);
  const f = { isDeleted: false };
  if (q.search) {
    const re = new RegExp(escapeRegex(q.search), "i");
    f.$or = [{ code: re }, { name: re }];
  }
  let query = Model.find(f).sort({ createdAt: -1 }).skip(skip).limit(limit);
  for (const p of populate) query = query.populate(p);
  const [data, total] = await Promise.all([query.lean(), Model.countDocuments(f)]);
  return { data, meta: getMeta(page, limit, total) };
}

export async function createMaster(Model, counterId, prefix, body, req) {
  const code = body.code ? body.code.trim().toUpperCase() : await nextCode(counterId, prefix);
  const exists = await Model.findOne({ code, isDeleted: false });
  if (exists) throw new ApiError(400, `Code ${code} already exists`);
  const doc = await Model.create({ ...body, code, createdBy: req.user._id });
  await writeAudit({ req, module: "masters", entityType: Model.modelName, entityId: doc._id, action: "CREATE", newValues: doc.toObject() });
  return doc;
}

export async function updateMaster(Model, id, body, req) {
  const doc = await Model.findOneAndUpdate(
    { _id: id, isDeleted: false },
    { $set: { ...body, updatedBy: req.user._id } },
    { new: true },
  );
  if (!doc) throw new ApiError(404, `${Model.modelName} not found`);
  return doc;
}

export async function deleteMaster(Model, id, req) {
  const doc = await Model.findOneAndUpdate(
    { _id: id, isDeleted: false },
    { $set: { isDeleted: true, deletedAt: new Date(), deletedBy: req.user._id } },
    { new: true },
  );
  if (!doc) throw new ApiError(404, `${Model.modelName} not found`);
  return doc;
}

export async function computeOrderMaterialAvailability(soleProductId, orderQty) {
  const product = await SoleProduct.findById(soleProductId).populate("bom.material", "code name unit currentStock reservedStock");
  if (!product) return { hasShortage: false, breakdown: [] };
  const breakdown = (product.bom || []).map((b) => {
    const required = Number((b.qtyPerPair * orderQty).toFixed(3));
    const available = Math.max(0, (b.material?.currentStock || 0) - (b.material?.reservedStock || 0));
    const shortage = Math.max(0, Number((required - available).toFixed(3)));
    return {
      materialId: b.material?._id,
      code: b.material?.code || "",
      name: b.material?.name || "",
      unit: b.material?.unit || "KG",
      required,
      available,
      shortage,
    };
  });
  return { hasShortage: breakdown.some((x) => x.shortage > 0), breakdown };
}

export async function listCustomerOrders(q = {}) {
  const { page, limit, skip } = getPagination(q);
  const f = { isDeleted: false };
  if (q.search) {
    const re = new RegExp(escapeRegex(q.search), "i");
    f.$or = [{ orderNumber: re }, { customerName: re }];
  }
  if (q.status) f.status = q.status;

  const [orders, total] = await Promise.all([
    CustomerOrder.find(f)
      .populate("soleProduct", "code name soleType finishedStock bom")
      .populate("colour", "code name hexCode")
      .populate("approvedBy", "fullName")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    CustomerOrder.countDocuments(f),
  ]);

  const enriched = await Promise.all(
    orders.map(async (ord) => {
      const rmStatus = await computeOrderMaterialAvailability(ord.soleProduct?._id, ord.qty);
      return { ...ord, rmStatus };
    }),
  );

  return { data: enriched, meta: getMeta(page, limit, total) };
}

export async function createCustomerOrder(body, req) {
  const orderNumber = await nextCode("ord_num", "ORD");
  const status = body.status === "Submitted" ? "Submitted" : "Draft";
  const order = await CustomerOrder.create({
    ...body,
    orderNumber,
    status,
    createdBy: req.user._id,
  });

  await writeAudit({ req, module: "customer-orders", entityType: "CustomerOrder", entityId: order._id, action: "CREATE", newValues: { orderNumber } });

  if (status === "Submitted") {
    await emitAlert({
      type: "ORDER_APPROVAL_PENDING",
      severity: "warning",
      title: `GM Approval Required: ${orderNumber}`,
      message: `Order for ${order.customerName} (${order.qty} pairs) submitted for GM review.`,
      route: "/customer-orders",
      entityType: "CustomerOrder",
      entityId: order._id,
      targetRoles: ["Admin/Owner", "GM/Approver"],
    });
  }
  return order;
}

export async function reviewCustomerOrder(id, { decision, gmRemarks }, req) {
  const order = await CustomerOrder.findOne({ _id: id, isDeleted: false });
  if (!order) throw new ApiError(404, "Customer Order not found");

  if (decision === "submit") {
    order.status = "Submitted";
    await order.save();
    await emitAlert({
      type: "ORDER_APPROVAL_PENDING",
      severity: "warning",
      title: `GM Approval Required: ${order.orderNumber}`,
      message: `Order for ${order.customerName} (${order.qty} pairs) submitted.`,
      route: "/customer-orders",
      entityType: "CustomerOrder",
      entityId: order._id,
      targetRoles: ["Admin/Owner", "GM/Approver"],
    });
    return order;
  }

  if (!["Approved", "Rejected", "Returned"].includes(decision)) {
    throw new ApiError(400, "Decision must be Approved, Rejected, or Returned");
  }

  order.status = decision;
  order.gmRemarks = gmRemarks || "";
  order.approvedBy = req.user._id;
  order.approvedAt = new Date();
  await order.save();

  if (decision === "Approved") {
    const rules = await SystemSetting.findOne({ key: "HMQ_FACTORY_RULES" }).lean();
    if (rules?.reserveStockOnOrderApproval) {
      const rm = await computeOrderMaterialAvailability(order.soleProduct, order.qty);
      for (const line of rm.breakdown) {
        if (line.required > 0) {
          await RawMaterial.updateOne({ _id: line.materialId }, { $inc: { reservedStock: line.required } });
        }
      }
    }

    await emitAlert({
      type: "ORDER_APPROVED",
      severity: "info",
      title: `Order Approved: ${order.orderNumber}`,
      message: `GM approved ${order.orderNumber} (${order.qty} pairs) — Ready for Machine Planning.`,
      route: "/production-plans",
      entityType: "CustomerOrder",
      entityId: order._id,
      targetRoles: ["Admin/Owner", "Production Head"],
    });
  } else if (decision === "Returned") {
    await emitAlert({
      type: "ORDER_RETURNED",
      severity: "warning",
      title: `Order Returned by GM: ${order.orderNumber}`,
      message: `Remarks: ${gmRemarks || "Please review and resubmit"}`,
      route: "/customer-orders",
      entityType: "CustomerOrder",
      entityId: order._id,
      targetRoles: ["Admin/Owner", "Production Head"],
    });
  }

  await writeAudit({ req, module: "customer-orders", entityType: "CustomerOrder", entityId: id, action: decision.toUpperCase(), description: gmRemarks || "" });
  return order;
}

export async function listProductionPlans(q = {}) {
  const { page, limit, skip } = getPagination(q);
  const f = { isDeleted: false };
  if (q.search) f.planNumber = new RegExp(escapeRegex(q.search), "i");
  const [data, total] = await Promise.all([
    ProductionPlan.find(f)
      .populate({
        path: "order",
        select: "orderNumber customerName qty plannedQty deliveryDate priority soleProduct colour",
        populate: [
          { path: "soleProduct", select: "code name" },
          { path: "colour", select: "name hexCode" },
        ],
      })
      .populate("machine", "code name capacityPerShift capacityUnit")
      .populate("dieMould", "code name sizeLabel")
      .sort({ planDate: -1, createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    ProductionPlan.countDocuments(f),
  ]);
  return { data, meta: getMeta(page, limit, total) };
}

export async function createProductionPlan(body, req) {
  const order = await CustomerOrder.findOne({ _id: body.order, isDeleted: false });
  if (!order) throw new ApiError(404, "Customer Order not found");
  if (order.status !== "Approved") {
    throw new ApiError(400, "Only GM-Approved orders can be scheduled into Production Planning");
  }

  const machine = await Machine.findOne({ _id: body.machine, isDeleted: false, isActive: true });
  if (!machine) throw new ApiError(404, "Selected Machine not found or inactive");

  const dieMould = await DieMould.findOne({ _id: body.dieMould, isDeleted: false, isActive: true });
  if (!dieMould) throw new ApiError(404, "Selected Die/Mould not found or inactive");

  if (String(dieMould.compatibleProduct) !== String(order.soleProduct)) {
    throw new ApiError(400, `Die/Mould ${dieMould.code} is not compatible with this order's sole product`);
  }

  const startOfDay = new Date(body.planDate);
  startOfDay.setHours(0, 0, 0, 0);
  const endOfDay = new Date(body.planDate);
  endOfDay.setHours(23, 59, 59, 999);

  const existingPlans = await ProductionPlan.find({
    machine: machine._id,
    planDate: { $gte: startOfDay, $lte: endOfDay },
    shift: body.shift,
    status: { $ne: "Cancelled" },
    isDeleted: false,
  }).lean();

  const alreadyPlannedOnShift = existingPlans.reduce((s, p) => s + p.plannedQty, 0);
  const newShiftTotal = alreadyPlannedOnShift + Number(body.plannedQty);

  let capacityWarning = null;
  if (newShiftTotal > machine.capacityPerShift) {
    capacityWarning = `Capacity Overload: ${newShiftTotal} ${machine.capacityUnit} exceeds ${machine.name} shift capacity (${machine.capacityPerShift} ${machine.capacityUnit})`;
    await emitAlert({
      type: "CAPACITY_OVERLOAD",
      severity: "warning",
      title: `Machine Capacity Overload: ${machine.name}`,
      message: `${capacityWarning} on ${startOfDay.toLocaleDateString("en-IN")} (${body.shift} shift).`,
      route: "/production-plans",
      entityType: "Machine",
      entityId: machine._id,
      targetRoles: ["Admin/Owner", "Production Head"],
    });
  }

  const planNumber = await nextCode("pln_num", "PLN");
  const plan = await ProductionPlan.create({
    planNumber,
    order: order._id,
    machine: machine._id,
    dieMould: dieMould._id,
    planDate: startOfDay,
    shift: body.shift,
    plannedQty: Number(body.plannedQty),
    capacityWarning,
    remarks: body.remarks || "",
    status: "Approved",
    createdBy: req.user._id,
  });

  order.plannedQty += Number(body.plannedQty);
  await order.save();

  await writeAudit({ req, module: "production-plans", entityType: "ProductionPlan", entityId: plan._id, action: "CREATE", newValues: { planNumber, capacityWarning } });
  return plan;
}

export async function listJobCards(q = {}) {
  const { page, limit, skip } = getPagination(q);
  const f = { isDeleted: false };
  if (q.search) f.jobCardNumber = new RegExp(escapeRegex(q.search), "i");
  if (q.status) f.status = q.status;

  const [data, total] = await Promise.all([
    JobCard.find(f)
      .populate("productionPlan", "planNumber")
      .populate({
        path: "order",
        select: "orderNumber customerName qty soleProduct colour",
        populate: [
          { path: "soleProduct", select: "code name" },
          { path: "colour", select: "name" },
        ],
      })
      .populate("machine", "code name")
      .populate("dieMould", "code name")
      .populate("operator", "fullName employeeCode")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    JobCard.countDocuments(f),
  ]);
  return { data, meta: getMeta(page, limit, total) };
}

export async function createJobCard(body, req) {
  const plan = await ProductionPlan.findOne({ _id: body.productionPlan, isDeleted: false });
  if (!plan) throw new ApiError(404, "Production Plan not found");

  const jobCardNumber = await nextCode("jc_num", "JC");
  const jc = await JobCard.create({
    jobCardNumber,
    productionPlan: plan._id,
    order: plan.order,
    machine: plan.machine,
    dieMould: plan.dieMould,
    operator: body.operator || req.user._id,
    jobDate: body.jobDate || plan.planDate,
    shift: body.shift || plan.shift,
    targetQty: Number(body.targetQty || plan.plannedQty),
    status: "Open",
    createdBy: req.user._id,
  });

  plan.status = "In-Progress";
  await plan.save();

  await writeAudit({ req, module: "job-cards", entityType: "JobCard", entityId: jc._id, action: "CREATE", newValues: { jobCardNumber } });
  return jc;
}

export async function recordJobCardOutput(id, { goodQty, rejectQty, wastageQty, wastageReason, postOutput }, req) {
  const jc = await JobCard.findOne({ _id: id, isDeleted: false });
  if (!jc) throw new ApiError(404, "Job Card not found");
  if (jc.status === "Posted") throw new ApiError(400, "Job Card output is already posted");

  jc.goodQty = Number(goodQty ?? jc.goodQty);
  jc.rejectQty = Number(rejectQty ?? jc.rejectQty);
  jc.wastageQty = Number(wastageQty ?? jc.wastageQty);
  jc.wastageReason = wastageReason ?? jc.wastageReason;
  jc.status = postOutput ? "Posted" : "In-Progress";

  if (postOutput) {
    jc.postedBy = req.user._id;
    jc.postedAt = new Date();
    await CustomerOrder.updateOne({ _id: jc.order }, { $inc: { producedQty: jc.goodQty, rejectedQty: jc.rejectQty } });
    await ProductionPlan.updateOne({ _id: jc.productionPlan }, { $set: { status: "Completed" } });
  }

  await jc.save();
  await writeAudit({ req, module: "job-cards", entityType: "JobCard", entityId: id, action: postOutput ? "POST" : "UPDATE", newValues: { goodQty: jc.goodQty, rejectQty: jc.rejectQty } });
  return jc;
}

export async function listShiftClosings(q = {}) {
  const { page, limit, skip } = getPagination(q);
  const f = { isDeleted: false };
  const [data, total] = await Promise.all([
    ShiftClosing.find(f)
      .populate("machine", "code name")
      .populate("jobCard", "jobCardNumber targetQty goodQty rejectQty")
      .populate("submittedBy", "fullName")
      .populate("approvedBy", "fullName")
      .sort({ shiftDate: -1, createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    ShiftClosing.countDocuments(f),
  ]);
  return { data, meta: getMeta(page, limit, total) };
}

export async function submitShiftClosing(body, req) {
  const jc = await JobCard.findOne({ _id: body.jobCard, isDeleted: false });
  if (!jc) throw new ApiError(404, "Job Card not found");

  const closingNumber = await nextCode("shf_num", "SHF");
  const actualGoodQty = Number(body.actualGoodQty || 0);
  const rejectQty = Number(body.rejectQty || 0);
  const balanceQty = Math.max(0, jc.targetQty - actualGoodQty);

  const closing = await ShiftClosing.create({
    closingNumber,
    shiftDate: body.shiftDate || new Date(),
    shiftName: body.shiftName || jc.shift,
    closingSlot: body.closingSlot || "Final Shift Close",
    machine: jc.machine,
    jobCard: jc._id,
    actualGoodQty,
    rejectQty,
    balanceQty,
    issues: body.issues || "",
    isLate: Boolean(body.isLate),
    status: "Submitted",
    submittedBy: req.user._id,
    createdBy: req.user._id,
  });

  jc.goodQty = actualGoodQty;
  jc.rejectQty = rejectQty;
  jc.status = "Shift-Closed";
  await jc.save();

  if (closing.isLate) {
    await emitAlert({
      type: "SHIFT_CLOSING_LATE",
      severity: "warning",
      title: `Late Shift Closing: ${closingNumber}`,
      message: `${closing.shiftName} shift closing on Job Card ${jc.jobCardNumber} was submitted past cut-off time.`,
      route: "/shift-closings",
      entityType: "ShiftClosing",
      entityId: closing._id,
      targetRoles: ["Admin/Owner", "Production Head"],
    });
  }

  await writeAudit({ req, module: "shift-closings", entityType: "ShiftClosing", entityId: closing._id, action: "SUBMIT", newValues: { closingNumber, actualGoodQty, balanceQty } });
  return closing;
}

export async function approveShiftClosing(id, req) {
  const doc = await ShiftClosing.findOne({ _id: id, isDeleted: false });
  if (!doc) throw new ApiError(404, "Shift closing not found");
  doc.status = "Approved";
  doc.approvedBy = req.user._id;
  doc.approvedAt = new Date();
  await doc.save();
  return doc;
}

export async function listPackingEntries(q = {}) {
  const { page, limit, skip } = getPagination(q);
  const f = { isDeleted: false };
  const [data, total] = await Promise.all([
    PackingEntry.find(f)
      .populate({
        path: "order",
        select: "orderNumber customerName qty producedQty rejectedQty packedQty dispatchedQty soleProduct colour",
        populate: [
          { path: "soleProduct", select: "code name finishedStock" },
          { path: "colour", select: "name" },
        ],
      })
      .populate("jobCard", "jobCardNumber goodQty rejectQty")
      .populate("approvedBy", "fullName")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    PackingEntry.countDocuments(f),
  ]);
  return { data, meta: getMeta(page, limit, total) };
}

export async function createPackingEntry(body, req) {
  const order = await CustomerOrder.findOne({ _id: body.order, isDeleted: false });
  if (!order) throw new ApiError(404, "Customer Order not found");

  const packNumber = await nextCode("pak_num", "PAK");
  const entry = await PackingEntry.create({
    packNumber,
    order: order._id,
    jobCard: body.jobCard,
    packType: body.packType || "Carton",
    packedQty: Number(body.packedQty),
    packDate: body.packDate || new Date(),
    remarks: body.remarks || "",
    status: "Submitted",
    createdBy: req.user._id,
  });

  await writeAudit({ req, module: "packing", entityType: "PackingEntry", entityId: entry._id, action: "CREATE", newValues: { packNumber, packedQty: entry.packedQty } });
  return entry;
}

export async function approveAndPostPacking(id, req) {
  const entry = await PackingEntry.findOne({ _id: id, isDeleted: false });
  if (!entry) throw new ApiError(404, "Packing entry not found");
  if (entry.status === "Posted") throw new ApiError(400, "Packing entry is already Posted");

  const order = await CustomerOrder.findById(entry.order);
  if (!order) throw new ApiError(404, "Linked order not found");

  order.packedQty += entry.packedQty;
  await order.save();

  await SoleProduct.updateOne({ _id: order.soleProduct }, { $inc: { finishedStock: entry.packedQty } });

  entry.status = "Posted";
  entry.approvedBy = req.user._id;
  entry.postedBy = req.user._id;
  entry.postedAt = new Date();
  await entry.save();

  await writeAudit({ req, module: "packing", entityType: "PackingEntry", entityId: id, action: "POST", newValues: { packedQty: entry.packedQty } });
  await emitAlert({
    type: "PACKING_POSTED",
    severity: "info",
    title: `Finished Goods Packed: ${entry.packNumber}`,
    message: `${entry.packedQty} pairs packed & added to Finished Stock for Order ${order.orderNumber}.`,
    route: "/dispatch",
    entityType: "PackingEntry",
    entityId: entry._id,
    targetRoles: ["Admin/Owner", "Dispatch User"],
  });
  return entry;
}

export async function listDispatches(q = {}) {
  const { page, limit, skip } = getPagination(q);
  const f = { isDeleted: false };
  const [data, total] = await Promise.all([
    Dispatch.find(f)
      .populate({
        path: "order",
        select: "orderNumber customerName qty packedQty dispatchedQty soleProduct colour",
        populate: [
          { path: "soleProduct", select: "code name finishedStock" },
          { path: "colour", select: "name" },
        ],
      })
      .populate("postedBy", "fullName")
      .sort({ dispatchDate: -1, createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Dispatch.countDocuments(f),
  ]);
  return { data, meta: getMeta(page, limit, total) };
}

export async function createAndPostDispatch(body, req) {
  const order = await CustomerOrder.findOne({ _id: body.order, isDeleted: false }).populate("soleProduct");
  if (!order) throw new ApiError(404, "Customer Order not found");

  const qty = Number(body.dispatchedQty || 0);
  const remainingOrderQty = Math.max(0, order.qty - order.dispatchedQty);
  const availableFinishedStock = order.soleProduct?.finishedStock || 0;

  if (qty <= 0) throw new ApiError(400, "Dispatch quantity must be greater than 0");
  if (qty > remainingOrderQty) {
    throw new ApiError(400, `Over-dispatch blocked: Remaining order balance is only ${remainingOrderQty} pairs`);
  }
  if (qty > availableFinishedStock) {
    throw new ApiError(400, `Insufficient finished stock: Only ${availableFinishedStock} pairs packed & ready`);
  }

  const dispatchNumber = await nextCode("dsp_num", "DSP");
  const dispatch = await Dispatch.create({
    dispatchNumber,
    order: order._id,
    customerName: order.customerName,
    dispatchDate: body.dispatchDate || new Date(),
    dispatchedQty: qty,
    vehicleNumber: body.vehicleNumber || "",
    transporterName: body.transporterName || "",
    lrNumber: body.lrNumber || "",
    remarks: body.remarks || "",
    status: "Posted",
    approvedBy: req.user._id,
    postedBy: req.user._id,
    postedAt: new Date(),
    createdBy: req.user._id,
  });

  await SoleProduct.updateOne({ _id: order.soleProduct._id }, { $inc: { finishedStock: -qty } });
  order.dispatchedQty += qty;
  if (order.dispatchedQty >= order.qty) {
    order.status = "Completed";
  }
  await order.save();

  await writeAudit({ req, module: "dispatch", entityType: "Dispatch", entityId: dispatch._id, action: "POST", newValues: { dispatchNumber, qty } });
  await emitAlert({
    type: "DISPATCH_POSTED",
    severity: "info",
    title: `Dispatch Posted: ${dispatchNumber}`,
    message: `${qty} pairs dispatched to ${order.customerName} against ${order.orderNumber}.`,
    route: "/dispatch",
    entityType: "Dispatch",
    entityId: dispatch._id,
    targetRoles: ["Admin/Owner", "GM/Approver"],
  });
  return dispatch;
}

export async function getDashboardSummary() {
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);

  const [
    materials,
    pendingOrders,
    approvedOrders,
    jobCards,
    todayInward,
    todayOutward,
    soleProducts,
    recentLedger,
  ] = await Promise.all([
    RawMaterial.find({ isDeleted: false, isActive: true }).lean(),
    CustomerOrder.countDocuments({ isDeleted: false, status: "Submitted" }),
    CustomerOrder.find({ isDeleted: false, status: { $in: ["Approved", "Completed"] } }).lean(),
    JobCard.find({ isDeleted: false }).populate("machine", "name code").lean(),
    StockLedger.aggregate([
      { $match: { txnType: "INWARD", createdAt: { $gte: todayStart } } },
      { $group: { _id: null, total: { $sum: "$inQty" } } },
    ]),
    StockLedger.aggregate([
      { $match: { txnType: "OUTWARD", createdAt: { $gte: todayStart } } },
      { $group: { _id: null, total: { $sum: "$outQty" } } },
    ]),
    SoleProduct.find({ isDeleted: false }).lean(),
    StockLedger.find()
      .populate("material", "code name unit")
      .populate("actionBy", "fullName")
      .sort({ createdAt: -1 })
      .limit(8)
      .lean(),
  ]);

  const totalStockValue = materials.reduce((sum, m) => sum + m.currentStock * m.avgRate, 0);
  const lowStockCount = materials.filter((m) => m.currentStock > m.minStock && m.currentStock <= m.reorderLevel).length;
  const criticalStockCount = materials.filter((m) => m.currentStock <= m.minStock).length;
  const finishedGoodsStock = soleProducts.reduce((sum, p) => sum + (p.finishedStock || 0), 0);

  const totalProduced = jobCards.reduce((s, j) => s + (j.goodQty || 0), 0);
  const totalRejected = jobCards.reduce((s, j) => s + (j.rejectQty || 0), 0);
  const totalWastage = jobCards.reduce((s, j) => s + (j.wastageQty || 0), 0);

  const packingPending = approvedOrders.reduce((s, o) => s + Math.max(0, (o.producedQty || 0) - (o.packedQty || 0)), 0);
  const dispatchPending = approvedOrders.reduce((s, o) => s + Math.max(0, (o.qty || 0) - (o.dispatchedQty || 0)), 0);

  const machineMap = new Map();
  for (const jc of jobCards) {
    const key = jc.machine?.name || "Unassigned";
    const cur = machineMap.get(key) || { machine: key, planned: 0, actual: 0, reject: 0 };
    cur.planned += jc.targetQty || 0;
    cur.actual += jc.goodQty || 0;
    cur.reject += jc.rejectQty || 0;
    machineMap.set(key, cur);
  }

  return {
    kpis: {
      totalStockValue: Math.round(totalStockValue),
      lowStockCount,
      criticalStockCount,
      pendingOrderApprovals: pendingOrders,
      todayStockIn: todayInward[0]?.total || 0,
      todayStockOut: todayOutward[0]?.total || 0,
      totalProduced,
      totalRejected,
      totalWastage,
      packingPending,
      finishedGoodsStock,
      dispatchPending,
    },
    machineProduction: Array.from(machineMap.values()),
    recentMovements: recentLedger,
  };
}
