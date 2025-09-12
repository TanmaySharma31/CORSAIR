'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Translated as TranslatedText } from '@/hooks/use-translated-text';
import { isWithinLastDays, calculateDistance, getCurrentLocation } from '@/lib/location-utils';
import { 
  RefreshCcw, 
  MapPin, 
  Calendar, 
  Image, 
  AlertTriangle, 
  CheckCircle, 
  Clock, 
  XCircle,
  Search,
  Filter,
  Eye,
  ThumbsUp,
  ThumbsDown,
  User,
  Phone,
  Mail,
  MapPin as LocationIcon,
  ToggleLeft,
  ToggleRight,
  Settings
} from 'lucide-react';
import { auth, db } from '@/lib/firebase';
import { 
  collection, 
  query, 
  orderBy, 
  onSnapshot, 
  Timestamp, 
  doc, 
  updateDoc,
  where,
  getDoc
} from 'firebase/firestore';
import { onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

interface Report {
  id: string;
  userId: string;
  eventType: string;
  description: string;
  location: { lat: number; lng: number };
  photoUrl: string;
  status: string;
  createdAt: Timestamp;
  fileName?: string;
  // User info (to be populated)
  userEmail?: string;
  userName?: string;
}

export default function OfficialDashboard() {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [reports, setReports] = useState<Report[]>([]);
  const [filteredReports, setFilteredReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);
  const [actionType, setActionType] = useState<'approve' | 'reject' | null>(null);
  
  // Location-based filtering state
  const [officialLocation, setOfficialLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [locationEnabled, setLocationEnabled] = useState(true);
  const [locationLoading, setLocationLoading] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [radiusKm] = useState(100); // Fixed 100km radius
  
  const { toast } = useToast();

  // Listen to authentication state changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      if (!user) {
        setReports([]);
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  // Get official's location on component mount
  useEffect(() => {
    const getOfficialLocation = async () => {
      setLocationLoading(true);
      setLocationError(null);
      
      try {
        // Check if location is stored in localStorage first
        const savedLocation = localStorage.getItem('officialLocation');
        if (savedLocation) {
          const location = JSON.parse(savedLocation);
          setOfficialLocation(location);
          setLocationLoading(false);
          return;
        }

        // Try to get current location
        const location = await getCurrentLocation();
        setOfficialLocation(location);
        
        // Save to localStorage for future use
        localStorage.setItem('officialLocation', JSON.stringify(location));
        
        toast({
          title: "Location Detected",
          description: `Monitoring reports within ${radiusKm}km of your location.`,
        });
        
      } catch (error) {
        console.error('Error getting location:', error);
        setLocationError(error instanceof Error ? error.message : 'Failed to get location');
        
        toast({
          variant: "destructive",
          title: "Location Access Required",
          description: "Please enable location access to filter reports by proximity.",
        });
      } finally {
        setLocationLoading(false);
      }
    };

    getOfficialLocation();
  }, []);

  const fetchReports = () => {
    if (!user) return;

    setRefreshing(true);
    
    const reportsRef = collection(db, 'reports');
    const q = query(
      reportsRef,
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, async (snapshot) => {
      const reportsData: Report[] = [];
      
      // Process each report and fetch user info
      for (const docSnapshot of snapshot.docs) {
        const reportData = {
          id: docSnapshot.id,
          ...docSnapshot.data()
        } as Report;

        // Fetch user info for each report
        try {
          if (reportData.userId) {
            const userDocRef = doc(db, 'users', reportData.userId);
            const userDoc = await getDoc(userDocRef);
            if (userDoc.exists()) {
              const userData = userDoc.data();
              reportData.userName = userData.name;
              reportData.userEmail = userData.email;
            }
          } else {
            console.warn('Report has no userId:', reportData.id);
          }
        } catch (error) {
          console.error('Error fetching user data:', error);
        }

        reportsData.push(reportData);
      }
      
      setReports(reportsData);
      
      // Filter to show only reports from the last 2 days on main dashboard
      const recentReports = reportsData.filter(report => {
        if (!report.createdAt) return false;
        const reportDate = report.createdAt.toDate ? report.createdAt.toDate() : new Date(report.createdAt.seconds * 1000);
        return isWithinLastDays(reportDate, 2);
      });
      
      setFilteredReports(recentReports);
      setLoading(false);
      setRefreshing(false);
    }, (error) => {
      console.error('Error fetching reports:', error);
      setLoading(false);
      setRefreshing(false);
    });

    return unsubscribe;
  };

  useEffect(() => {
    if (user) {
      const unsubscribe = fetchReports();
      return unsubscribe;
    }
  }, [user]);

  // Filter reports based on search and status (only recent reports)
  useEffect(() => {
    // Start with reports from the last 2 days
    const recentReports = reports.filter(report => {
      if (!report.createdAt) return false;
      const reportDate = report.createdAt.toDate ? report.createdAt.toDate() : new Date(report.createdAt.seconds * 1000);
      return isWithinLastDays(reportDate, 2);
    });

    let filtered = recentReports;

    // Apply location-based filtering (100km radius) if location is enabled and available
    if (locationEnabled && officialLocation) {
      filtered = filtered.filter(report => {
        if (!report.location) return false;
        
        const distance = calculateDistance(
          officialLocation.lat,
          officialLocation.lng,
          report.location.lat,
          report.location.lng
        );
        
        return distance <= radiusKm;
      });
    }

    // Apply status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter(report => report.status === statusFilter);
    }

    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(report =>
        report.eventType?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        report.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        report.userName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        report.userEmail?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    setFilteredReports(filtered);
  }, [reports, searchTerm, statusFilter, locationEnabled, officialLocation, radiusKm]);

  const getStatusBadge = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'approved':
        return (
          <Badge variant="default" className="bg-green-100 text-green-800 border-green-200">
            <CheckCircle className="w-3 h-3 mr-1" />
            Approved
          </Badge>
        );
      case 'rejected':
        return (
          <Badge variant="destructive" className="bg-red-100 text-red-800 border-red-200">
            <XCircle className="w-3 h-3 mr-1" />
            Rejected
          </Badge>
        );
      case 'under_review':
      case 'reviewing':
      case 'pending':
        return (
          <Badge variant="secondary" className="bg-yellow-100 text-yellow-800 border-yellow-200">
            <Clock className="w-3 h-3 mr-1" />
            Pending Review
          </Badge>
        );
      case 'new':
      default:
        return (
          <Badge variant="outline" className="bg-blue-100 text-blue-800 border-blue-200">
            <Clock className="w-3 h-3 mr-1" />
            Pending Review
          </Badge>
        );
    }
  };

  const formatDate = (timestamp: Timestamp) => {
    if (!timestamp) return 'Unknown date';
    try {
      return timestamp.toDate().toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (error) {
      return 'Invalid date';
    }
  };

  const formatLocation = (location: { lat: number; lng: number }) => {
    return `${location.lat.toFixed(4)}, ${location.lng.toFixed(4)}`;
  };

  const handleStatusUpdate = async (reportId: string, newStatus: string) => {
    try {
      if (!reportId || !reportId.trim()) {
        console.error('No report ID provided for status update');
        return;
      }
      
      console.log('Updating report:', reportId, 'to status:', newStatus); // Debug log
      
      const reportRef = doc(db, 'reports', reportId);
      await updateDoc(reportRef, {
        status: newStatus,
        updatedAt: Timestamp.now(),
        updatedBy: user?.uid
      });

      toast({
        title: "Status Updated",
        description: `Report has been ${newStatus}.`,
      });

      setSelectedReport(null);
      setActionType(null);
      
      console.log('Status update successful'); // Debug log
    } catch (error) {
      console.error('Error updating report status:', error);
      toast({
        variant: "destructive",
        title: "Update Failed",
        description: "Failed to update report status. Please try again.",
      });
    }
  };

  const getStatusCounts = () => {
    // Calculate counts from recent reports only (last 2 days)
    const recentReports = reports.filter(report => {
      if (!report.createdAt) return false;
      const reportDate = report.createdAt.toDate ? report.createdAt.toDate() : new Date(report.createdAt.seconds * 1000);
      return isWithinLastDays(reportDate, 2);
    });

    // Apply location filtering to counts if enabled
    let countsReports = recentReports;
    if (locationEnabled && officialLocation) {
      countsReports = recentReports.filter(report => {
        if (!report.location) return false;
        
        const distance = calculateDistance(
          officialLocation.lat,
          officialLocation.lng,
          report.location.lat,
          report.location.lng
        );
        
        return distance <= radiusKm;
      });
    }

    const counts = {
      total: countsReports.length,
      pending: countsReports.filter(r => r.status === 'new' || r.status === 'pending').length,
      reviewing: countsReports.filter(r => r.status === 'under_review' || r.status === 'reviewing').length,
      approved: countsReports.filter(r => r.status === 'approved').length,
      rejected: countsReports.filter(r => r.status === 'rejected').length,
    };
    return counts;
  };

  const handleLocationPermission = async () => {
    setLocationLoading(true);
    setLocationError(null);
    
    try {
      const location = await getCurrentLocation();
      setOfficialLocation(location);
      localStorage.setItem('officialLocation', JSON.stringify(location));
      
      toast({
        title: "Location Updated",
        description: `Now monitoring reports within ${radiusKm}km of your location.`,
      });
      
    } catch (error) {
      console.error('Error getting location:', error);
      setLocationError(error instanceof Error ? error.message : 'Failed to get location');
      
      toast({
        variant: "destructive",
        title: "Location Access Failed",
        description: "Please check location permissions or enter location manually.",
      });
    } finally {
      setLocationLoading(false);
    }
  };

  const handleManualLocation = (lat: number, lng: number) => {
    const location = { lat, lng };
    setOfficialLocation(location);
    localStorage.setItem('officialLocation', JSON.stringify(location));
    setLocationError(null);
    
    toast({
      title: "Location Set",
      description: `Now monitoring reports within ${radiusKm}km of the specified location.`,
    });
  };

  const toggleLocationFiltering = () => {
    setLocationEnabled(!locationEnabled);
    
    toast({
      title: locationEnabled ? "Location Filtering Disabled" : "Location Filtering Enabled",
      description: locationEnabled 
        ? "Now showing all reports regardless of location." 
        : "Now showing only reports within 100km radius.",
    });
  };

  const statusCounts = getStatusCounts();

  if (!user) {
    return (
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Official Command Center</CardTitle>
            <CardDescription>Please sign in to access the official dashboard.</CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Official Command Center</CardTitle>
            <CardDescription>Loading reports...</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="border rounded-lg p-4">
                <div className="flex justify-between items-start mb-3">
                  <div className="space-y-2">
                    <Skeleton className="h-5 w-32" />
                    <Skeleton className="h-4 w-24" />
                  </div>
                  <Skeleton className="h-6 w-20" />
                </div>
                <Skeleton className="h-4 w-full mb-2" />
                <Skeleton className="h-4 w-3/4" />
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats Overview */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
        <Card>
          <CardContent className="p-3 sm:p-4">
            <div className="text-xl sm:text-2xl font-bold">{statusCounts.total}</div>
            <p className="text-xs text-muted-foreground">Total Reports</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3 sm:p-4">
            <div className="text-xl sm:text-2xl font-bold text-blue-600">{statusCounts.pending}</div>
            <p className="text-xs text-muted-foreground">Pending</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3 sm:p-4">
            <div className="text-xl sm:text-2xl font-bold text-yellow-600">{statusCounts.reviewing}</div>
            <p className="text-xs text-muted-foreground">Reviewing</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3 sm:p-4">
            <div className="text-xl sm:text-2xl font-bold text-green-600">{statusCounts.approved}</div>
            <p className="text-xs text-muted-foreground">Approved</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3 sm:p-4">
            <div className="text-xl sm:text-2xl font-bold text-red-600">{statusCounts.rejected}</div>
            <p className="text-xs text-muted-foreground">Rejected</p>
          </CardContent>
        </Card>
      </div>

      {/* Location Controls */}
      <Card className="border-blue-200 bg-blue-50">
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <LocationIcon className="w-5 h-5 text-blue-600" />
                <span className="font-medium text-blue-900">100km Radius Monitoring</span>
              </div>
              
              <Button
                variant="ghost"
                size="sm"
                onClick={toggleLocationFiltering}
                className={`flex items-center gap-2 ${
                  locationEnabled 
                    ? 'text-green-700 hover:text-green-800 hover:bg-green-100' 
                    : 'text-gray-500 hover:text-gray-600 hover:bg-gray-100'
                }`}
              >
                {locationEnabled ? (
                  <ToggleRight className="w-5 h-5" />
                ) : (
                  <ToggleLeft className="w-5 h-5" />
                )}
                {locationEnabled ? 'Enabled' : 'Disabled'}
              </Button>
            </div>

            <div className="flex items-center gap-3">
              {locationLoading && (
                <div className="flex items-center gap-2 text-sm text-blue-600">
                  <div className="animate-spin rounded-full h-4 w-4 border-2 border-blue-600 border-t-transparent"></div>
                  Getting location...
                </div>
              )}
              
              {locationError && (
                <div className="flex items-center gap-2 text-sm text-red-600">
                  <AlertTriangle className="w-4 h-4" />
                  <span className="truncate max-w-48">{locationError}</span>
                </div>
              )}
              
              {officialLocation && (
                <div className="text-sm text-green-700 bg-green-100 px-2 py-1 rounded border border-green-200">
                  📍 {officialLocation.lat.toFixed(3)}, {officialLocation.lng.toFixed(3)}
                </div>
              )}
              
              <Button
                variant="outline"
                size="sm"
                onClick={handleLocationPermission}
                disabled={locationLoading}
                className="text-blue-600 border-blue-300 hover:bg-blue-100"
              >
                <Settings className="w-4 h-4 mr-1" />
                {officialLocation ? 'Update' : 'Set'} Location
              </Button>
            </div>
          </div>
          
          {locationEnabled && officialLocation && (
            <div className="mt-3 pt-3 border-t border-blue-200">
              <div className="text-sm text-blue-700">
                <strong>Monitoring Area:</strong> Reports within {radiusKm}km radius of your location
                {filteredReports.length !== reports.filter(r => {
                  if (!r.createdAt) return false;
                  const reportDate = r.createdAt.toDate ? r.createdAt.toDate() : new Date(r.createdAt.seconds * 1000);
                  return isWithinLastDays(reportDate, 2);
                }).length && (
                  <span className="ml-2 text-blue-600 font-medium">
                    • {filteredReports.length} of {reports.filter(r => {
                      if (!r.createdAt) return false;
                      const reportDate = r.createdAt.toDate ? r.createdAt.toDate() : new Date(r.createdAt.seconds * 1000);
                      return isWithinLastDays(reportDate, 2);
                    }).length} reports shown
                  </span>
                )}
              </div>
            </div>
          )}
          
          {locationEnabled && !officialLocation && !locationLoading && (
            <div className="mt-3 pt-3 border-t border-blue-200">
              <div className="text-sm text-amber-700 bg-amber-50 p-2 rounded border border-amber-200">
                <AlertTriangle className="w-4 h-4 inline mr-2" />
                Location required for radius filtering. Click "Set Location" to enable geographic filtering.
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Main Dashboard */}
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
            <div>
              <CardTitle className="text-lg sm:text-xl">Official Command Center</CardTitle>
              <CardDescription className="text-sm">
                Recent reports from the last 2 days. View all historical reports in "All Reports" section.
              </CardDescription>
            </div>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={fetchReports}
              disabled={refreshing}
              className="self-start sm:self-auto"
            >
              <RefreshCcw className={`w-4 h-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {/* Filters and Search */}
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search reports, users, or descriptions..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-8"
                />
              </div>
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-[180px]">
                <Filter className="w-4 h-4 mr-2" />
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Reports</SelectItem>
                <SelectItem value="new">New Reports</SelectItem>
                <SelectItem value="pending">Pending Review</SelectItem>
                <SelectItem value="under_review">Under Review</SelectItem>
                <SelectItem value="approved">Approved</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Reports List */}
          {filteredReports.length === 0 ? (
            <div className="text-center py-12">
              <AlertTriangle className="w-12 h-12 mx-auto text-gray-400 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No Reports Found</h3>
              <p className="text-gray-500 mb-4">
                {reports.length === 0 
                  ? "No coastal hazard reports have been submitted yet."
                  : "No reports match your current filters."
                }
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredReports.map((report) => (
                <Card key={report.id} className="border-l-4 border-l-orange-500 relative">
                  <CardContent className="p-3 sm:p-4">
                    {/* Top Action Buttons - Prominent Position */}
                    {(report.status === 'new' || report.status === 'under_review' || report.status === 'pending') && (
                      <div className="flex justify-end gap-2 mb-3 p-2 bg-gray-50 rounded-lg border-2 border-dashed border-gray-200">
                        <div className="flex items-center text-sm font-medium text-gray-600 mr-auto">
                          <AlertTriangle className="w-4 h-4 mr-2" />
                          Action Required
                        </div>
                        <Button
                          size="sm"
                          className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 shadow-md hover:shadow-lg transition-all"
                          onClick={() => {
                            setSelectedReport(report);
                            setActionType('approve');
                          }}
                        >
                          <ThumbsUp className="w-4 h-4 mr-2" />
                          ✅ APPROVE
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 shadow-md hover:shadow-lg transition-all"
                          onClick={() => {
                            setSelectedReport(report);
                            setActionType('reject');
                          }}
                        >
                          <ThumbsDown className="w-4 h-4 mr-2" />
                          ❌ REJECT
                        </Button>
                      </div>
                    )}

                    <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start mb-3 gap-2">
                      <div className="flex-1">
                        <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3 mb-2">
                          <h3 className="font-semibold text-base sm:text-lg capitalize">
                            <TranslatedText text={report.eventType?.replace(/-/g, ' ').replace(/_/g, ' ') || 'Unknown Event'} />
                          </h3>
                          {getStatusBadge(report.status)}
                        </div>
                        <div className="flex items-center text-xs sm:text-sm text-gray-500 mb-2">
                          <Calendar className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />
                          <span>{formatDate(report.createdAt)}</span>
                        </div>
                        <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 text-xs sm:text-sm text-gray-600 mb-2">
                          <div className="flex items-center">
                            <User className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />
                            <span className="truncate">{report.userName || 'Unknown User'}</span>
                          </div>
                          <div className="flex items-center">
                            <Mail className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />
                            <span className="truncate">{report.userEmail || 'No email'}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    <p className="text-gray-700 mb-3 leading-relaxed text-sm sm:text-base">
                      {report.description}
                    </p>
                    
                    <div className="flex flex-col sm:flex-row sm:flex-wrap gap-2 sm:gap-4 text-xs sm:text-sm text-gray-600 mb-4">
                      <div className="flex items-center">
                        <MapPin className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />
                        <span className="truncate">{formatLocation(report.location)}</span>
                      </div>
                      
                      {/* Distance indicator */}
                      {officialLocation && report.location && (
                        <div className="flex items-center">
                          <LocationIcon className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />
                          <span className="text-blue-600 font-medium">
                            {calculateDistance(
                              officialLocation.lat,
                              officialLocation.lng,
                              report.location.lat,
                              report.location.lng
                            ).toFixed(1)}km away
                          </span>
                        </div>
                      )}
                      
                      {report.photoUrl && (
                        <div className="flex items-center">
                          <Image className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />
                          <a 
                            href={report.photoUrl} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="text-blue-600 hover:text-blue-800 underline"
                          >
                            View Evidence Photo
                          </a>
                        </div>
                      )}
                    </div>

                    {/* Photo Preview with Overlay Action Buttons */}
                    {report.photoUrl && (
                      <div className="mb-4">
                        <div className="relative group">
                          <img 
                            src={report.photoUrl} 
                            alt="Report evidence"
                            className="w-full max-w-md h-48 sm:h-56 object-cover rounded-lg border-2 border-gray-200 cursor-pointer hover:opacity-90 transition-all duration-200 shadow-sm hover:shadow-md"
                            loading="lazy"
                            onClick={() => window.open(report.photoUrl, '_blank')}
                          />
                          
                          {/* Overlay Action Buttons on Photo */}
                          {(report.status === 'new' || report.status === 'under_review' || report.status === 'pending') && (
                            <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 transition-all duration-200 rounded-lg">
                              <div className="absolute top-3 right-3 flex gap-2">
                                <Button
                                  size="sm"
                                  className="bg-green-600 hover:bg-green-700 text-white shadow-lg hover:shadow-xl transition-all transform hover:scale-105 opacity-90 hover:opacity-100"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setSelectedReport(report);
                                    setActionType('approve');
                                  }}
                                >
                                  <ThumbsUp className="w-3 h-3 mr-1" />
                                  APPROVE
                                </Button>
                                <Button
                                  size="sm"
                                  variant="destructive"
                                  className="bg-red-600 hover:bg-red-700 text-white shadow-lg hover:shadow-xl transition-all transform hover:scale-105 opacity-90 hover:opacity-100"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setSelectedReport(report);
                                    setActionType('reject');
                                  }}
                                >
                                  <ThumbsDown className="w-3 h-3 mr-1" />
                                  REJECT
                                </Button>
                              </div>
                            </div>
                          )}
                          
                          {/* Click to enlarge indicator */}
                          <div className="absolute bottom-2 right-2 bg-black bg-opacity-60 text-white px-2 py-1 rounded text-xs opacity-0 group-hover:opacity-100 transition-opacity">
                            <Eye className="w-3 h-3 inline mr-1" />
                            Click to enlarge
                          </div>
                          
                          {/* Status overlay for completed actions */}
                          {(report.status === 'approved' || report.status === 'rejected') && (
                            <div className={`absolute top-3 right-3 px-3 py-1 rounded-full text-white font-bold text-sm shadow-lg ${
                              report.status === 'approved' ? 'bg-green-600' : 'bg-red-600'
                            }`}>
                              {report.status === 'approved' ? '✅ APPROVED' : '❌ REJECTED'}
                            </div>
                          )}
                        </div>
                        <p className="text-xs text-gray-500 mt-1">Evidence photo - Click to view full size</p>
                      </div>
                    )}

                    {/* Secondary Action Buttons - Additional Options */}
                    {(report.status === 'new' || report.status === 'pending') && (
                      <div className="flex flex-col sm:flex-row gap-2 pt-3 border-t-2 border-gray-100">
                        <div className="flex gap-2 w-full justify-center">
                          <Button
                            size="sm"
                            variant="outline"
                            className="text-yellow-600 border-yellow-300 hover:bg-yellow-50 hover:border-yellow-400 transition-colors text-xs sm:text-sm"
                            onClick={() => handleStatusUpdate(report.id, 'under_review')}
                          >
                            <Eye className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />
                            Mark as Under Review
                          </Button>
                        </div>
                      </div>
                    )}

                    {(report.status === 'under_review' || report.status === 'pending') && (
                      <div className="flex flex-col sm:flex-row gap-2 pt-3 border-t-2 border-yellow-200 bg-yellow-50 px-3 py-2 rounded-lg">
                        <div className="flex items-center justify-center text-sm text-yellow-700 font-medium">
                          <Clock className="w-4 h-4 mr-2" />
                          <span>Currently Under Review - Use buttons above photo to approve/reject</span>
                        </div>
                      </div>
                    )}

                    {/* Status Display for Completed Actions */}
                    {(report.status === 'approved' || report.status === 'rejected') && (
                      <div className={`flex items-center justify-center py-3 px-4 mt-3 rounded-lg ${
                        report.status === 'approved' 
                          ? 'bg-green-50 border border-green-200 text-green-700' 
                          : 'bg-red-50 border border-red-200 text-red-700'
                      }`}>
                        {report.status === 'approved' ? (
                          <>
                            <CheckCircle className="w-5 h-5 mr-2" />
                            <span className="font-medium">✅ Report Approved & Published</span>
                          </>
                        ) : (
                          <>
                            <XCircle className="w-5 h-5 mr-2" />
                            <span className="font-medium">❌ Report Rejected</span>
                          </>
                        )}
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Enhanced Confirmation Dialog */}
      <AlertDialog open={!!selectedReport && !!actionType} onOpenChange={() => {
        setSelectedReport(null);
        setActionType(null);
      }}>
        <AlertDialogContent className="max-w-md">
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              {actionType === 'approve' ? (
                <>
                  <CheckCircle className="w-5 h-5 text-green-600" />
                  Approve Report
                </>
              ) : (
                <>
                  <XCircle className="w-5 h-5 text-red-600" />
                  Reject Report
                </>
              )}
            </AlertDialogTitle>
            <AlertDialogDescription asChild>
              <div className="space-y-2">
                <p>
                  Are you sure you want to <strong>{actionType}</strong> this coastal hazard report?
                </p>
                {selectedReport && (
                  <div className="bg-gray-50 p-3 rounded-lg text-sm space-y-1">
                    <p><strong>Event:</strong> {selectedReport.eventType?.replace(/-/g, ' ').replace(/_/g, ' ')}</p>
                    <p><strong>Reporter:</strong> {selectedReport.userName || 'Unknown'}</p>
                    <p><strong>Date:</strong> {formatDate(selectedReport.createdAt)}</p>
                  </div>
                )}
                <div className={`p-3 rounded-lg text-sm ${
                  actionType === 'approve' 
                    ? 'bg-green-50 text-green-800 border border-green-200' 
                    : 'bg-red-50 text-red-800 border border-red-200'
                }`}>
                  {actionType === 'approve' && (
                    <>
                      <p className="font-medium">✅ If approved:</p>
                      <ul className="list-disc list-inside mt-1 space-y-1">
                        <li>Report will be marked as verified</li>
                        <li>Added to the official database</li>
                        <li>Visible on the live map</li>
                        <li>May trigger community alerts</li>
                      </ul>
                    </>
                  )}
                  {actionType === 'reject' && (
                    <>
                      <p className="font-medium">❌ If rejected:</p>
                      <ul className="list-disc list-inside mt-1 space-y-1">
                        <li>Report will be marked as invalid</li>
                        <li>Will not appear on public map</li>
                        <li>No alerts will be triggered</li>
                        <li>Reporter will be notified</li>
                      </ul>
                    </>
                  )}
                </div>
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="bg-gray-100 hover:bg-gray-200">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (selectedReport && actionType) {
                  const status = actionType === 'approve' ? 'approved' : 'rejected';
                  handleStatusUpdate(selectedReport.id, status);
                }
              }}
              className={`transition-colors ${
                actionType === 'approve' 
                  ? 'bg-green-600 hover:bg-green-700 text-white' 
                  : 'bg-red-600 hover:bg-red-700 text-white'
              }`}
            >
              {actionType === 'approve' ? (
                <>
                  <CheckCircle className="w-4 h-4 mr-2" />
                  ✅ Approve Report
                </>
              ) : (
                <>
                  <XCircle className="w-4 h-4 mr-2" />
                  ❌ Reject Report
                </>
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
