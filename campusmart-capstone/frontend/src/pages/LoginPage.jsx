import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const LoginPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const loggedInUser = await login(email, password);
      if (loggedInUser.role === "admin") navigate("/admin/dashboard");
      else if (loggedInUser.role === "seller") navigate("/seller/dashboard");
      else navigate("/");
    } catch (err) {
      setError(err.response?.data?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (demoEmail, demoPass) => {
    setEmail(demoEmail);
    setPassword(demoPass);
  };

  return (
    <div className="container">
      <div className="card auth-box">
        <h1 style={{ fontSize: "1.45rem", fontWeight: 800, marginBottom: "0.3rem" }}>Welcome Back</h1>
        <p style={{ color: "var(--muted)", marginBottom: "1.2rem", fontSize: "0.9rem" }}>
          Sign in to your CampusMart account
        </p>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input
              type="email"
              className="input"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="student@campusmart.edu"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <input
              type="password"
              className="input"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
            />
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: "100%" }} disabled={loading}>
            {loading ? "Signing in..." : "Login"}
          </button>
        </form>

        <div style={{ marginTop: "1.25rem", paddingTop: "1rem", borderTop: "1px solid var(--border)" }}>
          <p style={{ fontSize: "0.8rem", fontWeight: 700, color: "var(--muted)", marginBottom: "0.5rem" }}>
            Quick Demo Autofill (Seeded Accounts):
          </p>
          <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap" }}>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => fillDemo("student@campusmart.edu", "Student@123")}>
              Customer
            </button>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => fillDemo("seller@campusmart.edu", "Seller@123")}>
              Seller
            </button>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => fillDemo("admin@campusmart.edu", "Admin@123")}>
              Admin
            </button>
          </div>
        </div>

        <p style={{ marginTop: "1rem", fontSize: "0.88rem", textAlign: "center" }}>
          New to CampusMart? <Link to="/register" style={{ color: "var(--primary)", fontWeight: 600 }}>Create an account</Link>
        </p>
      </div>
    </div>
  );
};

export default LoginPage;
