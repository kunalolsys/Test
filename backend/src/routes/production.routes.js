import { Router } from "express";
import xlsx from "xlsx";
import Machine from "../models/Machine.model.js";
import SoleProduct from "../models/SoleProduct.model.js";
import Colour from "../models/Colour.model.js";
import DieMould from "../models/DieMould.model.js";
import SystemSetting from "../models/SystemSetting.model.js";
import AlertNotification from "../models/AlertNotification.model.js";
import RawMaterial from "../models/RawMaterial.model.js";
import CustomerOrder from "../models/CustomerOrder.model.js";
import JobCard from "../models/JobCard.model.js";
import Dispatch from "../models/Dispatch.model.js";
import * as prod from "../services/production.service.js";
import { checkPermission } from "../middlewares/rbac.middleware.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { success } from "../utils/ApiResponse.js";

const r = Router();

r.get("/dashboard/summary", checkPermission("dashboard.view"), asyncHandler(async (req, res) => {
  const data = await prod.getDashboardSummary();
  return success(res, "Dashboard summary fetched", data);
}));

r.get("/alerts", asyncHandler(async (req, res) => {
  const roleName = req.user?.role?.name || "";
  const isOwner = roleName.toLowerCase() === "admin/owner";
  const filter = isOwner ? {} : { targetRoles: roleName };
  const alerts = await AlertNotification.find(filter).sort({ createdAt: -1 }).limit(35).lean();
  const userId = String(req.user._id);
  const formatted = alerts.map((a) => ({
    ...a,
    isRead: (a.readBy || []).some((id) => String(id) === userId),
  }));
  return success(res, "Alerts fetched", formatted);
}));

r.post("/alerts/mark-read", asyncHandler(async (req, res) => {
  const { alertId } = req.body;
  if (alertId) {
    await AlertNotification.updateOne({ _id: alertId }, { $addToSet: { readBy: req.user._id } });
  } else {
    await AlertNotification.updateMany({}, { $addToSet: { readBy: req.user._id } });
  }
  return success(res, "Alerts marked as read");
}));

r.get("/settings", checkPermission("settings.view"), asyncHandler(async (req, res) => {
  let doc = await SystemSetting.findOne({ key: "HMQ_FACTORY_RULES" }).lean();
  if (!doc) doc = await SystemSetting.create({ key: "HMQ_FACTORY_RULES" });
  return success(res, "Factory rules fetched", doc);
}));
r.put("/settings", checkPermission("settings.edit"), asyncHandler(async (req, res) => {
  const doc = await SystemSetting.findOneAndUpdate(
    { key: "HMQ_FACTORY_RULES" },
    { $set: { ...req.body, updatedBy: req.user._id } },
    { upsert: true, new: true },
  );
  return success(res, "Factory rules updated", doc);
}));

const registerMasterRoutes = (pathName, Model, counterId, prefix, populate = []) => {
  r.get(`/masters/${pathName}`, checkPermission("masters.view"), asyncHandler(async (req, res) => {
    const out = await prod.listMaster(Model, req.query, populate);
    return success(res, `${pathName} fetched`, out.data, 200, out.meta);
  }));
  r.post(`/masters/${pathName}`, checkPermission("masters.create"), asyncHandler(async (req, res) => {
    const doc = await prod.createMaster(Model, counterId, prefix, req.body, req);
    return success(res, `${pathName} created`, doc, 201);
  }));
  r.put(`/masters/${pathName}/:id`, checkPermission("masters.edit"), asyncHandler(async (req, res) => {
    const doc = await prod.updateMaster(Model, req.params.id, req.body, req);
    return success(res, `${pathName} updated`, doc);
  }));
  r.delete(`/masters/${pathName}/:id`, checkPermission("masters.delete"), asyncHandler(async (req, res) => {
    await prod.deleteMaster(Model, req.params.id, req);
    return success(res, `${pathName} deleted`);
  }));
};

registerMasterRoutes("machines", Machine, "mch_code", "MCH");
registerMasterRoutes("sole-products", SoleProduct, "sol_code", "SOL", [{ path: "bom.material", select: "code name unit" }]);
registerMasterRoutes("colours", Colour, "clr_code", "CLR");
registerMasterRoutes("die-moulds", DieMould, "die_code", "DIE", [
  { path: "compatibleProduct", select: "code name" },
  { path: "compatibleMachines", select: "code name" },
]);

r.get("/customer-orders", checkPermission("customer-orders.view"), asyncHandler(async (req, res) => {
  const out = await prod.listCustomerOrders(req.query);
  return success(res, "Customer orders fetched", out.data, 200, out.meta);
}));
r.post("/customer-orders", checkPermission("customer-orders.create"), asyncHandler(async (req, res) => {
  const doc = await prod.createCustomerOrder(req.body, req);
  return success(res, "Customer order created", doc, 201);
}));
r.post("/customer-orders/:id/review", checkPermission("customer-orders.approve"), asyncHandler(async (req, res) => {
  const doc = await prod.reviewCustomerOrder(req.params.id, req.body, req);
  return success(res, `Order ${req.body.decision}`, doc);
}));

