'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { AlertTriangle, MessageCircle, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Translated as TranslatedText } from '@/hooks/use-translated-text';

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
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                        <div>
                            <CardTitle className="text-lg sm:text-xl">
                                <TranslatedText text="Community Feed" />
                            </CardTitle>
                            <CardDescription className="text-sm">
                                <TranslatedText text="Stay updated with latest reports and social media activity about coastal hazards in your area." />
                            </CardDescription>
                        </div>
                        <Button 
                            variant="outline" 
                            size="sm"
                            onClick={handleRefresh}
                            disabled={loading}
                            className="flex items-center gap-2 self-start sm:self-auto"
                        >
                            <RefreshCw className={`h-3 w-3 sm:h-4 sm:w-4 ${loading ? 'animate-spin' : ''}`} />
                            <span className="text-xs sm:text-sm">
                                <TranslatedText text="Refresh" />
                            </span>
                        </Button>
                    </div>
                </CardHeader>
                <CardContent>
                    <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                        <TabsList className="grid w-full grid-cols-2 h-9">
                            <TabsTrigger value="reports" className="text-xs sm:text-sm">
                                <TranslatedText text="Citizen Reports" />
                            </TabsTrigger>
                            <TabsTrigger value="social" className="text-xs sm:text-sm">
                                <TranslatedText text="Social Media" />
                            </TabsTrigger>
                        </TabsList>
                        
                        <TabsContent value="reports" className="space-y-4 mt-4 sm:mt-6">
                            <div className="text-center py-8 sm:py-12">
                                <AlertTriangle className="h-8 w-8 sm:h-12 sm:w-12 mx-auto text-gray-400 mb-4" />
                                <h3 className="text-base sm:text-lg font-medium text-gray-900 mb-2">
                                    <TranslatedText text="No Reports Yet" />
                                </h3>
                                <p className="text-gray-600 text-sm sm:text-base px-4">
                                    <TranslatedText text="Citizen reports will appear here when submitted." />
                                </p>
                            </div>
                        </TabsContent>
                        
                        <TabsContent value="social" className="space-y-4 mt-4 sm:mt-6">
                            <div className="text-center py-8 sm:py-12">
                                <MessageCircle className="h-8 w-8 sm:h-12 sm:w-12 mx-auto text-gray-400 mb-4" />
                                <h3 className="text-base sm:text-lg font-medium text-gray-900 mb-2">
                                    <TranslatedText text="No Social Media Activity" />
                                </h3>
                                <p className="text-gray-600 text-sm sm:text-base px-4">
                                    <TranslatedText text="Social media posts about coastal hazards will appear here." />
                                </p>
                            </div>
                        </TabsContent>
                    </Tabs>
                </CardContent>
            </Card>
        </div>
    );
}
