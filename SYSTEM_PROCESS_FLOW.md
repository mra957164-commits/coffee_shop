# ☕ AromaPOS System - Complete Process Flow Documentation

## 📚 Comprehensive Business & Technical Documentation

**Project Name:** AromaPOS - Complete Coffee Shop Management System
**Version:** 1.0
**Date:** December 10, 2024
**Author:** Development Team
**Business:** Aroma Specialty Coffee
**Purpose:** Academic Presentation & System Documentation

---

## 📋 Table of Contents

### Part 1: System Architecture
1. [System Overview & Architecture](#system-overview)
2. [Technology Stack Details](#technology-stack-details)
3. [Database Schema & Entity Relationships](#database-schema)
4. [API Endpoints Documentation](#api-endpoints)

### Part 2: Business Process Flows
5. [User Authentication & Authorization Flow](#user-authentication-flow)
6. [Complete Order Processing Flow](#order-processing-flow)
7. [Payment Processing Flow (Cash & Bakong KHQR)](#payment-processing-flow)
8. [Inventory Management System](#inventory-management-flow)
9. [Shift Management & Cash Reconciliation](#shift-management-flow)
10. [Product Management Flow](#product-management-flow)
11. [Recipe & Ingredient Management](#recipe-management-flow)

### Part 3: Advanced Features
12. [Dashboard & Analytics](#dashboard-analytics-flow)
13. [Reporting System](#reporting-flow)
14. [Notification System (Telegram & Email)](#notification-system)
15. [File Upload & Management](#file-upload-flow)
16. [Search & Filter Operations](#search-filter-flow)

### Part 4: Technical Implementation
17. [Security Implementation](#security-implementation)
18. [Error Handling & Logging](#error-handling-flow)
19. [Rate Limiting & Performance](#rate-limiting-flow)
20. [Deployment Process](#deployment-flow)
21. [Testing Strategy](#testing-strategy)
22. [Monitoring & Maintenance](#monitoring-maintenance)

### Part 5: Integration Details
23. [Bakong Payment Gateway Integration](#bakong-integration)
24. [Telegram Bot Integration](#telegram-integration)
25. [Google OAuth Integration](#google-oauth-integration)
26. [Email Service Integration](#email-integration)

### Part 6: User Interface Flows
27. [Frontend Component Architecture](#frontend-architecture)
28. [User Experience Flows](#user-experience-flows)
29. [Mobile Responsiveness](#mobile-responsiveness)
30. [Accessibility Features](#accessibility-features)

---

## 🎯 System Overview

### Architecture Components
```
┌─────────────────┐         ┌─────────────────┐         ┌─────────────────┐
│   Next.js       │ ◄─────► │  Spring Boot    │ ◄─────► │   External      │
│   Frontend      │  REST   │   Backend       │  API    │   Services      │
│   (Port 3000)   │   API   │   (Port 8080)   │         │                 │
└─────────────────┘         └─────────────────┘         └─────────────────┘
        │                           │                            │
        │                           │                            ├─ Bakong Payment
        │                           │                            ├─ Telegram Bot
        │                           │                            ├─ Gmail SMTP
        └───────────────────────────┴────────────────────────────┴─ Google OAuth
```

### Technology Stack
- **Frontend**: Next.js 15.1.4, React 19, TypeScript, Tailwind CSS
- **Backend**: Spring Boot 4.1.2, Java 21, Maven
- **Authentication**: JWT, Google OAuth 2.0
- **Payment**: Bakong KHQR Gateway
- **Notifications**: Telegram Bot, Email (Gmail SMTP)
- **Deployment**: Render, Railway, Heroku (Docker-based)

---

## 🔐 User Authentication Flow

### 1. Login Process

```
┌─────────────┐
│   User      │
│  Opens App  │
└──────┬──────┘
       │
       ▼
┌─────────────────────────┐
│  Choose Login Method    │
│  1. Email/Password      │
│  2. Google OAuth        │
└──────┬──────────────────┘
       │
       ├─────────────────────────────┐
       │                             │
       ▼                             ▼
┌──────────────────┐         ┌──────────────────┐
│ Email/Password   │         │  Google OAuth    │
│    Login         │         │     Login        │
└────────┬─────────┘         └────────┬─────────┘
         │                            │
         ▼                            ▼
┌──────────────────────────────────────────────┐
│  POST /api/auth/login                        │
│  or POST /api/auth/google                    │
└────────┬─────────────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────────────┐
│  AuthService validates credentials           │
│  - Check user exists                         │
│  - Verify password/OAuth token               │
│  - Check user role (ADMIN/STAFF/MANAGER)     │
└────────┬─────────────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────────────┐
│  Generate JWT Token                          │
│  - User ID                                   │
│  - Email                                     │
│  - Role                                      │
│  - Expiry: 24 hours                          │
└────────┬─────────────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────────────┐
│  Create Login Session Record                 │
│  - User ID                                   │
│  - Login timestamp                           │
│  - IP address                                │
│  - Device info                               │
└────────┬─────────────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────────────┐
│  Return Response                             │
│  {                                           │
│    "token": "jwt_token_here",                │
│    "user": {                                 │
│      "id": 1,                                │
│      "email": "user@example.com",            │
│      "role": "ADMIN",                        │
│      "name": "John Doe"                      │
│    }                                         │
│  }                                           │
└────────┬─────────────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────────────┐
│  Frontend Stores Token                       │
│  - localStorage: token                       │
│  - Set Authorization header                  │
│  - Redirect to dashboard                     │
└──────────────────────────────────────────────┘
```

### 2. Protected Route Access

```
┌─────────────┐
│   User      │
│  Request    │
└──────┬──────┘
       │
       ▼
┌──────────────────────────────────────────────┐
│  Frontend checks localStorage for token      │
└────────┬─────────────────────────────────────┘
         │
         ├─── Token exists? ───┐
         │                     │
         ▼ YES                 ▼ NO
┌──────────────────┐    ┌──────────────────┐
│ Add to Header    │    │ Redirect to      │
│ Authorization:   │    │ Login Page       │
│ Bearer {token}   │    └──────────────────┘
└────────┬─────────┘
         │
         ▼
┌──────────────────────────────────────────────┐
│  Backend: JwtAuthenticationFilter            │
│  - Extract token from header                 │
│  - Validate token signature                  │
│  - Check expiration                          │
│  - Extract user info                         │
└────────┬─────────────────────────────────────┘
         │
         ├─── Valid? ───┐
         │              │
         ▼ YES          ▼ NO
┌──────────────┐  ┌──────────────┐
│ Allow Access │  │ Return 401   │
│ Continue     │  │ Unauthorized │
└──────────────┘  └──────────────┘
```

---

## 🛒 Order Processing Flow

### 1. Create Order (POS Flow)

```
┌─────────────┐
│   Staff     │
│  At POS     │
└──────┬──────┘
       │
       ▼
┌──────────────────────────────────────────────┐
│  Select Products                             │
│  - Browse product catalog                    │
│  - Search by name/category                   │
│  - View product details & price              │
└────────┬─────────────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────────────┐
│  Add to Cart                                 │
│  - Product ID                                │
│  - Quantity                                  │
│  - Customizations (size, sugar, ice, etc.)   │
│  - Special instructions                      │
└────────┬─────────────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────────────┐
│  Review Cart                                 │
│  - Item list with prices                     │
│  - Subtotal calculation                      │
│  - Tax calculation (if applicable)           │
│  - Total amount                              │
└────────┬─────────────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────────────┐
│  Enter Customer Info (Optional)              │
│  - Name                                      │
│  - Phone number                              │
│  - Delivery address (if delivery)            │
└────────┬─────────────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────────────┐
│  Select Order Type                           │
│  - Dine-in                                   │
│  - Takeaway                                  │
│  - Delivery                                  │
└────────┬─────────────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────────────┐
│  POST /api/orders                            │
│  {                                           │
│    "items": [                                │
│      {                                       │
│        "productId": 1,                       │
│        "quantity": 2,                        │
│        "customizations": {...}               │
│      }                                       │
│    ],                                        │
│    "customerName": "John Doe",               │
│    "customerPhone": "012345678",             │
│    "orderType": "DINE_IN",                   │
│    "tableNumber": 5                          │
│  }                                           │
└────────┬─────────────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────────────┐
│  OrderService.createOrder()                  │
│  1. Validate products exist                  │
│  2. Check product availability               │
│  3. Calculate total price                    │
│  4. Check ingredient stock                   │
└────────┬─────────────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────────────┐
│  Deduct Ingredients from Inventory           │
│  For each product:                           │
│  - Get recipe items                          │
│  - Deduct ingredient quantities              │
│  - Update ingredient stock levels            │
└────────┬─────────────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────────────┐
│  Create Order Record                         │
│  - Order ID: AUTO_GENERATED                  │
│  - Status: PENDING                           │
│  - Created by: Staff ID                      │
│  - Timestamp: Current time                   │
│  - Items: Order items list                   │
│  - Total: Calculated amount                  │
└────────┬─────────────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────────────┐
│  Create Audit Log                            │
│  - Action: ORDER_CREATED                     │
│  - User: Staff ID                            │
│  - Details: Order info                       │
└────────┬─────────────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────────────┐
│  Return Order Details                        │
│  {                                           │
│    "orderId": 12345,                         │
│    "orderNumber": "ORD-20241210-001",        │
│    "status": "PENDING",                      │
│    "total": 15.50,                           │
│    "items": [...],                           │
│    "createdAt": "2024-12-10T10:30:00Z"       │
│  }                                           │
└────────┬─────────────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────────────┐
│  Frontend Shows Order Confirmation           │
│  - Order number                              │
│  - Items ordered                             │
│  - Total amount                              │
│  - Payment options                           │
└──────────────────────────────────────────────┘
```

### 2. Order Status Updates

```
Order Status Flow:
┌──────────┐    ┌──────────┐    ┌──────────┐    ┌──────────┐    ┌──────────┐
│ PENDING  │ ──►│PREPARING │ ──►│  READY   │ ──►│COMPLETED │ ──►│  PAID    │
└──────────┘    └──────────┘    └──────────┘    └──────────┘    └──────────┘
     │               │               │               │
     │               │               │               └──► Archive
     ▼               ▼               ▼
┌──────────┐    ┌──────────┐    ┌──────────┐
│CANCELLED │    │CANCELLED │    │CANCELLED │
└──────────┘    └──────────┘    └──────────┘

Status Update Process:
1. Staff clicks status update button
2. PUT /api/orders/{orderId}/status
3. OrderService validates status transition
4. Update order status in database
5. Create audit log entry
6. Send notification (if configured)
   - Telegram: "Order #123 is ready!"
   - Email: Customer notification
7. Return updated order
```

---

## 💳 Payment Processing Flow

### Bakong KHQR Payment Flow

```
┌─────────────┐
│   Staff     │
│ Checkout    │
└──────┬──────┘
       │
       ▼
┌──────────────────────────────────────────────┐
│  Select Payment Method                       │
│  - Cash                                      │
│  - Bakong KHQR                               │
│  - Card (future)                             │
└────────┬─────────────────────────────────────┘
         │
         │ (Bakong selected)
         ▼
┌──────────────────────────────────────────────┐
│  POST /api/bakong/generate-qr                │
│  {                                           │
│    "orderId": 12345,                         │
│    "amount": 15.50,                          │
│    "currency": "USD"                         │
│  }                                           │
└────────┬─────────────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────────────┐
│  BakongService.generateQR()                  │
│  1. Validate amount > 0                      │
│  2. Check Bakong token validity              │
│  3. If token expired, refresh token          │
└────────┬─────────────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────────────┐
│  Call Bakong API                             │
│  POST https://api-bakong.nbc.gov.kh/v1/qr   │
│  Headers:                                    │
│    Authorization: Bearer {token}             │
│  Body:                                       │
│    {                                         │
│      "merchantId": "sophara_len1@bkrt",      │
│      "merchantName": "COFFEE POS",           │
│      "amount": 15.50,                        │
│      "currency": "USD",                      │
│      "billNumber": "ORD-20241210-001"        │
│    }                                         │
└────────┬─────────────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────────────┐
│  Bakong Returns QR Data                      │
│  {                                           │
│    "qrCode": "data:image/png;base64,iVB...", │
│    "qrString": "khqr://...",                 │
│    "transactionId": "TXN123456",             │
│    "expiresAt": "2024-12-10T11:00:00Z"       │
│  }                                           │
└────────┬─────────────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────────────┐
│  Display QR Code to Customer                 │
│  - Show QR image                             │
│  - Display amount                            │
│  - Show timer (expiry countdown)             │
│  - Instructions: "Scan with Bakong app"      │
└────────┬─────────────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────────────┐
│  Customer Scans QR with Bakong App           │
│  - Opens Bakong/ABA/Wing app                 │
│  - Scans QR code                             │
│  - Confirms payment                          │
└────────┬─────────────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────────────┐
│  Poll Payment Status (Frontend)              │
│  GET /api/bakong/check-payment/{txnId}       │
│  Every 2 seconds for up to 2 minutes         │
└────────┬─────────────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────────────┐
│  BakongService.checkPaymentStatus()          │
│  GET https://api-bakong.nbc.gov.kh/v1/      │
│      payment/status/{transactionId}          │
└────────┬─────────────────────────────────────┘
         │
         ├─── Status? ───┐
         │               │
         ▼ SUCCESS       ▼ PENDING/FAILED
┌──────────────┐    ┌──────────────┐
│ Update Order │    │ Keep Polling │
│ Status: PAID │    │ or Timeout   │
└────────┬─────┘    └──────────────┘
         │
         ▼
┌──────────────────────────────────────────────┐
│  Update Order Record                         │
│  - Status: PAID                              │
│  - Payment method: BAKONG                    │
│  - Transaction ID: TXN123456                 │
│  - Paid at: Current timestamp                │
└────────┬─────────────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────────────┐
│  Send Notifications                          │
│  - Telegram: "Payment received $15.50"       │
│  - Email receipt to customer                 │
└────────┬─────────────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────────────┐
│  Print Receipt / Show Success                │
│  - Order details                             │
│  - Payment confirmation                      │
│  - Thank you message                         │
└──────────────────────────────────────────────┘
```

### Cash Payment Flow

```
┌─────────────┐
│   Staff     │
│  Cash Pay   │
└──────┬──────┘
       │
       ▼
┌──────────────────────────────────────────────┐
│  Enter Amount Received                       │
│  - Display total: $15.50                     │
│  - Staff enters: $20.00                      │
│  - Calculate change: $4.50                   │
└────────┬─────────────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────────────┐
│  POST /api/orders/{orderId}/pay-cash         │
│  {                                           │
│    "amountReceived": 20.00,                  │
│    "paymentMethod": "CASH"                   │
│  }                                           │
└────────┬─────────────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────────────┐
│  OrderService.processCashPayment()           │
│  - Validate amount >= total                  │
│  - Calculate change                          │
│  - Update order status: PAID                 │
│  - Record payment details                    │
└────────┬─────────────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────────────┐
│  Display Change Due                          │
│  - Total: $15.50                             │
│  - Received: $20.00                          │
│  - Change: $4.50                             │
│  - Print receipt                             │
└──────────────────────────────────────────────┘
```

---

## 📦 Inventory Management Flow

### 1. Add/Update Ingredient

```
┌─────────────┐
│   Admin     │
│  Inventory  │
└──────┬──────┘
       │
       ▼
┌──────────────────────────────────────────────┐
│  POST /api/ingredients                       │
│  {                                           │
│    "name": "Coffee Beans",                   │
│    "unit": "KG",                             │
│    "quantity": 50.0,                         │
│    "minQuantity": 10.0,                      │
│    "costPerUnit": 15.00,                     │
│    "supplier": "Coffee Co."                  │
│  }                                           │
└────────┬─────────────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────────────┐
│  IngredientService.saveIngredient()          │
│  - Validate data                             │
│  - Check for duplicates                      │
│  - Save to database                          │
└────────┬─────────────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────────────┐
│  Check if Below Minimum                      │
│  if (quantity < minQuantity)                 │
└────────┬─────────────────────────────────────┘
         │
         ▼ YES
┌──────────────────────────────────────────────┐
│  Send Low Stock Alert                        │
│  - Telegram: "⚠️ Coffee Beans low: 5kg left" │
│  - Email to manager                          │
└──────────────────────────────────────────────┘
```

### 2. Auto Stock Deduction on Order

```
Order Created
     │
     ▼
┌──────────────────────────────────────────────┐
│  For each product in order:                  │
│  1. Get product recipe                       │
│     Product: "Latte"                         │
│     Recipe:                                  │
│       - Coffee beans: 0.02 kg                │
│       - Milk: 0.25 L                         │
│       - Sugar: 0.01 kg                       │
└────────┬─────────────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────────────┐
│  For each ingredient in recipe:              │
│  - Calculate needed quantity                 │
│    Quantity = recipe_qty × product_qty       │
│  - Check if enough stock                     │
│    if (current_stock < needed_qty)           │
│      throw InsufficientStockException        │
└────────┬─────────────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────────────┐
│  Deduct from Inventory                       │
│  UPDATE ingredients                          │
│  SET quantity = quantity - needed_qty        │
│  WHERE id = ingredient_id                    │
└────────┬─────────────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────────────┐
│  Create Inventory Transaction Log            │
│  - Ingredient ID                             │
│  - Quantity deducted                         │
│  - Reason: "ORDER_#{orderId}"                │
│  - Timestamp                                 │
│  - User ID                                   │
└──────────────────────────────────────────────┘
```

---

## ⏰ Shift Management Flow

### 1. Start Shift

```
┌─────────────┐
│   Staff     │
│ Clock In    │
└──────┬──────┘
       │
       ▼
┌──────────────────────────────────────────────┐
│  POST /api/shifts/start                      │
│  {                                           │
│    "staffId": 123,                           │
│    "openingCash": 100.00                     │
│  }                                           │
└────────┬─────────────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────────────┐
│  ShiftService.startShift()                   │
│  - Check if staff has open shift             │
│  - If yes, return error                      │
│  - Create new shift record                   │
└────────┬─────────────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────────────┐
│  Create Shift Record                         │
│  - Shift ID: AUTO                            │
│  - Staff ID: 123                             │
│  - Start time: Current timestamp             │
│  - Opening cash: 100.00                      │
│  - Status: ACTIVE                            │
└────────┬─────────────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────────────┐
│  Create Audit Log                            │
│  - Action: SHIFT_STARTED                     │
│  - Staff: Staff ID                           │
│  - Timestamp                                 │
└────────┬─────────────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────────────┐
│  Return Shift Details                        │
│  - Shift ID                                  │
│  - Start time                                │
│  - Opening cash                              │
└──────────────────────────────────────────────┘
```

### 2. End Shift

```
┌─────────────┐
│   Staff     │
│ Clock Out   │
└──────┬──────┘
       │
       ▼
┌──────────────────────────────────────────────┐
│  Count Cash Drawer                           │
│  - Count physical cash                       │
│  - Enter closing cash amount                 │
└────────┬─────────────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────────────┐
│  POST /api/shifts/{shiftId}/end              │
│  {                                           │
│    "closingCash": 450.00,                    │
│    "notes": "Busy day, no issues"            │
│  }                                           │
└────────┬─────────────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────────────┐
│  ShiftService.endShift()                     │
│  1. Get all orders during shift              │
│  2. Calculate totals:                        │
│     - Total sales                            │
│     - Cash sales                             │
│     - Bakong sales                           │
│     - Number of orders                       │
│  3. Calculate discrepancy:                   │
│     expected = opening_cash + cash_sales     │
│     discrepancy = closing_cash - expected    │
└────────┬─────────────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────────────┐
│  Update Shift Record                         │
│  - End time: Current timestamp               │
│  - Closing cash: 450.00                      │
│  - Total sales: 350.00                       │
│  - Discrepancy: 0.00 (or +/- amount)         │
│  - Status: CLOSED                            │
└────────┬─────────────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────────────┐
│  Generate Shift Report                       │
│  - Shift summary                             │
│  - Sales breakdown                           │
│  - Discrepancy (if any)                      │
│  - Top selling items                         │
└────────┬─────────────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────────────┐
│  Send Notifications                          │
│  - Telegram: Shift report summary            │
│  - Email to manager (if discrepancy)         │
└──────────────────────────────────────────────┘
```

---

## 📊 Reporting Flow

### Dashboard Statistics

```
┌─────────────┐
│   Manager   │
│  Dashboard  │
└──────┬──────┘
       │
       ▼
┌──────────────────────────────────────────────┐
│  GET /api/dashboard/stats                    │
│  ?startDate=2024-12-01                       │
│  &endDate=2024-12-10                         │
└────────┬─────────────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────────────┐
│  DashboardService.getStats()                 │
│  Query database for:                         │
│  1. Total revenue                            │
│  2. Total orders                             │
│  3. Average order value                      │
│  4. Top selling products                     │
│  5. Sales by payment method                  │
│  6. Sales by order type                      │
│  7. Hourly sales distribution                │
│  8. Low stock items                          │
└────────┬─────────────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────────────┐
│  Return Dashboard Data                       │
│  {                                           │
│    "totalRevenue": 15420.00,                 │
│    "totalOrders": 324,                       │
│    "averageOrderValue": 47.59,               │
│    "topProducts": [                          │
│      {"name": "Latte", "sales": 125},        │
│      {"name": "Cappuccino", "sales": 98}     │
│    ],                                        │
│    "paymentMethods": {                       │
│      "CASH": 8500.00,                        │
│      "BAKONG": 6920.00                       │
│    },                                        │
│    "lowStockItems": [...]                    │
│  }                                           │
└────────┬─────────────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────────────┐
│  Frontend Displays Dashboard                 │
│  - Revenue cards with trends                 │
│  - Charts (line, bar, pie)                   │
│  - Tables for products                       │
│  - Alerts for low stock                      │
└──────────────────────────────────────────────┘
```

### Generate Reports

```
┌─────────────┐
│   Manager   │
│   Reports   │
└──────┬──────┘
       │
       ▼
┌──────────────────────────────────────────────┐
│  Select Report Type                          │
│  - Daily Sales Report                        │
│  - Weekly Sales Report                       │
│  - Monthly Sales Report                      │
│  - Product Performance Report                │
│  - Inventory Report                          │
│  - Staff Performance Report                  │
└────────┬─────────────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────────────┐
│  GET /api/reports/{type}                     │
│  ?startDate=2024-12-01                       │
│  &endDate=2024-12-10                         │
│  &format=PDF                                 │
└────────┬─────────────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────────────┐
│  ReportService.generateReport()              │
│  - Query relevant data                       │
│  - Calculate metrics                         │
│  - Format data                               │
│  - Generate PDF/Excel/CSV                    │
└────────┬─────────────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────────────┐
│  Return Report File                          │
│  - Download PDF                              │
│  - Or display in browser                     │
│  - Or email to recipient                     │
└──────────────────────────────────────────────┘
```

---

## ❌ Error Handling Flow

### Global Error Handling

```
┌─────────────┐
│   Request   │
│   Occurs    │
└──────┬──────┘
       │
       ▼
┌──────────────────────────────────────────────┐
│  Any Exception Thrown                        │
│  - ValidationException                       │
│  - ResourceNotFoundException                 │
│  - AuthenticationException                   │
│  - InsufficientStockException                │
│  - PaymentException                          │
│  - etc.                                      │
└────────┬─────────────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────────────┐
│  GlobalExceptionHandler catches it           │
│  @RestControllerAdvice                       │
└────────┬─────────────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────────────┐
│  Log Error                                   │
│  - Log level (ERROR/WARN)                    │
│  - Exception type                            │
│  - Stack trace                               │
│  - Request details                           │
│  - User info (if available)                  │
└────────┬─────────────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────────────┐
│  Send Alert (if critical)                    │
│  - Telegram: "⚠️ Critical error occurred"    │
│  - Email to admin                            │
└────────┬─────────────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────────────┐
│  Return Error Response                       │
│  {                                           │
│    "error": "INSUFFICIENT_STOCK",            │
│    "message": "Not enough coffee beans",     │
│    "details": "Required: 5kg, Available: 2kg"│
│    "timestamp": "2024-12-10T10:30:00Z",      │
│    "path": "/api/orders"                     │
│  }                                           │
│  HTTP Status: 400/404/500/etc.               │
└────────┬─────────────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────────────┐
│  Frontend Displays Error                     │
│  - Toast notification                        │
│  - Error modal                               │
│  - Inline error message                      │
│  - Suggested action                          │
└──────────────────────────────────────────────┘
```

### Rate Limiting

```
┌─────────────┐
│   Request   │
│   Arrives   │
└──────┬──────┘
       │
       ▼
┌──────────────────────────────────────────────┐
│  RateLimiterService checks request count     │
│  - Get client IP                             │
│  - Check requests in time window             │
│  - Limit: 100 requests per minute            │
└────────┬─────────────────────────────────────┘
         │
         ├─── Within limit? ───┐
         │                     │
         ▼ YES                 ▼ NO
┌──────────────┐    ┌──────────────────────┐
│ Allow        │    │ Return 429           │
│ Request      │    │ Too Many Requests    │
└──────────────┘    │ Retry-After: 60s     │
                    └──────────────────────┘
```

---

## 🔔 Notification System Flow

### Telegram Notifications

```
┌─────────────┐
│   Event     │
│  Triggered  │
└──────┬──────┘
       │
       ▼
┌──────────────────────────────────────────────┐
│  Events that trigger notifications:          │
│  - Order created                             │
│  - Payment received                          │
│  - Shift ended                               │
│  - Low stock alert                           │
│  - System error (critical)                   │
└────────┬─────────────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────────────┐
│  TelegramService.sendMessage()               │
│  - Format message                            │
│  - Add emojis for readability                │
│  - Include relevant details                  │
└────────┬─────────────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────────────┐
│  POST https://api.telegram.org/bot{token}/   │
│       sendMessage                            │
│  {                                           │
│    "chat_id": "{TELEGRAM_CHAT_ID}",          │
│    "text": "💰 Payment received: $15.50",    │
│    "parse_mode": "HTML"                      │
│  }                                           │
└────────┬─────────────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────────────┐
│  Telegram sends notification to phone        │
│  - User receives push notification           │
│  - Opens Telegram to view message            │
└──────────────────────────────────────────────┘
```

### Email Notifications

```
┌─────────────┐
│   Event     │
│  Triggered  │
└──────┬──────┘
       │
       ▼
┌──────────────────────────────────────────────┐
│  EmailService.sendEmail()                    │
│  - Create email template                     │
│  - Populate with data                        │
│  - Format HTML                               │
└────────┬─────────────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────────────┐
│  Connect to Gmail SMTP                       │
│  - Host: smtp.gmail.com                      │
│  - Port: 587 (TLS)                           │
│  - Auth: Gmail app password                  │
└────────┬─────────────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────────────┐
│  Send Email                                  │
│  - From: lensophara@gmail.com                │
│  - To: customer@example.com                  │
│  - Subject: "Order Receipt #12345"           │
│  - Body: HTML with order details             │
│  - Attachments: Receipt PDF (optional)       │
└────────┬─────────────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────────────┐
│  Customer receives email                     │
│  - Inbox notification                        │
│  - Opens email with receipt                  │
└──────────────────────────────────────────────┘
```

---

## 🚀 Deployment Process Flow

### Production Deployment

```
┌─────────────┐
│  Developer  │
│   Changes   │
└──────┬──────┘
       │
       ▼
┌──────────────────────────────────────────────┐
│  Local Development                           │
│  - Write code                                │
│  - Test locally                              │
│  - Commit changes                            │
└────────┬─────────────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────────────┐
│  git commit -m "Add feature X"               │
│  git push origin main                        │
└────────┬─────────────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────────────┐
│  GitHub receives push                        │
│  - Code stored in repository                 │
│  - Triggers webhooks                         │
└────────┬─────────────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────────────┐
│  Render/Railway detects changes              │
│  - Auto-deploy enabled                       │
│  - Starts build process                      │
└────────┬─────────────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────────────┐
│  Build Backend (Spring Boot)                 │
│  1. Pull code from GitHub                    │
│  2. Build Docker image                       │
│     FROM eclipse-temurin:21-jdk-alpine       │
│  3. Run Maven build                          │
│     ./mvnw clean package -DskipTests         │
│  4. Create final image with JAR              │
└────────┬─────────────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────────────┐
│  Build Frontend (Next.js)                    │
│  1. Pull code from GitHub                    │
│  2. Install dependencies                     │
│     npm install                              │
│  3. Build production bundle                  │
│     npm run build                            │
│  4. Start Next.js server                     │
│     npm run start                            │
└────────┬─────────────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────────────┐
│  Deploy Services                             │
│  - Backend: https://aromapos-backend.com     │
│  - Frontend: https://aromapos.com            │
│  - Health checks pass                        │
│  - SSL certificates active                   │
└────────┬─────────────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────────────┐
│  Post-Deployment                             │
│  - Run smoke tests                           │
│  - Monitor logs                              │
│  - Send deployment notification              │
│  - Update status page                        │
└──────────────────────────────────────────────┘
```

---

## 📱 Mobile Responsiveness Flow

```
Device Detection Flow:
┌─────────────┐
│   User      │
│  Opens App  │
└──────┬──────┘
       │
       ▼
┌──────────────────────────────────────────────┐
│  Detect Device Type                          │
│  - Screen width < 640px: Mobile              │
│  - 640px - 1024px: Tablet                    │
│  - > 1024px: Desktop                         │
└────────┬─────────────────────────────────────┘
         │
         ├────────────────┬─────────────────┐
         │                │                 │
         ▼ Mobile         ▼ Tablet          ▼ Desktop
┌──────────────┐  ┌──────────────┐  ┌──────────────┐
│ Mobile UI    │  │ Tablet UI    │  │ Desktop UI   │
│ - Single col │  │ - 2 columns  │  │ - 3 columns  │
│ - Stack menu │  │ - Side menu  │  │ - Full menu  │
│ - Touch opt  │  │ - Mixed      │  │ - Mouse opt  │
└──────────────┘  └──────────────┘  └──────────────┘
```

---

## 🔒 Security Process Flow

### Request Security

```
Every Request Flow:
┌─────────────┐
│   Request   │
│   Arrives   │
└──────┬──────┘
       │
       ▼
┌──────────────────────────────────────────────┐
│  SecurityHeadersFilter                       │
│  Add security headers:                       │
│  - X-Content-Type-Options: nosniff           │
│  - X-Frame-Options: DENY                     │
│  - X-XSS-Protection: 1; mode=block           │
│  - Content-Security-Policy: ...              │
└────────┬─────────────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────────────┐
│  CORS Check (CorsConfig)                     │
│  - Check origin                              │
│  - Validate HTTP method                      │
│  - Check headers                             │
└────────┬─────────────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────────────┐
│  JWT Authentication (if protected route)     │
│  - Extract token                             │
│  - Validate signature                        │
│  - Check expiration                          │
│  - Extract user info                         │
└────────┬─────────────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────────────┐
│  Rate Limiting                               │
│  - Check request count                       │
│  - Block if exceeded                         │
└────────┬─────────────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────────────┐
│  Input Validation                            │
│  - Sanitize inputs                           │
│  - Validate data types                       │
│  - Check constraints                         │
└────────┬─────────────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────────────┐
│  Process Request                             │
│  - Execute business logic                    │
│  - Return response                           │
└──────────────────────────────────────────────┘
```

---

## 📝 Summary

### Key System Flows:
1. ✅ **Authentication** - JWT + Google OAuth
2. ✅ **Order Management** - Create → Process → Complete → Pay
3. ✅ **Payment** - Cash + Bakong KHQR with real-time status
4. ✅ **Inventory** - Auto-deduction + Low stock alerts
5. ✅ **Shifts** - Start → Track sales → End with reports
6. ✅ **Reporting** - Real-time dashboard + Downloadable reports
7. ✅ **Notifications** - Telegram + Email for key events
8. ✅ **Security** - Multi-layer protection on all requests

### Integration Points:
- **Bakong API** - Payment processing
- **Telegram Bot** - Real-time notifications
- **Gmail SMTP** - Email notifications
- **Google OAuth** - Single sign-on

### Deployment:
- **Docker** - Containerized deployment
- **Render/Railway** - Cloud hosting
- **GitHub** - Version control + CI/CD

---

**📄 Document Version:** 1.0
**📅 Last Updated:** December 10, 2024
**👤 System:** AromaPOS Coffee Point of Sale
**🏢 Business:** Aroma Specialty Coffee
