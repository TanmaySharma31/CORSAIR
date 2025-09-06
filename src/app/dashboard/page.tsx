
'use client';

import { Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart, Users, Landmark, Megaphone, ShieldAlert, LayoutDashboard, LogOut, Map, BarChart2 } from 'lucide-react';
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
import ReportIncident from '@/components/report-incident';


function Dashboard() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const role = searchParams.get('role') || 'citizen';
  const name = searchParams.get('name') || 'User';

  const handleLogout = () => {
    router.push('/');
  };
  
  const CitizenDashboard = () => (
    <div className="p-8">
        <Card>
            <CardHeader>
                <CardTitle>Citizen Portal</CardTitle>
                <CardDescription>Report observations and help keep your community safe.</CardDescription>
            </CardHeader>
            <CardContent>
                <ReportIncident />
            </CardContent>
        </Card>
    </div>
  );

  const OfficialDashboard = () => (
     <div className="p-8">
        <Card>
            <CardHeader>
                <CardTitle>Official Command Center</CardTitle>
                <CardDescription>Review and manage incoming hazard reports.</CardDescription>
            </CardHeader>
            <CardContent>
                {/* Placeholder for report list */}
                <p>Incoming reports will be displayed here.</p>
            </CardContent>
        </Card>
    </div>
  );

  const AnalystDashboard = () => (
     <div className="p-8">
        <Card>
            <CardHeader>
                <CardTitle>Analytics Dashboard</CardTitle>
                <CardDescription>Analyze trends and visualize hazard data.</CardDescription>
            </CardHeader>
            <CardContent>
                 {/* Placeholder for charts */}
                <p>Data visualizations and social media trends will appear here.</p>
            </CardContent>
        </Card>
    </div>
  );


  const renderRoleSpecificContent = () => {
    switch (role) {
      case 'citizen':
        return <CitizenDashboard />;
      case 'official':
        return <OfficialDashboard />;
      case 'analyst':
        return <AnalystDashboard />;
      default:
        return (
          <div className="p-8">
            <p>Invalid role. Please sign in again.</p>
          </div>
        );
    }
  };

  const getMenuItems = () => {
    const baseItems = [
      {
        href: '#',
        icon: LayoutDashboard,
        label: 'Dashboard'
      },
      {
        href: '#',
        icon: Map,
        label: 'Live Map'
      }
    ];

    if (role === 'citizen') {
      return [
        ...baseItems,
        {
          href: '#',
          icon: Megaphone,
          label: 'My Reports'
        }
      ]
    }

    if (role === 'official') {
      return [
        ...baseItems,
        {
          href: '#',
          icon: ShieldAlert,
          label: 'All Reports'
        }
      ]
    }
     if (role === 'analyst') {
      return [
        ...baseItems,
        {
          href: '#',
          icon: BarChart2,
          label: 'Analytics'
        }
      ]
    }
    return baseItems;

  }

  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarHeader>
          <div className="flex items-center gap-2 p-2">
            <ShieldAlert className="w-8 h-8 text-primary" />
            <span className="text-lg font-semibold">CORSAIR</span>
          </div>
        </SidebarHeader>
        <SidebarContent>
          <SidebarMenu>
            {getMenuItems().map((item) => (
              <SidebarMenuItem key={item.label}>
                <SidebarMenuButton href={item.href}
                  isActive={item.label === 'Dashboard'}>
                  <item.icon/>
                  {item.label}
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
                Logout
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
      </Sidebar>
      <SidebarInset>
        <header className="flex h-12 items-center justify-between border-b bg-background px-4">
          <div className="flex items-center gap-2">
            <SidebarTrigger className="md:hidden" />
            <h2 className="text-lg font-semibold">
             Welcome, {name}!
            </h2>
          </div>
        </header>
        {renderRoleSpecificContent()}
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
