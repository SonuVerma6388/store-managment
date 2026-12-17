const ReceiptModal = ({ receipt, onClose }) => {
  if (!receipt?.order || !receipt?.summary || !receipt?.items) {
    console.error("Invalid receipt data:", receipt);

    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
        <div className="w-full max-w-xl my-6 bg-slate-900 border border-cyan-500 rounded-2xl p-6 text-white">
          <h2 className="text-xl font-bold text-red-400">
            Receipt Data Missing
          </h2>
          <p className="text-slate-300 mt-3">
            Unable to display receipt information.
          </p>
          <button
            onClick={onClose}
            className="mt-5 w-full bg-slate-700 text-white py-3 rounded-xl">
            Close
          </button>
        </div>
      </div>
    );
  }

  const { order, summary, items, paymentDetails } = receipt;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="receipt-paper w-full max-w-xl my-6 bg-slate-900 border border-cyan-500 rounded-2xl p-6 text-white">
        <div className="text-center">
          <h2 className="text-3xl font-bold text-cyan-400">NEXORA ERP</h2>
          <p className="text-slate-400">Sales Invoice</p>
        </div>

        <div className="mt-6 space-y-2 text-white">
          <p>
            <strong>Invoice:</strong> {order.order_number}
          </p>
          <p>
            <strong>Date:</strong>{" "}
            {order.created_at
              ? new Date(order.created_at).toLocaleDateString("en-IN", {
                  day: "2-digit",
                  month: "long",
                  year: "numeric",
                })
              : "N/A"}
          </p>

          <p>
            <strong>Time:</strong>{" "}
            {order.created_at
              ? new Date(order.created_at).toLocaleTimeString("en-IN", {
                  hour: "2-digit",
                  minute: "2-digit",
                  second: "2-digit",
                })
              : "N/A"}
          </p>
          <p>
            <strong>Payment Method:</strong> {order.payment_method}
          </p>
          <p>
            <strong>Payment Status:</strong> {order.payment_status}
          </p>
          <p>
            <strong>Order Status:</strong> {order.order_status}
          </p>
          <p>
            <strong>Amount Paid:</strong> ₹
            {Number(paymentDetails?.paidAmount || 0).toLocaleString("en-IN")}
          </p>
          <p>
            <strong>Outstanding:</strong> ₹
            {Number(paymentDetails?.remainingAmount || 0).toLocaleString(
              "en-IN",
            )}
          </p>
        </div>

        <div className="mt-6">
          <h3 className="text-lg font-semibold text-white mb-4">Items</h3>

          <div className="space-y-3">
            {items.map((item, index) => (
              <div
                key={item.product_id || index}
                className="flex justify-between border-b border-slate-700 pb-2 gap-4">
                <div>
                  <p className="text-white">{item.product_name}</p>
                  <p className="text-sm text-slate-400">
                    SKU: {item.sku || "—"} | Qty: {item.quantity}
                  </p>
                </div>

                <p className="text-white">
                  ₹{Number(item.subtotal || 0).toLocaleString("en-IN")}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-6 border-t border-slate-700 pt-4 space-y-2">
          <div className="flex justify-between text-slate-300">
            <span>Subtotal</span>
            <span>
              ₹{Number(summary.subtotal || 0).toLocaleString("en-IN")}
            </span>
          </div>

          <div className="flex justify-between text-slate-300">
            <span>Tax</span>
            <span>
              ₹{Number(summary.tax_amount || 0).toLocaleString("en-IN")}
            </span>
          </div>

          <div className="flex justify-between text-slate-300">
            <span>Discount</span>
            <span>
              ₹{Number(summary.discount_amount || 0).toLocaleString("en-IN")}
            </span>
          </div>

          <div className="flex justify-between text-xl font-bold text-cyan-400 pt-3">
            <span>Total</span>
            <span>
              ₹{Number(summary.total_amount || 0).toLocaleString("en-IN")}
            </span>
          </div>
        </div>

        <div className="no-print flex gap-4 mt-8">
          <button
            onClick={handlePrint}
            className="flex-1 bg-cyan-500 text-black font-semibold py-3 rounded-xl">
            Print Invoice
          </button>

          <button
            onClick={onClose}
            className="flex-1 bg-slate-800 text-white py-3 rounded-xl">
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default ReceiptModal;
