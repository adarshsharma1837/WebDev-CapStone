import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axiosClient from "../api/axiosClient";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

const ProductDetailPage = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const { addToCart } = useCart();

  const [product, setProduct] = useState(null);
  const [qty, setQty] = useState(1);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadProduct = async () => {
    try {
      const { data } = await axiosClient.get(`/products/${id}`);
      setProduct(data.data);
    } catch (err) {
      setError(err.response?.data?.message || "Product not found");
    }
  };

  useEffect(() => {
    loadProduct();
  }, [id]);

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    try {
      await axiosClient.post(`/products/${id}/reviews`, { rating, comment });
      setMessage("Thank you! Your review has been published.");
      setComment("");
      loadProduct();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to submit review");
    }
  };

  if (!product) {
    return (
      <div className="container">
        {error ? <div className="alert alert-error">{error}</div> : <p>Loading product details...</p>}
      </div>
    );
  }

  return (
    <div className="container">
      <div className="card" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(290px, 1fr))", gap: "1.5rem", marginBottom: "1.5rem" }}>
        <img
          src={product.imageUrl}
          alt={product.name}
          style={{ width: "100%", height: "320px", objectFit: "cover", borderRadius: "8px" }}
        />

        <div>
          <span className="role-pill">{product.category}</span>
          <h1 style={{ fontSize: "1.6rem", fontWeight: 800, marginTop: "0.5rem" }}>{product.name}</h1>
          <p style={{ color: "var(--muted)", margin: "0.4rem 0" }}>
            Sold by <strong>{product.seller?.name}</strong> • ★ {product.rating} ({product.numReviews} reviews)
          </p>
          <div style={{ fontSize: "1.6rem", fontWeight: 800, color: "var(--primary)", margin: "0.8rem 0" }}>
            ₹{product.price}
          </div>
          <p style={{ marginBottom: "1rem" }}>{product.description}</p>
          <p style={{ fontWeight: 600, marginBottom: "1rem", color: product.stock > 0 ? "var(--success)" : "var(--danger)" }}>
            {product.stock > 0 ? `In Stock (${product.stock} available)` : "Out of Stock"}
          </p>

          {(!user || user.role === "customer") && product.stock > 0 && (
            <div style={{ display: "flex", gap: "0.75rem", alignItems: "center" }}>
              <input
                type="number"
                min="1"
                max={product.stock}
                value={qty}
                onChange={(e) => setQty(Number(e.target.value))}
                className="input"
                style={{ width: "85px" }}
              />
              <button
                className="btn btn-primary"
                onClick={() => {
                  addToCart(product, qty);
                  setMessage("Added to cart!");
                }}
              >
                Add to Cart
              </button>
            </div>
          )}
        </div>
      </div>

      {message && <div className="alert alert-success">{message}</div>}
      {error && <div className="alert alert-error">{error}</div>}

      <div className="card">
        <h2 style={{ fontSize: "1.2rem", fontWeight: 700, marginBottom: "1rem" }}>
          Customer Reviews ({product.reviews?.length || 0})
        </h2>

        {user?.role === "customer" && (
          <form onSubmit={handleReviewSubmit} style={{ marginBottom: "1.5rem", paddingBottom: "1.2rem", borderBottom: "1px solid var(--border)" }}>
            <div className="form-group">
              <label className="form-label">Rating</label>
              <select className="select" value={rating} onChange={(e) => setRating(Number(e.target.value))}>
                <option value={5}>5 - Excellent</option>
                <option value={4}>4 - Good</option>
                <option value={3}>3 - Average</option>
                <option value={2}>2 - Fair</option>
                <option value={1}>1 - Poor</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Review Comment</label>
              <textarea
                className="textarea"
                rows="3"
                required
                placeholder="Share your experience with this product..."
                value={comment}
                onChange={(e) => setComment(e.target.value)}
              />
            </div>
            <button type="submit" className="btn btn-primary btn-sm">
              Submit Review
            </button>
          </form>
        )}

        {product.reviews?.length === 0 ? (
          <p style={{ color: "var(--muted)" }}>No reviews yet for this product.</p>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "0.85rem" }}>
            {product.reviews.map((rev) => (
              <div key={rev._id} style={{ padding: "0.75rem", background: "#f8fafc", borderRadius: "8px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 600 }}>
                  <span>{rev.userName}</span>
                  <span>★ {rev.rating} / 5</span>
                </div>
                <p style={{ fontSize: "0.9rem", marginTop: "0.3rem" }}>{rev.comment}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductDetailPage;
