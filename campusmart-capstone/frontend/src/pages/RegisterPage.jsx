import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const RegisterPage = () => {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: "customer",
    phone: "",
    address: ""
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const createdUser = await register(formData);
      if (createdUser.role === "seller") navigate("/seller/dashboard");
      else navigate("/");
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <div className="card auth-box">
        <h1 style={{ fontSize: "1.45rem", fontWeight: 800, marginBottom: "0.3rem" }}>Create Account</h1>
        <p style={{ color: "var(--muted)", marginBottom: "1.2rem", fontSize: "0.9rem" }}>
          Join CampusMart as a Buyer or Verified Vendor
        </p>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Account Role</label>
            <select name="role" className="select" value={formData.role} onChange={handleChange}>
              <option value="customer">Customer (Browse & Buy Items)</option>
              <option value="seller">Seller / Vendor (List & Sell Products)</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Full Name / Store Name</label>
            <input name="name" className="input" required value={formData.name} onChange={handleChange} />
          </div>

          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input type="email" name="email" className="input" required value={formData.email} onChange={handleChange} />
          </div>

          <div className="form-group">
            <label className="form-label">Password (min 6 characters)</label>
            <input type="password" name="password" className="input" required minLength={6} value={formData.password} onChange={handleChange} />
          </div>

          <div className="form-group">
            <label className="form-label">Phone Number</label>
            <input name="phone" className="input" value={formData.phone} onChange={handleChange} placeholder="+91-9876543210" />
          </div>

          <div className="form-group">
            <label className="form-label">Hostel / Delivery Address</label>
            <input name="address" className="input" value={formData.address} onChange={handleChange} placeholder="Hostel Block A, Room 101" />
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: "100%" }} disabled={loading}>
            {loading ? "Creating account..." : "Register"}
          </button>
        </form>

        <p style={{ marginTop: "1rem", fontSize: "0.88rem", textAlign: "center" }}>
          Already have an account? <Link to="/login" style={{ color: "var(--primary)", fontWeight: 600 }}>Login</Link>
        </p>
      </div>
    </div>
  );
};

export default RegisterPage;
