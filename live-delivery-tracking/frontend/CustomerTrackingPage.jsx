import React, { useState, useEffect } from 'react';
import { GoogleMap, Marker, Polyline, useJsApiLoader } from '@react-google-maps/api';

/**
 * Customer Delivery Tracking Page
 * Public page - no authentication required
 * Live map showing driver location and ETA
 */
export default function CustomerTrackingPage({ trackingId }) {
  const [orderData, setOrderData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Load Google Maps
  const { isLoaded } = useJsApiLoader({
    id: 'google-map-script',
    googleMapsApiKey: process.env.REACT_APP_GOOGLE_MAPS_API_KEY || 'YOUR_API_KEY'
  });

  // Map configuration
  const mapContainerStyle = {
    width: '100%',
    height: '500px'
  };

  const mapCenter = orderData?.currentLocation || {
    lat: 11.5564,
    lng: 104.9282
  };

  // Fetch tracking data
  const fetchTrackingData = async () => {
    try {
      const response = await fetch(`/api/delivery/track/${trackingId}`);
      if (!response.ok) {
        throw new Error('Tracking not found');
      }
      const data = await response.json();
      setOrderData(data);
      setLoading(false);
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  // Auto-refresh every 5 seconds
  useEffect(() => {
    fetchTrackingData();
    
    const interval = setInterval(() => {
      fetchTrackingData();
    }, 5000); // 5 seconds

    return () => clearInterval(interval);
  }, [trackingId]);

  // Calculate ETA display
  const getETADisplay = () => {
    if (!orderData?.estimatedArrival) return 'Calculating...';
    
    const now = new Date();
    const eta = new Date(orderData.estimatedArrival);
    const diffMinutes = Math.ceil((eta - now) / 1000 / 60);
    
    if (diffMinutes <= 0) return 'Arriving now';
    if (diffMinutes === 1) return '1 minute';
    return `${diffMinutes} minutes`;
  };

  // Get status display
  const getStatusDisplay = (status) => {
    const statusMap = {
      'ASSIGNED': { text: 'Driver Assigned', icon: '👤', color: 'blue' },
      'PICKED_UP': { text: 'Order Picked Up', icon: '📦', color: 'orange' },
      'IN_TRANSIT': { text: 'On the Way', icon: '🚚', color: 'green' },
      'NEARBY': { text: 'Driver Nearby', icon: '📍', color: 'yellow' },
      'ARRIVED': { text: 'Driver Arrived', icon: '🏠', color: 'purple' },
      'DELIVERED': { text: 'Delivered', icon: '✅', color: 'green' }
    };
    return statusMap[status] || { text: status, icon: '📍', color: 'gray' };
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading tracking information...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="text-center">
          <div className="text-6xl mb-4">❌</div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Tracking Not Found</h2>
          <p className="text-gray-600">{error}</p>
        </div>
      </div>
    );
  }

  const statusDisplay = getStatusDisplay(orderData.status);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <h1 className="text-2xl font-bold text-gray-800">
            Track Your Delivery
          </h1>
          <p className="text-gray-600">Order #{orderData.orderNumber}</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Map Section */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-lg overflow-hidden">
              {/* Status Bar */}
              <div 
                className="p-4 text-white text-center font-semibold"
                style={{ backgroundColor: statusDisplay.color }}
              >
                <span className="text-2xl mr-2">{statusDisplay.icon}</span>
                {statusDisplay.text}
              </div>

              {/* Google Map */}
              {isLoaded && (
                <GoogleMap
                  mapContainerStyle={mapContainerStyle}
                  center={mapCenter}
                  zoom={15}
                  options={{
                    zoomControl: true,
                    streetViewControl: false,
                    mapTypeControl: false,
                    fullscreenControl: false
                  }}
                >
                  {/* Driver Marker */}
                  {orderData.currentLocation && (
                    <Marker
                      position={{
                        lat: orderData.currentLocation.latitude,
                        lng: orderData.currentLocation.longitude
                      }}
                      icon={{
                        url: '/icons/delivery-bike.png',
                        scaledSize: new window.google.maps.Size(50, 50)
                      }}
                      animation={window.google.maps.Animation.BOUNCE}
                      title="Driver Location"
                    />
                  )}

                  {/* Destination Marker */}
                  {orderData.destinationLocation && (
                    <Marker
                      position={{
                        lat: orderData.destinationLocation.latitude,
                        lng: orderData.destinationLocation.longitude
                      }}
                      icon={{
                        url: '/icons/home.png',
                        scaledSize: new window.google.maps.Size(50, 50)
                      }}
                      title="Your Location"
                      label={{
                        text: "You are here",
                        color: "white",
                        fontWeight: "bold"
                      }}
                    />
                  )}

                  {/* Breadcrumb Trail */}
                  {orderData.breadcrumbs && orderData.breadcrumbs.length > 0 && (
                    <Polyline
                      path={orderData.breadcrumbs.map(b => ({
                        lat: b.latitude,
                        lng: b.longitude
                      }))}
                      options={{
                        strokeColor: '#FF0000',
                        strokeOpacity: 0.8,
                        strokeWeight: 3,
                        geodesic: true
                      }}
                    />
                  )}

                  {/* Route Line to Destination */}
                  {orderData.currentLocation && orderData.destinationLocation && (
                    <Polyline
                      path={[
                        {
                          lat: orderData.currentLocation.latitude,
                          lng: orderData.currentLocation.longitude
                        },
                        {
                          lat: orderData.destinationLocation.latitude,
                          lng: orderData.destinationLocation.longitude
                        }
                      ]}
                      options={{
                        strokeColor: '#0000FF',
                        strokeOpacity: 0.5,
                        strokeWeight: 2,
                        geodesic: true,
                        icons: [{
                          icon: {
                            path: window.google.maps.SymbolPath.FORWARD_CLOSED_ARROW
                          },
                          offset: '100%'
                        }]
                      }}
                    />
                  )}
                </GoogleMap>
              )}

              {/* ETA Banner */}
              <div className="bg-green-500 text-white p-4 text-center">
                <p className="text-sm font-medium">Estimated Arrival</p>
                <p className="text-3xl font-bold">{getETADisplay()}</p>
                {orderData.distanceToDestination && (
                  <p className="text-sm mt-1">
                    {(orderData.distanceToDestination / 1000).toFixed(1)} km away
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Info Section */}
          <div className="space-y-6">
            {/* Driver Info */}
            {orderData.driver && (
              <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-lg font-semibold mb-4 flex items-center">
                  <span className="text-2xl mr-2">👤</span>
                  Your Driver
                </h3>
                <div className="space-y-2">
                  <p className="text-gray-800 font-medium">{orderData.driver.name}</p>
                  <p className="text-gray-600">{orderData.driver.phone}</p>
                  <button
                    onClick={() => window.location.href = `tel:${orderData.driver.phone}`}
                    className="w-full bg-blue-500 text-white py-2 px-4 rounded-lg hover:bg-blue-600 transition mt-3"
                  >
                    📞 Call Driver
                  </button>
                </div>
              </div>
            )}

            {/* Delivery Address */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold mb-4 flex items-center">
                <span className="text-2xl mr-2">📍</span>
                Delivery Address
              </h3>
              <p className="text-gray-700">{orderData.deliveryAddress}</p>
            </div>

            {/* Order Items */}
            {orderData.items && orderData.items.length > 0 && (
              <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-lg font-semibold mb-4 flex items-center">
                  <span className="text-2xl mr-2">🛍️</span>
                  Your Order
                </h3>
                <div className="space-y-2">
                  {orderData.items.map((item, index) => (
                    <div key={index} className="flex justify-between text-sm">
                      <span className="text-gray-700">
                        {item.quantity}x {item.name}
                      </span>
                      <span className="text-gray-900 font-medium">
                        ${item.price.toFixed(2)}
                      </span>
                    </div>
                  ))}
                  <div className="border-t pt-2 mt-2">
                    <div className="flex justify-between font-bold">
                      <span>Total</span>
                      <span>${orderData.total.toFixed(2)}</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Timeline */}
            {orderData.timeline && (
              <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-lg font-semibold mb-4 flex items-center">
                  <span className="text-2xl mr-2">⏱️</span>
                  Delivery Timeline
                </h3>
                <div className="space-y-3">
                  {orderData.timeline.map((event, index) => (
                    <div key={index} className="flex items-start">
                      <div className="w-3 h-3 bg-green-500 rounded-full mt-1 mr-3"></div>
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-800">
                          {getStatusDisplay(event.status).text}
                        </p>
                        <p className="text-xs text-gray-500">
                          {new Date(event.timestamp).toLocaleTimeString()}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Auto-refresh indicator */}
      <div className="fixed bottom-4 right-4 bg-white rounded-full shadow-lg px-4 py-2 flex items-center space-x-2">
        <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
        <span className="text-sm text-gray-600">Live tracking</span>
      </div>
    </div>
  );
}
