import { useState } from "react";
import ProductSearch from "../components/pos/ProductSearch";
import ProductGrid from "../components/pos/ProductGrid";
import CartPanel from "../components/pos/CartPanel";
import usePOSProducts from "../hooks/usePOSProducts";
import usePOS from "../hooks/usePOS";
import useCheckout from "../hooks/useCheckout";
import ReceiptModal from "../components/pos/ReceiptModal";
import PaymentModal from "../components/pos/PaymentModal";

const POSPage = () => {
  const { products } = usePOSProducts();
  const { checkout, processPayment, confirmSale } = useCheckout();

  const [search, setSearch] = useState("");
  const [receipt, setReceipt] = useState(null);
  const [showPayment, setShowPayment] = useState(false);
  const [currentOrder, setCurrentOrder] = useState(null);
  const [loading, setLoading] = useState(false);
  const [checkoutDetails, setCheckoutDetails] = useState(null);

  const filteredProducts = products.filter(
    (product) =>
      product.name.toLowerCase().includes(search.toLowerCase()) ||
      product.sku.toLowerCase().includes(search.toLowerCase()),
  );

  const {
    cart,
    addToCart,
    removeFromCart,
    updateQuantity,
    subtotal,
    clearCart,
  } = usePOS();

  // Create Order and Open Payment Modal
  const handleCheckout = async (customerId, discountAmount) => {
    try {
      setLoading(true);

      const order = await checkout({
        cart,
        customerId,
        discountAmount,
      });
      console.log("CREATE ORDER RESPONSE:", order);

      setCurrentOrder(order);
      setCheckoutDetails({ customerId });
      setShowPayment(true);
    } catch (error) {
      console.error(error);
      alert(error.response?.data?.message || "Failed to create order");
    } finally {
      setLoading(false);
    }
  };
  // Process Payment and Confirm Sale
  const handlePayment = async (paymentData) => {
    if (!currentOrder) return;

    try {
      setLoading(true);

      if (paymentData.paymentMethod !== "credit") {
        if (Number(paymentData.amount) > 0) {
          await processPayment(currentOrder.order.id, paymentData);
        }
      }

      const confirmedSale = await confirmSale(currentOrder.order.id);
      console.log("CONFIRMED SALE RESPONSE:", confirmedSale);
      console.log("CURRENT ORDER:", currentOrder);

      console.log(
        "FULL RECEIPT DATA:",
        JSON.stringify(
          {
            currentOrder,
            confirmedSale,
          },
          null,
          2,
        ),
      );
      const receiptData = {
        order: confirmedSale.order,
        summary: currentOrder.summary,
        items: currentOrder.items,
        paymentDetails: {
          paidAmount: confirmedSale.paid_amount,
          remainingAmount: confirmedSale.remaining_amount,
        },
      };

      console.log("FINAL RECEIPT:", receiptData);

      setReceipt(receiptData);

      clearCart();
      setCurrentOrder(null);
      setCheckoutDetails(null);
      setShowPayment(false);
    } catch (error) {
      console.error(error);
      alert(
        error.response?.data?.message ||
          "Payment or sale confirmation failed. Please retry.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2">
          <ProductSearch search={search} setSearch={setSearch} />

          <div className="mt-6">
            <ProductGrid products={filteredProducts} onAddToCart={addToCart} />
          </div>
        </div>

        <div>
          <CartPanel
            cart={cart}
            subtotal={subtotal}
            onUpdateQuantity={updateQuantity}
            onRemove={removeFromCart}
            onCheckout={handleCheckout}
            loading={loading}
          />
        </div>
      </div>

      {showPayment && currentOrder && (
        <PaymentModal
          totalAmount={currentOrder.summary.total_amount}
          onConfirm={handlePayment}
          onClose={() => {
            if (!loading) {
              setShowPayment(false);
            }
          }}
          loading={loading}
        />
      )}

      {receipt && (
        <ReceiptModal receipt={receipt} onClose={() => setReceipt(null)} />
      )}
    </>
  );
};

export default POSPage;
