import { useEffect, useState } from "react";
import axiosClient from "../api/axiosClient";
import { useAuth } from "../context/AuthContext";

const emptyForm = {
  name: "",
  description: "",
  price: "",
  category: "Electronics",
  stock: 1,
  imageUrl: ""
};

const SellerDashboardPage = () => {
  const { user } = useAuth();
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadSellerData = async () => {
    try {
      const [prodRes, orderRes] = await Promise.all([
        axiosClient.get("/products/seller/my-products"),
        axiosClient.get("/orders/seller-orders")
      ]);
      setProducts(prodRes.data.data);
      setOrders(orderRes.data.data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load seller workspace");
    }
  };

  useEffect(() => {
    loadSellerData();
  }, []);

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    try {
      if (editingId) {
        await axiosClient.put(`/products/${editingId}`, form);
        setMessage("Product updated successfully.");
      } else {
        await axiosClient.post("/products", form);
        setMessage("Product published successfully.");
      }
      setForm(emptyForm);
      setEditingId(null);
      loadSellerData();
    } catch (err) {
      setError(err.response?.data?.message || "Error saving product");
    }
  };

  const handleEdit = (prod) => {
    setEditingId(prod._id);
    setForm({
      name: prod.name,
      description: prod.description,
      price: prod.price,
      category: prod.category,
      stock: prod.stock,
      imageUrl: prod.imageUrl
    });
  };

  const handleDelete = async (id) => {
    try {
      await axiosClient.delete(`/products/${id}`);
      setMessage("Product deleted.");
      loadSellerData();
    } catch (err) {
      setError(err.response?.data?.message || "Error deleting product");
    }
  };

  const handleStatusChange = async (orderId, status) => {
    try {
      await axiosClient.patch(`/orders/${orderId}/status`, { status });
      setMessage(`Order marked as ${status}.`);
      loadSellerData();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update order status");
    }
  };

  return (
    <div className="container">
      <h1 style={{ fontSize: "1.6rem", fontWeight: 800, marginBottom: "0.75rem" }}>Seller Dashboard</h1>

      {!user?.isApproved && (
        <div className="alert alert-warning">
          Your seller account is currently <strong>pending Administrator approval</strong>. You will be able to publish listings once approved.
        </div>
      )}

      {message && <div className="alert alert-success">{message}</div>}
      {error && <div className="alert alert-error">{error}</div>}

      <div className="grid-stats">
        <div className="stat-card">
          <div className="stat-label">Active Listings</div>
          <div className="stat-value">{products.length}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Incoming Orders</div>
          <div className="stat-value">{orders.length}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Verification Status</div>
          <div className="stat-value" style={{ fontSize: "1.1rem", color: user?.isApproved ? "var(--success)" : "var(--warning)" }}>
            {user?.isApproved ? "Verified Vendor" : "Pending Approval"}
          </div>
        </div>
      </div>

      {/* Create / Edit Product Form */}
      <div className="card" style={{ marginBottom: "1.5rem" }}>
        <h2 style={{ fontSize: "1.15rem", fontWeight: 700, marginBottom: "1rem" }}>
          {editingId ? "Edit Product Listing" : "Add New Product"}
        </h2>

        <form onSubmit={handleSaveProduct} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "0.85rem" }}>
          <input
            className="input"
            placeholder="Product Name"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
          <select
            className="select"
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
          >
            <option value="Electronics">Electronics</option>
            <option value="Books">Books</option>
            <option value="Dorm & Living">Dorm & Living</option>
            <option value="Stationery">Stationery</option>
            <option value="Fashion">Fashion</option>
            <option value="Other">Other</option>
          </select>
          <input
            type="number"
            className="input"
            placeholder="Price (₹)"
            required
            min="0"
            value={form.price}
            onChange={(e) => setForm({ ...form, price: e.target.value })}
          />
          <input
            type="number"
            className="input"
            placeholder="Stock Quantity"
            required
            min="0"
            value={form.stock}
            onChange={(e) => setForm({ ...form, stock: e.target.value })}
          />
          <input
            className="input"
            placeholder="Image URL (optional)"
            value={form.imageUrl}
            onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
          />
          <input
            className="input"
            placeholder="Short Description"
            required
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />

          <div style={{ display: "flex", gap: "0.5rem" }}>
            <button type="submit" className="btn btn-primary" disabled={!user?.isApproved}>
              {editingId ? "Update Product" : "Publish Product"}
            </button>
            {editingId && (
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => {
                  setEditingId(null);
                  setForm(emptyForm);
                }}
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Seller Products Table */}
      <div className="card table-wrap" style={{ marginBottom: "1.5rem" }}>
        <h2 style={{ fontSize: "1.15rem", fontWeight: 700, marginBottom: "0.85rem" }}>My Catalog</h2>
        <table>
          <thead>
            <tr>
              <th>Product</th>
              <th>Category</th>
              <th>Price</th>
              <th>Stock</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p._id}>
                <td><strong>{p.name}</strong></td>
                <td>{p.category}</td>
                <td>₹{p.price}</td>
                <td>{p.stock}</td>
                <td style={{ display: "flex", gap: "0.4rem" }}>
                  <button className="btn btn-outline btn-sm" onClick={() => handleEdit(p)}>Edit</button>
                  <button className="btn btn-danger btn-sm" onClick={() => handleDelete(p._id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Incoming Customer Orders */}
      <div className="card table-wrap">
        <h2 style={{ fontSize: "1.15rem", fontWeight: 700, marginBottom: "0.85rem" }}>Customer Orders</h2>
        <table>
          <thead>
            <tr>
              <th>Order #</th>
              <th>Customer</th>
              <th>Items</th>
              <th>Total</th>
              <th>Status</th>
              <th>Update Fulfillment</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((ord) => (
              <tr key={ord._id}>
                <td><strong>{ord.orderNumber}</strong></td>
                <td>{ord.customer?.name}</td>
                <td>{ord.items.map((i) => `${i.name} (×${i.quantity})`).join(", ")}</td>
                <td>₹{ord.totalAmount}</td>
                <td><span className={`badge badge-${ord.status.toLowerCase()}`}>{ord.status}</span></td>
                <td>
                  <select
                    className="select"
                    value={ord.status}
                    onChange={(e) => handleStatusChange(ord._id, e.target.value)}
                  >
                    <option value="Pending">Pending</option>
                    <option value="Confirmed">Confirmed</option>
                    <option value="Shipped">Shipped</option>
                    <option value="Delivered">Delivered</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default SellerDashboardPage;
