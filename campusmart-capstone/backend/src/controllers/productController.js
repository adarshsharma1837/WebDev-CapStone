const Product = require("../models/Product");

// @desc    Get all products with optional search, category & sort filters
// @route   GET /api/products
// @access  Public
const getProducts = async (req, res, next) => {
  try {
    const { search, category, sort } = req.query;
    const query = {};

    if (search && search.trim() !== "") {
      query.$or = [
        { name: { $regex: search.trim(), $options: "i" } },
        { description: { $regex: search.trim(), $options: "i" } }
      ];
    }

    if (category && category !== "All") {
      query.category = category;
    }

    let sortOption = { createdAt: -1 };
    if (sort === "price_asc") sortOption = { price: 1 };
    if (sort === "price_desc") sortOption = { price: -1 };
    if (sort === "rating") sortOption = { rating: -1 };

    const products = await Product.find(query)
      .populate("seller", "name email")
      .sort(sortOption);

    res.status(200).json({
      success: true,
      count: products.length,
      data: products
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single product by ID
// @route   GET /api/products/:id
// @access  Public
const getProductById = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id).populate("seller", "name email");

    if (!product) {
      res.status(404);
      throw new Error("Product not found");
    }

    res.status(200).json({
      success: true,
      data: product
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get products owned by logged-in seller
// @route   GET /api/products/seller/my-products
// @access  Private (Seller)
const getSellerProducts = async (req, res, next) => {
  try {
    const products = await Product.find({ seller: req.user._id }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: products.length,
      data: products
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new product listing
// @route   POST /api/products
// @access  Private (Approved Seller)
const createProduct = async (req, res, next) => {
  try {
    if (!req.user.isApproved) {
      res.status(403);
      throw new Error("Your seller account is pending administrator approval");
    }

    const { name, description, price, category, stock, imageUrl } = req.body;

    if (!name || !description || price === undefined) {
      res.status(400);
      throw new Error("Name, description, and price are required");
    }

    const product = await Product.create({
      seller: req.user._id,
      name,
      description,
      price: Number(price),
      category: category || "Other",
      stock: stock !== undefined ? Number(stock) : 1,
      imageUrl: imageUrl || undefined
    });

    res.status(201).json({
      success: true,
      message: "Product created successfully",
      data: product
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update an existing product owned by seller
// @route   PUT /api/products/:id
// @access  Private (Seller)
const updateProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      res.status(404);
      throw new Error("Product not found");
    }

    if (product.seller.toString() !== req.user._id.toString()) {
      res.status(403);
      throw new Error("Not authorized to update another seller's product");
    }

    const { name, description, price, category, stock, imageUrl } = req.body;

    product.name = name || product.name;
    product.description = description || product.description;
    product.price = price !== undefined ? Number(price) : product.price;
    product.category = category || product.category;
    product.stock = stock !== undefined ? Number(stock) : product.stock;
    if (imageUrl) product.imageUrl = imageUrl;

    const updatedProduct = await product.save();

    res.status(200).json({
      success: true,
      message: "Product updated successfully",
      data: updatedProduct
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete an owned product
// @route   DELETE /api/products/:id
// @access  Private (Seller)
const deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      res.status(404);
      throw new Error("Product not found");
    }

    if (product.seller.toString() !== req.user._id.toString()) {
      res.status(403);
      throw new Error("Not authorized to delete another seller's product");
    }

    await product.deleteOne();

    res.status(200).json({
      success: true,
      message: "Product removed successfully"
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Add a customer review to a product
// @route   POST /api/products/:id/reviews
// @access  Private (Customer)
const addProductReview = async (req, res, next) => {
  try {
    const { rating, comment } = req.body;

    if (!rating || !comment) {
      res.status(400);
      throw new Error("Rating (1-5) and comment are required");
    }

    const product = await Product.findById(req.params.id);
    if (!product) {
      res.status(404);
      throw new Error("Product not found");
    }

    const alreadyReviewed = product.reviews.find(
      (r) => r.user.toString() === req.user._id.toString()
    );

    if (alreadyReviewed) {
      res.status(400);
      throw new Error("You have already reviewed this product");
    }

    product.reviews.push({
      user: req.user._id,
      userName: req.user.name,
      rating: Number(rating),
      comment
    });

    product.numReviews = product.reviews.length;
    product.rating = Number(
      (
        product.reviews.reduce((acc, item) => acc + item.rating, 0) /
        product.reviews.length
      ).toFixed(1)
    );

    await product.save();

    res.status(201).json({
      success: true,
      message: "Review added successfully",
      data: {
        rating: product.rating,
        numReviews: product.numReviews
      }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProducts,
  getProductById,
  getSellerProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  addProductReview
};
