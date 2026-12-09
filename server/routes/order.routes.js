import express from "express";

import {
  createOrder,
  getOrders,
  getOrderById,
  getRecentOrdersController,
  updateOrderStatusController,
  deleteOrderController,
} from "../controllers/orderController.js";

import { authenticate } from "../middleware/auth.js";

const router = express.Router();

// Create order
router.post("/", authenticate, createOrder);

// Get all orders
router.get("/", authenticate, getOrders);

// Recent orders
router.get("/recent", authenticate, getRecentOrdersController);

// Get single order
router.get("/:id", authenticate, getOrderById);

// Update order status
router.patch("/:id/status", authenticate, updateOrderStatusController);

// Delete order
router.delete("/:id", authenticate, deleteOrderController);

export default router;
