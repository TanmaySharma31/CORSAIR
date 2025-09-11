'use client';

import { useEffect, useRef, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { MapPin, Loader2, AlertCircle, Eye, EyeOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { collection, query, where, onSnapshot, orderBy } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Translated, useTranslatedText } from '@/hooks/use-translated-text';

declare global {
  interface Window {
    L: any;
  }
}

interface ApprovedReport {
  id: string;
  location: { lat: number; lng: number };
  eventType: string;
  description: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  createdAt: any;
  approvedAt: any;
  reporterName?: string;
}

interface LiveMapProps {
  alertLocation?: { lat: number; lng: number; radius: number } | null;
}

export default function LiveMap({ alertLocation }: LiveMapProps) {
  console.log('🗺️ LiveMap received alertLocation:', alertLocation);
  
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstance = useRef<any>(null);
  const approvedMarkersRef = useRef<any>(null);
  const alertMarkerRef = useRef<any>(null);
  const alertCircleRef = useRef<any>(null);
  const userLocationMarkerRef = useRef<any>(null); // Add user location marker ref
  
  // Add flags to prevent race conditions and DOM access issues
  const isMapInitializing = useRef(false);
  const isMarkerUpdating = useRef(false);
  
  const [isLoading, setIsLoading] = useState(true);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [userLocation, setUserLocation] = useState<{lat: number, lng: number} | null>(null);
  const [approvedReports, setApprovedReports] = useState<ApprovedReport[]>([]);
  const [showApprovedReports, setShowApprovedReports] = useState(true);

  // Fetch approved reports from Firebase
  useEffect(() => {
    const fetchApprovedReports = () => {
      const reportsRef = collection(db, 'reports');
      const q = query(
        reportsRef,
        where('status', '==', 'approved')
      );

      const unsubscribe = onSnapshot(q, (querySnapshot) => {
        const reports: ApprovedReport[] = [];
        querySnapshot.forEach((doc) => {
          const data = doc.data();
          if (data.location && data.location.lat && data.location.lng) {
            reports.push({
              id: doc.id,
              ...data
            } as ApprovedReport);
          }
        });
        setApprovedReports(reports);
      });

      return unsubscribe;
    };

    const unsubscribe = fetchApprovedReports();
    return () => unsubscribe();
  }, []);

  // Get user location
  useEffect(() => {
    console.log('🔍 Starting location request...');
    setIsLoading(true);
    
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const location = {
            lat: position.coords.latitude,
            lng: position.coords.longitude
          };
          console.log('✅ Location obtained:', location);
          console.log('📍 Accuracy:', position.coords.accuracy, 'meters');
          
          setUserLocation(location);
          setLocationError(null);
          setIsLoading(false);
        },
        (error) => {
          console.error('❌ Error getting user location:', error);
          console.error('Error code:', error.code);
          console.error('Error message:', error.message);
          
          let errorMessage = 'Unable to get your location';
          switch (error.code) {
            case error.PERMISSION_DENIED:
              errorMessage = 'Location access denied. Please enable location permissions and refresh the page.';
              console.log('🚫 User denied location access');
              break;
            case error.POSITION_UNAVAILABLE:
              errorMessage = 'Location information is unavailable.';
              console.log('📍 Location unavailable');
              break;
            case error.TIMEOUT:
              errorMessage = 'Location request timed out. Please try again.';
              console.log('⏰ Location request timeout');
              break;
            default:
              console.log('❓ Unknown location error');
          }
          
          setLocationError(errorMessage);
          // Use a default location (India coastal area) instead of San Francisco
          const defaultLocation = { lat: 19.0760, lng: 72.8777 }; // Mumbai
          console.log('🏠 Using default location:', defaultLocation);
          setUserLocation(defaultLocation);
          setIsLoading(false);
        },
        {
          enableHighAccuracy: true,
          timeout: 15000, // 15 seconds
          maximumAge: 300000 // 5 minutes cache
        }
      );
    } else {
      console.error('❌ Geolocation not supported');
      setLocationError('Geolocation is not supported by this browser');
      setUserLocation({ lat: 19.0760, lng: 72.8777 }); // Mumbai
      setIsLoading(false);
    }
  }, []);

  // Initialize map
  useEffect(() => {
    const initMap = async () => {
      if (!mapRef.current || !userLocation || isMapInitializing.current) {
        console.log('⏳ Map container, user location not ready, or already initializing');
        return;
      }

      isMapInitializing.current = true;

      try {
        // Wait a bit to ensure DOM is fully ready
        await new Promise(resolve => setTimeout(resolve, 100));

        // Double check the container still exists
        if (!mapRef.current) {
          console.log('❌ Map container removed during initialization');
          return;
        }

        // Import Leaflet dynamically
        const L = await import('leaflet');
        
        // Fix for default markers
        delete (L.Icon.Default.prototype as any)._getIconUrl;
        L.Icon.Default.mergeOptions({
          iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
          iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
          shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
        });

        // Clean up existing map instance first
        if (mapInstance.current) {
          try {
            mapInstance.current.off(); // Remove all event listeners
            mapInstance.current.remove();
          } catch (error) {
            console.warn('Error removing existing map:', error);
          }
          mapInstance.current = null;
          approvedMarkersRef.current = null;
          userLocationMarkerRef.current = null;
        }

        // Ensure container is still valid
        if (!mapRef.current || !mapRef.current.offsetParent) {
          console.log('❌ Map container not visible or removed');
          return;
        }

        console.log('🗺️ Creating map at location:', userLocation);
        
        // Create map with additional safety options
        mapInstance.current = L.map(mapRef.current, {
          preferCanvas: true,
          zoomControl: true,
          attributionControl: true,
          fadeAnimation: false, // Disable fade animation to prevent timing issues
          zoomAnimation: false, // Disable zoom animation to prevent timing issues
          markerZoomAnimation: false // Disable marker animations
        }).setView([userLocation.lat, userLocation.lng], 12);

        // Add error handler for the map
        mapInstance.current.on('error', (e: any) => {
          console.error('Map error:', e);
        });

        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: '© OpenStreetMap contributors',
          maxZoom: 19,
          errorTileUrl: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==' // Transparent 1x1 pixel for error tiles
        }).addTo(mapInstance.current);

        // Initialize layer for approved reports
        approvedMarkersRef.current = L.layerGroup().addTo(mapInstance.current);
        console.log('✅ Map initialized successfully');
        
        // Force map size update after a delay with error handling
        setTimeout(() => {
          if (mapInstance.current && mapRef.current && mapRef.current.offsetParent) {
            try {
              mapInstance.current.invalidateSize({ animate: false });
              console.log('🗺️ Map size invalidated successfully');
            } catch (error) {
              console.warn('Error invalidating map size:', error);
            }
          }
        }, 200);
        
      } catch (error) {
        console.error('Error initializing map:', error);
        setLocationError('Failed to initialize map. Please refresh the page.');
      } finally {
        isMapInitializing.current = false;
      }
    };

    if (userLocation) {
      initMap();
    }

    return () => {
      if (mapInstance.current) {
        try {
          mapInstance.current.off(); // Remove all event listeners first
          mapInstance.current.remove();
        } catch (error) {
          console.warn('Error during map cleanup:', error);
        }
        mapInstance.current = null;
      }
      // Clean up marker refs
      approvedMarkersRef.current = null;
      userLocationMarkerRef.current = null;
      alertMarkerRef.current = null;
      alertCircleRef.current = null;
      isMapInitializing.current = false;
      isMarkerUpdating.current = false;
    };
  }, [userLocation]);

  // Update alert location on map
  useEffect(() => {
    console.log('🗺️ LiveMap useEffect triggered with alertLocation:', alertLocation);
    if (!mapInstance.current || !window.L) {
      console.log('❌ Map or Leaflet not ready yet');
      return;
    }

    try {
      // Clear existing alert markers and circles
      if (alertMarkerRef.current) {
        alertMarkerRef.current.remove();
        alertMarkerRef.current = null;
      }
      if (alertCircleRef.current) {
        alertCircleRef.current.remove();
        alertCircleRef.current = null;
      }

      if (alertLocation) {
        console.log('📍 Adding alert marker and circle to map:', alertLocation);
        
        // Create red alert marker icon
        const alertIcon = window.L.divIcon({
          html: `
            <div style="
              background-color: #DC2626; 
              width: 24px; 
              height: 24px; 
              border-radius: 50%; 
              border: 4px solid white; 
              box-shadow: 0 4px 8px rgba(220, 38, 38, 0.4);
              display: flex;
              align-items: center;
              justify-content: center;
              color: white;
              font-weight: bold;
              font-size: 14px;
              animation: pulse 2s infinite;
            ">!</div>
            <style>
              @keyframes pulse {
                0%, 100% { transform: scale(1); opacity: 1; }
                50% { transform: scale(1.1); opacity: 0.8; }
              }
            </style>
          `,
          className: 'alert-marker',
          iconSize: [24, 24],
          iconAnchor: [12, 12]
        });

        // Add alert marker
        alertMarkerRef.current = window.L.marker([alertLocation.lat, alertLocation.lng], { icon: alertIcon })
          .addTo(mapInstance.current)
          .bindPopup(`
            <div style="font-weight: bold; color: #DC2626;">
              🚨 Emergency Alert Location<br>
              <small>Radius: ${(alertLocation.radius / 1000).toFixed(1)}km</small>
            </div>
          `)
          .openPopup();

        // Add radius circle
        alertCircleRef.current = window.L.circle([alertLocation.lat, alertLocation.lng], {
          color: '#DC2626',
          fillColor: '#FCA5A5',
          fillOpacity: 0.2,
          radius: alertLocation.radius,
          weight: 3,
          dashArray: '10, 10'
        }).addTo(mapInstance.current);

        // Center map on alert location with error handling
        try {
          mapInstance.current.setView([alertLocation.lat, alertLocation.lng], 13);
        } catch (error) {
          console.warn('Error setting map view:', error);
        }
      }
    } catch (error) {
      console.error('Error updating alert location on map:', error);
    }
  }, [alertLocation]);

  // Update approved reports markers
  useEffect(() => {
    console.log('📊 Updating approved reports markers...', { 
      mapReady: !!mapInstance.current, 
      markersLayerReady: !!approvedMarkersRef.current,
      reportsCount: approvedReports.length,
      showReports: showApprovedReports
    });
    
    if (!mapInstance.current || !approvedMarkersRef.current) {
      console.log('⏳ Map or markers layer not ready yet');
      return;
    }

    const L = window.L;
    if (!L) {
      console.log('⏳ Leaflet not ready yet');
      return;
    }

    try {
      // Clear existing approved markers
      approvedMarkersRef.current.clearLayers();
      console.log('🧹 Cleared existing markers');

      if (!showApprovedReports) {
        console.log('👁️ Reports hidden by user');
        return;
      }

      console.log(`📍 Adding ${approvedReports.length} approved report markers`);

      // Add markers for approved reports
      approvedReports.forEach((report, index) => {
        if (!report.location?.lat || !report.location?.lng) {
          console.warn(`❌ Report ${report.id} has invalid location:`, report.location);
          return;
        }

        let markerColor = '#10B981'; // Default green
        let emoji = '📍';

        switch (report.severity) {
          case 'critical':
            markerColor = '#DC2626';
            emoji = '🚨';
            break;
          case 'high':
            markerColor = '#F97316';
            emoji = '⚠️';
            break;
          case 'medium':
            markerColor = '#EAB308';
            emoji = '⚡';
            break;
          case 'low':
            markerColor = '#10B981';
            emoji = '📍';
            break;
        }

        const customIcon = L.divIcon({
          html: `
            <div style="
              background-color: ${markerColor}; 
              width: 20px; 
              height: 20px; 
              border-radius: 50%; 
              border: 2px solid white; 
              box-shadow: 0 2px 4px rgba(0,0,0,0.3);
              display: flex;
              align-items: center;
              justify-content: center;
              color: white;
              font-weight: bold;
              font-size: 10px;
            ">${emoji}</div>
          `,
          className: 'custom-marker',
          iconSize: [20, 20],
          iconAnchor: [10, 10]
        });

        const marker = L.marker([report.location.lat, report.location.lng], { icon: customIcon })
          .bindPopup(`
            <div>
              <h4 style="margin: 0 0 8px 0; font-weight: bold;">${report.eventType}</h4>
              <p style="margin: 0 0 8px 0; font-size: 12px;">${report.description}</p>
              <div style="font-size: 11px; color: #666;">
                <strong>Severity:</strong> <span style="color: ${markerColor}; font-weight: bold;">${report.severity?.toUpperCase()}</span><br>
                <strong>Reported by:</strong> ${report.reporterName || 'Anonymous'}<br>
                <strong>Approved:</strong> ${new Date(report.approvedAt?.toDate()).toLocaleDateString()}
              </div>
            </div>
          `);

        approvedMarkersRef.current.addLayer(marker);
        console.log(`✅ Added marker ${index + 1}/${approvedReports.length} for ${report.eventType}`);
      });
      
      console.log(`🎉 Successfully added all ${approvedReports.length} report markers`);
    } catch (error) {
      console.error('❌ Error updating approved reports markers:', error);
    }
  }, [approvedReports, showApprovedReports, mapInstance.current]); // Added mapInstance.current as dependency

  // Update user location marker
  useEffect(() => {
    if (!mapInstance.current || !window.L || !userLocation || isMarkerUpdating.current) {
      console.log('⏳ Waiting for map or user location...', { 
        mapReady: !!mapInstance.current, 
        leafletReady: !!window.L, 
        userLocation: !!userLocation,
        markerUpdating: isMarkerUpdating.current
      });
      return;
    }

    // Check if map container is still valid before adding markers
    if (!mapRef.current || !mapRef.current.offsetParent) {
      console.log('❌ Map container not visible for user marker');
      return;
    }

    isMarkerUpdating.current = true;

    try {
      // Clear existing user location marker with better error handling
      if (userLocationMarkerRef.current) {
        try {
          mapInstance.current.removeLayer(userLocationMarkerRef.current);
        } catch (error) {
          console.warn('Error removing existing user marker:', error);
        }
        userLocationMarkerRef.current = null;
      }

      console.log('📍 Adding user location marker:', userLocation);
      
      // Create prominent blue current location marker icon
      const userLocationIcon = window.L.divIcon({
        html: `
          <div style="
            background: radial-gradient(circle, #3B82F6 0%, #1D4ED8 100%); 
            width: 24px; 
            height: 24px; 
            border-radius: 50%; 
            border: 3px solid white; 
            box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.3), 0 6px 12px rgba(59, 130, 246, 0.6);
            display: flex;
            align-items: center;
            justify-content: center;
            position: relative;
            animation: userLocationPulse 2s infinite;
          ">
            <div style="
              position: absolute;
              top: 50%;
              left: 50%;
              transform: translate(-50%, -50%);
              width: 8px;
              height: 8px;
              background: white;
              border-radius: 50%;
            "></div>
          </div>
          <style>
            @keyframes userLocationPulse {
              0%, 100% { 
                transform: scale(1); 
                box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.3), 0 6px 12px rgba(59, 130, 246, 0.6);
              }
              50% { 
                transform: scale(1.2); 
                box-shadow: 0 0 0 8px rgba(59, 130, 246, 0.2), 0 8px 16px rgba(59, 130, 246, 0.8);
              }
            }
          </style>
        `,
        className: 'user-location-marker',
        iconSize: [24, 24],
        iconAnchor: [12, 12]
      });

      // Add user location marker with error handling and validation
      console.log('🎯 Creating user location marker at:', userLocation);
      
      // Double-check map is still valid before adding marker
      if (!mapInstance.current || !mapInstance.current.getContainer()) {
        console.log('❌ Map instance invalid during marker creation');
        return;
      }

      userLocationMarkerRef.current = window.L.marker([userLocation.lat, userLocation.lng], { 
        icon: userLocationIcon,
        zIndexOffset: 1000 // Ensure it appears on top
      }).addTo(mapInstance.current)
        .bindPopup(`
          <div style="font-weight: bold; color: #3B82F6; text-align: center;">
            📍 Your Current Location<br>
            <small style="color: #666;">
              Lat: ${userLocation.lat.toFixed(6)}<br>
              Lng: ${userLocation.lng.toFixed(6)}
            </small><br>
            <small style="color: #3B82F6;">
              🎯 This is where you are right now!
            </small>
          </div>
        `);
        
      console.log('✅ User location marker added successfully');
      
      // Open popup automatically to show the location with validation
      setTimeout(() => {
        if (userLocationMarkerRef.current && mapInstance.current && mapInstance.current.getContainer()) {
          try {
            userLocationMarkerRef.current.openPopup();
            console.log('📝 User location popup opened');
          } catch (error) {
            console.warn('Error opening user location popup:', error);
          }
        }
      }, 1000);
        
    } catch (error) {
      console.error('❌ Error adding user location marker:', error);
    } finally {
      isMarkerUpdating.current = false;
    }
  }, [userLocation, mapInstance.current]); // Added mapInstance.current as dependency

  if (isLoading) {
    return (
      <Card className="w-full h-96">
        <CardContent className="flex items-center justify-center h-full">
          <div className="flex items-center space-x-2">
            <Loader2 className="h-6 w-6 animate-spin" />
            <span>Loading map...</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (locationError) {
    return (
      <Card className="w-full h-96">
        <CardContent className="flex items-center justify-center h-full">
          <div className="text-center">
            <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
            <p className="text-red-600 mb-2">Location Error</p>
            <p className="text-sm text-gray-600">{locationError}</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="w-full space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MapPin className="w-5 h-5" />
            <Translated text="Live Hazard Map" />
          </CardTitle>
          <CardDescription>
            <Translated text="Real-time map showing approved hazard reports and emergency alerts in your area" />
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowApprovedReports(!showApprovedReports)}
              >
                {showApprovedReports ? (
                  <EyeOff className="w-4 h-4 mr-2" />
                ) : (
                  <Eye className="w-4 h-4 mr-2" />
                )}
                <Translated text={showApprovedReports ? "Hide Reports" : "Show Reports"} />
              </Button>
              
              {/* Find My Location Button */}
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setIsLoading(true);
                  setLocationError(null);
                  
                  if (navigator.geolocation) {
                    navigator.geolocation.getCurrentPosition(
                      (position) => {
                        try {
                          const location = {
                            lat: position.coords.latitude,
                            lng: position.coords.longitude
                          };
                          setUserLocation(location);
                          setLocationError(null);
                          setIsLoading(false);
                          
                          // Center map on user location with error handling
                          if (mapInstance.current) {
                            try {
                              mapInstance.current.setView([location.lat, location.lng], 12);
                              // Force map invalidation to ensure proper rendering
                              setTimeout(() => {
                                if (mapInstance.current) {
                                  mapInstance.current.invalidateSize();
                                }
                              }, 100);
                            } catch (error) {
                              console.warn('Error centering map on user location:', error);
                            }
                          }
                        } catch (error) {
                          console.error('Error processing location:', error);
                          setLocationError('Error processing location data');
                          setIsLoading(false);
                        }
                      },
                      (error) => {
                        console.error('Error getting location:', error);
                        let errorMessage = 'Unable to get your location';
                        switch (error.code) {
                          case error.PERMISSION_DENIED:
                            errorMessage = 'Location access denied. Please enable location permissions.';
                            break;
                          case error.POSITION_UNAVAILABLE:
                            errorMessage = 'Location information is unavailable.';
                            break;
                          case error.TIMEOUT:
                            errorMessage = 'Location request timed out.';
                            break;
                        }
                        setLocationError(errorMessage);
                        setIsLoading(false);
                      },
                      { 
                        enableHighAccuracy: true, 
                        timeout: 10000,
                        maximumAge: 300000 // 5 minutes cache
                      }
                    );
                  } else {
                    setLocationError('Geolocation is not supported by this browser');
                    setIsLoading(false);
                  }
                }}
                disabled={isLoading}
                className="text-blue-600 border-blue-200 hover:bg-blue-50"
              >
                {isLoading ? (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                  <MapPin className="w-4 h-4 mr-2" />
                )}
                <Translated text={isLoading ? "Finding..." : "Find My Location"} />
              </Button>
              
              <span className="text-sm text-gray-600">
                <Translated text={`${approvedReports.length} approved reports`} />
              </span>
              
              {/* User Location Status */}
              {isLoading && (
                <div className="text-sm text-blue-600 font-medium flex items-center gap-1">
                  <Loader2 className="w-3 h-3 animate-spin" />
                  Getting your location...
                </div>
              )}
              
              {userLocation && !isLoading && (
                <div className="text-sm text-green-600 font-medium">
                  📍 Location: {userLocation.lat.toFixed(4)}, {userLocation.lng.toFixed(4)}
                </div>
              )}
              
              {locationError && (
                <div className="text-sm text-red-600 font-medium">
                  ❌ {locationError}
                </div>
              )}
            </div>
            
            {alertLocation && (
              <div className="text-sm text-red-600 font-medium">
                🚨 Emergency Alert Active
              </div>
            )}
          </div>
          
          <div ref={mapRef} className="w-full h-96 rounded-lg border" />
          
          {/* Legend */}
          <div className="mt-4 flex flex-wrap gap-4 text-xs">
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 rounded-full bg-red-600"></div>
              <span>Critical</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 rounded-full bg-orange-500"></div>
              <span>High</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
              <span>Medium</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 rounded-full bg-green-500"></div>
              <span>Low</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 rounded-full bg-blue-500 animate-pulse border border-white"></div>
              <span>Your Location</span>
            </div>
            {alertLocation && (
              <div className="flex items-center gap-1">
                <div className="w-3 h-3 rounded-full bg-red-600 animate-pulse border border-white"></div>
                <span>Emergency Alert Zone</span>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
