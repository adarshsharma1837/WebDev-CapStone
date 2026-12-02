import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axiosClient from "../api/axiosClient";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

const CartCheckoutPage = () => {
  const { user } = useAuth();
  const { cartItems, updateQuantity, removeFromCart, clearCart, cartTotal } = useCart();
  const navigate = useNavigate();

  const [shippingAddress, setShippingAddress] = useState(user?.address || "");
  const [paymentMethod, setPaymentMethod] = useState("Cash on Delivery");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleCheckout = async (e) => {
    e.preventDefault();
    if (!user) {
      navigate("/login");
      return;
    }

    setError("");
    setLoading(true);
    try {
      const payload = {
        items: cartItems.map((item) => ({
          productId: item._id,
          quantity: item.quantity
        })),
        shippingAddress,
        paymentMethod
      };

      await axiosClient.post("/orders", payload);
      clearCart();
      navigate("/my-orders");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to place order");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <h1 style={{ fontSize: "1.6rem", fontWeight: 800, marginBottom: "1rem" }}>Shopping Cart & Checkout</h1>

      {error && <div className="alert alert-error">{error}</div>}

      {cartItems.length === 0 ? (
        <div className="card">
          <p style={{ marginBottom: "1rem" }}>Your shopping cart is currently empty.</p>
          <Link to="/" className="btn btn-primary">
            Browse Marketplace
          </Link>
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(310px, 1fr))", gap: "1.5rem" }}>
          <div className="card table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Price</th>
                  <th>Qty</th>
                  <th>Subtotal</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {cartItems.map((item) => (
                  <tr key={item._id}>
                    <td>
                      <strong>{item.name}</strong>
                    </td>
                    <td>₹{item.price}</td>
                    <td>
                      <input
                        type="number"
                        min="1"
                        max={item.stock}
                        value={item.quantity}
                        onChange={(e) => updateQuantity(item._id, Number(e.target.value))}
                        className="input"
                        style={{ width: "70px" }}
                      />
                    </td>
                    <td>₹{item.price * item.quantity}</td>
                    <td>
                      <button className="btn btn-outline btn-sm" onClick={() => removeFromCart(item._id)}>
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <form onSubmit={handleCheckout} className="card">
            <h2 style={{ fontSize: "1.15rem", fontWeight: 700, marginBottom: "1rem" }}>Order Summary</h2>
            <p style={{ fontSize: "1.25rem", fontWeight: 800, marginBottom: "1rem" }}>
              Total Payable: <span style={{ color: "var(--primary)" }}>₹{cartTotal}</span>
            </p>

            <div className="form-group">
              <label className="form-label">Delivery / Hostel Address</label>
              <textarea
                className="textarea"
                rows="3"
                required
                placeholder="Enter full campus hostel or local delivery address"
                value={shippingAddress}
                onChange={(e) => setShippingAddress(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Payment Method</label>
              <select className="select" value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)}>
                <option value="Cash on Delivery">Cash on Delivery</option>
                <option value="UPI / Campus Wallet">UPI / Campus Wallet</option>
                <option value="Card">Debit / Credit Card</option>
              </select>
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: "100%" }} disabled={loading}>
              {user ? (loading ? "Placing Order..." : "Place Order") : "Login to Checkout"}
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

export default CartCheckoutPage;
