const Order = require("../models/Order");
const Product = require("../models/Product");

const generateOrderNumber = () => {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const randomPart = Math.floor(1000 + Math.random() * 9000);
  return `ORD-${datePart}-${randomPart}`;
};

// @desc    Place a new order
// @route   POST /api/orders
// @access  Private (Customer)
const createOrder = async (req, res, next) => {
  try {
    const { items, shippingAddress, paymentMethod } = req.body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      res.status(400);
      throw new Error("Order must include at least one item");
    }

    if (!shippingAddress || shippingAddress.trim() === "") {
      res.status(400);
      throw new Error("Shipping address is required");
    }

    let totalAmount = 0;
    const processedItems = [];

    for (const item of items) {
      const product = await Product.findById(item.productId);
      if (!product) {
        res.status(404);
        throw new Error(`Product not found: ${item.productId}`);
      }

      const qty = Number(item.quantity);
      if (qty < 1 || product.stock < qty) {
        res.status(400);
        throw new Error(`Insufficient stock for '${product.name}' (Available: ${product.stock})`);
      }

      processedItems.push({
        product: product._id,
        seller: product.seller,
        name: product.name,
        quantity: qty,
        price: product.price
      });

      totalAmount += product.price * qty;

      // Deduct stock
      product.stock -= qty;
      await product.save();
    }

    const order = await Order.create({
      orderNumber: generateOrderNumber(),
      customer: req.user._id,
      items: processedItems,
      totalAmount,
      shippingAddress: shippingAddress.trim(),
      paymentMethod: paymentMethod || "Cash on Delivery"
    });

    res.status(201).json({
      success: true,
      message: "Order placed successfully",
      data: order
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get orders placed by current customer
// @route   GET /api/orders/my-orders
// @access  Private (Customer)
const getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ customer: req.user._id }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: orders.length,
      data: orders
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Cancel a pending order (Customer)
// @route   PATCH /api/orders/:id/cancel
// @access  Private (Customer)
const cancelOrder = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      res.status(404);
      throw new Error("Order not found");
    }

    if (order.customer.toString() !== req.user._id.toString()) {
      res.status(403);
      throw new Error("Not authorized to cancel this order");
    }

    if (order.status !== "Pending") {
      res.status(400);
      throw new Error(`Cannot cancel an order that is already '${order.status}'`);
    }

    // Restore product stock
    for (const item of order.items) {
      await Product.findByIdAndUpdate(item.product, { $inc: { stock: item.quantity } });
    }

    order.status = "Cancelled";
    await order.save();

    res.status(200).json({
      success: true,
      message: "Order cancelled and stock restored",
      data: order
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get orders containing items belonging to logged-in seller
// @route   GET /api/orders/seller-orders
// @access  Private (Seller)
const getSellerOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ "items.seller": req.user._id })
      .populate("customer", "name email phone")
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

// @desc    Update order fulfillment status
// @route   PATCH /api/orders/:id/status
// @access  Private (Seller / Admin)
const updateOrderStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const validStatuses = ["Pending", "Confirmed", "Shipped", "Delivered", "Cancelled"];

    if (!validStatuses.includes(status)) {
      res.status(400);
      throw new Error(`Invalid status. Allowed values: ${validStatuses.join(", ")}`);
    }

    const order = await Order.findById(req.params.id);
    if (!order) {
      res.status(404);
      throw new Error("Order not found");
    }

    if (req.user.role === "seller") {
      const ownsAnItem = order.items.some(
        (item) => item.seller.toString() === req.user._id.toString()
      );
      if (!ownsAnItem) {
        res.status(403);
        throw new Error("Not authorized to update orders that do not contain your products");
      }
    }

    order.status = status;
    await order.save();

    res.status(200).json({
      success: true,
      message: `Order status updated to ${status}`,
      data: order
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createOrder,
  getMyOrders,
  cancelOrder,
  getSellerOrders,
  updateOrderStatus
};
