require("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("../config/db");
const User = require("../models/User");
const Product = require("../models/Product");
const Order = require("../models/Order");

const seedDatabase = async () => {
  try {
    await connectDB();

    await Order.deleteMany();
    await Product.deleteMany();
    await User.deleteMany();

    const admin = await User.create({
      name: "Dr. Meera Nair (Admin)",
      email: "admin@campusmart.edu",
      password: "Admin@123",
      role: "admin",
      isApproved: true,
      phone: "+91-9811001100",
      address: "Admin Block, Room 102, Main Campus"
    });

    const approvedSeller = await User.create({
      name: "Campus Tech & Books Hub",
      email: "seller@campusmart.edu",
      password: "Seller@123",
      role: "seller",
      isApproved: true,
      phone: "+91-9811002200",
      address: "Student Activity Center, Stall 4"
    });

    const pendingSeller = await User.create({
      name: "GreenLeaf Dorm Essentials",
      email: "newseller@campusmart.edu",
      password: "Seller@123",
      role: "seller",
      isApproved: false,
      phone: "+91-9811003300",
      address: "Innovation Incubation Center, Bay 2"
    });

    const customer = await User.create({
      name: "Riya Verma",
      email: "student@campusmart.edu",
      password: "Student@123",
      role: "customer",
      isApproved: true,
      phone: "+91-9811004400",
      address: "Girls Hostel 3, Room 312, Sohna Road Campus"
    });

    const products = await Product.insertMany([
      {
        seller: approvedSeller._id,
        name: "Ergonomic Aluminum Laptop Stand",
        description:
          "Adjustable ventilated aluminum laptop stand compatible with 11–16 inch laptops. Ideal for hostel desks and library study sessions.",
        price: 1299,
        category: "Electronics",
        stock: 15,
        imageUrl: "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=600",
        rating: 4.8,
        numReviews: 1,
        reviews: [
          {
            user: customer._id,
            userName: customer.name,
            rating: 5,
            comment: "Super sturdy and keeps my laptop cool during coding labs!"
          }
        ]
      },
      {
        seller: approvedSeller._id,
        name: "Clean Code & Design Patterns Bundle",
        description:
          "Gently used software engineering reference books in excellent condition. Essential reading for Web Development 3 and Systems Design.",
        price: 850,
        category: "Books",
        stock: 8,
        imageUrl: "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=600",
        rating: 4.5,
        numReviews: 0,
        reviews: []
      },
      {
        seller: approvedSeller._id,
        name: "Rechargeable LED Study Desk Lamp",
        description:
          "3 color temperature modes with touch dimmer and USB-C charging. Lasts up to 12 hours during late-night exam prep.",
        price: 699,
        category: "Dorm & Living",
        stock: 22,
        imageUrl: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=600",
        rating: 4.7,
        numReviews: 0,
        reviews: []
      },
      {
        seller: approvedSeller._id,
        name: "Engineering Grid Notebook Pack (Set of 4)",
        description:
          "A4 spiral-bound 100 GSM dot-grid and engineering graph notebooks for wireframing, algorithms, and lab notes.",
        price: 349,
        category: "Stationery",
        stock: 30,
        imageUrl: "https://images.unsplash.com/photo-1531346878377-a5be20888e57?w=600",
        rating: 4.9,
        numReviews: 0,
        reviews: []
      },
      {
        seller: approvedSeller._id,
        name: "Noise-Isolating Over-Ear Studio Headphones",
        description:
          "Wired & Bluetooth 5.3 dual-mode headphones with 40-hour battery life for focused studying and online lectures.",
        price: 2499,
        category: "Electronics",
        stock: 6,
        imageUrl: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600",
        rating: 4.6,
        numReviews: 0,
        reviews: []
      },
      {
        seller: approvedSeller._id,
        name: "Insulated Stainless Steel Campus Flask (1L)",
        description:
          "Double-wall vacuum insulated bottle that keeps beverages cold for 24 hours or hot for 12 hours.",
        price: 549,
        category: "Dorm & Living",
        stock: 18,
        imageUrl: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=600",
        rating: 4.4,
        numReviews: 0,
        reviews: []
      }
    ]);

    await Order.create({
      orderNumber: "ORD-20261125-1001",
      customer: customer._id,
      items: [
        {
          product: products[0]._id,
          seller: approvedSeller._id,
          name: products[0].name,
          quantity: 1,
          price: products[0].price
        },
        {
          product: products[3]._id,
          seller: approvedSeller._id,
          name: products[3].name,
          quantity: 2,
          price: products[3].price
        }
      ],
      totalAmount: products[0].price + products[3].price * 2,
      shippingAddress: customer.address,
      paymentMethod: "UPI / Campus Wallet",
      status: "Delivered"
    });

    console.log("Database seeded successfully!");
    console.log("Admin:    admin@campusmart.edu / Admin@123");
    console.log("Seller:   seller@campusmart.edu / Seller@123");
    console.log("Pending:  newseller@campusmart.edu / Seller@123");
    console.log("Customer: student@campusmart.edu / Student@123");
    process.exit(0);
  } catch (error) {
    console.error("Seeding error:", error);
    process.exit(1);
  }
};

seedDatabase();
