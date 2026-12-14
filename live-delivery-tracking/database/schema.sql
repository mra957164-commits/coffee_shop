-- Live Delivery Tracking Database Schema

-- Device Travel Breadcrumb Table (GPS Coordinates)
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
    timestamp TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    -- Additional Info
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    -- Indexes
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    INDEX idx_order_id (order_id),
    INDEX idx_timestamp (timestamp),
    INDEX idx_status (status)
);

-- Driver Profiles Table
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
    INDEX idx_user_id (user_id),
    INDEX idx_online (is_online)
);

-- Add delivery-specific columns to orders table (if not exist)
ALTER TABLE orders
ADD COLUMN IF NOT EXISTS delivery_latitude DECIMAL(10, 8),
ADD COLUMN IF NOT EXISTS delivery_longitude DECIMAL(11, 8),
ADD COLUMN IF NOT EXISTS assigned_driver_id BIGINT,
ADD COLUMN IF NOT EXISTS assigned_at TIMESTAMP,
ADD COLUMN IF NOT EXISTS picked_up_at TIMESTAMP,
ADD COLUMN IF NOT EXISTS estimated_arrival TIMESTAMP,
ADD COLUMN IF NOT EXISTS arrived_at TIMESTAMP,
ADD COLUMN IF NOT EXISTS delivered_at TIMESTAMP,
ADD COLUMN IF NOT EXISTS tracking_id VARCHAR(100) UNIQUE,
ADD INDEX idx_tracking_id (tracking_id),
ADD INDEX idx_assigned_driver (assigned_driver_id);

-- Sample Data
-- Insert sample driver
INSERT INTO driver_profiles (user_id, vehicle_type, vehicle_number, status)
VALUES
(3, 'Motorcycle', 'PP-1234', 'AVAILABLE'),
(4, 'Bicycle', 'PP-5678', 'AVAILABLE');
