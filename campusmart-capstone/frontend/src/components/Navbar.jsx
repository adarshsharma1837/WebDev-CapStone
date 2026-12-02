import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

const Navbar = () => {
  const { user, logout } = useAuth();
  const { cartCount } = useCart();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="brand">
          CampusMart
        </Link>

        <nav className="nav-links">
          <NavLink to="/" className="nav-link">
            Marketplace
          </NavLink>

          {(!user || user.role === "customer") && (
            <NavLink to="/cart" className="nav-link">
              Cart ({cartCount})
            </NavLink>
          )}

          {user?.role === "customer" && (
            <NavLink to="/my-orders" className="nav-link">
              My Orders
            </NavLink>
          )}

          {user?.role === "seller" && (
            <NavLink to="/seller/dashboard" className="nav-link">
              Seller Dashboard
            </NavLink>
          )}

          {user?.role === "admin" && (
            <NavLink to="/admin/dashboard" className="nav-link">
              Admin Console
            </NavLink>
          )}

          {user ? (
            <>
              <NavLink to="/profile" className="nav-link">
                {user.name} <span className="role-pill">{user.role}</span>
              </NavLink>
              <button onClick={handleLogout} className="btn btn-outline btn-sm">
                Logout
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" className="nav-link">
                Login
              </NavLink>
              <Link to="/register" className="btn btn-primary btn-sm">
                Sign Up
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
};

export default Navbar;
