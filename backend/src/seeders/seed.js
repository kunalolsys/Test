import Permission from "../models/Permission.model.js";
import Role from "../models/Role.model.js";
import User from "../models/User.model.js";
import SystemSetting from "../models/SystemSetting.model.js";
import RawMaterial from "../models/RawMaterial.model.js";
import Supplier from "../models/Supplier.model.js";
import Machine from "../models/Machine.model.js";
import SoleProduct from "../models/SoleProduct.model.js";
import Colour from "../models/Colour.model.js";
import DieMould from "../models/DieMould.model.js";
import CustomerOrder from "../models/CustomerOrder.model.js";
import { PERMISSIONS, ROLE_PRESETS } from "../constants/permissions.js";
import { hashPassword } from "../utils/password.js";
import { env } from "../config/env.js";
import logger from "../utils/logger.js";

export async function seedHmqSystem() {
  await Permission.bulkWrite(
    PERMISSIONS.map((name) => ({
      updateOne: { filter: { name }, update: { $setOnInsert: { name, isDeleted: false } }, upsert: true },
    })),
  );

  const allPerms = await Permission.find({ isDeleted: false }).select("_id name").lean();
  const permMap = new Map(allPerms.map((p) => [p.name, p._id]));

  for (const [roleName, permNames] of Object.entries(ROLE_PRESETS)) {
    const permIds = permNames.map((n) => permMap.get(n)).filter(Boolean);
    const existing = await Role.findOne({ name: roleName, isDeleted: false });
    if (!existing) {
      await Role.create({ name: roleName, permissions: permIds });
      logger.info(`[Seeder] Created Role: ${roleName}`);
    } else if (roleName === "Admin/Owner") {
      existing.permissions = allPerms.map((p) => p._id);
      await existing.save();
    }
  }

  const adminRole = await Role.findOne({ name: "Admin/Owner", isDeleted: false });
  const email = (env.SUPER_ADMIN_EMAIL || "admin@hmqshoes.com").toLowerCase();
  let adminUser = await User.findOne({ email, isDeleted: false });
  if (!adminUser && adminRole) {
    adminUser = await User.create({
      employeeCode: "HMQ-001",
      role: adminRole._id,
      fullName: env.SUPER_ADMIN_NAME || "HMQ Owner Admin",
      email,
      department: "Management",
      shift: "General",
      password: await hashPassword(env.SUPER_ADMIN_PASSWORD || "Admin@12345"),
      isActive: true,
    });
    logger.info(`[Seeder] Created Admin User: ${email}`);
  }

  const settingExists = await SystemSetting.findOne({ key: "HMQ_FACTORY_RULES" });
  if (!settingExists) {
    await SystemSetting.create({
      key: "HMQ_FACTORY_RULES",
      allowGrnWithoutPo: true,
      valuationMethod: "WEIGHTED_AVG",
      reserveStockOnOrderApproval: false,
      trackDieAsStockItem: false,
      requireDispatchApproval: false,
      requireAdjustmentApproval: true,
      unitConversions: [
        { fromUnit: "bag", toUnit: "KG", factor: 25, approvedByOwner: true },
        { fromUnit: "drum", toUnit: "KG", factor: 200, approvedByOwner: true },
      ],
      shifts: [
        { name: "Day", startTime: "08:00", endTime: "20:00", closingCutoffMinutes: 30, closingsPerShift: 2 },
        { name: "Night", startTime: "20:00", endTime: "08:00", closingCutoffMinutes: 30, closingsPerShift: 1 },
      ],
    });
  }

  const rmCount = await RawMaterial.countDocuments({ isDeleted: false });
  if (rmCount === 0 && adminUser) {
    const sup = await Supplier.create({
      code: "SUP-26-0001",
      name: "Apex Polymers & EVA India Pvt Ltd",
      contactPerson: "Rajesh Bansal",
      phone: "9811223344",
      city: "Bahadurgarh",
      state: "Haryana",
      gstNumber: "06AABCA1234F1Z5",
      createdBy: adminUser._id,
    });

    const eva = await RawMaterial.create({
      code: "RM-EVA-01",
      name: "High-Density EVA Granules (Grade A)",
      category: "EVA compound",
      unit: "KG",
      minStock: 500,
      reorderLevel: 1200,
      maxStock: 5000,
      currentStock: 2450,
      avgRate: 142,
      defaultSupplier: sup._id,
      rackLocation: "RACK-A1",
      createdBy: adminUser._id,
    });

    const rubber = await RawMaterial.create({
      code: "RM-RUB-02",
      name: "TPR / Synthetic Rubber Compound",
      category: "rubber compound",
      unit: "KG",
      minStock: 400,
      reorderLevel: 900,
      maxStock: 4000,
      currentStock: 780,
      avgRate: 168,
      defaultSupplier: sup._id,
      rackLocation: "RACK-A2",
      createdBy: adminUser._id,
    });

    const pigment = await RawMaterial.create({
      code: "RM-PIG-03",
      name: "Jet Black Masterbatch Pigment",
      category: "pigment/colour",
      unit: "KG",
      minStock: 100,
      reorderLevel: 250,
      maxStock: 1000,
      currentStock: 85,
      avgRate: 310,
      defaultSupplier: sup._id,
      rackLocation: "RACK-B1",
      createdBy: adminUser._id,
    });

    const m1 = await Machine.create({
      code: "MCH-EVA-01",
      name: "EVA Rotary Injection Machine #1",
      machineType: "EVA 24-Station Rotary",
      capacityPerShift: 1200,
      capacityUnit: "Pairs",
      stations: 24,
      createdBy: adminUser._id,
    });

    const cBlack = await Colour.create({
      code: "CLR-BLK",
      name: "Jet Black",
      hexCode: "#111827",
      createdBy: adminUser._id,
    });

    const sole = await SoleProduct.create({
      code: "SOL-RUN-101",
      name: "AeroLight EVA Runner Sole",
      soleType: "EVA Phylon",
      sizeRange: "6-10",
      finishedStock: 350,
      bom: [
        { material: eva._id, qtyPerPair: 0.28 },
        { material: rubber._id, qtyPerPair: 0.08 },
        { material: pigment._id, qtyPerPair: 0.015 },
      ],
      createdBy: adminUser._id,
    });

    await DieMould.create({
      code: "DIE-101-A",
      name: "AeroLight Runner Aluminium Mould Set",
      compatibleProduct: sole._id,
      compatibleColours: [cBlack._id],
      compatibleMachines: [m1._id],
      cavityCount: 2,
      sizeLabel: "6-10 Assorted",
      createdBy: adminUser._id,
    });

    await CustomerOrder.create({
      orderNumber: "ORD-26-0001",
      customerName: "Relaxo / Campus Footwear Vendor Hub",
      customerContact: "9876543210",
      soleProduct: sole._id,
      colour: cBlack._id,
      size: "6-10",
      qty: 1000,
      deliveryDate: new Date(Date.now() + 5 * 86400000),
      priority: "High",
      status: "Submitted",
      remarks: "Urgent dispatch batch for North India unit",
      createdBy: adminUser._id,
    });

    logger.info("[Seeder] Seeded HMQ Shoes Venture demo masters, BOM, and initial order.");
  }
}

if (process.argv[1]?.endsWith("seed.js")) {
  import("../config/db.js").then(async ({ connectDB, disconnectDB }) => {
    await connectDB();
    await seedHmqSystem();
    await disconnectDB();
    process.exit(0);
  });
}
