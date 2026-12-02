import { useEffect, useState } from "react";
import axiosClient from "../api/axiosClient";

const AdminDashboardPage = () => {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadAdminData = async () => {
    try {
      const [statsRes, usersRes, prodsRes, ordersRes] = await Promise.all([
        axiosClient.get("/admin/stats"),
        axiosClient.get("/admin/users"),
        axiosClient.get("/products"),
        axiosClient.get("/admin/orders")
      ]);
      setStats(statsRes.data.data);
      setUsers(usersRes.data.data);
      setProducts(prodsRes.data.data);
      setOrders(ordersRes.data.data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load admin console");
    }
  };

  useEffect(() => {
    loadAdminData();
  }, []);

  const toggleSellerApproval = async (sellerId, nextStatus) => {
    try {
      await axiosClient.patch(`/admin/sellers/${sellerId}/approve`, { isApproved: nextStatus });
      setMessage(nextStatus ? "Seller approved!" : "Seller approval revoked.");
      loadAdminData();
    } catch (err) {
      setError(err.response?.data?.message || "Action failed");
    }
  };

  const handleDeleteUser = async (userId) => {
    try {
      await axiosClient.delete(`/admin/users/${userId}`);
      setMessage("User account deleted.");
      loadAdminData();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to delete user");
    }
  };

  const handleRemoveProduct = async (productId) => {
    try {
      await axiosClient.delete(`/admin/products/${productId}`);
      setMessage("Listing removed by administrator.");
      loadAdminData();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to remove product");
    }
  };

  return (
    <div className="container">
      <h1 style={{ fontSize: "1.6rem", fontWeight: 800, marginBottom: "1rem" }}>Administrator Console</h1>

      {message && <div className="alert alert-success">{message}</div>}
      {error && <div className="alert alert-error">{error}</div>}

      {stats && (
        <div className="grid-stats">
          <div className="stat-card">
            <div className="stat-label">Total Users</div>
            <div className="stat-value">{stats.totalUsers}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Pending Sellers</div>
            <div className="stat-value" style={{ color: "var(--warning)" }}>{stats.pendingSellers}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Active Listings</div>
            <div className="stat-value">{stats.totalProducts}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Total Orders</div>
            <div className="stat-value">{stats.totalOrders}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Platform GMV</div>
            <div className="stat-value" style={{ color: "var(--success)" }}>₹{stats.totalRevenue}</div>
          </div>
        </div>
      )}

      {/* User & Seller Governance */}
      <div className="card table-wrap" style={{ marginBottom: "1.5rem" }}>
        <h2 style={{ fontSize: "1.15rem", fontWeight: 700, marginBottom: "0.85rem" }}>User & Seller Governance</h2>
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u._id}>
                <td><strong>{u.name}</strong></td>
                <td>{u.email}</td>
                <td><span className="role-pill">{u.role}</span></td>
                <td>
                  {u.role === "seller" ? (
                    <span className={`badge ${u.isApproved ? "badge-delivered" : "badge-pending"}`}>
                      {u.isApproved ? "Approved" : "Pending"}
                    </span>
                  ) : (
                    "Active"
                  )}
                </td>
                <td style={{ display: "flex", gap: "0.4rem" }}>
                  {u.role === "seller" && (
                    <button
                      className={`btn btn-sm ${u.isApproved ? "btn-outline" : "btn-success"}`}
                      onClick={() => toggleSellerApproval(u._id, !u.isApproved)}
                    >
                      {u.isApproved ? "Revoke" : "Approve"}
                    </button>
                  )}
                  {u.role !== "admin" && (
                    <button className="btn btn-danger btn-sm" onClick={() => handleDeleteUser(u._id)}>
                      Delete
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Product Moderation */}
      <div className="card table-wrap" style={{ marginBottom: "1.5rem" }}>
        <h2 style={{ fontSize: "1.15rem", fontWeight: 700, marginBottom: "0.85rem" }}>Listing Moderation</h2>
        <table>
          <thead>
            <tr>
              <th>Listing</th>
              <th>Seller</th>
              <th>Price</th>
              <th>Stock</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p._id}>
                <td><strong>{p.name}</strong></td>
                <td>{p.seller?.name}</td>
                <td>₹{p.price}</td>
                <td>{p.stock}</td>
                <td>
                  <button className="btn btn-danger btn-sm" onClick={() => handleRemoveProduct(p._id)}>
                    Remove Listing
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Platform Orders */}
      <div className="card table-wrap">
        <h2 style={{ fontSize: "1.15rem", fontWeight: 700, marginBottom: "0.85rem" }}>All Platform Orders ({orders.length})</h2>
        <table>
          <thead>
            <tr>
              <th>Order #</th>
              <th>Customer</th>
              <th>Total</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o._id}>
                <td><strong>{o.orderNumber}</strong></td>
                <td>{o.customer?.name}</td>
                <td>₹{o.totalAmount}</td>
                <td><span className={`badge badge-${o.status.toLowerCase()}`}>{o.status}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminDashboardPage;
