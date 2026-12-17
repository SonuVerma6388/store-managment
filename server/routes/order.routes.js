import express from "express";

import {
  createOrder,
  getOrders,
  getOrderById,
  getRecentOrdersController,
  updateOrderStatusController,
  deleteOrderController,
  getEmployeeSalesHistoryController,
  processOrderPaymentController,
  confirmSaleController,
} from "../controllers/orderController.js";

import { authenticate, authorizeRoles } from "../middleware/auth.js";

const router = express.Router();

// Admin and cashier can create orders
router.post("/", authenticate, authorizeRoles("admin", "cashier"), createOrder);

// Admin only
router.get("/", authenticate, authorizeRoles("admin"), getOrders);

router.get(
  "/recent",
  authenticate,
  authorizeRoles("admin"),
  getRecentOrdersController,
);

// Employee's own sales history
router.get(
  "/my-sales",
  authenticate,
  authorizeRoles("cashier"),
  getEmployeeSalesHistoryController,
);

// Admin and cashier can access this route.
// Controller will enforce ownership for cashiers.
router.get(
  "/:id",
  authenticate,
  authorizeRoles("admin", "cashier"),
  getOrderById,
);

// Admin only
router.patch(
  "/:id/status",
  authenticate,
  authorizeRoles("admin"),
  updateOrderStatusController,
);

router.delete(
  "/:id",
  authenticate,
  authorizeRoles("admin"),
  deleteOrderController,
);

// Admin and cashier can process payments
router.post(
  "/:id/payments",
  authenticate,
  authorizeRoles("admin", "cashier"),
  processOrderPaymentController,
);

// Confirm Sale
router.post(
  "/:id/confirm",
  authenticate,
  authorizeRoles("admin", "cashier"),
  confirmSaleController,
);

export default router;
