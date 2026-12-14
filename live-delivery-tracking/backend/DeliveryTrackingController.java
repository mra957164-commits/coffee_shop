package com.example.demo.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * REST API Controller for Delivery Tracking
 * Handles GPS breadcrumb submission and tracking info retrieval
 */
@RestController
@RequestMapping("/api/delivery")
@CrossOrigin(origins = "*")
public class DeliveryTrackingController {

    @Autowired
    private DeliveryTrackingService deliveryTrackingService;

    /**
     * PUBLIC: Get tracking information by tracking ID
     * No authentication required - customer tracking page
     */
    @GetMapping("/track/{trackingId}")
    public ResponseEntity<?> getTrackingInfo(@PathVariable String trackingId) {
        try {
            Map<String, Object> trackingInfo = deliveryTrackingService.getTrackingInfo(trackingId);
            return ResponseEntity.ok(trackingInfo);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of(
                "error", "Tracking not found",
                "message", e.getMessage()
            ));
        }
    }

    /**
     * DRIVER: Submit GPS breadcrumb
     * Authenticated endpoint for driver app
     */
    @PostMapping("/breadcrumb")
    public ResponseEntity<?> submitBreadcrumb(@RequestBody BreadcrumbRequest request) {
        try {
            Breadcrumb breadcrumb = deliveryTrackingService.saveBreadcrumb(request);
            
            // Calculate ETA
            double eta = deliveryTrackingService.calculateETA(
                request.getOrderId(),
                request.getLatitude(),
                request.getLongitude()
            );
            
            return ResponseEntity.ok(Map.of(
                "id", breadcrumb.getId(),
                "orderId", breadcrumb.getOrderId(),
                "timestamp", breadcrumb.getTimestamp(),
                "estimatedArrival", eta,
                "message", "Location updated successfully"
            ));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of(
                "error", "Failed to update location",
                "message", e.getMessage()
            ));
        }
    }

    /**
     * DRIVER: Get driver's active deliveries
     */
    @GetMapping("/my-deliveries")
    public ResponseEntity<?> getMyDeliveries() {
        // Get current user from JWT token
        Long driverId = getCurrentUserId();
        
        List<Map<String, Object>> deliveries = deliveryTrackingService.getDriverDeliveries(driverId);
        return ResponseEntity.ok(Map.of(
            "deliveries", deliveries,
            "total", deliveries.size()
        ));
    }

    /**
     * ADMIN: Get all active deliveries with live tracking
     */
    @GetMapping("/live-tracking")
    public ResponseEntity<?> getLiveTracking() {
        List<Map<String, Object>> activeDeliveries = deliveryTrackingService.getAllActiveDeliveries();
        return ResponseEntity.ok(Map.of(
            "deliveries", activeDeliveries,
            "total", activeDeliveries.size(),
            "timestamp", LocalDateTime.now()
        ));
    }

    /**
     * ADMIN: Get breadcrumb history for an order
     */
    @GetMapping("/breadcrumbs/{orderId}")
    public ResponseEntity<?> getBreadcrumbs(@PathVariable Long orderId) {
        List<Breadcrumb> breadcrumbs = deliveryTrackingService.getBreadcrumbsByOrderId(orderId);
        return ResponseEntity.ok(Map.of(
            "orderId", orderId,
            "breadcrumbs", breadcrumbs,
            "total", breadcrumbs.size()
        ));
    }

    /**
     * MANAGER: Assign driver to order
     */
    @PostMapping("/orders/{orderId}/assign-driver")
    public ResponseEntity<?> assignDriver(
            @PathVariable Long orderId,
            @RequestBody AssignDriverRequest request) {
        try {
            deliveryTrackingService.assignDriverToOrder(orderId, request.getDriverId());
            return ResponseEntity.ok(Map.of(
                "message", "Driver assigned successfully",
                "orderId", orderId,
                "driverId", request.getDriverId()
            ));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of(
                "error", "Failed to assign driver",
                "message", e.getMessage()
            ));
        }
    }

    /**
     * DRIVER: Mark order as picked up
     */
    @PutMapping("/orders/{orderId}/pick-up")
    public ResponseEntity<?> pickUpOrder(@PathVariable Long orderId) {
        try {
            deliveryTrackingService.updateOrderStatus(orderId, "PICKED_UP");
            return ResponseEntity.ok(Map.of(
                "message", "Order picked up",
                "orderId", orderId,
                "status", "PICKED_UP"
            ));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of(
                "error", "Failed to update status",
                "message", e.getMessage()
            ));
        }
    }

    /**
     * DRIVER: Mark as arrived at destination
     */
    @PutMapping("/orders/{orderId}/arrive")
    public ResponseEntity<?> arriveAtDestination(@PathVariable Long orderId) {
        try {
            deliveryTrackingService.updateOrderStatus(orderId, "ARRIVED");
            return ResponseEntity.ok(Map.of(
                "message", "Arrived at destination",
                "orderId", orderId,
                "status", "ARRIVED"
            ));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of(
                "error", "Failed to update status",
                "message", e.getMessage()
            ));
        }
    }

    /**
     * DRIVER: Complete delivery
     */
    @PostMapping("/orders/{orderId}/complete-delivery")
    public ResponseEntity<?> completeDelivery(
            @PathVariable Long orderId,
            @RequestBody CompleteDeliveryRequest request) {
        try {
            deliveryTrackingService.completeDelivery(orderId, request);
            return ResponseEntity.ok(Map.of(
                "message", "Delivery completed successfully",
                "orderId", orderId,
                "status", "DELIVERED"
            ));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of(
                "error", "Failed to complete delivery",
                "message", e.getMessage()
            ));
        }
    }

    /**
     * MANAGER: Get available drivers
     */
    @GetMapping("/drivers/available")
    public ResponseEntity<?> getAvailableDrivers() {
        List<Map<String, Object>> drivers = deliveryTrackingService.getAvailableDrivers();
        return ResponseEntity.ok(Map.of(
            "drivers", drivers,
            "total", drivers.size()
        ));
    }

    // Helper method to get current user ID from JWT
    private Long getCurrentUserId() {
        // Extract from JWT token in SecurityContext
        // Implementation depends on your JWT setup
        return 1L; // Placeholder
    }
}

