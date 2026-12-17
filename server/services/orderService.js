import crypto from "crypto";

import { withTransaction } from "../config/db.js";

import {
  createOrder,
  createOrderItem,
  getProductById,
  getInventoryForUpdate,
  updateInventory,
  createStockMovement,
  getOrders,
  getOrderById,
  getRecentOrders,
  getEmployeeOrders,
  updateOrderStatus,
  deleteOrder,
  createPayment,
  getOrderForUpdate,
  getTotalPayments,
  updateOrderPaymentStatus,
  getOrderItemsForConfirmation,
  confirmOrderStatus,
} from "../repositories/orderRepository.js";

// Generate Order Number
const generateOrderNumber = () => {
  return "ORD-" + Date.now() + "-" + crypto.randomBytes(3).toString("hex");
};

// Process Payment for an Order
export const processOrderPayment = async (orderId, data, userId) => {
  return await withTransaction(async (client) => {
    const amount = Number(data.amount);

    if (!Number.isFinite(amount) || amount <= 0) {
      throw new Error("Payment amount must be greater than zero");
    }

    const order = await getOrderForUpdate(client, orderId);

    if (!order) {
      throw new Error("Order not found");
    }

    if (order.order_status === "cancelled") {
      throw new Error("Cannot process payment for a cancelled order");
    }

    const totalAmount = Number(order.total_amount);
    const alreadyPaid = await getTotalPayments(client, orderId);
    const remaining = Math.max(0, totalAmount - alreadyPaid);

    if (amount > remaining + 0.01) {
      throw new Error("Payment amount exceeds the remaining balance");
    }

    const payment = await createPayment(client, {
      orderId,
      paymentMethod: data.payment_method,
      amount,
      paymentReference: data.payment_reference,
      receivedBy: userId,
      notes: data.notes,
    });

    const newPaidAmount = alreadyPaid + amount;

    let paymentStatus = "partial";

    if (newPaidAmount >= totalAmount - 0.01) {
      paymentStatus = "paid";
    }

    const orderPaymentMethod =
      alreadyPaid > 0 && order.payment_method !== data.payment_method
        ? "mixed"
        : data.payment_method;

    await updateOrderPaymentStatus(
      client,
      orderId,
      paymentStatus,
      orderPaymentMethod,
    );

    return {
      payment,
      total_amount: totalAmount,
      paid_amount: newPaidAmount,
      remaining_amount: Math.max(0, totalAmount - newPaidAmount),
      payment_status: paymentStatus,
    };
  });
};

//Create New Order
export const createNewOrder = async (data, userId) => {
  return await withTransaction(async (client) => {
    // Validate items
    if (!Array.isArray(data.items) || data.items.length === 0) {
      throw new Error("Order must contain at least one item");
    }

    let subtotal = 0;
    let taxAmount = 0;

    const discountAmount = Number(data.discount_amount || 0);

    if (!Number.isFinite(discountAmount) || discountAmount < 0) {
      throw new Error("Invalid discount amount");
    }

    const paymentStatus = "pending";
    const orderItems = [];

    // Validate products and calculate totals
    for (const item of data.items) {
      const quantity = Number(item.quantity);

      if (!Number.isInteger(quantity) || quantity <= 0) {
        throw new Error("Quantity must be a positive whole number");
      }

      const product = await getProductById(client, item.product_id);

      if (!product) {
        throw new Error(`Product not found: ${item.product_id}`);
      }

      const inventory = await getInventoryForUpdate(client, item.product_id);

      if (!inventory) {
        throw new Error(`Inventory not found for ${product.name}`);
      }

      if (Number(inventory.quantity) < quantity) {
        throw new Error(`Insufficient stock for ${product.name}`);
      }

      const itemSubtotal = Number(product.selling_price) * quantity;

      const itemTax = (itemSubtotal * Number(product.tax_percent || 0)) / 100;

      subtotal += itemSubtotal;
      taxAmount += itemTax;

      orderItems.push({
        product,
        inventory,
        quantity,
        subtotal: itemSubtotal,
        tax: itemTax,
      });
    }

    const totalAmount = subtotal + taxAmount - discountAmount;

    if (totalAmount < 0) {
      throw new Error("Discount cannot exceed the order amount");
    }

    // Create Order
    const order = await createOrder(client, {
      orderNumber: generateOrderNumber(),
      customerId: data.customer_id || null,
      createdBy: userId,
      subtotal,
      taxAmount,
      discountAmount,
      totalAmount,
      paymentMethod: data.payment_method,
      paymentStatus,
    });

    // Save Order Items
    for (const item of orderItems) {
      await createOrderItem(client, {
        orderId: order.id,
        productId: item.product.id,
        quantity: item.quantity,
        unitPrice: item.product.selling_price,
        taxPercent: item.product.tax_percent,
        subtotal: item.subtotal,
      });
    }

    // No inventory deduction here.
    // Inventory will be deducted during sale confirmation.

    return {
      order: {
        id: order.id,
        order_number: order.order_number,
        total_amount: Number(order.total_amount),
        payment_method: order.payment_method,
        payment_status: order.payment_status,
        order_status: order.order_status,
        created_at: order.created_at,
      },

      summary: {
        subtotal,
        tax_amount: taxAmount,
        discount_amount: discountAmount,
        total_amount: totalAmount,
        total_items: orderItems.length,
      },

      items: orderItems.map((item) => ({
        product_id: item.product.id,
        product_name: item.product.name,
        sku: item.product.sku,
        quantity: item.quantity,
        unit_price: Number(item.product.selling_price),
        subtotal: item.subtotal,
        tax: item.tax,
      })),
    };
  });
};

