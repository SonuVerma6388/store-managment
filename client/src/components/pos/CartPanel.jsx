import { useState } from "react";
import GlassCard from "../ui/GlassCard";
import CartItem from "./CartItem";
import CustomerSelector from "./CustomerSelector";

const CartPanel = ({
  cart,
  subtotal,
  onUpdateQuantity,
  onRemove,
  onCheckout,
  loading,
}) => {
  const [customerId, setCustomerId] = useState("");
  const [discountAmount, setDiscountAmount] = useState(0);

  const taxAmount = cart.reduce(
    (sum, item) =>
      sum +
      (Number(item.selling_price) *
        item.quantity *
        Number(item.tax_percent || 0)) /
        100,
    0,
  );

  const total = subtotal + taxAmount - Number(discountAmount || 0);

  const validDiscount =
    Number(discountAmount) >= 0 &&
    Number(discountAmount) <= subtotal + taxAmount;

  return (
    <GlassCard className="sticky top-6">
      <h2 className="text-xl font-semibold text-white mb-6">Cart</h2>

      <CustomerSelector customerId={customerId} setCustomerId={setCustomerId} />

      <div className="space-y-3 mt-5">
        {cart.map((item) => (
          <CartItem
            key={item.id}
            item={item}
            onUpdate={onUpdateQuantity}
            onRemove={onRemove}
          />
        ))}

        {cart.length === 0 && (
          <p className="text-slate-400 text-center py-6">Your cart is empty.</p>
        )}
      </div>

      <div className="mt-6 pt-4 border-t border-cyan-500/20 space-y-4">
        <div>
          <label className="block text-white mb-2">Discount Amount (₹)</label>

          <input
            type="number"
            min="0"
            max={subtotal + taxAmount}
            step="0.01"
            value={discountAmount}
            onChange={(e) => setDiscountAmount(e.target.value)}
            className="w-full bg-slate-900 border border-cyan-500/20 rounded-xl px-4 py-3 text-white"
          />
        </div>

        <div className="flex justify-between text-slate-300">
          <span>Subtotal</span>
          <span>₹{subtotal.toLocaleString("en-IN")}</span>
        </div>

        <div className="flex justify-between text-slate-300">
          <span>Tax</span>
          <span>₹{taxAmount.toLocaleString("en-IN")}</span>
        </div>

        <div className="flex justify-between text-slate-300">
          <span>Discount</span>
          <span>-₹{Number(discountAmount || 0).toLocaleString("en-IN")}</span>
        </div>

        <div className="flex justify-between text-xl font-bold text-cyan-400 pt-3 border-t border-slate-700">
          <span>Total</span>
          <span>₹{total.toLocaleString("en-IN")}</span>
        </div>

        <button
          onClick={() => onCheckout(customerId, Number(discountAmount || 0))}
          disabled={cart.length === 0 || loading || !validDiscount || total < 0}
          className="w-full bg-cyan-500 hover:bg-cyan-400 text-black font-bold py-3 rounded-xl disabled:opacity-50">
          {loading ? "Creating Order..." : "Proceed to Payment"}
        </button>
      </div>
    </GlassCard>
  );
};

export default CartPanel;
