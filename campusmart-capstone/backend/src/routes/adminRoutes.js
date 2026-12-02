const express = require("express");
const {
  getAdminStats,
  getAllUsers,
  approveSeller,
  deleteUser,
  getAllOrders,
  removeProductAdmin
} = require("../controllers/adminController");
const { protect, authorize } = require("../middleware/authMiddleware");

const router = express.Router();

router.use(protect, authorize("admin"));

router.get("/stats", getAdminStats);
router.get("/users", getAllUsers);
router.patch("/sellers/:id/approve", approveSeller);
router.delete("/users/:id", deleteUser);
router.get("/orders", getAllOrders);
router.delete("/products/:id", removeProductAdmin);

module.exports = router;