// Get All Orders
export const getAllOrders = async (page, limit, search, payment, status) => {
  return await getOrders(page, limit, search, payment, status);
};

// Get Single Order

export const getSingleOrder = async (id, userId = null) => {
  const order = await getOrderById(id, userId);

  if (!order) {
    throw new Error("Order not found");
  }

  return order;
};

export const getLatestOrders = async () => {
  return await getRecentOrders();
};

// Update Status
export const changeOrderStatus = async (id, status) => {
  const order = await updateOrderStatus(id, status);

  if (!order) {
    throw new Error("Order not found");
  }

  return order;
};

// Delete Order
export const removeOrder = async (id) => {
  const order = await deleteOrder(id);

  if (!order) {
    throw new Error("Order not found");
  }

  return order;
};

// Get Employee Sales History
export const getEmployeeSalesHistory = async (userId, page = 1, limit = 10) => {
  return await getEmployeeOrders(userId, page, limit);
};

// Confirm Sale and Deduct Inventory
export const confirmSale = async (orderId, userId) => {
  return await withTransaction(async (client) => {
    // Lock order to prevent duplicate confirmation
    const order = await getOrderForUpdate(client, orderId);

    if (!order) {
      throw new Error("Order not found");
    }

    if (order.order_status === "completed") {
      throw new Error("Sale has already been confirmed");
    }

    if (order.order_status === "cancelled") {
      throw new Error("Cancelled order cannot be confirmed");
    }

    // Calculate payment status
    const totalAmount = Number(order.total_amount);
    const totalPaid = await getTotalPayments(client, orderId);

    let paymentStatus = "pending";

    if (totalPaid >= totalAmount - 0.01) {
      paymentStatus = "paid";
    } else if (totalPaid > 0) {
      paymentStatus = "partial";
    }

    // Get order items
    const items = await getOrderItemsForConfirmation(client, orderId);

    if (!items.length) {
      throw new Error("Order has no items");
    }

    // Validate and deduct inventory
    for (const item of items) {
      const inventory = await getInventoryForUpdate(client, item.product_id);

      if (!inventory) {
        throw new Error(`Inventory not found for ${item.product_name}`);
      }

      const previousStock = Number(inventory.quantity);
      const quantity = Number(item.quantity);

      if (previousStock < quantity) {
        throw new Error(`Insufficient stock for ${item.product_name}`);
      }

      const newStock = previousStock - quantity;

      await updateInventory(client, item.product_id, newStock);

      await createStockMovement(client, {
        productId: item.product_id,
        quantity,
        previousStock,
        newStock,
        userId,
        orderId,
      });
    }

    // Update payment status
    await updateOrderPaymentStatus(client, orderId, paymentStatus);

    // Mark sale completed
    const confirmedOrder = await confirmOrderStatus(client, orderId);

    if (!confirmedOrder) {
      throw new Error("Unable to confirm sale");
    }

    return {
      message: "Sale confirmed successfully",
      order: {
        ...confirmedOrder,
        payment_status: paymentStatus,
      },
      total_amount: totalAmount,
      paid_amount: totalPaid,
      remaining_amount: Math.max(0, totalAmount - totalPaid),
      inventory_deducted: true,
    };
  });
};
