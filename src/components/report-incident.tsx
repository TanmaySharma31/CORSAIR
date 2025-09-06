
'use client';

import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Megaphone } from 'lucide-react';

export default function ReportIncident() {
    return (
        <Dialog>
            <DialogTrigger asChild>
                <Button className="w-full" size="lg">
                    <Megaphone className="mr-2" />
                    Report an Incident
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Report an Incident</DialogTitle>
                    <DialogDescription>
                        Fill out the form below to report an ocean-related hazard. Your report will help us validate our models and alert authorities.
                    </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="name" className="text-right">
                            Event Type
                        </Label>
                        <Input id="name" value="Unusual Tides" className="col-span-3" />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="username" className="text-right">
                            Description
                        </Label>
                        <Textarea id="username" placeholder="Describe what you're seeing..." className="col-span-3" />
                    </div>
                </div>
                <DialogFooter>
                    <Button type="submit">Submit Report</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
