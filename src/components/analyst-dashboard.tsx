'use client';

import { useEffect, useState, useCallback } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { 
  RefreshCcw, 
  MapPin, 
  Calendar, 
  Image, 
  AlertTriangle, 
  CheckCircle, 
  Clock, 
  Users,
  Siren,
  Eye,
  X,
  Filter,
  Search
} from 'lucide-react';
import { auth, db } from '@/lib/firebase';
import { collection, query, where, orderBy, onSnapshot, Timestamp, doc, updateDoc, addDoc, getDoc } from 'firebase/firestore';
import { onAuthStateChanged, User } from 'firebase/auth';
import { Skeleton } from '@/components/ui/skeleton';
import { Translated as TranslatedText } from '@/hooks/use-translated-text';
import { calculateDistance, isWithinLastDays, getCurrentLocation } from '@/lib/location-utils';
import { safeUpdateAlert } from '@/lib/firestore-utils';
import { useToast } from '@/hooks/use-toast';

interface ApprovedReport {
  id: string;
  eventType: string;
  description: string;
  location: { lat: number; lng: number };
  photoUrl?: string;
  createdAt: any;
  approvedAt: any;
  userName?: string;
  userEmail?: string;
  severity?: 'low' | 'medium' | 'high' | 'critical';
  alertIssued?: boolean;
  alertIssuedAt?: any;
  alertIssuedBy?: string;
}

interface AlertData {
  reportId: string;
  alertType: 'warning' | 'evacuation' | 'advisory';
  severity: 'low' | 'medium' | 'high' | 'critical';
  message: string;
  radius: number; // in km
  location: { lat: number; lng: number };
  issuedBy: string;
  issuedAt: any;
  active?: boolean;
  endedAt?: any;
  endedBy?: string;
}

interface AnalystDashboardProps {
  onMapView?: (alertLocation: { lat: number; lng: number; radius: number }) => void;
}

