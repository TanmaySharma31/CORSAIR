
'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Megaphone, Loader2, MapPin } from 'lucide-react';
import { Translated as TranslatedText } from '@/hooks/use-translated-text';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
    DialogClose,
} from '@/components/ui/dialog';
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { auth } from '@/lib/firebase';
import { createReport } from '@/app/actions/create-report-action';


const formSchema = z.object({
    eventType: z.string({ required_error: 'Please select an event type.' }),
    description: z.string().min(10, {
        message: 'Description must be at least 10 characters.',
    }),
    photo: z.instanceof(File).refine((file) => file && file.size > 0, 'Photo is required.'),
    location: z.object({
        lat: z.number(),
        lng: z.number(),
    }).refine((loc) => loc.lat !== 0 && loc.lng !== 0, {message: 'Location is required.'}),
});

type FormData = z.infer<typeof formSchema>;

interface ReportIncidentProps {
    isOpen?: boolean;
    onOpenChange?: (open: boolean) => void;
}

export default function ReportIncident({ isOpen: externalOpen, onOpenChange: externalOnOpenChange }: ReportIncidentProps = {}) {
    const [internalOpen, setInternalOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const { toast } = useToast();

    // Use external state if provided, otherwise use internal state
    const open = externalOpen !== undefined ? externalOpen : internalOpen;
    const setOpen = externalOnOpenChange || setInternalOpen;

    const form = useForm<FormData>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            description: '',
            eventType: '',
            location: { lat: 0, lng: 0 },
        },
    });

    const handleGetLocation = () => {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    const { latitude, longitude } = position.coords;
                    form.setValue('location', { lat: latitude, lng: longitude });
                     toast({
                        title: 'Location Acquired',
                        description: `Lat: ${latitude.toFixed(4)}, Lng: ${longitude.toFixed(4)}`,
                    });
                },
                (error) => {
                    console.error('Geolocation error:', error);
                    toast({
                        variant: 'destructive',
                        title: 'Location Error',
                        description: 'Could not get your location. Please enable location services.',
                    });
                }
            );
        } else {
             toast({
                variant: 'destructive',
                title: 'Location Error',
                description: 'Geolocation is not supported by your browser.',
            });
        }
    };

    const fileToDataUri = (file: File): Promise<string> => {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result as string);
            reader.onerror = reject;
            reader.readAsDataURL(file);
        });
    }

    const onSubmit = async (values: FormData) => {
        console.log('Report submission started with values:', values);
        setLoading(true);
        const user = auth.currentUser;

        if (!user) {
            console.log('User not authenticated');
            toast({
                variant: 'destructive',
                title: 'Not Authenticated',
                description: 'You must be logged in to submit a report.',
            });
            setLoading(false);
            return;
        }

        try {
            console.log('Converting photo to data URI...');
            const photoDataUri = await fileToDataUri(values.photo);
            
            console.log('Calling createReport action...');
            const result = await createReport({
                userId: user.uid,
                eventType: values.eventType,
                description: values.description,
                location: values.location,
                photoDataUri: photoDataUri,
            });

            console.log('Report submission result:', result);

            if (result.success) {
                toast({
                    title: 'Report Submitted',
                    description: 'Thank you for your contribution to community safety!',
                });
                form.reset();
                setOpen(false);
            } else {
                 throw new Error(result.error || 'An unknown error occurred.');
            }
        } catch (error: any) {
            console.error('Report submission error:', error);
            toast({
                variant: 'destructive',
                title: 'Submission Failed',
                description: error.message || 'An unexpected error occurred. Please try again.',
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            {externalOpen === undefined && (
                <DialogTrigger asChild>
                    <Button className="w-full bg-red-600 hover:bg-red-700 text-white" size="lg">
                        <Megaphone className="mr-2" />
                        <TranslatedText text="Report an Incident" />
                    </Button>
                </DialogTrigger>
            )}
            <DialogContent className="sm:max-w-md max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle className="text-lg sm:text-xl">
                        <TranslatedText text="Report an Incident" />
                    </DialogTitle>
                    <DialogDescription className="text-sm">
                        <TranslatedText text="Fill out the form below to report a hazard. Your submission is vital for community safety." />
                    </DialogDescription>
                </DialogHeader>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3 sm:space-y-4">
                        <FormField
                            control={form.control}
                            name="eventType"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel className="text-sm font-medium">
                                        <TranslatedText text="Event Type" />
                                    </FormLabel>
                                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                                        <FormControl>
                                            <SelectTrigger className="h-10">
                                                <SelectValue placeholder="Select a hazard type" />
                                            </SelectTrigger>
                                        </FormControl>
                                        <SelectContent>
                                            <SelectItem value="unusual-tides">
                                                <TranslatedText text="Unusual Tides" />
                                            </SelectItem>
                                            <SelectItem value="flooding">
                                                <TranslatedText text="Flooding" />
                                            </SelectItem>
                                            <SelectItem value="coastal-damage">
                                                <TranslatedText text="Coastal Damage" />
                                            </SelectItem>
                                            <SelectItem value="high-waves">
                                                <TranslatedText text="High Waves" />
                                            </SelectItem>
                                            <SelectItem value="swell-surge">
                                                <TranslatedText text="Swell Surge" />
                                            </SelectItem>
                                            <SelectItem value="other">
                                                <TranslatedText text="Other" />
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <FormField
                            control={form.control}
                            name="description"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel className="text-sm font-medium">
                                        <TranslatedText text="Description" />
                                    </FormLabel>
                                    <FormControl>
                                        <Textarea 
                                            placeholder="Describe what you are observing..." 
                                            className="min-h-[80px] text-sm" 
                                            {...field} 
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <FormField
                            control={form.control}
                            name="photo"
                            // eslint-disable-next-line @typescript-eslint/no-unused-vars
                            render={({ field: { onChange, value, ...rest }}) => (
                                <FormItem>
                                    <FormLabel className="text-sm font-medium">
                                        <TranslatedText text="Photo Evidence" />
                                    </FormLabel>
                                    <FormControl>
                                       <Input
                                            type="file"
                                            accept="image/*"
                                            className="h-10 text-sm file:mr-2 file:py-1 file:px-2 file:rounded file:border-0 file:text-xs file:bg-gray-50"
                                            onChange={(e) => onChange(e.target.files ? e.target.files[0] : null)}
                                            {...rest}
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <FormItem>
                             <FormLabel className="text-sm font-medium">
                                <TranslatedText text="Location" />
                             </FormLabel>
                             <div className="flex items-center gap-2">
                                <Button type="button" variant="outline" onClick={handleGetLocation} className="w-full h-10 text-sm">
                                    <MapPin className="w-4 h-4 mr-2" />
                                    <TranslatedText text="Get Current Location" />
                                </Button>
                             </div>
                              {form.formState.errors.location && (
                                <p className="text-xs font-medium text-destructive">{form.formState.errors.location.message}</p>
                             )}
                        </FormItem>


                        <DialogFooter className="flex flex-col sm:flex-row gap-2 sm:gap-0">
                            <DialogClose asChild>
                                <Button type="button" variant="secondary" disabled={loading} className="text-sm h-10">
                                    <TranslatedText text="Cancel" />
                                </Button>
                            </DialogClose>
                            <Button type="submit" disabled={loading} className="bg-green-600 hover:bg-green-700 text-sm h-10">
                                {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                                <TranslatedText text="Submit Report" />
                            </Button>
                        </DialogFooter>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    );
}
