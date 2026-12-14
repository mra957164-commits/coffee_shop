# 🚚 Delivery Tracking System - Complete Process Flow

## Real-Time GPS Delivery Tracking for AromaPOS

**Version:** 1.0  
**Date:** December 10, 2024  
**Purpose:** Live delivery tracking with GPS breadcrumbs

---

## 📋 Table of Contents

1. [System Overview](#system-overview)
2. [Delivery Order Creation](#delivery-order-creation)
3. [Driver Assignment](#driver-assignment)
4. [GPS Tracking Process](#gps-tracking-process)
5. [Customer Tracking View](#customer-tracking-view)
6. [Delivery Completion](#delivery-completion)
7. [Database Schema](#database-schema)
8. [API Endpoints](#api-endpoints)
9. [Frontend Implementation](#frontend-implementation)

---

## 🎯 System Overview

### Architecture Diagram

```
┌────────────────────────────────────────────────────────────────────┐
│                    DELIVERY TRACKING SYSTEM                        │
└────────────────────────────────────────────────────────────────────┘

┌─────────────┐         ┌─────────────┐         ┌─────────────┐
│   Customer  │         │   Driver    │         │    Admin    │
│  (Mobile)   │         │  (Mobile)   │         │  (Desktop)  │
└──────┬──────┘         └──────┬──────┘         └──────┬──────┘
       │                       │                        │
       │ View tracking         │ Update location        │ Monitor all
       │ See ETA               │ Change status          │ deliveries
       │                       │ GPS breadcrumbs        │
       ▼                       ▼                        ▼
┌────────────────────────────────────────────────────────────────────┐
│                        FRONTEND LAYER                              │
│  - Customer Tracking Page (Public)                                 │
│  - Driver App Interface (Authenticated)                            │
│  - Admin Dashboard (Authenticated)                                 │
└───────────────────────────┬────────────────────────────────────────┘
                            │ REST API + WebSocket (future)
                            ▼
┌────────────────────────────────────────────────────────────────────┐
│                        BACKEND API                                 │
│  - Order Management Service                                        │
│  - Location Tracking Service                                       │
│  - ETA Calculation Service                                         │
│  - Notification Service                                            │
└───────────────────────────┬────────────────────────────────────────┘
                            │
                            ▼
┌────────────────────────────────────────────────────────────────────┐
│                        DATABASE                                    │
│  - Orders (with delivery info)                                     │
│  - Device Travel Breadcrumb (GPS coordinates)                      │
│  - Drivers (user role)                                             │
└────────────────────────────────────────────────────────────────────┘
```

### Key Features

1. **Real-Time GPS Tracking**
   - Driver location updates every 10-30 seconds
   - GPS breadcrumb trail stored in database
   - Accurate location with latitude/longitude
   - Battery level monitoring

2. **ETA Calculation**
   - Distance-based estimation
   - Traffic consideration (future)
   - Dynamic ETA updates
   - Arrival notifications

3. **Multi-View Interface**
   - Customer public tracking page
   - Driver mobile app
   - Admin monitoring dashboard

4. **Status Management**
   - Order placed
   - Driver assigned
   - Picked up
   - In transit
   - Delivered

---

## 📦 Delivery Order Creation

### Complete Flow Diagram

```
┌─────────────┐
│   Customer  │
│    Places   │
│    Order    │
└──────┬──────┘
       │
       ▼
┌──────────────────────────────────────────────────────────────┐
│  1. Select Delivery Option                                   │
│  - Order Type: DELIVERY                                      │
│  - Delivery Address: "123 Main St, Phnom Penh"              │
│  - Customer Phone: "012-345-678"                             │
│  - Customer Name: "John Doe"                                 │
└──────┬───────────────────────────────────────────────────────┘
       │
       ▼
┌──────────────────────────────────────────────────────────────┐
│  2. POS Staff Creates Order                                  │
│                                                              │
│  POST /api/orders                                            │
│  {                                                           │
│    "items": [                                                │
│      {"productId": 1, "quantity": 2},                        │
│      {"productId": 5, "quantity": 1}                         │
│    ],                                                        │
│    "customerName": "John Doe",                               │
│    "customerPhone": "012-345-678",                           │
│    "customerEmail": "john@example.com",                      │
│    "orderType": "DELIVERY",                                  │
│    "deliveryAddress": "123 Main St, Phnom Penh",             │
│    "deliveryNotes": "Call when nearby",                      │
│    "total": 15.50                                            │
│  }                                                           │
└──────┬───────────────────────────────────────────────────────┘
       │
       ▼
┌──────────────────────────────────────────────────────────────┐
│  3. Backend Creates Order Record                             │
│  - Order ID: 12345                                           │
│  - Order Number: ORD-20241210-001                            │
│  - Status: PENDING                                           │
│  - Type: DELIVERY                                            │
│  - Delivery Address: Stored                                  │
│  - Assigned Driver: NULL (not assigned yet)                  │
└──────┬───────────────────────────────────────────────────────┘
       │
       ▼
┌──────────────────────────────────────────────────────────────┐
│  4. Payment Processing                                       │
│  - Customer pays (Cash on Delivery or Bakong)                │
│  - If pre-paid: Status → PAID                                │
│  - If COD: Status → PENDING_PAYMENT                          │
└──────┬───────────────────────────────────────────────────────┘
       │
       ▼
┌──────────────────────────────────────────────────────────────┐
│  5. Order Ready for Delivery                                 │
│  - Kitchen prepares order                                    │
│  - Status: PREPARING → READY                                 │
│  - Notification to assign driver                             │
└──────┬───────────────────────────────────────────────────────┘
       │
       ▼
┌──────────────────────────────────────────────────────────────┐
│  6. Customer Receives Tracking Link                          │
│                                                              │
│  SMS/Email/WhatsApp:                                         │
│  "Your order #ORD-20241210-001 is being prepared!           │
│   Track your delivery:                                       │
│   https://aromapos.com/track/abc123xyz"                      │
│                                                              │
│  - Unique tracking ID generated                              │
│  - Public URL (no login required)                            │
└──────────────────────────────────────────────────────────────┘
```

---

## 👤 Driver Assignment

### Assignment Process Flow

```
┌─────────────┐
│   Manager   │
│  or Admin   │
└──────┬──────┘
       │
       ▼
┌──────────────────────────────────────────────────────────────┐
│  1. View Available Drivers                                   │
│                                                              │
│  GET /api/drivers/available                                  │
│                                                              │
│  Response:                                                   │
│  [                                                           │
│    {                                                         │
│      "id": 101,                                              │
│      "name": "Driver A",                                     │
│      "phone": "012-111-222",                                 │
│      "status": "AVAILABLE",                                  │
│      "currentLocation": {                                    │
│        "lat": 11.5564,                                       │
│        "lng": 104.9282                                       │
│      },                                                      │
│      "activeDeliveries": 0,                                  │
│      "vehicleType": "Motorcycle"                             │
│    },                                                        │
│    ...                                                       │
│  ]                                                           │
└──────┬───────────────────────────────────────────────────────┘
       │
       ▼
┌──────────────────────────────────────────────────────────────┐
│  2. Assign Driver to Order                                   │
│                                                              │
│  POST /api/orders/12345/assign-driver                        │
│  {                                                           │
│    "driverId": 101,                                          │
│    "estimatedPickupTime": "2024-12-10T11:00:00Z"            │
│  }                                                           │
└──────┬───────────────────────────────────────────────────────┘
       │
       ▼
┌──────────────────────────────────────────────────────────────┐
│  3. Backend Updates Order                                    │
│  - Assigned Driver ID: 101                                   │
│  - Assigned At: Current timestamp                            │
│  - Status: ASSIGNED                                          │
│  - Estimated Pickup: Stored                                  │
└──────┬───────────────────────────────────────────────────────┘
       │
       ▼
┌──────────────────────────────────────────────────────────────┐
│  4. Notify Driver                                            │
│                                                              │
│  Telegram/SMS to Driver:                                     │
│  "🚚 New delivery assigned!                                  │
│   Order: #ORD-20241210-001                                   │
│   Pickup: Aroma Coffee Shop                                  │
│   Deliver to: 123 Main St                                    │
│   Customer: John Doe (012-345-678)                           │
│   View details: [Link]"                                      │
└──────┬───────────────────────────────────────────────────────┘
       │
       ▼
┌──────────────────────────────────────────────────────────────┐
│  5. Driver Accepts                                           │
│  - Opens driver app                                          │
│  - Views order details                                       │
│  - Clicks "Accept Delivery"                                  │
│  - Status: ACCEPTED                                          │
└──────────────────────────────────────────────────────────────┘
```

### Auto-Assignment Algorithm (Future Enhancement)

```
┌──────────────────────────────────────────────────────────────┐
│  Automatic Driver Assignment Logic                           │
└──────────────────────────────────────────────────────────────┘

When order is ready:
1. Get all available drivers
2. Filter drivers:
   - Status = AVAILABLE
   - Current active deliveries < max (e.g., 2)
   - Within service radius
3. Calculate scores for each driver:
   - Distance from shop: Closer = Higher score
   - Number of active deliveries: Fewer = Higher score
   - Delivery history: More completed = Higher score
   - Customer ratings: Higher rating = Higher score
4. Select driver with highest score
5. Assign automatically
6. If driver doesn't accept within 60 seconds, assign to next
```

---

## 📍 GPS Tracking Process

### Real-Time Location Tracking Flow

```
┌─────────────┐
│   Driver    │
│   Mobile    │
│   Device    │
└──────┬──────┘
       │
       │ GPS Location Updates
       │ Every 10-30 seconds
       │
       ▼
┌──────────────────────────────────────────────────────────────┐
│  1. Driver App Captures Location                             │
│                                                              │
│  navigator.geolocation.watchPosition()                       │
│  {                                                           │
│    latitude: 11.5564,                                        │
│    longitude: 104.9282,                                      │
│    accuracy: 10,          // meters                          │
│    altitude: 25,          // meters                          │
│    speed: 8.5,            // m/s                             │
│    heading: 180,          // degrees                         │
│    timestamp: 1702198800000                                  │
│  }                                                           │
│                                                              │
│  Additional data:                                            │
│  - Battery level                                             │
│  - Network type (4G, WiFi)                                   │
│  - App status (foreground/background)                        │
└──────┬───────────────────────────────────────────────────────┘
       │
       ▼
┌──────────────────────────────────────────────────────────────┐
│  2. Send Location to Backend                                 │
│                                                              │
│  POST /api/delivery/breadcrumb                               │
│  {                                                           │
│    "orderId": 12345,                                         │
│    "latitude": 11.5564,                                      │
│    "longitude": 104.9282,                                    │
│    "accuracy": 10,                                           │
│    "altitude": 25,                                           │
│    "speed": 8.5,                                             │
│    "heading": 180,                                           │
│    "batteryLevel": 75,                                       │
│    "networkType": "4G",                                      │
│    "status": "IN_TRANSIT",                                   │
│    "timestamp": "2024-12-10T11:30:00Z"                       │
│  }                                                           │
└──────┬───────────────────────────────────────────────────────┘
       │
       ▼
┌──────────────────────────────────────────────────────────────┐
│  3. Backend Stores Breadcrumb                                │
│                                                              │
│  INSERT INTO device_travel_breadcrumb (                      │
│    order_id,                                                 │
│    latitude,                                                 │
│    longitude,                                                │
│    accuracy,                                                 │
│    altitude,                                                 │
│    speed,                                                    │
│    heading,                                                  │
│    battery_level,                                            │
│    network_type,                                             │
│    status,                                                   │
│    timestamp                                                 │
│  ) VALUES (...)                                              │
│                                                              │
│  Breadcrumb ID: 9876                                         │
└──────┬───────────────────────────────────────────────────────┘
       │
       ▼
┌──────────────────────────────────────────────────────────────┐
│  4. Calculate ETA                                            │
│                                                              │
│  Current Location: (11.5564, 104.9282)                       │
│  Destination: (11.5500, 104.9200)                            │
│                                                              │
│  Distance Calculation (Haversine formula):                   │
│  distance = 2 * R * arcsin(sqrt(                             │
│    sin²((lat2-lat1)/2) +                                     │
│    cos(lat1) * cos(lat2) * sin²((lon2-lon1)/2)               │
│  ))                                                          │
│  where R = 6371 km (Earth radius)                            │
│                                                              │
│  Distance: 1.2 km                                            │
│  Average Speed: 8.5 m/s = 30.6 km/h                          │
│  ETA: 1.2 km / 30.6 km/h = 2.35 minutes ≈ 2 mins            │
│                                                              │
│  Enhanced ETA (with traffic):                                │
│  - Add buffer for stops: +20%                                │
│  - Add traffic factor: +10%                                  │
│  - Final ETA: ~3 minutes                                     │
└──────┬───────────────────────────────────────────────────────┘
       │
       ▼
┌──────────────────────────────────────────────────────────────┐
│  5. Update Order ETA                                         │
│                                                              │
│  UPDATE orders                                               │
│  SET estimated_arrival = NOW() + INTERVAL '3 minutes'        │
│  WHERE id = 12345                                            │
└──────┬───────────────────────────────────────────────────────┘
       │
       ▼
┌──────────────────────────────────────────────────────────────┐
│  6. Notify Customer (if near)                                │
│                                                              │
│  If distance < 500m:                                         │
│    Send SMS/Email/Push:                                      │
│    "🚚 Your driver is nearby! ETA: 3 minutes"                │
│                                                              │
│  If distance < 100m:                                         │
│    Send notification:                                        │
│    "🏠 Your driver is arriving now!"                         │
└──────────────────────────────────────────────────────────────┘
```

### GPS Tracking State Machine

```
Order Status Flow for Delivery:

PENDING
  ↓
PREPARING (kitchen making order)
  ↓
READY (order ready for pickup)
  ↓
ASSIGNED (driver assigned)
  ↓
PICKED_UP (driver collected order)
  ↓
IN_TRANSIT (driver on the way)
  ↓
NEARBY (within 500m of destination)
  ↓
ARRIVED (driver at location)
  ↓
DELIVERED (order handed to customer)
  ↓
COMPLETED (delivery confirmed)

Each status change:
1. Updates order record
2. Creates breadcrumb entry
3. Sends notifications
4. Logs audit trail
```

---

## 👀 Customer Tracking View

### Public Tracking Page Flow

```
┌─────────────┐
│  Customer   │
│   Clicks    │
│ Track Link  │
└──────┬──────┘
       │
       │ https://aromapos.com/track/abc123xyz
       │
       ▼
┌──────────────────────────────────────────────────────────────┐
│  1. Customer Tracking Page Loads                             │
│                                                              │
│  URL: /track/:trackingId                                     │
│  - No authentication required                                │
│  - Public access with unique token                           │
│  - Mobile-responsive design                                  │
└──────┬───────────────────────────────────────────────────────┘
       │
       ▼
┌──────────────────────────────────────────────────────────────┐
│  2. Fetch Order Details                                      │
│                                                              │
│  GET /api/delivery/track/:trackingId                         │
│                                                              │
│  Response:                                                   │
│  {                                                           │
│    "orderId": 12345,                                         │
│    "orderNumber": "ORD-20241210-001",                        │
│    "status": "IN_TRANSIT",                                   │
│    "items": [                                                │
│      {"name": "Cappuccino", "quantity": 2},                  │
│      {"name": "Croissant", "quantity": 1}                    │
│    ],                                                        │
│    "total": 15.50,                                           │
│    "deliveryAddress": "123 Main St, Phnom Penh",             │
│    "estimatedArrival": "2024-12-10T11:35:00Z",               │
│    "driver": {                                               │
│      "name": "Driver A",                                     │
│      "phone": "012-111-222",                                 │
│      "vehicle": "Motorcycle"                                 │
│    },                                                        │
│    "currentLocation": {                                      │
│      "latitude": 11.5564,                                    │
│      "longitude": 104.9282                                   │
│    },                                                        │
│    "destinationLocation": {                                  │
│      "latitude": 11.5500,                                    │
│      "longitude": 104.9200                                   │
│    },                                                        │
│    "breadcrumbs": [...]                                      │
│  }                                                           │
└──────┬───────────────────────────────────────────────────────┘
       │
       ▼
┌──────────────────────────────────────────────────────────────┐
│  3. Display Map with Live Tracking                           │
│                                                              │
│  ┌────────────────────────────────────────────────────────┐ │
│  │                   GOOGLE MAPS                          │ │
│  │                                                        │ │
│  │  📍 Your Location (destination)                        │ │
│  │      └─── 1.2 km ───┐                                  │ │
│  │                      │                                 │ │
│  │                      │  - - - Route                    │ │
│  │                      │                                 │ │
│  │  🚚 Driver Location                                     │ │
│  │     (animated marker)                                  │ │
│  │                                                        │ │
│  │  Trail: • • • • • (breadcrumb path)                    │ │
│  │                                                        │ │
│  └────────────────────────────────────────────────────────┘ │
│                                                              │
│  Order Status: 🚚 On the way                                 │
│  ETA: 3 minutes                                              │
│  Driver: Driver A (012-111-222)                              │
│  Order: 2x Cappuccino, 1x Croissant                         │
│  Total: $15.50                                               │
│                                                              │
│  [📞 Call Driver] [❌ Cancel Order]                          │
└──────────────────────────────────────────────────────────────┘
```

### Auto-Refresh Mechanism

```javascript
// Customer Tracking Page - Auto Refresh

// Poll for updates every 5 seconds
useEffect(() => {
  const interval = setInterval(async () => {
    try {
      const response = await fetch(`/api/delivery/track/${trackingId}`);
      const data = await response.json();
      
      // Update order status
      setOrderStatus(data.status);
      
      // Update driver location on map
      if (data.currentLocation) {
        updateDriverMarker(data.currentLocation);
        
        // Add to breadcrumb trail
        addBreadcrumb(data.currentLocation);
        
        // Recalculate ETA
        const eta = calculateETA(
          data.currentLocation,
          data.destinationLocation,
          data.driver.averageSpeed
        );
        setEstimatedArrival(eta);
      }
      
      // Check if delivered
      if (data.status === 'DELIVERED') {
        clearInterval(interval);
        showDeliveredNotification();
      }
      
    } catch (error) {
      console.error('Failed to fetch tracking data:', error);
    }
  }, 5000); // 5 seconds

  return () => clearInterval(interval);
}, [trackingId]);
```

### Map Display Components

```jsx
// Customer Tracking Map Component

import { GoogleMap, Marker, Polyline } from '@react-google-maps/api';

function DeliveryTrackingMap({ 
  driverLocation, 
  destinationLocation, 
  breadcrumbs 
}) {
  return (
    <GoogleMap
      center={driverLocation}
      zoom={15}
      mapContainerStyle={{ width: '100%', height: '400px' }}
    >
      {/* Driver Marker (animated) */}
      <Marker
        position={driverLocation}
        icon={{
          url: '/icons/delivery-bike.png',
          scaledSize: { width: 40, height: 40 }
        }}
        animation={google.maps.Animation.BOUNCE}
      />
      
      {/* Destination Marker */}
      <Marker
        position={destinationLocation}
        icon={{
          url: '/icons/home.png',
          scaledSize: { width: 40, height: 40 }
        }}
        label="Your Location"
      />
      
      {/* Breadcrumb Trail */}
      <Polyline
        path={breadcrumbs}
        options={{
          strokeColor: '#FF0000',
          strokeOpacity: 0.8,
          strokeWeight: 3,
          geodesic: true
        }}
      />
      
      {/* Route Line (future: Google Directions API) */}
      <Polyline
        path={[driverLocation, destinationLocation]}
        options={{
          strokeColor: '#0000FF',
          strokeOpacity: 0.5,
          strokeWeight: 2,
          geodesic: true,
          icons: [{
            icon: { path: google.maps.SymbolPath.FORWARD_CLOSED_ARROW },
            offset: '100%'
          }]
        }}
      />
    </GoogleMap>
  );
}
```

---

## ✅ Delivery Completion

### Delivery Completion Flow

```
┌─────────────┐
│   Driver    │
│   Arrives   │
└──────┬──────┘
       │
       ▼
┌──────────────────────────────────────────────────────────────┐
│  1. Driver Marks "Arrived"                                   │
│                                                              │
│  PUT /api/orders/12345/status                                │
│  {                                                           │
│    "status": "ARRIVED",                                      │
│    "location": {                                             │
│      "latitude": 11.5500,                                    │
│      "longitude": 104.9200                                   │
│    },                                                        │
│    "arrivedAt": "2024-12-10T11:35:00Z"                       │
│  }                                                           │
└──────┬───────────────────────────────────────────────────────┘
       │
       ▼
┌──────────────────────────────────────────────────────────────┐
│  2. Notify Customer                                          │
│                                                              │
│  SMS/Push:                                                   │
│  "🏠 Your driver has arrived!                                │
│   Please come out to collect your order.                     │
│   Driver: Driver A (012-111-222)"                            │
└──────┬───────────────────────────────────────────────────────┘
       │
       ▼
┌──────────────────────────────────────────────────────────────┐
│  3. Hand Over Order                                          │
│  - Driver hands order to customer                            │
│  - Customer verifies order                                   │
│  - If COD: Customer pays cash                                │
└──────┬───────────────────────────────────────────────────────┘
       │
       ▼
┌──────────────────────────────────────────────────────────────┐
│  4. Driver Confirms Delivery                                 │
│                                                              │
│  POST /api/orders/12345/complete-delivery                    │
│  {                                                           │
│    "status": "DELIVERED",                                    │
│    "deliveredAt": "2024-12-10T11:37:00Z",                    │
│    "paymentMethod": "CASH",                                  │
│    "paymentReceived": 20.00,                                 │
│    "changeGiven": 4.50,                                      │
│    "customerSignature": "data:image/png;base64...",          │
│    "deliveryPhoto": "data:image/jpeg;base64...",             │
│    "notes": "Delivered to customer at door"                  │
│  }                                                           │
└──────┬───────────────────────────────────────────────────────┘
       │
       ▼
┌──────────────────────────────────────────────────────────────┐
│  5. Backend Updates Order                                    │
│  - Status: DELIVERED                                         │
│  - Delivered At: Timestamp                                   │
│  - Payment Status: PAID (if COD)                             │
│  - Delivery Photo: Stored                                    │
│  - Completion time logged                                    │
└──────┬───────────────────────────────────────────────────────┘
       │
       ▼
┌──────────────────────────────────────────────────────────────┐
│  6. Send Confirmation                                        │
│                                                              │
│  To Customer:                                                │
│  SMS/Email:                                                  │
│  "✅ Delivery completed!                                     │
│   Thank you for your order!                                  │
│   Please rate your delivery: [Link]                          │
│   Receipt: [PDF Link]"                                       │
│                                                              │
│  To Driver:                                                  │
│  "✅ Delivery #ORD-20241210-001 completed!                   │
│   Earnings: $2.00                                            │
│   Ready for next delivery?"                                  │
└──────┬───────────────────────────────────────────────────────┘
       │
       ▼
┌──────────────────────────────────────────────────────────────┐
│  7. Customer Rating (Optional)                               │
│                                                              │
│  POST /api/orders/12345/rate                                 │
│  {                                                           │
│    "rating": 5,                                              │
│    "comment": "Fast delivery, food still hot!",              │
│    "driverRating": 5,                                        │
│    "foodQuality": 5                                          │
│  }                                                           │
└──────┬───────────────────────────────────────────────────────┘
       │
       ▼
┌──────────────────────────────────────────────────────────────┐
│  8. Update Driver Stats                                      │
│  - Total deliveries: +1                                      │
│  - Average rating: Recalculated                              │
│  - Earnings: +$2.00                                          │
│  - Completion rate: Updated                                  │
│  - Driver available for next order                           │
└──────────────────────────────────────────────────────────────┘
```

---

## 🗄️ Database Schema

### Device Travel Breadcrumb Table

```sql
CREATE TABLE device_travel_breadcrumb (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    order_id BIGINT NOT NULL,
    
    -- GPS Coordinates
    latitude DECIMAL(10, 8) NOT NULL,
    longitude DECIMAL(11, 8) NOT NULL,
    accuracy DECIMAL(10, 2),              -- meters
    altitude DECIMAL(10, 2),              -- meters above sea level
    
    -- Movement Data
    speed DECIMAL(10, 2),                 -- meters per second
    heading DECIMAL(5, 2),                -- degrees (0-360)
    
    -- Device Info
    battery_level INT,                    -- percentage (0-100)
    network_type VARCHAR(20),             -- 4G, 5G, WiFi, etc.
    
    -- Tracking Data
    status VARCHAR(50),                   -- IN_TRANSIT, NEARBY, ARRIVED
    timestamp TIMESTAMP NOT NULL,         -- when location was captured
    
    -- Additional Info
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Indexes
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    INDEX idx_order_id (order_id),
    INDEX idx_timestamp (timestamp),
    INDEX idx_status (status)
);
```

### Orders Table (Enhanced for Delivery)

```sql
CREATE TABLE orders (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    order_number VARCHAR(50) NOT NULL UNIQUE,
    
    -- Basic Info
    status VARCHAR(50) NOT NULL,
    total DECIMAL(10,2) NOT NULL,
    
    -- Customer Info
    customer_name VARCHAR(255),
    customer_phone VARCHAR(50),
    customer_email VARCHAR(255),
    
    -- Delivery-Specific Fields
    order_type VARCHAR(50),               -- DINE_IN, TAKEAWAY, DELIVERY
    delivery_address TEXT,
    delivery_latitude DECIMAL(10, 8),
    delivery_longitude DECIMAL(11, 8),
    delivery_notes TEXT,
    
    -- Driver Assignment
    assigned_driver_id BIGINT,
    assigned_at TIMESTAMP,
    
    -- Delivery Tracking
    picked_up_at TIMESTAMP,
    estimated_arrival TIMESTAMP,
    arrived_at TIMESTAMP,
    delivered_at TIMESTAMP,
    
    -- Delivery Proof
    delivery_photo_url VARCHAR(500),
    customer_signature_url VARCHAR(500),
    
    -- Payment
    payment_method VARCHAR(50),
    payment_status VARCHAR(50),
    paid_at TIMESTAMP,
    
    -- Timestamps
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    -- Relations
    created_by BIGINT NOT NULL,
    shift_id BIGINT,
    
    FOREIGN KEY (created_by) REFERENCES users(id),
    FOREIGN KEY (assigned_driver_id) REFERENCES users(id),
    FOREIGN KEY (shift_id) REFERENCES shifts(id),
    
    INDEX idx_status (status),
    INDEX idx_order_type (order_type),
    INDEX idx_assigned_driver (assigned_driver_id),
    INDEX idx_created_at (created_at)
);
```

### Drivers Table (User Extension)

```sql
-- Drivers are users with role = 'DRIVER'
-- Additional driver-specific data stored separately

CREATE TABLE driver_profiles (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    user_id BIGINT NOT NULL UNIQUE,
    
    -- Vehicle Info
    vehicle_type VARCHAR(50),             -- Motorcycle, Bicycle, Car
    vehicle_number VARCHAR(50),
    
    -- Status
    status VARCHAR(50) DEFAULT 'OFFLINE', -- AVAILABLE, BUSY, OFFLINE
    max_concurrent_deliveries INT DEFAULT 2,
    
    -- Performance Metrics
    total_deliveries INT DEFAULT 0,
    completed_deliveries INT DEFAULT 0,
    cancelled_deliveries INT DEFAULT 0,
    average_rating DECIMAL(3, 2) DEFAULT 0.00,
    total_earnings DECIMAL(10, 2) DEFAULT 0.00,
    
    -- Current Location
    last_known_latitude DECIMAL(10, 8),
    last_known_longitude DECIMAL(11, 8),
    last_location_update TIMESTAMP,
    
    -- Working Hours
    is_online BOOLEAN DEFAULT FALSE,
    online_since TIMESTAMP,
    
    -- Timestamps
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_status (status),
    INDEX idx_user_id (user_id)
);
```

---

## 🔌 API Endpoints

### Complete API Reference for Delivery Tracking

```
┌────────────────────────────────────────────────────────────┐
│              DELIVERY TRACKING API                         │
├────────────────────────────────────────────────────────────┤
│                                                            │
│  PUBLIC (No Auth)                                          │
│  GET    /api/delivery/track/:trackingId                    │
│                                                            │
│  DRIVER (Auth Required)                                    │
│  POST   /api/delivery/breadcrumb                           │
│  GET    /api/delivery/my-deliveries                        │
│  PUT    /api/orders/:id/pick-up                            │
│  PUT    /api/orders/:id/arrive                             │
│  POST   /api/orders/:id/complete-delivery                  │
│                                                            │
│  ADMIN/MANAGER (Auth Required)                             │
│  POST   /api/orders/:id/assign-driver                      │
│  GET    /api/drivers/available                             │
│  GET    /api/delivery/live-tracking                        │
│  GET    /api/delivery/breadcrumbs/:orderId                 │
│  GET    /api/delivery/analytics                            │
│                                                            │
└────────────────────────────────────────────────────────────┘
```

### Detailed Endpoint Documentation

#### 1. Get Tracking Info (Public)

```http
GET /api/delivery/track/:trackingId

Headers:
  None (public endpoint)

Response 200:
{
  "orderId": 12345,
  "orderNumber": "ORD-20241210-001",
  "status": "IN_TRANSIT",
  "trackingId": "abc123xyz",
  "items": [
    {
      "name": "Cappuccino",
      "quantity": 2,
      "price": 4.50
    }
  ],
  "total": 15.50,
  "deliveryAddress": "123 Main St, Phnom Penh",
  "estimatedArrival": "2024-12-10T11:35:00Z",
  "driver": {
    "name": "Driver A",
    "phone": "012-111-222",
    "vehicle": "Motorcycle",
    "photo": "/uploads/drivers/driver-a.jpg"
  },
  "currentLocation": {
    "latitude": 11.5564,
    "longitude": 104.9282,
    "lastUpdate": "2024-12-10T11:30:00Z"
  },
  "destinationLocation": {
    "latitude": 11.5500,
    "longitude": 104.9200
  },
  "breadcrumbs": [
    {
      "latitude": 11.5600,
      "longitude": 104.9300,
      "timestamp": "2024-12-10T11:25:00Z"
    },
    {
      "latitude": 11.5564,
      "longitude": 104.9282,
      "timestamp": "2024-12-10T11:30:00Z"
    }
  ],
  "timeline": [
    {
      "status": "PLACED",
      "timestamp": "2024-12-10T11:00:00Z"
    },
    {
      "status": "PREPARING",
      "timestamp": "2024-12-10T11:05:00Z"
    },
    {
      "status": "READY",
      "timestamp": "2024-12-10T11:20:00Z"
    },
    {
      "status": "PICKED_UP",
      "timestamp": "2024-12-10T11:25:00Z"
    },
    {
      "status": "IN_TRANSIT",
      "timestamp": "2024-12-10T11:26:00Z"
    }
  ]
}
```

#### 2. Submit GPS Breadcrumb (Driver)

```http
POST /api/delivery/breadcrumb

Headers:
  Authorization: Bearer {jwt_token}

Request Body:
{
  "orderId": 12345,
  "latitude": 11.5564,
  "longitude": 104.9282,
  "accuracy": 10,
  "altitude": 25,
  "speed": 8.5,
  "heading": 180,
  "batteryLevel": 75,
  "networkType": "4G",
  "status": "IN_TRANSIT"
}

Response 201:
{
  "id": 9876,
  "orderId": 12345,
  "latitude": 11.5564,
  "longitude": 104.9282,
  "timestamp": "2024-12-10T11:30:00Z",
  "estimatedArrival": "2024-12-10T11:35:00Z",
  "distanceToDestination": 1200,
  "message": "Location updated successfully"
}
```

#### 3. Assign Driver to Order (Manager)

```http
POST /api/orders/:orderId/assign-driver

Headers:
  Authorization: Bearer {jwt_token}

Request Body:
{
  "driverId": 101,
  "estimatedPickupTime": "2024-12-10T11:25:00Z"
}

Response 200:
{
  "orderId": 12345,
  "driverId": 101,
  "driverName": "Driver A",
  "assignedAt": "2024-12-10T11:20:00Z",
  "status": "ASSIGNED",
  "message": "Driver assigned successfully"
}
```

#### 4. Get Available Drivers (Manager)

```http
GET /api/drivers/available

Headers:
  Authorization: Bearer {jwt_token}

Response 200:
{
  "drivers": [
    {
      "id": 101,
      "name": "Driver A",
      "phone": "012-111-222",
      "status": "AVAILABLE",
      "currentLocation": {
        "latitude": 11.5600,
        "longitude": 104.9300
      },
      "activeDeliveries": 0,
      "vehicleType": "Motorcycle",
      "averageRating": 4.8,
      "totalDeliveries": 245,
      "distanceFromShop": 500
    },
    {
      "id": 102,
      "name": "Driver B",
      "phone": "012-333-444",
      "status": "BUSY",
      "activeDeliveries": 1,
      "vehicleType": "Bicycle",
      "averageRating": 4.9,
      "totalDeliveries": 189
    }
  ],
  "total": 2,
  "available": 1,
  "busy": 1
}
```

#### 5. Complete Delivery (Driver)

```http
POST /api/orders/:orderId/complete-delivery

Headers:
  Authorization: Bearer {jwt_token}
  Content-Type: multipart/form-data

Request Body (Form Data):
{
  "deliveredAt": "2024-12-10T11:37:00Z",
  "paymentMethod": "CASH",
  "paymentReceived": 20.00,
  "changeGiven": 4.50,
  "notes": "Delivered to customer at door",
  "customerSignature": <file>,
  "deliveryPhoto": <file>
}

Response 200:
{
  "orderId": 12345,
  "status": "DELIVERED",
  "deliveredAt": "2024-12-10T11:37:00Z",
  "deliveryTime": "12 minutes",
  "driverEarnings": 2.00,
  "message": "Delivery completed successfully"
}
```

---

## 💻 Frontend Implementation

### Driver Mobile App UI

```jsx
// Driver Delivery Screen

import React, { useState, useEffect } from 'react';
import { MapView, Marker, Polyline } from 'react-native-maps';
import Geolocation from '@react-native-community/geolocation';

function DriverDeliveryScreen({ order }) {
  const [location, setLocation] = useState(null);
  const [distance, setDistance] = useState(0);
  const [eta, setEta] = useState(0);

  // Track driver location
  useEffect(() => {
    const watchId = Geolocation.watchPosition(
      (position) => {
        const newLocation = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy,
          speed: position.coords.speed,
          heading: position.coords.heading
        };
        
        setLocation(newLocation);
        
        // Send to backend
        sendBreadcrumb(newLocation);
        
        // Calculate distance and ETA
        const dist = calculateDistance(
          newLocation,
          order.destination
        );
        setDistance(dist);
        setEta(calculateETA(dist, position.coords.speed));
      },
      (error) => console.error(error),
      {
        enableHighAccuracy: true,
        distanceFilter: 10, // Update every 10 meters
        interval: 10000,    // 10 seconds
        fastestInterval: 5000 // 5 seconds minimum
      }
    );

    return () => Geolocation.clearWatch(watchId);
  }, []);

  const sendBreadcrumb = async (location) => {
    try {
      await fetch('/api/delivery/breadcrumb', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          orderId: order.id,
          ...location,
          batteryLevel: getBatteryLevel(),
          networkType: getNetworkType(),
          status: order.status
        })
      });
    } catch (error) {
      console.error('Failed to send breadcrumb:', error);
    }
  };

  return (
    <View style={styles.container}>
      {/* Map View */}
      <MapView
        style={styles.map}
        region={{
          latitude: location?.latitude || 11.5564,
          longitude: location?.longitude || 104.9282,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01
        }}
        showsUserLocation
        followsUserLocation
      >
        {/* Destination Marker */}
        <Marker
          coordinate={order.destination}
          title="Delivery Location"
          description={order.deliveryAddress}
          pinColor="red"
        />
        
        {/* Route Line */}
        {location && (
          <Polyline
            coordinates={[location, order.destination]}
            strokeColor="#0000FF"
            strokeWidth={3}
          />
        )}
      </MapView>

      {/* Info Panel */}
      <View style={styles.infoPanel}>
        <Text style={styles.orderNumber}>
          Order #{order.orderNumber}
        </Text>
        
        <View style={styles.stats}>
          <View style={styles.stat}>
            <Text style={styles.statLabel}>Distance</Text>
            <Text style={styles.statValue}>
              {(distance / 1000).toFixed(1)} km
            </Text>
          </View>
          
          <View style={styles.stat}>
            <Text style={styles.statLabel}>ETA</Text>
            <Text style={styles.statValue}>
              {Math.ceil(eta)} min
            </Text>
          </View>
          
          <View style={styles.stat}>
            <Text style={styles.statLabel}>Items</Text>
            <Text style={styles.statValue}>
              {order.items.length}
            </Text>
          </View>
        </View>

        {/* Customer Info */}
        <View style={styles.customer}>
          <Text style={styles.customerName}>
            {order.customerName}
          </Text>
          <Text style={styles.customerPhone}>
            {order.customerPhone}
          </Text>
          <Text style={styles.customerAddress}>
            {order.deliveryAddress}
          </Text>
        </View>

        {/* Action Buttons */}
        <View style={styles.actions}>
          <Button
            title="📞 Call Customer"
            onPress={() => callCustomer(order.customerPhone)}
          />
          
          {order.status === 'ASSIGNED' && (
            <Button
              title="✅ Picked Up"
              onPress={() => updateStatus('PICKED_UP')}
              color="green"
            />
          )}
          
          {order.status === 'IN_TRANSIT' && distance < 100 && (
            <Button
              title="🏠 Arrived"
              onPress={() => updateStatus('ARRIVED')}
              color="blue"
            />
          )}
          
          {order.status === 'ARRIVED' && (
            <Button
              title="✅ Complete Delivery"
              onPress={() => completeDelivery()}
              color="green"
            />
          )}
        </View>
      </View>
    </View>
  );
}
```

---

## 📊 Analytics & Reporting

### Delivery Performance Metrics

```sql
-- Average Delivery Time
SELECT 
  AVG(TIMESTAMPDIFF(MINUTE, picked_up_at, delivered_at)) as avg_delivery_minutes
FROM orders
WHERE order_type = 'DELIVERY'
  AND status = 'DELIVERED'
  AND picked_up_at IS NOT NULL
  AND delivered_at IS NOT NULL;

-- Driver Performance
SELECT 
  u.name as driver_name,
  COUNT(*) as total_deliveries,
  AVG(TIMESTAMPDIFF(MINUTE, o.picked_up_at, o.delivered_at)) as avg_time,
  AVG(dr.average_rating) as rating
FROM orders o
JOIN users u ON o.assigned_driver_id = u.id
JOIN driver_profiles dr ON dr.user_id = u.id
WHERE o.order_type = 'DELIVERY'
  AND o.status = 'DELIVERED'
GROUP BY u.id, u.name;

-- Peak Delivery Hours
SELECT 
  HOUR(created_at) as hour,
  COUNT(*) as delivery_count
FROM orders
WHERE order_type = 'DELIVERY'
GROUP BY HOUR(created_at)
ORDER BY delivery_count DESC;
```

---

## ✅ Summary

This delivery tracking system provides:

1. ✅ **Real-time GPS tracking** with breadcrumb trail
2. ✅ **ETA calculation** based on distance and speed
3. ✅ **Multi-view interface** for customers, drivers, and admins
4. ✅ **Status management** throughout delivery lifecycle
5. ✅ **Notifications** at each stage
6. ✅ **Performance analytics** for optimization
7. ✅ **Proof of delivery** with photos and signatures
8. ✅ **Driver management** with availability tracking

**Ready for production deployment!** 🚀

---

**Document Version:** 1.0  
**Last Updated:** December 10, 2024  
**System:** AromaPOS Delivery Tracking Module