export default function AnalystDashboard({ onMapView }: AnalystDashboardProps = {}) {
  const { toast } = useToast();
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [reports, setReports] = useState<ApprovedReport[]>([]);
  const [filteredReports, setFilteredReports] = useState<ApprovedReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [severityFilter, setSeverityFilter] = useState('all');
  const [alertFilter, setAlertFilter] = useState('all');
  const [selectedReport, setSelectedReport] = useState<ApprovedReport | null>(null);
  const [isAlertDialogOpen, setIsAlertDialogOpen] = useState(false);
  const [isSeverityEditOpen, setIsSeverityEditOpen] = useState(false);
  const [editingSeverityFor, setEditingSeverityFor] = useState<string | null>(null);
  const [newSeverity, setNewSeverity] = useState<'low' | 'medium' | 'high' | 'critical'>('medium');
  const [alertForm, setAlertForm] = useState({
    alertType: 'warning' as 'warning' | 'evacuation' | 'advisory',
    severity: 'medium' as 'low' | 'medium' | 'high' | 'critical',
    title: '',
    message: '',
    radius: 15,
    location: { lat: 0, lng: 0 },
    duration: 24 // hours
  });
  const [issuingAlert, setIssuingAlert] = useState(false);
  const [activeAlerts, setActiveAlerts] = useState<any[]>([]);
  const [endingAlert, setEndingAlert] = useState<string | null>(null);

  // Authentication and location
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      setLoading(false);
      
      // Get user location for analysts
      if (user) {
        try {
          const location = await getCurrentLocation();
          setUserLocation(location);
          // Save location to localStorage for future use
          localStorage.setItem('userLocation', JSON.stringify(location));
        } catch (error) {
          console.error('Error getting user location:', error);
          // Try to use saved location
          const savedLocation = localStorage.getItem('userLocation');
          if (savedLocation) {
            try {
              setUserLocation(JSON.parse(savedLocation));
            } catch (e) {
              console.error('Error parsing saved location:', e);
            }
          }
        }
      }
    });
    return () => unsubscribe();
  }, []);

  // Manual refresh function for active alerts
  const refreshActiveAlerts = useCallback(() => {
    if (!currentUser) return;

    const alertsRef = collection(db, 'emergencyAlerts');
    const q = query(
      alertsRef,
      where('active', '==', true)
      // Temporarily removed issuedBy filter to show all active alerts for testing
      // where('issuedBy', '==', currentUser.email),
    );

    // Force a one-time fetch to refresh the list
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const alerts: any[] = [];
      snapshot.forEach((doc) => {
        const data = doc.data();
        // Ensure Firebase document ID takes precedence over any custom id field
        alerts.push({ ...data, id: doc.id });
      });
      alerts.sort((a, b) => {
        const aTime = a.issuedAt?.toDate ? a.issuedAt.toDate().getTime() : 0;
        const bTime = b.issuedAt?.toDate ? b.issuedAt.toDate().getTime() : 0;
        return bTime - aTime;
      });
      setActiveAlerts(alerts);
      
      // Unsubscribe immediately after one update since this is just a refresh
      unsubscribe();
    });
  }, [currentUser]);

  // Fetch active alerts issued by current analyst
  useEffect(() => {
    if (!currentUser) return;

    const alertsRef = collection(db, 'emergencyAlerts');
    const q = query(
      alertsRef,
      where('active', '==', true)
      // Temporarily removed issuedBy filter to show all active alerts for testing
      // where('issuedBy', '==', currentUser.email),
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const alerts: any[] = [];
      snapshot.forEach((doc) => {
        const data = doc.data();
        // Ensure Firebase document ID takes precedence over any custom id field
        alerts.push({ ...data, id: doc.id });
      });
      // Sort by issuedAt manually to avoid requiring composite index
      alerts.sort((a, b) => {
        const aTime = a.issuedAt?.toDate ? a.issuedAt.toDate().getTime() : 0;
        const bTime = b.issuedAt?.toDate ? b.issuedAt.toDate().getTime() : 0;
        return bTime - aTime; // Most recent first
      });
      setActiveAlerts(alerts);
    });

    return () => unsubscribe();
  }, [currentUser]);

  // Fetch approved reports with photos
  useEffect(() => {
    if (!currentUser) return;

    const fetchReports = () => {
      const reportsRef = collection(db, 'reports');
      const q = query(
        reportsRef,
        where('status', '==', 'approved')
      );
      
      const unsubscribe = onSnapshot(q, (snapshot) => {
        const fetchedReports: ApprovedReport[] = [];
        
        snapshot.forEach((doc) => {
          const data = doc.data();
          console.log('Analyst Dashboard: Processing report:', doc.id, data);
          
          // Only include reports that have photos and valid data
          if (doc.id && data && data.photoUrl && data.location) {
            fetchedReports.push({
              id: doc.id,
              eventType: data.eventType || 'unknown',
              description: data.description || '',
              location: data.location || { lat: 0, lng: 0 },
              photoUrl: data.photoUrl,
              createdAt: data.createdAt,
              approvedAt: data.approvedAt || data.updatedAt,
              userName: data.userName || 'Unknown User',
              userEmail: data.userEmail || 'No email',
              severity: data.severity || 'medium',
              alertIssued: data.alertIssued || false,
              alertIssuedAt: data.alertIssuedAt,
              alertIssuedBy: data.alertIssuedBy
            });
          } else {
            console.warn('Analyst Dashboard: Skipping invalid report:', doc.id, data);
          }
        });
        
        // Sort reports by approvedAt date (newest first) on the client side
        fetchedReports.sort((a, b) => {
          const dateA = a.approvedAt?.toDate ? a.approvedAt.toDate() : new Date(a.approvedAt);
          const dateB = b.approvedAt?.toDate ? b.approvedAt.toDate() : new Date(b.approvedAt);
          return dateB.getTime() - dateA.getTime();
        });
        
        setReports(fetchedReports);
        
        console.log('Analyst Dashboard: Final reports loaded:', {
          totalReports: fetchedReports.length,
          reportsWithoutAlerts: fetchedReports.filter(r => !r.alertIssued).length,
          reportsWithAlerts: fetchedReports.filter(r => r.alertIssued).length,
          sampleReport: fetchedReports[0]
        });
      });

      return () => unsubscribe();
    };

    return fetchReports();
  }, [currentUser]);

  // Filter reports with location (100km radius) and time (last 2 days) constraints
  useEffect(() => {
    let filtered = reports;

    // Apply location filter for analysts (500km radius for testing - was 100km)
    if (userLocation) {
      filtered = filtered.filter(report => {
        if (!report.location) return false;
        const distance = calculateDistance(
          userLocation.lat,
          userLocation.lng,
          report.location.lat,
          report.location.lng
        );
        console.log(`Distance check: Report at (${report.location.lat}, ${report.location.lng}) is ${distance.toFixed(1)}km from user at (${userLocation.lat}, ${userLocation.lng})`);
        return distance <= 500; // Increased to 500km radius for testing
      });
    } else {
      console.log('No user location available - showing all reports');
    }

    // Apply time filter (last 2 days)
    filtered = filtered.filter(report => {
      if (!report.approvedAt) return false;
      const reportDate = report.approvedAt.toDate ? report.approvedAt.toDate() : new Date(report.approvedAt.seconds * 1000);
      return isWithinLastDays(reportDate, 2);
    });

    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(report =>
        report.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        report.eventType.toLowerCase().includes(searchTerm.toLowerCase()) ||
        report.userName?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Apply severity filter
    if (severityFilter !== 'all') {
      filtered = filtered.filter(report => report.severity === severityFilter);
    }

    // Apply alert filter
    if (alertFilter === 'issued') {
      filtered = filtered.filter(report => report.alertIssued);
    } else if (alertFilter === 'not-issued') {
      filtered = filtered.filter(report => !report.alertIssued);
    }

    setFilteredReports(filtered);
    
    console.log('Analyst Dashboard: Filtering applied:', {
      originalCount: reports.length,
      filteredCount: filtered.length,
      filters: { searchTerm, severityFilter, alertFilter },
      userLocation: userLocation ? `Available (${userLocation.lat.toFixed(4)}, ${userLocation.lng.toFixed(4)})` : 'Not available',
      locationFilterApplied: !!userLocation
    });
  }, [reports, searchTerm, severityFilter, alertFilter, userLocation]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    setRefreshing(false);
  };

  const formatDate = (timestamp: any) => {
    if (!timestamp) return 'N/A';
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
  };

  const formatLocation = (location: { lat: number; lng: number }) => {
    return `${location.lat.toFixed(4)}, ${location.lng.toFixed(4)}`;
  };

  const getSeverityBadge = (severity: string) => {
    const colors = {
      critical: 'bg-red-100 text-red-800 border-red-200',
      high: 'bg-orange-100 text-orange-800 border-orange-200',
      medium: 'bg-yellow-100 text-yellow-800 border-yellow-200',
      low: 'bg-green-100 text-green-800 border-green-200'
    };
    
    return (
      <Badge variant="outline" className={colors[severity as keyof typeof colors] || colors.medium}>
        <TranslatedText text={severity.charAt(0).toUpperCase() + severity.slice(1)} />
      </Badge>
    );
  };

  const openAlertDialog = (report?: ApprovedReport) => {
    if (report && (!report?.id || !report?.location)) {
      console.error('Invalid report data for alert dialog');
      return;
    }
    
    setSelectedReport(report || null);
    setAlertForm({
      alertType: 'warning',
      severity: report?.severity || 'medium',
      title: report ? `${report.eventType} Alert` : 'Emergency Alert',
      message: report 
        ? `Alert: ${report.eventType} reported at ${formatLocation(report.location)}. Please exercise caution in the area.`
        : 'Emergency alert for coastal hazard. Please follow safety instructions.',
      radius: 15,
      location: report?.location || userLocation || { lat: 0, lng: 0 },
      duration: 24
    });
    setIsAlertDialogOpen(true);
  };

  const issueAlert = async () => {
    if (!currentUser || !alertForm.title.trim() || !alertForm.message.trim()) {
      toast({
        variant: "destructive",
        title: "Invalid Data",
        description: "Please fill in all required fields.",
      });
      return;
    }

    // Validate location coordinates
    if (!alertForm.location.lat || !alertForm.location.lng || 
        Math.abs(alertForm.location.lat) > 90 || Math.abs(alertForm.location.lng) > 180) {
      toast({
        variant: "destructive",
        title: "Invalid Location",
        description: "Please provide valid latitude (-90 to 90) and longitude (-180 to 180) coordinates.",
      });
      return;
    }

    // Validate radius
    if (alertForm.radius < 1 || alertForm.radius > 100) {
      toast({
        variant: "destructive",
        title: "Invalid Radius",
        description: "Alert radius must be between 1 and 100 kilometers.",
      });
      return;
    }

    setIssuingAlert(true);
    try {
      // Calculate expiry time
      const expiryTime = new Date();
      expiryTime.setHours(expiryTime.getHours() + alertForm.duration);

      // Create emergency alert for location-based notifications
      const emergencyAlertData: any = {
        title: alertForm.title.trim(),
        message: alertForm.message.trim(),
        alertType: alertForm.alertType,
        severity: alertForm.severity.toUpperCase(),
        location: {
          lat: Number(alertForm.location.lat),
          lng: Number(alertForm.location.lng)
        },
        radius: alertForm.radius * 1000, // Convert km to meters for circle display
        duration: alertForm.duration,
        expiresAt: Timestamp.fromDate(expiryTime),
        issuedBy: currentUser.email || 'Unknown Analyst',
        issuedAt: Timestamp.now(),
        active: true,
        dismissedBy: [] // Array to track which users have dismissed this alert
      };

      // If this alert is based on a report, link it
      if (selectedReport?.id) {
        emergencyAlertData.reportId = selectedReport.id;
      }

      // Create the document with error handling
      const docRef = await addDoc(collection(db, 'emergencyAlerts'), emergencyAlertData);
      console.log('Alert created with ID:', docRef.id);

      // Update report to mark alert as issued (if based on a report)
      if (selectedReport?.id) {
        try {
          await updateDoc(doc(db, 'reports', selectedReport.id), {
            alertIssued: true,
            alertIssuedAt: Timestamp.now(),
            alertIssuedBy: currentUser.email
          });
        } catch (reportError) {
          console.warn('Failed to update report, but alert was created:', reportError);
        }
      }

      toast({
        title: "Alert Issued Successfully",
        description: `${alertForm.alertType} alert created with ${alertForm.radius}km radius.`,
      });

      setIsAlertDialogOpen(false);
      setSelectedReport(null);
      
      // Reset form to default values
      setAlertForm({
        alertType: 'warning',
        severity: 'medium',
        title: '',
        message: '',
        radius: 15,
        location: userLocation || { lat: 0, lng: 0 },
        duration: 24
      });

      // Refresh the active alerts list
      refreshActiveAlerts();

    } catch (error: any) {
      console.error('Error issuing alert:', error);
      
      let errorMessage = "Failed to issue alert. Please try again.";
      
      // Handle specific Firebase errors
      if (error.code === 'permission-denied') {
        errorMessage = "You don't have permission to create alerts.";
      } else if (error.code === 'quota-exceeded') {
        errorMessage = "Database quota exceeded. Please try again later.";
      } else if (error.code === 'unavailable') {
        errorMessage = "Service temporarily unavailable. Please try again.";
      } else if (error.message) {
        errorMessage = `Error: ${error.message}`;
      }
      
      toast({
        variant: "destructive",
        title: "Error",
        description: errorMessage,
      });
    } finally {
      setIssuingAlert(false);
    }
  };

  // Function to end an active alert
  const endAlert = async (alertId: string) => {
    if (!currentUser || !alertId) return;

    setEndingAlert(alertId);
    try {
      // First check if the document exists
      const alertDocRef = doc(db, 'emergencyAlerts', alertId);
      const alertDoc = await getDoc(alertDocRef);
      
      if (!alertDoc.exists()) {
        console.error('Alert document not found:', alertId);
        toast({
          variant: "destructive",
          title: "Alert Not Found",
          description: "The alert document could not be found. It may have already been removed.",
        });
        
        // Refresh the active alerts to remove stale entries
        refreshActiveAlerts();
        return;
      }

      // Update the document to mark it as inactive
      await updateDoc(alertDocRef, {
        active: false,
        endedAt: Timestamp.now(),
        endedBy: currentUser.email
      });

      toast({
        title: "Alert Ended",
        description: "The emergency alert has been successfully ended.",
      });

      // Refresh the active alerts list
      refreshActiveAlerts();

    } catch (error: any) {
      console.error('Error ending alert:', error);
      
      let errorMessage = "Failed to end alert. Please try again.";
      
      // Handle specific Firebase errors
      if (error.code === 'not-found') {
        errorMessage = "Alert not found. It may have already been removed.";
        // Refresh the list to remove stale entries
        refreshActiveAlerts();
      } else if (error.code === 'permission-denied') {
        errorMessage = "You don't have permission to end this alert.";
      } else if (error.code === 'unavailable') {
        errorMessage = "Service temporarily unavailable. Please try again.";
      }
      
      toast({
        variant: "destructive",
        title: "Error",
        description: errorMessage,
      });
    } finally {
      setEndingAlert(null);
    }
  };

  const openSeverityEdit = (report: ApprovedReport) => {
    if (!report?.id) {
      console.error('Invalid report data for severity edit');
      return;
    }
    
    setEditingSeverityFor(report.id);
    setNewSeverity(report.severity || 'medium');
    setIsSeverityEditOpen(true);
  };

  const updateSeverity = async () => {
    if (!editingSeverityFor || !editingSeverityFor.trim()) {
      console.error('No report ID provided for severity update');
      return;
    }

    try {
      await updateDoc(doc(db, 'reports', editingSeverityFor), {
        severity: newSeverity,
        severityUpdatedAt: Timestamp.now(),
        severityUpdatedBy: currentUser?.email || 'Unknown Analyst'
      });

      setIsSeverityEditOpen(false);
      setEditingSeverityFor(null);
    } catch (error) {
      console.error('Error updating severity:', error);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <Skeleton className="h-6 w-48" />
            <Skeleton className="h-4 w-96" />
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <Skeleton key={i} className="h-32 w-full" />
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!currentUser) {
    return (
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg sm:text-xl">
              <TranslatedText text="Analyst Dashboard" />
            </CardTitle>
            <CardDescription>
              <TranslatedText text="Please sign in to access the analyst dashboard." />
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
            <div>
              <CardTitle className="text-lg sm:text-xl">
                <TranslatedText text="Analyst Alert Management Center" />
              </CardTitle>
              <CardDescription className="text-sm">
                <TranslatedText text="Create, manage and monitor emergency alerts for coastal hazards in your region." />
                {userLocation && (
                  <div className="mt-2 text-xs text-green-600 flex items-center gap-1">
                    <MapPin className="w-3 h-3" />
                    Location-based filtering active ({userLocation.lat.toFixed(3)}, {userLocation.lng.toFixed(3)})
                  </div>
                )}
                {!userLocation && (
                  <div className="mt-2 text-xs text-orange-600 flex items-center gap-1">
                    <MapPin className="w-3 h-3" />
                    Location access needed for radius filtering
                  </div>
                )}
              </CardDescription>
            </div>
            <div className="flex gap-2">
              <Button 
                variant="outline" 
                size="sm" 
                onClick={handleRefresh}
                disabled={refreshing}
                className="self-start sm:self-auto"
              >
                <RefreshCcw className={`w-4 h-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
                <TranslatedText text="Refresh" />
              </Button>
              <Button 
                size="sm" 
                onClick={() => setIsAlertDialogOpen(true)}
                className="bg-red-600 hover:bg-red-700 self-start sm:self-auto"
              >
                <Siren className="w-4 h-4 mr-2" />
                <TranslatedText text="Create Alert" />
              </Button>
            </div>
          </div>
        </CardHeader>
        
        {/* Enhanced Active Alerts Section */}
        {activeAlerts.length > 0 && (
          <CardContent className="pt-0">
            <div className="mb-4 p-4 bg-orange-50 border-l-4 border-orange-500 rounded-r-lg">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold text-orange-800 flex items-center gap-2">
                  <Siren className="w-4 h-4" />
                  <TranslatedText text="Your Active Alerts" /> ({activeAlerts.length})
                </h3>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={refreshActiveAlerts}
                  className="text-orange-700 border-orange-300 hover:bg-orange-100"
                >
                  <RefreshCcw className="w-3 h-3 mr-1" />
                  <TranslatedText text="Refresh" />
                </Button>
              </div>
              <div className="space-y-3">
                {activeAlerts.map((alert) => (
                  <div key={alert.id} className="bg-white border border-orange-200 rounded-lg p-4 shadow-sm">
                    <div className="flex items-start justify-between">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-2">
                          <Badge variant="outline" className={`text-xs ${
                            alert.severity === 'CRITICAL' ? 'bg-red-100 text-red-800 border-red-300' :
                            alert.severity === 'HIGH' ? 'bg-orange-100 text-orange-800 border-orange-300' :
                            alert.severity === 'MEDIUM' ? 'bg-yellow-100 text-yellow-800 border-yellow-300' :
                            'bg-green-100 text-green-800 border-green-300'
                          }`}>
                            {alert.severity}
                          </Badge>
                          <Badge variant="outline" className="text-xs bg-blue-100 text-blue-800 border-blue-300">
                            {alert.alertType}
                          </Badge>
                          <Badge variant="outline" className="text-xs bg-purple-100 text-purple-800 border-purple-300">
                            {(alert.radius / 1000).toFixed(1)}km radius
                          </Badge>
                          {alert.duration && (
                            <Badge variant="outline" className="text-xs bg-gray-100 text-gray-800 border-gray-300">
                              {alert.duration}h duration
                            </Badge>
                          )}
                        </div>
                        <h4 className="text-sm font-semibold text-gray-900 mb-1">{alert.title}</h4>
                        <p className="text-xs text-gray-600 line-clamp-2 mb-2">{alert.message}</p>
                        <div className="flex items-center gap-4 text-xs text-gray-500">
                          <span>Issued: {formatDate(alert.issuedAt)}</span>
                          {alert.expiresAt && (
                            <span>Expires: {formatDate(alert.expiresAt)}</span>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 ml-3 flex-shrink-0">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            console.log('🗺️ View Map clicked, alert data:', alert);
                            if (onMapView && alert.location) {
                              const mapData = {
                                lat: alert.location.lat,
                                lng: alert.location.lng,
                                radius: alert.radius || 1000
                              };
                              console.log('🗺️ Sending map data:', mapData);
                              onMapView(mapData);
                            } else {
                              console.warn('❌ onMapView or alert.location missing:', { onMapView: !!onMapView, location: alert.location });
                            }
                          }}
                          className="border-blue-300 text-blue-700 hover:bg-blue-50"
                        >
                          <MapPin className="w-3 h-3 mr-1" />
                          <TranslatedText text="Map" />
                        </Button>
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => endAlert(alert.id)}
                          disabled={endingAlert === alert.id}
                          className="bg-red-600 hover:bg-red-700"
                        >
                          {endingAlert === alert.id ? (
                            <Clock className="w-3 h-3 mr-1 animate-spin" />
                          ) : (
                            <X className="w-3 h-3 mr-1" />
                          )}
                          <TranslatedText text="End Alert" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        )}        <CardContent>
          {/* Filters and Search */}
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search reports, descriptions, or users..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-8"
                />
              </div>
            </div>
            <Select value={severityFilter} onValueChange={setSeverityFilter}>
              <SelectTrigger className="w-full sm:w-[140px]">
                <Filter className="w-4 h-4 mr-2" />
                <SelectValue placeholder="Severity" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Severity</SelectItem>
                <SelectItem value="critical">Critical</SelectItem>
                <SelectItem value="high">High</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="low">Low</SelectItem>
              </SelectContent>
            </Select>
            <Select value={alertFilter} onValueChange={setAlertFilter}>
              <SelectTrigger className="w-full sm:w-[140px]">
                <Siren className="w-4 h-4 mr-2" />
                <SelectValue placeholder="Alert Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Reports</SelectItem>
                <SelectItem value="issued">Alert Issued</SelectItem>
                <SelectItem value="not-issued">No Alert</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Reports List */}
          {filteredReports.length === 0 ? (
            <div className="text-center py-12">
              <AlertTriangle className="w-12 h-12 mx-auto text-gray-400 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                <TranslatedText text="No Reports Found" />
              </h3>
              <p className="text-gray-500 mb-4">
                {reports.length === 0 
                  ? <TranslatedText text="No approved reports with photos available yet." />
                  : <TranslatedText text="No reports match your current filters." />
                }
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredReports.map((report) => (
                <Card key={report.id} className="border-l-4 border-l-blue-500">
                  <CardContent className="p-4">
                    <div className="flex flex-col lg:flex-row gap-4">
                      {/* Report Photo */}
                      {report.photoUrl && (
                        <div className="lg:w-48 lg:flex-shrink-0">
                          <img 
                            src={report.photoUrl} 
                            alt="Report evidence"
                            className="w-full h-32 lg:h-40 object-cover rounded-lg border"
                          />
                        </div>
                      )}
                      
                      {/* Report Details */}
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start mb-3 gap-2">
                          <div className="flex-1">
                            <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3 mb-2">
                              <h3 className="font-semibold text-lg capitalize">
                                <TranslatedText text={report.eventType?.replace(/-/g, ' ').replace(/_/g, ' ') || 'Unknown Event'} />
                              </h3>
                              <div className="flex items-center gap-2">
                                {getSeverityBadge(report.severity || 'medium')}
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => openSeverityEdit(report)}
                                  className="h-6 px-2 text-xs"
                                >
                                  <TranslatedText text="Edit" />
                                </Button>
                              </div>
                              {report.alertIssued && (
                                <Badge className="bg-red-100 text-red-800 border-red-200">
                                  <Siren className="w-3 h-3 mr-1" />
                                  <TranslatedText text="Alert Issued" />
                                </Badge>
                              )}
                            </div>
                            <div className="flex items-center text-sm text-gray-500 mb-2">
                              <Calendar className="w-4 h-4 mr-1" />
                              <span><TranslatedText text="Approved:" /> {formatDate(report.approvedAt)}</span>
                            </div>
                            <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 text-sm text-gray-600 mb-2">
                              <div className="flex items-center">
                                <MapPin className="w-4 h-4 mr-1" />
                                <span>{formatLocation(report.location)}</span>
                              </div>
                              <div className="flex items-center">
                                <Users className="w-4 h-4 mr-1" />
                                <span>{report.userName}</span>
                              </div>
                            </div>
                          </div>
                        </div>
                        
                        <p className="text-gray-700 mb-4 leading-relaxed">
                          {report.description}
                        </p>
                        
                        <div className="flex items-center justify-between">
                          {report.alertIssued ? (
                            <div className="flex items-center gap-2 text-sm text-green-600">
                              <CheckCircle className="w-4 h-4" />
                              <span>
                                <TranslatedText text="Alert issued on" /> {formatDate(report.alertIssuedAt)} 
                                {report.alertIssuedBy && ` by ${report.alertIssuedBy}`}
                              </span>
                            </div>
                          ) : (
                            <div className="flex items-center gap-2 text-sm text-gray-500">
                              <Clock className="w-4 h-4" />
                              <span>
                                <TranslatedText text="No alert issued for this report" />
                              </span>
                            </div>
                          )}
                          
                          <Button 
                            variant="outline"
                            size="sm"
                            onClick={() => openAlertDialog(report)}
                            className="border-orange-300 text-orange-700 hover:bg-orange-50"
                          >
                            <Siren className="w-4 h-4 mr-2" />
                            <TranslatedText text="Create Alert" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Enhanced Alert Creation Dialog */}
      <Dialog open={isAlertDialogOpen} onOpenChange={setIsAlertDialogOpen}>
        <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Siren className="w-5 h-5 text-red-600" />
              <TranslatedText text="Create Emergency Alert" />
            </DialogTitle>
            <DialogDescription>
              <TranslatedText text="Create a location-based emergency alert to notify people in the affected area." />
            </DialogDescription>
            {selectedReport && (
              <div className="mt-2 p-2 bg-blue-50 rounded text-sm">
                <TranslatedText text="Based on report:" /> {selectedReport.eventType} at {formatLocation(selectedReport.location)}
              </div>
            )}
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div>
              <label className="text-sm font-medium mb-2 block">
                <TranslatedText text="Alert Title" /> <span className="text-red-500">*</span>
              </label>
              <Input
                value={alertForm.title}
                onChange={(e) => setAlertForm(prev => ({ ...prev, title: e.target.value }))}
                placeholder="Enter alert title (e.g., Tsunami Warning, Coastal Flooding Alert)"
                className="w-full"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium mb-2 block">
                  <TranslatedText text="Alert Type" />
                </label>
                <Select value={alertForm.alertType} onValueChange={(value: 'warning' | 'evacuation' | 'advisory') => 
                  setAlertForm(prev => ({ ...prev, alertType: value }))
                }>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="advisory">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                        Advisory
                      </div>
                    </SelectItem>
                    <SelectItem value="warning">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-orange-500"></div>
                        Warning
                      </div>
                    </SelectItem>
                    <SelectItem value="evacuation">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-red-500"></div>
                        Evacuation
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="text-sm font-medium mb-2 block">
                  <TranslatedText text="Severity Level" />
                </label>
                <Select value={alertForm.severity} onValueChange={(value: 'low' | 'medium' | 'high' | 'critical') => 
                  setAlertForm(prev => ({ ...prev, severity: value }))
                }>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-green-500"></div>
                        Low
                      </div>
                    </SelectItem>
                    <SelectItem value="medium">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-yellow-500"></div>
                        Medium
                      </div>
                    </SelectItem>
                    <SelectItem value="high">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-orange-500"></div>
                        High
                      </div>
                    </SelectItem>
                    <SelectItem value="critical">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-red-500"></div>
                        Critical
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">
                <TranslatedText text="Alert Message" /> <span className="text-red-500">*</span>
              </label>
              <Textarea
                value={alertForm.message}
                onChange={(e) => setAlertForm(prev => ({ ...prev, message: e.target.value }))}
                placeholder="Enter detailed alert message for affected residents..."
                className="w-full min-h-[100px]"
                rows={4}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium mb-2 block">
                  <TranslatedText text="Alert Radius (km)" />
                </label>
                <Input
                  type="number"
                  value={alertForm.radius}
                  onChange={(e) => setAlertForm(prev => ({ ...prev, radius: Number(e.target.value) }))}
                  min="1"
                  max="100"
                  className="w-full"
                />
                <p className="text-xs text-gray-500 mt-1">
                  People within {alertForm.radius}km will be notified
                </p>
              </div>

              <div>
                <label className="text-sm font-medium mb-2 block">
                  <TranslatedText text="Duration (hours)" />
                </label>
                <Input
                  type="number"
                  value={alertForm.duration}
                  onChange={(e) => setAlertForm(prev => ({ ...prev, duration: Number(e.target.value) }))}
                  min="1"
                  max="168"
                  className="w-full"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Alert will auto-expire after {alertForm.duration} hours
                </p>
              </div>
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">
                <TranslatedText text="Alert Location" />
              </label>
              <div className="flex gap-2">
                <Input
                  type="number"
                  step="any"
                  value={alertForm.location.lat}
                  onChange={(e) => setAlertForm(prev => ({ 
                    ...prev, 
                    location: { ...prev.location, lat: Number(e.target.value) }
                  }))}
                  placeholder="Latitude"
                  className="flex-1"
                />
                <Input
                  type="number"
                  step="any"
                  value={alertForm.location.lng}
                  onChange={(e) => setAlertForm(prev => ({ 
                    ...prev, 
                    location: { ...prev.location, lng: Number(e.target.value) }
                  }))}
                  placeholder="Longitude"
                  className="flex-1"
                />
              </div>
              <p className="text-xs text-gray-500 mt-1">
                Current: {alertForm.location.lat.toFixed(4)}, {alertForm.location.lng.toFixed(4)}
              </p>
            </div>

            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
              <div className="flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-yellow-600 mt-0.5 flex-shrink-0" />
                <div className="text-sm text-yellow-800">
                  <p className="font-medium mb-1">Alert Preview:</p>
                  <p><strong>Type:</strong> {alertForm.alertType} ({alertForm.severity})</p>
                  <p><strong>Coverage:</strong> {alertForm.radius}km radius for {alertForm.duration} hours</p>
                  <p><strong>Recipients:</strong> Citizens within the alert zone will receive notifications</p>
                </div>
              </div>
            </div>
          </div>

          <DialogFooter className="flex gap-2">
            <Button 
              variant="outline" 
              onClick={() => setIsAlertDialogOpen(false)}
              disabled={issuingAlert}
            >
              <TranslatedText text="Cancel" />
            </Button>
            <Button 
              onClick={issueAlert}
              disabled={issuingAlert || !alertForm.title.trim() || !alertForm.message.trim()}
              className="bg-red-600 hover:bg-red-700"
            >
              {issuingAlert ? (
                <>
                  <Clock className="w-4 h-4 mr-2 animate-spin" />
                  <TranslatedText text="Creating Alert..." />
                </>
              ) : (
                <>
                  <Siren className="w-4 h-4 mr-2" />
                  <TranslatedText text="Create Alert" />
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Severity Edit Dialog */}
      <Dialog open={isSeverityEditOpen} onOpenChange={setIsSeverityEditOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              <TranslatedText text="Edit Severity Level" />
            </DialogTitle>
            <DialogDescription>
              <TranslatedText text="Adjust the severity level based on your analysis of the coastal hazard." />
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">
                <TranslatedText text="Severity Level" />
              </label>
              <Select value={newSeverity} onValueChange={(value: 'low' | 'medium' | 'high' | 'critical') => setNewSeverity(value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-green-500"></div>
                      <TranslatedText text="Low" />
                    </div>
                  </SelectItem>
                  <SelectItem value="medium">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-yellow-500"></div>
                      <TranslatedText text="Medium" />
                    </div>
                  </SelectItem>
                  <SelectItem value="high">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-orange-500"></div>
                      <TranslatedText text="High" />
                    </div>
                  </SelectItem>
                  <SelectItem value="critical">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-red-500"></div>
                      <TranslatedText text="Critical" />
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="text-xs text-gray-600 bg-gray-50 p-3 rounded">
              <div className="space-y-1">
                <div><strong><TranslatedText text="Critical" />:</strong> <TranslatedText text="Tsunami, Storm Surge - Immediate danger" /></div>
                <div><strong><TranslatedText text="High" />:</strong> <TranslatedText text="Coastal Flooding, High Waves - Urgent attention" /></div>
                <div><strong><TranslatedText text="Medium" />:</strong> <TranslatedText text="High Tide, Unusual Tides - Monitoring required" /></div>
                <div><strong><TranslatedText text="Low" />:</strong> <TranslatedText text="Minor incidents - Informational" /></div>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsSeverityEditOpen(false)}>
              <TranslatedText text="Cancel" />
            </Button>
            <Button onClick={updateSeverity} className="bg-blue-600 hover:bg-blue-700">
              <TranslatedText text="Update Severity" />
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
