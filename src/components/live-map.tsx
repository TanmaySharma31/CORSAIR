'use client';

import { useEffect, useRef, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { MapPin, Loader2, AlertCircle } from 'lucide-react';

declare global {
  interface Window {
    L: any;
  }
}

export default function LiveMap() {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstance = useRef<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [userLocation, setUserLocation] = useState<{lat: number, lng: number} | null>(null);

  // Get user's current location
  useEffect(() => {
    const getUserLocation = () => {
      setIsLoading(true);
      
      if (!navigator.geolocation) {
        setLocationError('Geolocation is not supported by this browser.');
        setIsLoading(false);
        return;
      }

      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          setUserLocation({ lat: latitude, lng: longitude });
          setLocationError(null);
          setIsLoading(false);
        },
        (error) => {
          console.error('Geolocation error:', error);
          let errorMessage = 'Unable to get your location.';
          
          switch (error.code) {
            case error.PERMISSION_DENIED:
              errorMessage = 'Location access denied. Please enable location services.';
              break;
            case error.POSITION_UNAVAILABLE:
              errorMessage = 'Location information is unavailable.';
              break;
            case error.TIMEOUT:
              errorMessage = 'Location request timed out.';
              break;
          }
          
          setLocationError(errorMessage);
          // Fall back to default location (Dubai coastal area)
          setUserLocation({ lat: 25.2048, lng: 55.2708 });
          setIsLoading(false);
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 60000
        }
      );
    };

    getUserLocation();
  }, []);

  useEffect(() => {
    // Initialize map when user location is available
    const initMap = async () => {
      if (typeof window !== 'undefined' && mapRef.current && !mapInstance.current && userLocation) {
        // Import Leaflet dynamically
        const L = (await import('leaflet')).default;
        
        // Fix for default markers
        delete (L.Icon.Default.prototype as any)._getIconUrl;
        L.Icon.Default.mergeOptions({
          iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
          iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
          shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
        });

        // Initialize map centered on user's location
        mapInstance.current = L.map(mapRef.current).setView([userLocation.lat, userLocation.lng], 13);

        // Add OpenStreetMap tiles
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: '© OpenStreetMap contributors'
        }).addTo(mapInstance.current);

        // Add a marker for user's current location
        const userIcon = L.divIcon({
          html: '<div style="background-color: #3B82F6; width: 16px; height: 16px; border-radius: 50%; border: 3px solid white; box-shadow: 0 2px 4px rgba(0,0,0,0.2);"></div>',
          iconSize: [22, 22],
          iconAnchor: [11, 11],
          className: 'custom-user-marker'
        });

        L.marker([userLocation.lat, userLocation.lng], { icon: userIcon })
          .addTo(mapInstance.current)
          .bindPopup('📍 Your Current Location')
          .openPopup();

        // Add sample marker nearby (you can remove this later)
        const sampleLat = userLocation.lat + 0.01;
        const sampleLng = userLocation.lng + 0.01;
        
        L.marker([sampleLat, sampleLng])
          .addTo(mapInstance.current)
          .bindPopup('Sample Report Location<br>Future reports will appear here.');
      }
    };

    if (userLocation) {
      initMap();
    }

    // Cleanup function
    return () => {
      if (mapInstance.current) {
        mapInstance.current.remove();
        mapInstance.current = null;
      }
    };
  }, [userLocation]);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg sm:text-xl">Live Map</CardTitle>
            <CardDescription className="text-sm">Getting your location...</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-64 sm:h-80 md:h-96 bg-gray-50 rounded-lg flex items-center justify-center">
              <div className="text-center px-4">
                <Loader2 className="h-8 w-8 sm:h-12 sm:w-12 mx-auto text-blue-500 mb-4 animate-spin" />
                <p className="text-gray-600 mb-2 text-sm sm:text-base">Locating you on the map...</p>
                <p className="text-xs sm:text-sm text-gray-500">This may take a few seconds</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg sm:text-xl">Live Map</CardTitle>
          <CardDescription className="text-sm">
            {locationError ? (
              <span className="flex items-center gap-2 text-amber-600">
                <AlertCircle className="h-3 w-3 sm:h-4 sm:w-4" />
                <span className="text-xs sm:text-sm">{locationError} Showing default location.</span>
              </span>
            ) : (
              'Real-time view of coastal hazard reports in your area.'
            )}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div 
            ref={mapRef} 
            className="w-full h-64 sm:h-80 md:h-96 rounded-lg border"
            style={{ minHeight: '256px' }}
          />
          {userLocation && (
            <div className="mt-3 sm:mt-4 p-2 sm:p-3 bg-blue-50 rounded-lg">
              <div className="flex items-center gap-2 text-xs sm:text-sm">
                <MapPin className="h-3 w-3 sm:h-4 sm:w-4 text-blue-600 flex-shrink-0" />
                <span className="text-blue-800 break-all sm:break-normal">
                  Map centered on your location: {userLocation.lat.toFixed(4)}, {userLocation.lng.toFixed(4)}
                </span>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
