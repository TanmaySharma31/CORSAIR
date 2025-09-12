
'use client';

import { Suspense, useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { RedditHazardFeed } from '@/components/reddit-hazard-feed';
import { CorsairIcon } from '@/components/icons/corsair-icon';
import { ShieldAlert, LayoutDashboard, LogOut, Map, Megaphone, ShieldAlert as ShieldAlertIcon, BarChart2, MessageSquare, FileText, TrendingUp } from 'lucide-react';
import React from 'react';
import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
  SidebarTrigger,
  SidebarInset,
} from '@/components/ui/sidebar';
import FloatingReportButton from '@/components/floating-report-button';
import SOSEmergencyButton from '@/components/sos-emergency-button-new';
import NotificationSystem from '@/components/notification-system';
import EmergencyAlertSystem from '@/components/emergency-alert-system';
import CommunityFeed from '@/components/community-feed';
import LiveMap from '@/components/live-map';
import MyReports from '@/components/my-reports';
import OfficialDashboard from '@/components/official-dashboard';
import OfficialSocialMediaFeed from '@/components/official-social-media-feed-new';
import SocialMediaManagement from '@/components/social-media-management';
import AnalystDashboard from '@/components/analyst-dashboard';
import AllReports from '@/components/all-reports';
import { LanguageSelector } from '@/components/language-selector';
import { Translated as TranslatedText } from '@/hooks/use-translated-text';
import { auth, db } from '@/lib/firebase';
import { onAuthStateChanged, User } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';


interface UserData {
  name: string;
  role: string;
}