// Request DTOs
class BreadcrumbRequest {
    private Long orderId;
    private Double latitude;
    private Double longitude;
    private Double accuracy;
    private Double altitude;
    private Double speed;
    private Double heading;
    private Integer batteryLevel;
    private String networkType;
    private String status;

    // Getters and setters
    public Long getOrderId() { return orderId; }
    public void setOrderId(Long orderId) { this.orderId = orderId; }
    
    public Double getLatitude() { return latitude; }
    public void setLatitude(Double latitude) { this.latitude = latitude; }
    
    public Double getLongitude() { return longitude; }
    public void setLongitude(Double longitude) { this.longitude = longitude; }
    
    public Double getAccuracy() { return accuracy; }
    public void setAccuracy(Double accuracy) { this.accuracy = accuracy; }
    
    public Double getAltitude() { return altitude; }
    public void setAltitude(Double altitude) { this.altitude = altitude; }
    
    public Double getSpeed() { return speed; }
    public void setSpeed(Double speed) { this.speed = speed; }
    
    public Double getHeading() { return heading; }
    public void setHeading(Double heading) { this.heading = heading; }
    
    public Integer getBatteryLevel() { return batteryLevel; }
    public void setBatteryLevel(Integer batteryLevel) { this.batteryLevel = batteryLevel; }
    
    public String getNetworkType() { return networkType; }
    public void setNetworkType(String networkType) { this.networkType = networkType; }
    
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
}

class AssignDriverRequest {
    private Long driverId;
    
    public Long getDriverId() { return driverId; }
    public void setDriverId(Long driverId) { this.driverId = driverId; }
}

class CompleteDeliveryRequest {
    private String paymentMethod;
    private Double paymentReceived;
    private Double changeGiven;
    private String notes;
    
    // Getters and setters
    public String getPaymentMethod() { return paymentMethod; }
    public void setPaymentMethod(String paymentMethod) { this.paymentMethod = paymentMethod; }
    
    public Double getPaymentReceived() { return paymentReceived; }
    public void setPaymentReceived(Double paymentReceived) { this.paymentReceived = paymentReceived; }
    
    public Double getChangeGiven() { return changeGiven; }
    public void setChangeGiven(Double changeGiven) { this.changeGiven = changeGiven; }
    
    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }
}
