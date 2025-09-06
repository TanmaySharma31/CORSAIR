'use client';

import { Megaphone } from 'lucide-react';
import { Button } from '@/components/ui/button';
import ReportIncident from '@/components/report-incident';
import { useState } from 'react';

export default function FloatingReportButton() {
    const [open, setOpen] = useState(false);

    return (
        <>
            {/* Floating Action Button */}
            <div className="fixed bottom-6 right-6 z-50">
                <div className="relative">
                    {/* Pulse animation ring */}
                    <div className="absolute inset-0 rounded-full bg-red-500 animate-ping opacity-20"></div>
                    
                    <Button
                        onClick={() => setOpen(true)}
                        className="relative h-16 w-16 rounded-full bg-red-600 hover:bg-red-700 text-white shadow-lg hover:shadow-xl transition-all duration-200 transform hover:scale-105"
                        size="lg"
                    >
                        <Megaphone className="h-6 w-6" />
                    </Button>
                </div>
            </div>

            {/* Report Incident Dialog */}
            <ReportIncident 
                isOpen={open} 
                onOpenChange={setOpen}
            />
        </>
    );
}