function Dashboard() {
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [userData, setUserData] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeView, setActiveView] = useState<string>('dashboard');
  const [alertLocation, setAlertLocation] = useState<{ lat: number; lng: number; radius: number } | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      console.log('Auth state changed:', user ? `User: ${user.uid}` : 'No user');
      if (user) {
        setCurrentUser(user);
        const userDocRef = doc(db, 'users', user.uid);
        const userDoc = await getDoc(userDocRef);
        if (userDoc.exists()) {
          setUserData(userDoc.data() as UserData);
        } else {
          // Handle case where user exists in Auth but not Firestore
          console.error("User data not found in Firestore.");
          // You might want to sign them out or redirect
        }
      } else {
        // No user is signed in - only redirect if we're not already redirecting
        console.log('No user detected, redirecting to login...');
        setCurrentUser(null);
        setUserData(null);
        // Use replace instead of push to prevent back button issues
        router.replace('/');
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [router]);

  // Handle URL parameters for alert map view
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const view = urlParams.get('view');
    const alertLat = urlParams.get('alertLat');
    const alertLng = urlParams.get('alertLng');
    const alertRadius = urlParams.get('alertRadius');

    if (view === 'live-map' && alertLat && alertLng && alertRadius) {
      setActiveView('live-map');
      setAlertLocation({
        lat: parseFloat(alertLat),
        lng: parseFloat(alertLng),
        radius: parseInt(alertRadius)
      });
    }
  }, []);

  const handleLogout = async () => {
    try {
      console.log('Logging out user...');
      await auth.signOut();
      console.log('User signed out successfully');
      // Clear local state immediately
      setCurrentUser(null);
      setUserData(null);
      setLoading(false);
      // Force redirect to home page
      router.replace('/');
    } catch (error) {
      console.error('Error signing out:', error);
      // Still redirect even if there's an error
      router.replace('/');
    }
  };

  const handleAlertMapView = (location: { lat: number; lng: number; radius: number }) => {
    console.log('🗺️ Setting alert location for map view:', location);
    setAlertLocation(location);
    setActiveView('live-map'); // Fixed: was 'map', should be 'live-map' to match the check
  };
  
  const CitizenDashboard = () => (
    <div className="p-4 sm:p-6 lg:p-8">
        <CommunityFeed />
    </div>
  );

  const LiveMapView = () => (
    <div className="p-4 sm:p-6 lg:p-8">
        <LiveMap alertLocation={alertLocation} />
    </div>
  );

  const MyReportsView = () => (
    <div className="p-4 sm:p-6 lg:p-8">
        <MyReports />
    </div>
  );

  const OfficialDashboardView = () => (
     <div className="p-4 sm:p-6 lg:p-8">
        <OfficialDashboard />
    </div>
  );

  const CitizenSocialMediaView = () => (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold mb-2">
          <TranslatedText text="Social Media Updates" />
        </h1>
        <p className="text-gray-600">
          <TranslatedText text="Stay informed with real-time social media updates about coastal hazards and emergencies in your area." />
        </p>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div>
          <h2 className="text-xl font-semibold mb-4">
            <TranslatedText text="Official Updates" />
          </h2>
          <OfficialSocialMediaFeed />
        </div>
        <div>
          <h2 className="text-xl font-semibold mb-4">
            <TranslatedText text="Reddit Ocean Hazard Alerts" />
          </h2>
          <div className="bg-white rounded-lg shadow">
            <RedditHazardFeed />
          </div>
        </div>
      </div>
    </div>
  );

  const OfficialSocialMediaView = () => (
    <div className="p-4 sm:p-6 lg:p-8">
        <SocialMediaManagement />
    </div>
  );



  const AnalystDashboardView = () => (
     <div className="p-4 sm:p-6 lg:p-8">
        <AnalystDashboard onMapView={handleAlertMapView} />
    </div>
  );

  const AllReportsView = () => (
    <div className="p-4 sm:p-6 lg:p-8">
      <AllReports />
    </div>
  );

  const PredictionView = () => {
    const [csvData, setCsvData] = useState<string[][]>([]);
    const [isRunning, setIsRunning] = useState(false);
    const [isLoaded, setIsLoaded] = useState(false);

    // Load the existing CSV file on component mount
    useEffect(() => {
      const loadCsvData = async () => {
        try {
          const response = await fetch('/forecast_output.csv');
          const text = await response.text();
          const rows = text.split('\n').map(row => row.split(','));
          setCsvData(rows.filter(row => row.length > 1 && row[0].trim())); // Filter out empty rows
          setIsLoaded(true);
        } catch (error) {
          console.error('Error loading CSV:', error);
          // If file not found, show sample data
          const sampleData = [
            ['isobaricInhPa', 'relative_humidity', 'wind_u_component', 'wind_v_component', 'relative_vorticity', 'mean_sea_level_pressure', 'geopotential'],
            ['471.82474', '33.010223', '13.359538', '1.2443981', '-1.9197025e-05', '1014.6556', '70669.086'],
            ['494.01715', '31.877258', '12.137999', '1.3075905', '-1.7752476e-05', '1014.50323', '65815.14'],
            ['518.2325', '32.620655', '12.311841', '0.9808252', '-1.4187687e-05', '1014.60236', '61974.562']
          ];
          setCsvData(sampleData);
          setIsLoaded(true);
        }
      };
      
      loadCsvData();
    }, []);

    const handleRun = () => {
      setIsRunning(true);
      // Just for show - simulate processing
      setTimeout(() => {
        setIsRunning(false);
      }, 2000);
    };

    const handleDownload = () => {
      if (csvData.length === 0) return;
      
      // Create downloadable CSV content
      const csvContent = csvData.map(row => row.join(',')).join('\n');
      const blob = new Blob([csvContent], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'forecast_output.csv';
      a.click();
      window.URL.revokeObjectURL(url);
    };

    return (
      <div className="p-4 sm:p-6 lg:p-8">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-blue-600" />
              <TranslatedText text="Coastal Hazard Predictions" />
            </CardTitle>
            <CardDescription>
              <TranslatedText text="Run predictions and download ocean hazard analysis data." />
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {/* Action Buttons */}
              <div className="flex gap-4">
                <Button
                  onClick={handleRun}
                  disabled={isRunning}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  {isRunning ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent mr-2"></div>
                      <TranslatedText text="Running..." />
                    </>
                  ) : (
                    <>
                      <TrendingUp className="w-4 h-4 mr-2" />
                      <TranslatedText text="Run Prediction" />
                    </>
                  )}
                </Button>
              </div>

              {/* CSV Data Display */}
              {isLoaded && csvData.length > 0 && (
                <div className="space-y-3">
                  <h3 className="text-lg font-semibold flex items-center gap-2">
                    <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    <TranslatedText text="Weather Forecast Output Data" />
                  </h3>
                  
                  <div className="flex items-center justify-between bg-gray-50 border border-gray-200 rounded-lg p-3 mb-4">
                    <div className="flex items-center gap-2">
                      <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                      <span className="text-sm font-medium text-gray-700">forecast_output.csv</span>
                      <span className="text-xs text-gray-500">({csvData.length - 1} records)</span>
                    </div>
                    
                    <Button
                      onClick={handleDownload}
                      size="sm"
                      className="h-7 px-3 text-xs bg-blue-600 hover:bg-blue-700 rounded-md"
                    >
                      <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3" />
                      </svg>
                      Download
                    </Button>
                  </div>

                  <div className="border rounded-lg overflow-hidden bg-white shadow-sm">
                    <div className="max-h-96 overflow-auto">
                      <table className="w-full">
                        <thead className="bg-gray-50 sticky top-0">
                          <tr>
                            {csvData[0]?.map((header, index) => (
                              <th key={index} className="px-3 py-2 text-left text-xs font-medium text-gray-700 border-b border-gray-200 uppercase tracking-wider">
                                {header.trim()}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                          {csvData.slice(1, 26).map((row, rowIndex) => ( // Show first 25 rows
                            <tr key={rowIndex} className={rowIndex % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                              {row.map((cell, cellIndex) => (
                                <td key={cellIndex} className="px-3 py-2 text-xs text-gray-900 border-r border-gray-100 last:border-r-0">
                                  <div className="max-w-xs truncate" title={cell.trim()}>
                                    {cell.trim()}
                                  </div>
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    {csvData.length > 26 && (
                      <div className="p-3 bg-gray-100 text-sm text-gray-600 text-center border-t">
                        <TranslatedText text={`Showing 25 of ${csvData.length - 1} records. Click Download to get the complete dataset.`} />
                      </div>
                    )}
                  </div>
                </div>
              )}

              {!isLoaded && (
                <div className="flex items-center justify-center p-8 text-gray-500">
                  <div className="animate-spin rounded-full h-6 w-6 border-2 border-blue-600 border-t-transparent mr-3"></div>
                  <TranslatedText text="Loading data..." />
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  };

  const AuthStatusCheck = () => (
     <div className="p-4 sm:p-6 lg:p-8 pt-0">
        <Card>
            <CardHeader>
                <CardTitle>
                    <TranslatedText text="Authentication Status" />
                </CardTitle>
                <CardDescription>
                    <TranslatedText text="This box checks the live Firebase Auth state and user data from Firestore." />
                </CardDescription>
            </CardHeader>
            <CardContent>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2">
                    <p className="font-semibold">
                        <TranslatedText text="Live Auth Status:" />
                    </p>
                    {loading ? (
                        <p><TranslatedText text="Checking..." /></p>
                    ) : currentUser ? (
                        <p className="font-bold text-green-600">
                            <TranslatedText text="Logged In" />
                        </p>
                    ) : (
                        <p className="font-bold text-red-600">
                            <TranslatedText text="Not Logged In" />
                        </p>
                    )}

                    <p className="font-semibold">
                        <TranslatedText text="Live User Email:" />
                    </p>
                     {loading ? (
                        <p><TranslatedText text="Checking..." /></p>
                    ) : (
                        <p className="break-all">{currentUser?.email || 'N/A'}</p>
                     )}
                    
                     <p className="font-semibold">
                        <TranslatedText text="Name from DB:" />
                     </p>
                     <p className="break-words">{userData?.name || <TranslatedText text="Loading..." />}</p>

                     <p className="font-semibold">
                        <TranslatedText text="Role from DB:" />
                     </p>
                     <p>
                        <TranslatedText text={userData?.role || 'Loading...'} />
                     </p>
                </div>
            </CardContent>
        </Card>
    </div>
  )


  const renderRoleSpecificContent = () => {
    if (loading) return <p className="p-8">Loading dashboard...</p>;
    
    // Handle view switching
    if (activeView === 'map' || activeView === 'live-map') {
      return <LiveMapView />;
    }
    
    if (activeView === 'reports') {
      return <MyReportsView />;
    }

    if (activeView === 'all-reports') {
      return <AllReportsView />;
    }

    if (activeView === 'social-media') {
      // Different social media views based on role
      if (userData?.role === 'citizen') {
        return <CitizenSocialMediaView />;
      } else {
        return <OfficialSocialMediaView />;
      }
    }
    
    if (activeView === 'prediction') {
      // Only analysts can access prediction view
      if (userData?.role !== 'analyst') {
        return (
          <div className="p-8">
            <Card>
              <CardContent className="text-center py-8">
                <ShieldAlert className="w-12 h-12 text-red-500 mx-auto mb-4" />
                <h2 className="text-xl font-semibold mb-2">Access Restricted</h2>
                <p className="text-gray-600">This feature is only available to analysts.</p>
              </CardContent>
            </Card>
          </div>
        );
      }
      return <PredictionView />;
    }
    
    switch (userData?.role) {
      case 'citizen':
        return <CitizenDashboard />;
      case 'official':
        return <OfficialDashboardView />;
      case 'analyst':
        return <AnalystDashboardView />;
      default:
        return (
          <div className="p-8">
            <p>Role not found or invalid. Please sign in again.</p>
          </div>
        );
    }
  };

  const getMenuItems = () => {
    const baseItems = [
      {
        href: '#',
        icon: LayoutDashboard,
        label: 'Dashboard',
        view: 'dashboard'
      },
      {
        href: '#',
        icon: Map,
        label: 'Live Map',
        view: 'map'
      }
    ];
    
    const role = userData?.role;

    // Add prediction menu only for analysts
    if (role === 'analyst') {
      baseItems.push({
        href: '#',
        icon: TrendingUp,
        label: 'Prediction',
        view: 'prediction'
      });
    }

    if (role === 'citizen') {
      return [
        ...baseItems,
        {
          href: '#',
          icon: MessageSquare,
          label: 'Social Media',
          view: 'social-media'
        },
        {
          href: '#',
          icon: Megaphone,
          label: 'My Reports',
          view: 'reports'
        }
      ]
    }

    if (role === 'official') {
      return [
        ...baseItems,
        {
          href: '#',
          icon: FileText,
          label: 'All Reports',
          view: 'all-reports'
        },
        {
          href: '#',
          icon: MessageSquare,
          label: 'Social Media',
          view: 'social-media'
        }
      ]
    }
     if (role === 'analyst') {
      return [
        ...baseItems,
        {
          href: '#',
          icon: BarChart2,
          label: 'Analytics',
          view: 'analytics'
        },
        {
          href: '#',
          icon: FileText,
          label: 'All Reports',
          view: 'all-reports'
        }
      ]
    }
    return baseItems;

  }
  
  if (loading) {
    return (
        <div className="flex items-center justify-center h-screen">
            <p>Loading...</p>
        </div>
    );
  }

  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarHeader>
          <div className="flex items-center justify-center p-2 w-full max-w-[200px] mx-auto">
            <CorsairIcon className="w-10 h-10 flex-shrink-0" width={40} height={40} />
          </div>
        </SidebarHeader>
        <SidebarContent>
          <SidebarMenu>
            {getMenuItems().map((item) => (
              <SidebarMenuItem key={item.label}>
                <SidebarMenuButton 
                  onClick={() => setActiveView(item.view || 'dashboard')}
                  isActive={
                    (item.view === 'dashboard' && activeView === 'dashboard') ||
                    (item.view === activeView)
                  }>
                  <item.icon/>
                  <TranslatedText text={item.label} />
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarContent>
        <SidebarFooter>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton onClick={handleLogout}>
                <LogOut />
                <TranslatedText text="Logout" />
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
      </Sidebar>
      <SidebarInset>
        <header className="flex flex-col sm:flex-row h-16 sm:h-20 items-center justify-between border-b bg-gradient-to-r from-slate-50 to-blue-50 px-3 sm:px-6 shadow-sm">
          {/* Left side with sidebar trigger and welcome message */}
          <div className="flex items-center gap-3 sm:w-auto w-full justify-between sm:justify-start">
            <SidebarTrigger className="lg:hidden" />
            {/* Welcome Message - moved to left side with bigger size */}
            <div className="flex items-center gap-2">
              <span className="text-xl sm:text-2xl lg:text-3xl font-playfair font-medium text-slate-600">
                <TranslatedText text="Welcome" />
              </span>
              <span className="text-2xl sm:text-3xl lg:text-4xl font-dancing font-bold" style={{ color: '#4169E1' }}>
                {userData?.name || 'User'}
              </span>
              <span className="text-xl sm:text-2xl lg:text-3xl font-playfair font-medium text-slate-600">!</span>
            </div>
          </div>

          {/* Right side content with notifications */}
          <div className="flex items-center gap-3 sm:w-auto w-full justify-end sm:justify-end">
            {/* Notifications moved back to right side */}
            {(userData?.role === 'analyst' || userData?.role === 'official') && (
              <NotificationSystem userRole={userData?.role} />
            )}
            <LanguageSelector variant="button" />
          </div>
        </header>
        {renderRoleSpecificContent()}
        <AuthStatusCheck />
        
        {/* Floating Report Button - only show for citizens */}
        {userData?.role === 'citizen' && <FloatingReportButton />}
        
        {/* SOS Emergency Button - only show for citizens */}
        {userData?.role === 'citizen' && <SOSEmergencyButton />}
        
        {/* Emergency Alert System - only show for citizens */}
        {userData?.role === 'citizen' && <EmergencyAlertSystem userRole={userData?.role} onMapView={handleAlertMapView} />}
      </SidebarInset>
    </SidebarProvider>
  );
}


export default function DashboardPage() {
    return (
        <Suspense fallback={<div>Loading...</div>}>
            <Dashboard />
        </Suspense>
    )
}
