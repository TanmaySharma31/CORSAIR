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
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
          setIsLoading(false);
        },
        (error) => {
          console.error('Error getting user location:', error);
          setLocationError('Unable to get your location');
          // Default to a fallback location (e.g., San Francisco)
          setUserLocation({ lat: 37.7749, lng: -122.4194 });
          setIsLoading(false);
        }
      );
    } else {
      setLocationError('Geolocation is not supported by this browser');
      setUserLocation({ lat: 37.7749, lng: -122.4194 });
      setIsLoading(false);
    }
  }, []);

  // Initialize map
  useEffect(() => {
    const initMap = async () => {
      if (!mapRef.current || !userLocation) return;

      // Import Leaflet dynamically
      const L = await import('leaflet');
      
      // Fix for default markers
      delete (L.Icon.Default.prototype as any)._getIconUrl;
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
        iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
        shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
      });

      if (!mapInstance.current) {
        try {
          mapInstance.current = L.map(mapRef.current).setView([userLocation.lat, userLocation.lng], 10);

          L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '© OpenStreetMap contributors'
          }).addTo(mapInstance.current);

          // Initialize approved markers layer
          approvedMarkersRef.current = L.layerGroup().addTo(mapInstance.current);
        } catch (error) {
          console.error('Error initializing map:', error);
        }
      }
    };

    if (userLocation) {
      initMap();
    }

    return () => {
      if (mapInstance.current) {
        mapInstance.current.remove();
        mapInstance.current = null;
      }
    };
  }, [userLocation]);

  // Update alert location on map
  useEffect(() => {
    console.log('🗺️ LiveMap useEffect triggered with alertLocation:', alertLocation);
    if (!mapInstance.current || !window.L) {
      console.log('❌ Map or Leaflet not ready yet');
      return;
    }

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

      // Center map on alert location
      mapInstance.current.setView([alertLocation.lat, alertLocation.lng], 13);
    }
  }, [alertLocation]);

  // Update approved reports markers
  useEffect(() => {
    if (!mapInstance.current || !approvedMarkersRef.current) return;

    const L = window.L;
    if (!L) return;

    // Clear existing approved markers
    approvedMarkersRef.current.clearLayers();

    if (!showApprovedReports) return;

    // Add markers for approved reports
    approvedReports.forEach((report) => {
      if (!report.location?.lat || !report.location?.lng) return;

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
    });
  }, [approvedReports, showApprovedReports]);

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
              <span className="text-sm text-gray-600">
                <Translated text={`${approvedReports.length} approved reports`} />
              </span>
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