r.get("/production-plans", checkPermission("production-plans.view"), asyncHandler(async (req, res) => {
  const out = await prod.listProductionPlans(req.query);
  return success(res, "Production plans fetched", out.data, 200, out.meta);
}));
r.post("/production-plans", checkPermission("production-plans.create"), asyncHandler(async (req, res) => {
  const doc = await prod.createProductionPlan(req.body, req);
  return success(res, "Production plan scheduled", doc, 201);
}));

r.get("/job-cards", checkPermission("job-cards.view"), asyncHandler(async (req, res) => {
  const out = await prod.listJobCards(req.query);
  return success(res, "Job cards fetched", out.data, 200, out.meta);
}));
r.post("/job-cards", checkPermission("job-cards.create"), asyncHandler(async (req, res) => {
  const doc = await prod.createJobCard(req.body, req);
  return success(res, "Job card created", doc, 201);
}));
r.put("/job-cards/:id/output", checkPermission("job-cards.edit"), asyncHandler(async (req, res) => {
  const doc = await prod.recordJobCardOutput(req.params.id, req.body, req);
  return success(res, req.body.postOutput ? "Job card output posted" : "Job card output saved", doc);
}));

r.get("/shift-closings", checkPermission("shift-closings.view"), asyncHandler(async (req, res) => {
  const out = await prod.listShiftClosings(req.query);
  return success(res, "Shift closings fetched", out.data, 200, out.meta);
}));
r.post("/shift-closings", checkPermission("shift-closings.create"), asyncHandler(async (req, res) => {
  const doc = await prod.submitShiftClosing(req.body, req);
  return success(res, "Shift closing submitted", doc, 201);
}));
r.post("/shift-closings/:id/approve", checkPermission("shift-closings.approve"), asyncHandler(async (req, res) => {
  const doc = await prod.approveShiftClosing(req.params.id, req);
  return success(res, "Shift closing approved", doc);
}));

r.get("/packing", checkPermission("packing.view"), asyncHandler(async (req, res) => {
  const out = await prod.listPackingEntries(req.query);
  return success(res, "Packing entries fetched", out.data, 200, out.meta);
}));
r.post("/packing", checkPermission("packing.create"), asyncHandler(async (req, res) => {
  const doc = await prod.createPackingEntry(req.body, req);
  return success(res, "Packing entry created", doc, 201);
}));
r.post("/packing/:id/post", checkPermission("packing.post"), asyncHandler(async (req, res) => {
  const doc = await prod.approveAndPostPacking(req.params.id, req);
  return success(res, "Packing approved & finished stock updated", doc);
}));

r.get("/dispatch", checkPermission("dispatch.view"), asyncHandler(async (req, res) => {
  const out = await prod.listDispatches(req.query);
  return success(res, "Dispatches fetched", out.data, 200, out.meta);
}));
r.post("/dispatch", checkPermission("dispatch.post"), asyncHandler(async (req, res) => {
  const doc = await prod.createAndPostDispatch(req.body, req);
  return success(res, "Dispatch posted & stock reconciled", doc, 201);
}));

r.get("/reports/export/:type", checkPermission("reports.export"), asyncHandler(async (req, res) => {
  const { type } = req.params;
  let rows = [];
  if (type === "stock-summary") {
    const mats = await RawMaterial.find({ isDeleted: false }).lean();
    rows = mats.map((m) => ({
      Code: m.code, Name: m.name, Category: m.category, Unit: m.unit,
      CurrentStock: m.currentStock, MinStock: m.minStock, ReorderLevel: m.reorderLevel,
      AvgRate: m.avgRate, StockValue: Number((m.currentStock * m.avgRate).toFixed(2)), Rack: m.rackLocation,
    }));
  } else if (type === "orders") {
    const list = await CustomerOrder.find({ isDeleted: false }).populate("soleProduct colour").lean();
    rows = list.map((o) => ({
      OrderNo: o.orderNumber, Customer: o.customerName, SoleProduct: o.soleProduct?.name || "",
      Colour: o.colour?.name || "", OrderedQty: o.qty, ProducedQty: o.producedQty,
      PackedQty: o.packedQty, DispatchedQty: o.dispatchedQty, Status: o.status,
    }));
  } else if (type === "production") {
    const list = await JobCard.find({ isDeleted: false }).populate("machine order").lean();
    rows = list.map((j) => ({
      JobCard: j.jobCardNumber, Order: j.order?.orderNumber || "", Machine: j.machine?.name || "",
      Shift: j.shift, TargetQty: j.targetQty, GoodQty: j.goodQty, RejectQty: j.rejectQty,
      WastageQty: j.wastageQty, Status: j.status,
    }));
  } else if (type === "dispatch") {
    const list = await Dispatch.find({ isDeleted: false }).populate("order").lean();
    rows = list.map((d) => ({
      DispatchNo: d.dispatchNumber, Order: d.order?.orderNumber || "", Customer: d.customerName,
      Qty: d.dispatchedQty, Vehicle: d.vehicleNumber, LR: d.lrNumber, Status: d.status,
    }));
  }
  const wb = xlsx.utils.book_new();
  const ws = xlsx.utils.json_to_sheet(rows);
  xlsx.utils.book_append_sheet(wb, ws, "Report");
  const buf = xlsx.write(wb, { type: "buffer", bookType: "xlsx" });
  res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
  res.setHeader("Content-Disposition", `attachment; filename="HMQ_${type}_report.xlsx"`);
  res.send(buf);
}));

export default r;
