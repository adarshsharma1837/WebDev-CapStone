import { useEffect, useState } from "react";
import axiosClient from "../api/axiosClient";

const CustomerOrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const { data } = await axiosClient.get("/orders/my-orders");
      setOrders(data.data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to fetch orders");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleCancelOrder = async (orderId) => {
    try {
      await axiosClient.patch(`/orders/${orderId}/cancel`);
      fetchOrders();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to cancel order");
    }
  };

  return (
    <div className="container">
      <h1 style={{ fontSize: "1.6rem", fontWeight: 800, marginBottom: "1rem" }}>My Orders</h1>
      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <p>Loading your order history...</p>
      ) : orders.length === 0 ? (
        <div className="card">You haven&apos;t placed any orders yet.</div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          {orders.map((order) => (
            <div key={order._id} className="card">
              <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: "0.5rem", marginBottom: "0.75rem" }}>
                <div>
                  <strong>{order.orderNumber}</strong>
                  <div style={{ fontSize: "0.82rem", color: "var(--muted)" }}>
                    Placed on {new Date(order.createdAt).toLocaleDateString()} • {order.paymentMethod}
                  </div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                  <span className={`badge badge-${order.status.toLowerCase()}`}>{order.status}</span>
                  <strong>₹{order.totalAmount}</strong>
                </div>
              </div>

              <ul style={{ paddingLeft: "1.2rem", fontSize: "0.9rem", marginBottom: "0.75rem" }}>
                {order.items.map((item, idx) => (
                  <li key={idx}>
                    {item.name} × {item.quantity} (₹{item.price * item.quantity})
                  </li>
                ))}
              </ul>

              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: "0.85rem", color: "var(--muted)" }}>
                <span>Ship to: {order.shippingAddress}</span>
                {order.status === "Pending" && (
                  <button className="btn btn-danger btn-sm" onClick={() => handleCancelOrder(order._id)}>
                    Cancel Order
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default CustomerOrdersPage;
