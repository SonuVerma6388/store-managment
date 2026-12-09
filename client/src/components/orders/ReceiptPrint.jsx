const ReceiptPrint = ({ order }) => {
  if (!order) return null;

  const formatDate = (date) =>
    new Date(date).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });

  const money = (value) => `₹${Number(value || 0).toFixed(2)}`;

  return (
    <div className="receipt-print">
      <div className="receipt-header">
        <h2>NEXORA</h2>
        <p>SMART RETAIL MANAGEMENT</p>
        <p>Thank you for shopping with us!</p>
      </div>

      <div className="receipt-divider" />

      <div className="receipt-info">
        <p>
          <strong>Order:</strong> {order.order_number}
        </p>
        <p>
          <strong>Date:</strong> {formatDate(order.created_at)}
        </p>
        <p>
          <strong>Customer:</strong> {order.customer_name || "Walk-in Customer"}
        </p>
        <p>
          <strong>Cashier:</strong> {order.cashier_name || "N/A"}
        </p>
      </div>

      <div className="receipt-divider" />

      <table className="receipt-items">
        <thead>
          <tr>
            <th>Item</th>
            <th>Qty</th>
            <th>Price</th>
            <th>Total</th>
          </tr>
        </thead>

        <tbody>
          {order.items?.map((item) => (
            <tr key={item.id}>
              <td>{item.product_name}</td>
              <td>{item.quantity}</td>
              <td>{money(item.unit_price)}</td>
              <td>{money(item.subtotal)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="receipt-divider" />

      <div className="receipt-totals">
        <p>
          <span>Subtotal</span>
          <span>{money(order.subtotal)}</span>
        </p>
        <p>
          <span>Tax</span>
          <span>{money(order.tax_amount)}</span>
        </p>
        <p>
          <span>Discount</span>
          <span>{money(order.discount_amount)}</span>
        </p>
        <h3>
          <span>Grand Total</span>
          <span>{money(order.total_amount)}</span>
        </h3>
      </div>

      <div className="receipt-divider" />

      <div className="receipt-footer">
        <p>Payment: {order.payment_method}</p>
        <p>Status: {order.payment_status}</p>
        <h4>THANK YOU!</h4>
        <p>Visit us again.</p>
      </div>
    </div>
  );
};

export default ReceiptPrint;
