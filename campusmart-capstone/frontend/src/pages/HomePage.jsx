import { useEffect, useState } from "react";
import axiosClient from "../api/axiosClient";
import ProductCard from "../components/ProductCard";

const CATEGORIES = ["All", "Electronics", "Books", "Dorm & Living", "Stationery", "Fashion", "Other"];

const HomePage = () => {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [sort, setSort] = useState("newest");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError("");
      const params = {};
      if (search.trim()) params.search = search.trim();
      if (category !== "All") params.category = category;
      if (sort) params.sort = sort;

      const { data } = await axiosClient.get("/products", { params });
      setProducts(data.data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load marketplace listings");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [category, sort]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchProducts();
  };

  return (
    <div className="container">
      <div style={{ marginBottom: "1.5rem" }}>
        <h1 style={{ fontSize: "1.75rem", fontWeight: 800 }}>Campus Marketplace</h1>
        <p style={{ color: "var(--muted)" }}>
          Verified student & local vendor listings across textbooks, electronics, and dorm essentials.
        </p>
      </div>

      <form onSubmit={handleSearchSubmit} className="filter-bar">
        <input
          type="text"
          className="input"
          placeholder="Search textbooks, laptop stands, lamps..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select className="select" value={category} onChange={(e) => setCategory(e.target.value)}>
          {CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
        <select className="select" value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="newest">Sort: Newest</option>
          <option value="price_asc">Price: Low to High</option>
          <option value="price_desc">Price: High to Low</option>
          <option value="rating">Top Rated</option>
        </select>
        <button type="submit" className="btn btn-primary">
          Search
        </button>
      </form>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <p>Loading products...</p>
      ) : products.length === 0 ? (
        <div className="card">No products match your search criteria.</div>
      ) : (
        <div className="grid-products">
          {products.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
};

export default HomePage;
