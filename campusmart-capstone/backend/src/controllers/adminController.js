const User = require("../models/User");
const Product = require("../models/Product");
const Order = require("../models/Order");

// @desc    Get platform-wide analytics & KPIs
// @route   GET /api/admin/stats
// @access  Private (Admin)
const getAdminStats = async (req, res, next) => {
  try {
    const [totalUsers, totalSellers, pendingSellers, totalProducts, orders] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: "seller" }),
      User.countDocuments({ role: "seller", isApproved: false }),
      Product.countDocuments(),
      Order.find({ status: { $ne: "Cancelled" } })
    ]);

    const totalRevenue = orders.reduce((sum, order) => sum + order.totalAmount, 0);

    res.status(200).json({
      success: true,
      data: {
        totalUsers,
        totalSellers,
        pendingSellers,
        totalProducts,
        totalOrders: orders.length,
        totalRevenue
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all registered users
// @route   GET /api/admin/users
// @access  Private (Admin)
const getAllUsers = async (req, res, next) => {
  try {
    const users = await User.find().sort({ createdAt: -1 });
    res.status(200).json({
      success: true,
      count: users.length,
      data: users
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Approve or revoke seller account
// @route   PATCH /api/admin/sellers/:id/approve
// @access  Private (Admin)
const approveSeller = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user || user.role !== "seller") {
      res.status(404);
      throw new Error("Seller account not found");
    }

    user.isApproved = req.body.isApproved !== undefined ? Boolean(req.body.isApproved) : true;
    await user.save();

    res.status(200).json({
      success: true,
      message: user.isApproved
        ? "Seller account approved successfully"
        : "Seller approval revoked",
      data: user
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a user account
// @route   DELETE /api/admin/users/:id
// @access  Private (Admin)
const deleteUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      res.status(404);
      throw new Error("User not found");
    }

    if (user.role === "admin") {
      res.status(400);
      throw new Error("Administrator accounts cannot be deleted");
    }

    await Product.deleteMany({ seller: user._id });
    await user.deleteOne();

    res.status(200).json({
      success: true,
      message: "User and associated listings removed"
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all platform orders
// @route   GET /api/admin/orders
// @access  Private (Admin)
const getAllOrders = async (req, res, next) => {
  try {
    const orders = await Order.find()
      .populate("customer", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: orders.length,
      data: orders
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Remove any policy-violating product listing
// @route   DELETE /api/admin/products/:id
// @access  Private (Admin)
const removeProductAdmin = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      res.status(404);
      throw new Error("Product not found");
    }

    await product.deleteOne();

    res.status(200).json({
      success: true,
      message: "Product removed by administrator"
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAdminStats,
  getAllUsers,
  approveSeller,
  deleteUser,
  getAllOrders,
  removeProductAdmin
};
