const express = require("express");
const {
  createOrder,
  getMyOrders,
  cancelOrder,
  getSellerOrders,
  updateOrderStatus
} = require("../controllers/orderController");
const { protect, authorize } = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/", protect, authorize("customer"), createOrder);
router.get("/my-orders", protect, authorize("customer"), getMyOrders);
router.patch("/:id/cancel", protect, authorize("customer"), cancelOrder);

router.get("/seller-orders", protect, authorize("seller"), getSellerOrders);
router.patch("/:id/status", protect, authorize("seller", "admin"), updateOrderStatus);

module.exports = router;
