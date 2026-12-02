import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

const ProductCard = ({ product }) => {
  const { user } = useAuth();
  const { addToCart } = useCart();

  const canBuy = !user || user.role === "customer";

  return (
    <div className="product-card">
      <Link to={`/products/${product._id}`}>
        <img src={product.imageUrl} alt={product.name} className="product-img" />
      </Link>

      <div className="product-body">
        <div className="product-meta">
          <span>{product.category}</span>
          <span>
            ★ {product.rating || 0} ({product.numReviews || 0})
          </span>
        </div>

        <Link to={`/products/${product._id}`} className="product-title">
          {product.name}
        </Link>

        <p style={{ fontSize: "0.84rem", color: "var(--muted)" }}>
          Seller: {product.seller?.name || "Verified Campus Vendor"}
        </p>

        <div
          style={{
            marginTop: "auto",
            paddingTop: "0.6rem",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center"
          }}
        >
          <div>
            <div className="product-price">₹{product.price}</div>
            <div style={{ fontSize: "0.75rem", color: product.stock > 0 ? "var(--success)" : "var(--danger)" }}>
              {product.stock > 0 ? `${product.stock} in stock` : "Out of stock"}
            </div>
          </div>

          {canBuy && (
            <button
              className="btn btn-primary btn-sm"
              disabled={product.stock === 0}
              onClick={() => addToCart(product, 1)}
            >
              + Add
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
