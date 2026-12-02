# CampusMart — Multi-Vendor Campus & Local Marketplace

A complete, industry-oriented full-stack MERN (MongoDB, Express.js, React, Node.js) web application built for the **Web Development 3 Capstone Project**. CampusMart connects verified student/local sellers with campus buyers through role-based access control, inventory management, cart checkout, order fulfillment pipelines, product reviews, and administrative governance.

---

## Table of Contents
- [A. Problem Statement](#a-problem-statement)
- [B. Solution & Technology Stack](#b-solution--technology-stack)
- [C. How to Run the Application](#c-how-to-run-the-application)
- [D. Actors / User Roles](#d-actors--user-roles)
- [E. Actor-Wise API Documentation](#e-actor-wise-api-documentation)
- [Project Folder Structure](#project-folder-structure)

---

## A. Problem Statement

### 1. Problem Definition
University campuses and local residential communities generate high daily demand for textbooks, electronics, dorm essentials, lab equipment, and handmade goods. Currently, transactions rely on fragmented WhatsApp groups, unmoderated social media posts, and informal bulletin boards. This creates critical issues:
- **Lack of Trust & Verification:** Buyers have no way to verify whether a seller is legitimate, leading to scams and misrepresented items.
- **No Inventory or Order Tracking:** Sellers manually track availability and deliveries across scattered chat threads, resulting in double-selling and missed handoffs.
- **Zero Administrative Oversight:** Campus or community coordinators lack visibility into listings, disputed orders, or policy violations.

### 2. Target Users & Real-World Use Case
- **Customers (Students & Local Residents):** Browse categorized listings, filter by price or keyword, read verified reviews, add items from multiple vendors to a unified cart, and track order statuses (`Pending` → `Confirmed` → `Shipped` → `Delivered`).
- **Sellers / Vendors (Student Entrepreneurs & Local Merchants):** Register as vendors, await admin verification, publish and manage product catalogs with real-time stock counts, and fulfill incoming customer orders.
- **Platform Administrators (Campus Coordinators / Moderators):** Approve or reject pending seller applications, audit user accounts, moderate policy-violating listings, and monitor platform-wide GMV (Gross Merchandise Value) and order metrics.

### 3. Why This Application Is Needed
Existing general-purpose e-commerce giants impose high commissions and slow shipping, while peer-to-peer classifieds lack structured order workflows, role-based security, and seller accountability. CampusMart bridges this gap by combining multi-vendor e-commerce workflows with lightweight administrative governance tailored to local and campus ecosystems.

---

## B. Solution & Technology Stack

### 1. Proposed Solution
CampusMart implements a decoupled **RESTful client-server architecture** backed by a document-oriented database and stateless JWT authentication. Every endpoint and frontend route is guarded by **Role-Based Access Control (RBAC)** so that Customers, Sellers, and Administrators interact strictly within their authorized boundaries.

### 2. Implemented Features & Functionalities
- **Authentication & Security:** User registration with role selection (`customer` or `seller`), `bcryptjs` password hashing, stateless JSON Web Token (JWT) authentication, and Helmet HTTP security headers.
- **Seller Onboarding & Verification Workflow:** Newly registered sellers start with `isApproved: false` and cannot publish products until an Administrator approves their account.
- **Catalog Search, Filtering & Reviews:** Real-time keyword search, category filtering, price sorting, stock availability badges, and authenticated customer ratings/reviews that automatically recalculate product average ratings.
- **Shopping Cart & Atomic Stock Management:** Persistent client-side cart supporting multi-item orders, server-side stock validation, automatic stock deduction on order placement, and stock restoration if a pending order is cancelled.
- **Order Fulfillment State Machine:** End-to-end order lifecycle (`Pending` → `Confirmed` → `Shipped` → `Delivered` / `Cancelled`) managed by Sellers and tracked in real time by Customers.
- **Admin Governance Dashboard:** Platform KPIs (total users, pending sellers, active products, total orders, total revenue), seller approval toggles, user suspension/deletion, and listing moderation.

### 3. Technology Stack & Architectural Role

| Layer | Technology / Library | How It Solves the Problem |
| :--- | :--- | :--- |
| **Frontend UI** | **React 18 + Vite** | Builds a fast, component-driven Single Page Application (SPA) with instant HMR during development and modular role-specific views. |
| **Client Routing** | **React Router v6** | Enables declarative navigation and `<ProtectedRoute>` guards that block unauthorized roles from accessing Seller or Admin dashboards. |
| **State & HTTP** | **React Context API + Axios** | Manages global authentication and shopping cart state; Axios interceptors automatically attach `Authorization: Bearer <token>` headers and handle `401` expirations. |
| **Backend Runtime** | **Node.js + Express.js** | Provides a modular MVC REST API with dedicated route groups, controllers, centralized error handling, and request validation middleware. |
| **Database & ODM** | **MongoDB + Mongoose** | Models relational references (`User`, `Product`, `Order`, embedded `Review` subdocuments) with schema validation, indexing, and lifecycle hooks. |
| **Auth & Security** | **JWT (`jsonwebtoken`), `bcryptjs`, `helmet`, `cors`** | Secures passwords via salted hashing, issues signed role-embedded tokens, enforces CORS policies, and hardens HTTP headers. |

---

## C. How to Run the Application

### 1. Prerequisites
Ensure the following tools are installed on your machine:
- **Node.js** (v18.0.0 or higher) & **npm** (v9.0.0 or higher)
- **MongoDB** (v6.0+ running locally on `mongodb://127.0.0.1:27017` OR a free **MongoDB Atlas** cloud connection string)
- **Git**

### 2. Clone the Repository
```bash
git clone https://github.com/your-username/campusmart-capstone.git
cd campusmart-capstone
```

### 3. Backend Setup & Database Seeding
```bash
cd backend
npm install
```

Create a `.env` file inside `backend/` by copying `.env.example`:
```bash
cp .env.example .env
```

Configure `backend/.env`:
```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/campusmart_db
JWT_SECRET=campusmart_super_secret_jwt_key_2026
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

Seed the database with sample users (Admin, Approved Seller, Pending Seller, Customer), products, and orders:
```bash
npm run seed
```

Start the backend API server:
```bash
npm run dev
```
The backend will run at `http://localhost:5000`.

### 4. Frontend Setup
Open a new terminal window, navigate to `frontend/`, and install dependencies:
```bash
cd frontend
npm install
```

Create a `.env` file inside `frontend/` by copying `.env.example`:
```bash
cp .env.example .env
```

Configure `frontend/.env`:
```env
VITE_API_BASE_URL=http://localhost:5000/api
```

Start the frontend Vite development server:
```bash
npm run dev
```

### 5. Application Access URLs & Demo Accounts
- **Frontend Web App:** `http://localhost:5173`
- **Backend REST API Base URL:** `http://localhost:5000/api`
- **Health Check Endpoint:** `http://localhost:5000/api/health`

#### Pre-Seeded Demo Credentials (after running `npm run seed`)
| Role | Email | Password | Notes |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin@campusmart.edu` | `Admin@123` | Full platform governance & seller approvals |
| **Seller (Approved)** | `seller@campusmart.edu` | `Seller@123` | Active storefront with sample catalog & orders |
| **Seller (Pending)** | `newseller@campusmart.edu` | `Seller@123` | Unapproved seller account for testing admin approval |
| **Customer** | `student@campusmart.edu` | `Student@123` | Ready to browse, order, and leave product reviews |

---

## D. Actors / User Roles

CampusMart enforces Role-Based Access Control (RBAC) across **four distinct user roles**:

1. **Guest (Unauthenticated Visitor)**
   - **Responsibilities:** Explores the marketplace storefront before creating an account.
   - **Permissions:** Can browse all active product listings, filter/search products, view product details and customer reviews, and register or log in. Cannot place orders, write reviews, or access dashboards.

2. **Customer (`role: "customer"`)**
   - **Responsibilities:** Purchases goods from approved sellers, tracks deliveries, and provides post-purchase feedback.
   - **Permissions:**
     - View and update personal profile (`/api/users/profile`).
     - Place multi-item orders with shipping details (`/api/orders`).
     - View personal order history (`/api/orders/my-orders`) and cancel `Pending` orders.
     - Submit ratings and reviews on products (`/api/products/:id/reviews`).

3. **Seller / Vendor (`role: "seller"`)**
   - **Responsibilities:** Maintains an accurate product catalog, manages inventory stock levels, and fulfills customer orders promptly.
   - **Permissions:**
     - Requires `isApproved: true` (granted by an Admin) to create or modify product listings.
     - Create (`POST`), update (`PUT`), and delete (`DELETE`) **only their own** products (`/api/products`).
     - View incoming orders containing their products (`/api/orders/seller-orders`) and update order statuses (`Pending` → `Confirmed` → `Shipped` → `Delivered`).

4. **Administrator (`role: "admin"`)**
   - **Responsibilities:** Ensures marketplace safety, verifies seller authenticity, resolves policy violations, and monitors platform metrics.
   - **Permissions:**
     - View platform-wide statistics and revenue analytics (`/api/admin/stats`).
     - List all registered users (`/api/admin/users`), approve/revoke seller accounts (`/api/admin/sellers/:id/approve`), or delete accounts (`/api/admin/users/:id`).
     - View all orders across the platform (`/api/admin/orders`).
     - Remove any policy-violating product listing (`/api/admin/products/:id`).

### Role Permission Matrix

| Capability | Guest | Customer | Seller | Admin |
| :--- | :---: | :---: | :---: | :---: |
| Browse & Search Products | Yes | Yes | Yes | Yes |
| Register & Login | Yes | Yes | Yes | Yes |
| Manage Own Profile | No | Yes | Yes | Yes |
| Place Orders & Write Reviews | No | Yes | No | No |
| Create / Edit / Delete Own Products | No | No | Yes (Approved) | No |
| Update Order Fulfillment Status | No | Cancel Pending | Yes | Yes |
| Approve Sellers & Moderate Users/Listings | No | No | No | Yes |

---

## E. Actor-Wise API Documentation

All API responses follow a consistent JSON envelope:
```json
{
  "success": true,
  "message": "Descriptive status message",
  "data": {}
}
```
Protected endpoints require the HTTP header:
`Authorization: Bearer <JWT_TOKEN>`

---

### 1. Actor: Public & Authentication

| Method | Endpoint | Purpose | Auth Required |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Register a new `customer` or `seller` account | Public (None) |
| `POST` | `/api/auth/login` | Authenticate credentials and receive a signed JWT | Public (None) |
| `GET` | `/api/products` | Browse, search, and filter all active marketplace products | Public (None) |
| `GET` | `/api/products/:id` | Retrieve detailed product info, seller details, and reviews | Public (None) |

#### Example 1: Register a New User (`POST /api/auth/register`)
- **Authorization:** None
- **Request Body:**
```json
{
  "name": "Aarav Sharma",
  "email": "aarav@campusmart.edu",
  "password": "Password@123",
  "role": "customer",
  "phone": "+91-9876543210",
  "address": "Hostel Block B, Room 204, North Campus"
}
```
- **Expected Response (`201 Created`):**
```json
{
  "success": true,
  "message": "Registration successful",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "_id": "67401a2b9c8d7e6f5a4b3c21",
      "name": "Aarav Sharma",
      "email": "aarav@campusmart.edu",
      "role": "customer",
      "isApproved": true
    }
  }
}
```

#### Example 2: User Login (`POST /api/auth/login`)
- **Authorization:** None
- **Request Body:**
```json
{
  "email": "student@campusmart.edu",
  "password": "Student@123"
}
```
- **Expected Response (`200 OK`):**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "_id": "67401a2b9c8d7e6f5a4b3c22",
      "name": "Riya Verma",
      "email": "student@campusmart.edu",
      "role": "customer",
      "isApproved": true
    }
  }
}
```

#### Example 3: Browse Products (`GET /api/products?category=Electronics&search=laptop`)
- **Authorization:** None
- **Query Parameters:** `search` (optional), `category` (optional), `sort` (`price_asc`, `price_desc`, `newest`)
- **Expected Response (`200 OK`):**
```json
{
  "success": true,
  "count": 1,
  "data": [
    {
      "_id": "67401b5e9c8d7e6f5a4b3c99",
      "name": "Aluminum Laptop Stand",
      "description": "Ergonomic foldable laptop riser for desk setups.",
      "price": 1299,
      "category": "Electronics",
      "stock": 14,
      "rating": 4.8,
      "numReviews": 5,
      "seller": {
        "_id": "67401a2b9c8d7e6f5a4b3c10",
        "name": "Campus Tech Hub"
      }
    }
  ]
}
```

---

### 2. Actor: Customer (`role: "customer"`)

| Method | Endpoint | Purpose | Auth Required |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/users/profile` | Retrieve logged-in user's profile details | Bearer Token (Any Authenticated Role) |
| `PUT` | `/api/users/profile` | Update logged-in user's name, phone, or shipping address | Bearer Token (Any Authenticated Role) |
| `POST` | `/api/orders` | Place a new order and deduct product stock | Bearer Token (`customer`) |
| `GET` | `/api/orders/my-orders` | Retrieve all orders placed by the logged-in customer | Bearer Token (`customer`) |
| `PATCH` | `/api/orders/:id/cancel` | Cancel an order while its status is still `Pending` | Bearer Token (`customer`) |
| `POST` | `/api/products/:id/reviews` | Submit a 1–5 star rating and comment on a product | Bearer Token (`customer`) |

#### Example 1: Place an Order (`POST /api/orders`)
- **Authorization:** `Bearer <CUSTOMER_JWT_TOKEN>`
- **Request Body:**
```json
{
  "items": [
    {
      "productId": "67401b5e9c8d7e6f5a4b3c99",
      "quantity": 2
    }
  ],
  "shippingAddress": "Sector 45, Gurugram, Haryana 122003",
  "paymentMethod": "Cash on Delivery"
}
```
- **Expected Response (`201 Created`):**
```json
{
  "success": true,
  "message": "Order placed successfully",
  "data": {
    "_id": "67402c8f9c8d7e6f5a4b3d01",
    "orderNumber": "ORD-20261125-4821",
    "items": [
      {
        "product": "67401b5e9c8d7e6f5a4b3c99",
        "name": "Aluminum Laptop Stand",
        "quantity": 2,
        "price": 1299
      }
    ],
    "totalAmount": 2598,
    "shippingAddress": "Sector 45, Gurugram, Haryana 122003",
    "status": "Pending",
    "createdAt": "2026-11-25T08:30:00.000Z"
  }
}
```

#### Example 2: View Personal Orders (`GET /api/orders/my-orders`)
- **Authorization:** `Bearer <CUSTOMER_JWT_TOKEN>`
- **Request Body:** None
- **Expected Response (`200 OK`):**
```json
{
  "success": true,
  "count": 1,
  "data": [
    {
      "_id": "67402c8f9c8d7e6f5a4b3d01",
      "orderNumber": "ORD-20261125-4821",
      "totalAmount": 2598,
      "status": "Pending",
      "items": [
        {
          "name": "Aluminum Laptop Stand",
          "quantity": 2,
          "price": 1299
        }
      ]
    }
  ]
}
```

#### Example 3: Add Product Review (`POST /api/products/:id/reviews`)
- **Authorization:** `Bearer <CUSTOMER_JWT_TOKEN>`
- **Request Body:**
```json
{
  "rating": 5,
  "comment": "Sturdy build quality and fast campus delivery!"
}
```
- **Expected Response (`201 Created`):**
```json
{
  "success": true,
  "message": "Review added successfully",
  "data": {
    "rating": 5,
    "numReviews": 6
  }
}
```

---

### 3. Actor: Seller / Vendor (`role: "seller"`)

| Method | Endpoint | Purpose | Auth Required |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/products/seller/my-products` | List all products owned by the logged-in seller | Bearer Token (`seller`) |
| `POST` | `/api/products` | Create a new product listing (requires `isApproved: true`) | Bearer Token (`seller`) |
| `PUT` | `/api/products/:id` | Update details, price, or stock of an owned product | Bearer Token (`seller`) |
| `DELETE` | `/api/products/:id` | Delete an owned product listing | Bearer Token (`seller`) |
| `GET` | `/api/orders/seller-orders` | View all customer orders containing the seller's products | Bearer Token (`seller`) |
| `PATCH` | `/api/orders/:id/status` | Update fulfillment status (`Confirmed`, `Shipped`, `Delivered`) | Bearer Token (`seller`) |

#### Example 1: Create Product Listing (`POST /api/products`)
- **Authorization:** `Bearer <APPROVED_SELLER_JWT_TOKEN>`
- **Request Body:**
```json
{
  "name": "Data Structures & Algorithms Textbook (4th Ed.)",
  "description": "Clean hardcover edition with zero highlights, ideal for CS201.",
  "price": 650,
  "category": "Books",
  "stock": 5,
  "imageUrl": "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=600"
}
```
- **Expected Response (`201 Created`):**
```json
{
  "success": true,
  "message": "Product created successfully",
  "data": {
    "_id": "67403d1a9c8d7e6f5a4b3e11",
    "name": "Data Structures & Algorithms Textbook (4th Ed.)",
    "price": 650,
    "category": "Books",
    "stock": 5,
    "seller": "67401a2b9c8d7e6f5a4b3c10"
  }
}
```

#### Example 2: Update Order Fulfillment Status (`PATCH /api/orders/:id/status`)
- **Authorization:** `Bearer <APPROVED_SELLER_JWT_TOKEN>`
- **Request Body:**
```json
{
  "status": "Shipped"
}
```
- **Expected Response (`200 OK`):**
```json
{
  "success": true,
  "message": "Order status updated to Shipped",
  "data": {
    "_id": "67402c8f9c8d7e6f5a4b3d01",
    "orderNumber": "ORD-20261125-4821",
    "status": "Shipped"
  }
}
```

---

### 4. Actor: Administrator (`role: "admin"`)

| Method | Endpoint | Purpose | Auth Required |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/admin/stats` | Retrieve platform-wide KPIs (users, pending sellers, orders, GMV) | Bearer Token (`admin`) |
| `GET` | `/api/admin/users` | Retrieve all registered users and sellers | Bearer Token (`admin`) |
| `PATCH` | `/api/admin/sellers/:id/approve` | Approve or revoke a seller's storefront privileges | Bearer Token (`admin`) |
| `DELETE` | `/api/admin/users/:id` | Delete a non-admin user account | Bearer Token (`admin`) |
| `GET` | `/api/admin/orders` | Retrieve all orders placed across the entire platform | Bearer Token (`admin`) |
| `DELETE` | `/api/admin/products/:id` | Remove any policy-violating product listing | Bearer Token (`admin`) |

#### Example 1: Approve a Pending Seller (`PATCH /api/admin/sellers/:id/approve`)
- **Authorization:** `Bearer <ADMIN_JWT_TOKEN>`
- **Request Body:**
```json
{
  "isApproved": true
}
```
- **Expected Response (`200 OK`):**
```json
{
  "success": true,
  "message": "Seller account approved successfully",
  "data": {
    "_id": "67401a2b9c8d7e6f5a4b3c15",
    "name": "GreenLeaf Stationery",
    "email": "newseller@campusmart.edu",
    "role": "seller",
    "isApproved": true
  }
}
```

#### Example 2: Get Platform Analytics (`GET /api/admin/stats`)
- **Authorization:** `Bearer <ADMIN_JWT_TOKEN>`
- **Request Body:** None
- **Expected Response (`200 OK`):**
```json
{
  "success": true,
  "data": {
    "totalUsers": 4,
    "totalSellers": 2,
    "pendingSellers": 1,
    "totalProducts": 6,
    "totalOrders": 2,
    "totalRevenue": 3448
  }
}
```

---

## Project Folder Structure

```text
campusmart-capstone/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── db.js                    # MongoDB connection setup
│   │   ├── controllers/
│   │   │   ├── adminController.js       # Admin analytics, seller approvals, moderation
│   │   │   ├── authController.js        # Registration, login, JWT generation
│   │   │   ├── orderController.js       # Order creation, stock updates, status pipeline
│   │   │   ├── productController.js     # Catalog CRUD, search/filter, reviews
│   │   │   └── userController.js        # User profile read/update
│   │   ├── middleware/
│   │   │   ├── authMiddleware.js        # JWT verification & RBAC authorize() guard
│   │   │   └── errorMiddleware.js       # 404 & centralized error handler
│   │   ├── models/
│   │   │   ├── Order.js                 # Order & OrderItem schemas
│   │   │   ├── Product.js               # Product & embedded Review schemas
│   │   │   └── User.js                  # User schema with bcrypt password hashing
│   │   ├── routes/
│   │   │   ├── adminRoutes.js           # /api/admin/*
│   │   │   ├── authRoutes.js            # /api/auth/*
│   │   │   ├── orderRoutes.js           # /api/orders/*
│   │   │   ├── productRoutes.js         # /api/products/*
│   │   │   └── userRoutes.js            # /api/users/*
│   │   ├── seed/
│   │   │   └── seedData.js              # Database seeder with demo accounts & catalog
│   │   └── app.js                       # Express app & middleware registration
│   ├── .env.example                     # Backend environment variable template
│   ├── package.json
│   └── server.js                        # Server bootstrap entry point
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   │   └── axiosClient.js           # Configured Axios client with JWT interceptors
│   │   ├── components/
│   │   │   ├── Navbar.jsx               # Role-aware top navigation & cart badge
│   │   │   ├── ProductCard.jsx          # Reusable product card component
│   │   │   └── ProtectedRoute.jsx       # Role-based route guard
│   │   ├── context/
│   │   │   ├── AuthContext.jsx          # Authentication state & login/logout helpers
│   │   │   └── CartContext.jsx          # Shopping cart state persisted in localStorage
│   │   ├── pages/
│   │   │   ├── AdminDashboardPage.jsx   # Admin KPIs, seller approvals, moderation
│   │   │   ├── CartCheckoutPage.jsx     # Cart management & order checkout
│   │   │   ├── CustomerOrdersPage.jsx   # Customer order history & cancellation
│   │   │   ├── HomePage.jsx             # Storefront catalog with search & filters
│   │   │   ├── LoginPage.jsx            # Login with 1-click demo role autofill
│   │   │   ├── ProductDetailPage.jsx    # Single product view & customer reviews
│   │   │   ├── ProfilePage.jsx          # User profile viewer & editor
│   │   │   ├── RegisterPage.jsx         # Account registration (Customer / Seller)
│   │   │   └── SellerDashboardPage.jsx  # Seller product CRUD & order fulfillment
│   │   ├── App.jsx                      # Client-side route definitions
│   │   ├── index.css                    # Responsive design system & utility styles
│   │   └── main.jsx                     # React DOM entry point
│   ├── .env.example                     # Frontend environment variable template
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── .gitignore
└── README.md                            # Complete Capstone Documentation (Sections A–E)
