'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { AlertTriangle, MessageCircle, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function CommunityFeed() {
    const [activeTab, setActiveTab] = useState('reports');
    const [loading, setLoading] = useState(false);
    
    const handleRefresh = async () => {
        setLoading(true);
        // Simulate refresh delay
        await new Promise(resolve => setTimeout(resolve, 1000));
        setLoading(false);
    };

    return (
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <div>
                            <CardTitle>Community Feed</CardTitle>
                            <CardDescription>
                                Stay updated with latest reports and social media activity about coastal hazards in your area.
                            </CardDescription>
                        </div>
                        <Button 
                            variant="outline" 
                            size="sm"
                            onClick={handleRefresh}
                            disabled={loading}
                            className="flex items-center gap-2"
                        >
                            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
                            Refresh
                        </Button>
                    </div>
                </CardHeader>
                <CardContent>
                    <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                        <TabsList className="grid w-full grid-cols-2">
                            <TabsTrigger value="reports">Citizen Reports</TabsTrigger>
                            <TabsTrigger value="social">Social Media</TabsTrigger>
                        </TabsList>
                        
                        <TabsContent value="reports" className="space-y-4 mt-6">
                            <div className="text-center py-12">
                                <AlertTriangle className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                                <h3 className="text-lg font-medium text-gray-900 mb-2">No Reports Yet</h3>
                                <p className="text-gray-600">
                                    Citizen reports will appear here when submitted.
                                </p>
                            </div>
                        </TabsContent>
                        
                        <TabsContent value="social" className="space-y-4 mt-6">
                            <div className="text-center py-12">
                                <MessageCircle className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                                <h3 className="text-lg font-medium text-gray-900 mb-2">No Social Media Activity</h3>
                                <p className="text-gray-600">
                                    Social media posts about coastal hazards will appear here.
                                </p>
                            </div>
                        </TabsContent>
                    </Tabs>
                </CardContent>
            </Card>
        </div>
    );
}
