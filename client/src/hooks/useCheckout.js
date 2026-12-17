import api from "../services/api";

const useCheckout = () => {
  // Create Order
  const checkout = async ({
    cart,
    customerId,
    paymentMethod,
    discountAmount,
  }) => {
    const payload = {
      customer_id: customerId || null,
      payment_method: paymentMethod || "credit",
      discount_amount: Number(discountAmount || 0),

      items: cart.map((item) => ({
        product_id: item.id,
        quantity: item.quantity,
      })),
    };

    const response = await api.post("/orders", payload);

    return response.data;
  };

  // Process Payment
  const processPayment = async (orderId, paymentData) => {
    const response = await api.post(`/orders/${orderId}/payments`, {
      payment_method: paymentData.paymentMethod,
      amount: Number(paymentData.amount),
      payment_reference: paymentData.paymentReference || "",
      notes: paymentData.notes || "",
    });

    return response.data;
  };

  // Confirm Sale
  const confirmSale = async (orderId) => {
    const response = await api.post(`/orders/${orderId}/confirm`);

    return response.data;
  };

  return {
    checkout,
    processPayment,
    confirmSale,
  };
};

export default useCheckout;
