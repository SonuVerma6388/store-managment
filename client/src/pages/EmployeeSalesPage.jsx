import { useEffect, useState } from "react";
import { FiRefreshCw, FiShoppingBag } from "react-icons/fi";
import api from "../services/api";

const EmployeeSalesPage = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);

  const fetchSales = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get(`/orders/my-sales?page=${page}&limit=10`);

      setOrders(response.data.orders);
      setTotalPages(response.data.totalPages);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load sales history");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSales();
  }, [page]);

  return (
    <div className="min-h-screen bg-gray-950 text-white p-6">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-bold">My Sales</h1>
          <p className="text-gray-400 mt-1">
            View your processed sales and transactions.
          </p>
        </div>

        <button
          onClick={fetchSales}
          disabled={loading}
          className="flex items-center gap-2 px-4 py-2 bg-gray-800 rounded-lg hover:bg-gray-700">
          <FiRefreshCw />
          Refresh
        </button>
      </div>

      {error && (
        <div className="bg-red-900/30 text-red-400 p-4 rounded-lg mb-5">
          {error}
        </div>
      )}

      {loading ? (
        <p className="text-gray-400">Loading sales...</p>
      ) : orders.length === 0 ? (
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-12 text-center">
          <FiShoppingBag className="mx-auto text-4xl text-gray-500 mb-4" />
          <h2 className="text-lg font-semibold">No Sales Found</h2>
          <p className="text-gray-400 mt-2">
            Your completed transactions will appear here.
          </p>
        </div>
      ) : (
        <>
          <div className="overflow-x-auto bg-gray-900 rounded-xl border border-gray-800">
            <table className="w-full text-left">
              <thead className="bg-gray-800 text-gray-300">
                <tr>
                  <th className="p-4">Order Number</th>
                  <th className="p-4">Customer</th>
                  <th className="p-4">Payment</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Total</th>
                  <th className="p-4">Date</th>
                </tr>
              </thead>

              <tbody>
                {orders.map((order) => (
                  <tr
                    key={order.id}
                    className="border-t border-gray-800 hover:bg-gray-800/50">
                    <td className="p-4 font-medium">{order.order_number}</td>

                    <td className="p-4">
                      {order.customer_name || "Walk-in Customer"}
                    </td>

                    <td className="p-4 capitalize">{order.payment_method}</td>

                    <td className="p-4 capitalize">{order.order_status}</td>

                    <td className="p-4 font-semibold">
                      ₹{Number(order.total_amount).toFixed(2)}
                    </td>

                    <td className="p-4 text-gray-400">
                      {new Date(order.created_at).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex justify-between items-center mt-5">
            <button
              disabled={page <= 1}
              onClick={() => setPage((prev) => prev - 1)}
              className="px-4 py-2 bg-gray-800 rounded-lg disabled:opacity-40">
              Previous
            </button>

            <span className="text-gray-400">
              Page {page} of {totalPages}
            </span>

            <button
              disabled={page >= totalPages}
              onClick={() => setPage((prev) => prev + 1)}
              className="px-4 py-2 bg-gray-800 rounded-lg disabled:opacity-40">
              Next
            </button>
          </div>
        </>
      )}
    </div>
  );
};

export default EmployeeSalesPage;
