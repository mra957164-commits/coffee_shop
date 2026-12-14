package com.example.demo.service;

import org.springframework.stereotype.Service;
import org.springframework.beans.factory.annotation.Autowired;

import java.time.LocalDateTime;
import java.util.*;

/**
 * Service for handling delivery tracking logic
 * GPS calculations, ETA estimation, and breadcrumb management
 */
@Service
public class DeliveryTrackingService {

    @Autowired
    private BreadcrumbRepository breadcrumbRepository;
    
    @Autowired
    private OrderRepository orderRepository;
    
    @Autowired
    private DriverProfileRepository driverProfileRepository;

    /**
     * Save GPS breadcrumb to database
     */
    public Breadcrumb saveBreadcrumb(BreadcrumbRequest request) {
        Breadcrumb breadcrumb = new Breadcrumb();
        breadcrumb.setOrderId(request.getOrderId());
        breadcrumb.setLatitude(request.getLatitude());
        breadcrumb.setLongitude(request.getLongitude());
        breadcrumb.setAccuracy(request.getAccuracy());
        breadcrumb.setAltitude(request.getAltitude());
        breadcrumb.setSpeed(request.getSpeed());
        breadcrumb.setHeading(request.getHeading());
        breadcrumb.setBatteryLevel(request.getBatteryLevel());
        breadcrumb.setNetworkType(request.getNetworkType());
        breadcrumb.setStatus(request.getStatus());
        breadcrumb.setTimestamp(LocalDateTime.now());
        
        return breadcrumbRepository.save(breadcrumb);
    }

    /**
     * Get public tracking information by tracking ID
     */
    public Map<String, Object> getTrackingInfo(String trackingId) {
        Order order = orderRepository.findByTrackingId(trackingId)
            .orElseThrow(() -> new RuntimeException("Order not found"));
        
        Map<String, Object> info = new HashMap<>();
        info.put("orderId", order.getId());
        info.put("orderNumber", order.getOrderNumber());
        info.put("status", order.getStatus());
        info.put("deliveryAddress", order.getDeliveryAddress());
        info.put("estimatedArrival", order.getEstimatedArrival());
        
        // Get latest breadcrumb
        Optional<Breadcrumb> latestBreadcrumb = breadcrumbRepository
            .findTopByOrderIdOrderByTimestampDesc(order.getId());
        
        if (latestBreadcrumb.isPresent()) {
            Breadcrumb latest = latestBreadcrumb.get();
            Map<String, Object> currentLocation = new HashMap<>();
            currentLocation.put("latitude", latest.getLatitude());
            currentLocation.put("longitude", latest.getLongitude());
            currentLocation.put("lastUpdate", latest.getTimestamp());
            info.put("currentLocation", currentLocation);
            
            // Calculate distance to destination
            double distance = calculateDistance(
                latest.getLatitude(),
                latest.getLongitude(),
                order.getDeliveryLatitude(),
                order.getDeliveryLongitude()
            );
            info.put("distanceToDestination", distance);
        }
        
        // Get destination
        Map<String, Object> destination = new HashMap<>();
        destination.put("latitude", order.getDeliveryLatitude());
        destination.put("longitude", order.getDeliveryLongitude());
        info.put("destinationLocation", destination);
        
        // Get breadcrumb trail
        List<Breadcrumb> breadcrumbs = breadcrumbRepository
            .findByOrderIdOrderByTimestampAsc(order.getId());
        info.put("breadcrumbs", breadcrumbs);
        
        // Get driver info
        if (order.getAssignedDriverId() != null) {
            User driver = userRepository.findById(order.getAssignedDriverId())
                .orElse(null);
            if (driver != null) {
                Map<String, Object> driverInfo = new HashMap<>();
                driverInfo.put("name", driver.getName());
                driverInfo.put("phone", driver.getPhone());
                info.put("driver", driverInfo);
            }
        }
        
        return info;
    }

