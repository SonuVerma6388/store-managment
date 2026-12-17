import {
  createNewOrder,
  getAllOrders,
  getSingleOrder,
  getLatestOrders,
  changeOrderStatus,
  getEmployeeSalesHistory,
  removeOrder,
  processOrderPayment,
  confirmSale,
} from "../services/orderService.js";

import { asyncHandler } from "../utils/asyncHandler.js";

export const createOrder = asyncHandler(async (req, res) => {
  const order = await createNewOrder(req.body, req.user.id);

  res.status(201).json(order);
});

export const getOrders = asyncHandler(async (req, res) => {
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 10;

  const search = req.query.search || "";
  const payment = req.query.payment || "";
  const status = req.query.status || "";

  const orders = await getAllOrders(page, limit, search, payment, status);

  res.json(orders);
});

export const getOrderById = asyncHandler(async (req, res) => {
  const userId = req.user.role === "cashier" ? req.user.id : null;

  const order = await getSingleOrder(req.params.id, userId);

  res.json(order);
});

export const getRecentOrdersController = asyncHandler(async (req, res) => {
  const orders = await getLatestOrders();

  res.json(orders);
});

export const updateOrderStatusController = asyncHandler(async (req, res) => {
  const order = await changeOrderStatus(req.params.id, req.body.status);

  res.json(order);
});

export const deleteOrderController = asyncHandler(async (req, res) => {
  await removeOrder(req.params.id);

  res.json({
    message: "Order deleted successfully",
  });
});

// Employee Sales History
export const getEmployeeSalesHistoryController = asyncHandler(
  async (req, res) => {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;

    const orders = await getEmployeeSalesHistory(req.user.id, page, limit);

    res.json(orders);
  },
);

// Process Order Payment
export const processOrderPaymentController = asyncHandler(async (req, res) => {
  const result = await processOrderPayment(
    req.params.id,
    req.body,
    req.user.id,
  );

  res.status(200).json({
    message: "Payment processed successfully",
    ...result,
  });
});

// Confirm Sale
export const confirmSaleController = asyncHandler(async (req, res) => {
  const result = await confirmSale(req.params.id, req.user.id);

  res.status(200).json(result);
});
