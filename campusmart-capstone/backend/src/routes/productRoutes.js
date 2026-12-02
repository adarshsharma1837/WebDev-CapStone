const express = require("express");
const {
  getProducts,
  getProductById,
  getSellerProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  addProductReview
} = require("../controllers/productController");
const { protect, authorize } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/seller/my-products", protect, authorize("seller"), getSellerProducts);

router
  .route("/")
  .get(getProducts)
  .post(protect, authorize("seller"), createProduct);

router
  .route("/:id")
  .get(getProductById)
  .put(protect, authorize("seller"), updateProduct)
  .delete(protect, authorize("seller"), deleteProduct);

router.post("/:id/reviews", protect, authorize("customer"), addProductReview);

module.exports = router;