    /**
     * Calculate ETA based on current location and destination
     * Returns estimated minutes to arrival
     */
    public double calculateETA(Long orderId, Double currentLat, Double currentLng) {
        Order order = orderRepository.findById(orderId)
            .orElseThrow(() -> new RuntimeException("Order not found"));
        
        // Calculate distance (in meters)
        double distance = calculateDistance(
            currentLat,
            currentLng,
            order.getDeliveryLatitude(),
            order.getDeliveryLongitude()
        );
        
        // Average speed: 30 km/h for motorcycle in city
        double averageSpeedKmh = 30.0;
        double averageSpeedMs = averageSpeedKmh * 1000 / 3600; // Convert to m/s
        
        // Calculate time in seconds
        double timeSeconds = distance / averageSpeedMs;
        
        // Add buffer for traffic and stops (20%)
        double timeWithBuffer = timeSeconds * 1.2;
        
        // Convert to minutes
        double timeMinutes = timeWithBuffer / 60;
        
        // Update order ETA
        LocalDateTime estimatedArrival = LocalDateTime.now()
            .plusMinutes((long) timeMinutes);
        order.setEstimatedArrival(estimatedArrival);
        orderRepository.save(order);
        
        return timeMinutes;
    }

    /**
     * Calculate distance between two GPS coordinates using Haversine formula
     * Returns distance in meters
     */
    public double calculateDistance(Double lat1, Double lon1, Double lat2, Double lon2) {
        final int EARTH_RADIUS = 6371000; // meters
        
        double dLat = Math.toRadians(lat2 - lat1);
        double dLon = Math.toRadians(lon2 - lon1);
        
        double a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
                   Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2)) *
                   Math.sin(dLon / 2) * Math.sin(dLon / 2);
        
        double c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        
        return EARTH_RADIUS * c; // Distance in meters
    }

    /**
     * Get driver's active deliveries
     */
    public List<Map<String, Object>> getDriverDeliveries(Long driverId) {
        List<Order> orders = orderRepository.findByAssignedDriverIdAndStatusIn(
            driverId,
            Arrays.asList("ASSIGNED", "PICKED_UP", "IN_TRANSIT")
        );
        
        List<Map<String, Object>> deliveries = new ArrayList<>();
        for (Order order : orders) {
            Map<String, Object> delivery = new HashMap<>();
            delivery.put("orderId", order.getId());
            delivery.put("orderNumber", order.getOrderNumber());
            delivery.put("status", order.getStatus());
            delivery.put("customerName", order.getCustomerName());
            delivery.put("customerPhone", order.getCustomerPhone());
            delivery.put("deliveryAddress", order.getDeliveryAddress());
            delivery.put("total", order.getTotal());
            deliveries.add(delivery);
        }
        
        return deliveries;
    }

    /**
     * Get all active deliveries for admin monitoring
     */
    public List<Map<String, Object>> getAllActiveDeliveries() {
        List<Order> orders = orderRepository.findByOrderTypeAndStatusIn(
            "DELIVERY",
            Arrays.asList("ASSIGNED", "PICKED_UP", "IN_TRANSIT", "ARRIVED")
        );
        
        List<Map<String, Object>> deliveries = new ArrayList<>();
        for (Order order : orders) {
            Map<String, Object> delivery = new HashMap<>();
            delivery.put("orderId", order.getId());
            delivery.put("orderNumber", order.getOrderNumber());
            delivery.put("status", order.getStatus());
            delivery.put("customerName", order.getCustomerName());
            delivery.put("deliveryAddress", order.getDeliveryAddress());
            
            // Get latest location
            Optional<Breadcrumb> latest = breadcrumbRepository
                .findTopByOrderIdOrderByTimestampDesc(order.getId());
            if (latest.isPresent()) {
                Map<String, Object> location = new HashMap<>();
                location.put("latitude", latest.get().getLatitude());
                location.put("longitude", latest.get().getLongitude());
                delivery.put("currentLocation", location);
            }
            
            deliveries.add(delivery);
        }
        
        return deliveries;
    }

    /**
     * Get breadcrumb history for an order
     */
    public List<Breadcrumb> getBreadcrumbsByOrderId(Long orderId) {
        return breadcrumbRepository.findByOrderIdOrderByTimestampAsc(orderId);
    }

    /**
     * Assign driver to order
     */
    public void assignDriverToOrder(Long orderId, Long driverId) {
        Order order = orderRepository.findById(orderId)
            .orElseThrow(() -> new RuntimeException("Order not found"));
        
        order.setAssignedDriverId(driverId);
        order.setAssignedAt(LocalDateTime.now());
        order.setStatus("ASSIGNED");
        orderRepository.save(order);
        
        // Update driver status
        DriverProfile driver = driverProfileRepository.findByUserId(driverId)
            .orElseThrow(() -> new RuntimeException("Driver not found"));
        driver.setStatus("BUSY");
        driverProfileRepository.save(driver);
        
        // Send notification to driver
        // TODO: Implement notification service
    }

    /**
     * Update order status
     */
    public void updateOrderStatus(Long orderId, String status) {
        Order order = orderRepository.findById(orderId)
            .orElseThrow(() -> new RuntimeException("Order not found"));
        
        order.setStatus(status);
        
        switch (status) {
            case "PICKED_UP":
                order.setPickedUpAt(LocalDateTime.now());
                break;
            case "ARRIVED":
                order.setArrivedAt(LocalDateTime.now());
                break;
            case "DELIVERED":
                order.setDeliveredAt(LocalDateTime.now());
                break;
        }
        
        orderRepository.save(order);
    }

    /**
     * Complete delivery
     */
    public void completeDelivery(Long orderId, CompleteDeliveryRequest request) {
        Order order = orderRepository.findById(orderId)
            .orElseThrow(() -> new RuntimeException("Order not found"));
        
        order.setStatus("DELIVERED");
        order.setDeliveredAt(LocalDateTime.now());
        order.setPaymentMethod(request.getPaymentMethod());
        order.setPaymentStatus("PAID");
        order.setPaidAt(LocalDateTime.now());
        orderRepository.save(order);
        
        // Update driver status to available
        if (order.getAssignedDriverId() != null) {
            DriverProfile driver = driverProfileRepository
                .findByUserId(order.getAssignedDriverId())
                .orElse(null);
            if (driver != null) {
                driver.setStatus("AVAILABLE");
                driver.setTotalDeliveries(driver.getTotalDeliveries() + 1);
                driver.setCompletedDeliveries(driver.getCompletedDeliveries() + 1);
                driverProfileRepository.save(driver);
            }
        }
        
        // Send completion notification to customer
        // TODO: Implement notification service
    }

    /**
     * Get available drivers
     */
    public List<Map<String, Object>> getAvailableDrivers() {
        List<DriverProfile> drivers = driverProfileRepository.findByStatus("AVAILABLE");
        
        List<Map<String, Object>> result = new ArrayList<>();
        for (DriverProfile driver : drivers) {
            Map<String, Object> driverInfo = new HashMap<>();
            User user = userRepository.findById(driver.getUserId()).orElse(null);
            if (user != null) {
                driverInfo.put("id", user.getId());
                driverInfo.put("name", user.getName());
                driverInfo.put("phone", user.getPhone());
                driverInfo.put("vehicleType", driver.getVehicleType());
                driverInfo.put("averageRating", driver.getAverageRating());
                driverInfo.put("totalDeliveries", driver.getTotalDeliveries());
                
                if (driver.getLastKnownLatitude() != null) {
                    Map<String, Object> location = new HashMap<>();
                    location.put("latitude", driver.getLastKnownLatitude());
                    location.put("longitude", driver.getLastKnownLongitude());
                    driverInfo.put("currentLocation", location);
                }
                
                result.add(driverInfo);
            }
        }
        
        return result;
    }
}
