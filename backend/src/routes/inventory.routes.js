import { Router } from "express";
import multer from "multer";
import * as inv from "../services/inventory.service.js";
import { checkPermission } from "../middlewares/rbac.middleware.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { success } from "../utils/ApiResponse.js";

const upload = multer({ dest: "uploads/" });
const r = Router();

r.get("/raw-materials", checkPermission("raw-materials.view"), asyncHandler(async (req, res) => {
  const out = await inv.listRawMaterials(req.query);
  return success(res, "Raw materials fetched", out.data, 200, out.meta);
}));
r.post("/raw-materials", checkPermission("raw-materials.create"), asyncHandler(async (req, res) => {
  const doc = await inv.createRawMaterial(req.body, req);
  return success(res, "Raw material created", doc, 201);
}));
r.put("/raw-materials/:id", checkPermission("raw-materials.edit"), asyncHandler(async (req, res) => {
  const doc = await inv.updateRawMaterial(req.params.id, req.body, req);
  return success(res, "Raw material updated", doc);
}));
r.delete("/raw-materials/:id", checkPermission("raw-materials.delete"), asyncHandler(async (req, res) => {
  await inv.deleteRawMaterial(req.params.id, req);
  return success(res, "Raw material deleted");
}));
r.post("/raw-materials/import", checkPermission("raw-materials.import"), upload.single("file"), asyncHandler(async (req, res) => {
  const summary = await inv.importRawMaterials(req.file, req);
  return success(res, "Raw materials imported", summary);
}));

r.get("/suppliers", checkPermission("suppliers.view"), asyncHandler(async (req, res) => {
  const out = await inv.listSuppliers(req.query);
  return success(res, "Suppliers fetched", out.data, 200, out.meta);
}));
r.post("/suppliers", checkPermission("suppliers.create"), asyncHandler(async (req, res) => {
  const doc = await inv.createSupplier(req.body, req);
  return success(res, "Supplier created", doc, 201);
}));
r.put("/suppliers/:id", checkPermission("suppliers.edit"), asyncHandler(async (req, res) => {
  const doc = await inv.updateSupplier(req.params.id, req.body, req);
  return success(res, "Supplier updated", doc);
}));
r.delete("/suppliers/:id", checkPermission("suppliers.delete"), asyncHandler(async (req, res) => {
  await inv.deleteSupplier(req.params.id, req);
  return success(res, "Supplier deleted");
}));

r.get("/purchase-orders", checkPermission("purchase-orders.view"), asyncHandler(async (req, res) => {
  const out = await inv.listPurchaseOrders(req.query);
  return success(res, "Purchase orders fetched", out.data, 200, out.meta);
}));
r.post("/purchase-orders", checkPermission("purchase-orders.create"), asyncHandler(async (req, res) => {
  const doc = await inv.createPurchaseOrder(req.body, req);
  return success(res, "Purchase order created", doc, 201);
}));
r.post("/purchase-orders/:id/approve", checkPermission("purchase-orders.approve"), asyncHandler(async (req, res) => {
  const doc = await inv.approvePurchaseOrder(req.params.id, req);
  return success(res, "Purchase order approved", doc);
}));

r.get("/stock-in", checkPermission("stock-in.view"), asyncHandler(async (req, res) => {
  const out = await inv.listStockIns(req.query);
  return success(res, "Stock In records fetched", out.data, 200, out.meta);
}));
r.post("/stock-in", checkPermission("stock-in.create"), asyncHandler(async (req, res) => {
  const doc = await inv.createStockIn(req.body, req);
  return success(res, "Stock In entry saved", doc, 201);
}));
r.post("/stock-in/:id/submit", checkPermission("stock-in.submit"), asyncHandler(async (req, res) => {
  const doc = await inv.transitionStockIn(req.params.id, "submit", req);
  return success(res, "Stock In submitted for approval", doc);
}));
r.post("/stock-in/:id/approve", checkPermission("stock-in.approve"), asyncHandler(async (req, res) => {
  const doc = await inv.transitionStockIn(req.params.id, "approve", req);
  return success(res, "Stock In approved", doc);
}));
r.post("/stock-in/:id/post", checkPermission("stock-in.post"), asyncHandler(async (req, res) => {
  const doc = await inv.transitionStockIn(req.params.id, "post", req);
  return success(res, "Stock In posted & inventory updated", doc);
}));
r.post("/stock-in/:id/reverse", checkPermission("stock-in.cancel"), asyncHandler(async (req, res) => {
  const doc = await inv.transitionStockIn(req.params.id, "reverse", req);
  return success(res, "Stock In reversed", doc);
}));

r.get("/stock-out", checkPermission("stock-out.view"), asyncHandler(async (req, res) => {
  const out = await inv.listStockOuts(req.query);
  return success(res, "Stock Out records fetched", out.data, 200, out.meta);
}));
r.post("/stock-out", checkPermission("stock-out.post"), asyncHandler(async (req, res) => {
  const doc = await inv.createAndPostStockOut(req.body, req);
  return success(res, "Material issued against Job Card", doc, 201);
}));
r.post("/stock-out/:id/return", checkPermission("stock-out.post"), asyncHandler(async (req, res) => {
  const doc = await inv.returnUnusedMaterial(req.params.id, req.body, req);
  return success(res, "Unused material returned to store", doc);
}));

r.get("/stock-ledger", checkPermission("stock-ledger.view"), asyncHandler(async (req, res) => {
  const out = await inv.listStockLedger(req.query);
  return success(res, "Stock ledger fetched", out.data, 200, out.meta);
}));
r.post("/stock-adjustments", checkPermission("stock-ledger.post"), asyncHandler(async (req, res) => {
  const doc = await inv.createStockAdjustment(req.body, req);
  return success(res, "Physical stock adjustment posted", doc, 201);
}));

export default r;
