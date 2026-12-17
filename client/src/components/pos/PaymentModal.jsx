import { useEffect, useState } from "react";
import GlassCard from "../ui/GlassCard";

const PaymentModal = ({ totalAmount, onConfirm, onClose, loading }) => {
  const [paymentMethod, setPaymentMethod] = useState("cash");
  const [amount, setAmount] = useState(Number(totalAmount || 0));
  const [paymentReference, setPaymentReference] = useState("");
  const [notes, setNotes] = useState("");

  useEffect(() => {
    setAmount(paymentMethod === "credit" ? 0 : Number(totalAmount || 0));
  }, [paymentMethod, totalAmount]);

  const handleSubmit = (e) => {
    e.preventDefault();

    onConfirm({
      paymentMethod,
      amount: Number(amount),
      paymentReference,
      notes,
    });
  };

  const isCredit = paymentMethod === "credit";
  const validAmount =
    isCredit || (Number(amount) > 0 && Number(amount) <= Number(totalAmount));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <GlassCard className="w-full max-w-lg">
        <h2 className="text-2xl font-bold text-cyan-400">Process Payment</h2>

        <p className="text-slate-400 mt-2">
          Amount Due: ₹{Number(totalAmount).toLocaleString("en-IN")}
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          <div>
            <label className="block text-white mb-2">Payment Method</label>

            <select
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value)}
              className="w-full bg-slate-900 border border-cyan-500/20 rounded-xl px-4 py-3 text-white">
              <option value="cash">Cash</option>
              <option value="upi">UPI</option>
              <option value="card">Card</option>
              <option value="credit">Credit</option>
            </select>
          </div>

          {!isCredit && (
            <div>
              <label className="block text-white mb-2">
                Amount Received (₹)
              </label>

              <input
                type="number"
                min="0.01"
                max={totalAmount}
                step="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full bg-slate-900 border border-cyan-500/20 rounded-xl px-4 py-3 text-white"
                required
              />

              <p className="text-sm text-slate-400 mt-2">
                Remaining: ₹
                {Math.max(
                  0,
                  Number(totalAmount) - Number(amount || 0),
                ).toLocaleString("en-IN")}
              </p>
            </div>
          )}

          {paymentMethod !== "credit" && (
            <div>
              <label className="block text-white mb-2">
                Transaction Reference (Optional)
              </label>

              <input
                type="text"
                value={paymentReference}
                onChange={(e) => setPaymentReference(e.target.value)}
                placeholder="Enter UPI / transaction reference"
                className="w-full bg-slate-900 border border-cyan-500/20 rounded-xl px-4 py-3 text-white"
              />
            </div>
          )}

          <div>
            <label className="block text-white mb-2">Notes (Optional)</label>

            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={2}
              placeholder="Payment notes..."
              className="w-full bg-slate-900 border border-cyan-500/20 rounded-xl px-4 py-3 text-white"
            />
          </div>

          <div className="flex gap-4 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="flex-1 bg-slate-800 text-white py-3 rounded-xl disabled:opacity-50">
              Back
            </button>

            <button
              type="submit"
              disabled={loading || !validAmount}
              className="flex-1 bg-cyan-500 hover:bg-cyan-400 text-black font-bold py-3 rounded-xl disabled:opacity-50">
              {loading ? "Processing..." : "Confirm Sale"}
            </button>
          </div>
        </form>
      </GlassCard>
    </div>
  );
};

export default PaymentModal;
