
'use client';

import { useSearchParams, useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart, Users, Landmark } from 'lucide-react';
import React from 'react';

export default function DashboardPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const role = searchParams.get('role');

  const handleLogout = () => {
    // In a real app, you'd clear session/token here
    router.push('/');
  };

  const renderRoleSpecificContent = () => {
    switch (role) {
      case 'citizen':
        return (
          <div className="space-y-4">
            <p>Welcome, Citizen! Here are your available actions:</p>
            <Button className="w-full justify-start">
              <Users className="mr-2" /> View Public Data
            </Button>
            <Button className="w-full justify-start">
              <Landmark className="mr-2" /> Access Citizen Services
            </Button>
          </div>
        );
      case 'official':
        return (
          <div className="space-y-4">
            <p>Welcome, Official! You have elevated privileges:</p>
            <Button className="w-full justify-start">
              <Users className="mr-2" /> Manage Citizen Records
            </Button>
            <Button className="w-full justify-start">
              <Landmark className="mr-2" /> Update Government Policies
            </Button>
          </div>
        );
      case 'analyst':
        return (
          <div className="space-y-4">
            <p>Welcome, Analyst! Access your data tools:</p>
            <Button className="w-full justify-start">
              <BarChart className="mr-2" /> View Analytics Dashboard
            </Button>
            <Button className="w-full justify-start">
              <Users className="mr-2" /> Generate Population Reports
            </Button>
          </div>
        );
      default:
        return (
          <div>
            <p>Invalid role. Please sign in again.</p>
          </div>
        );
    }
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-background p-8">
      <Card className="w-full max-w-md shadow-lg">
        <CardHeader>
          <CardTitle className="flex justify-between items-center">
            <span>{role ? `${role.charAt(0).toUpperCase() + role.slice(1)} Dashboard` : 'Dashboard'}</span>
            <Button variant="ghost" onClick={handleLogout}>Logout</Button>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {renderRoleSpecificContent()}
        </CardContent>
      </Card>
    </main>
  );
}
