
'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { Github, Loader2, CheckCircle, XCircle } from 'lucide-react';
import { useState, useEffect, useMemo } from 'react';

import { checkEmailAvailability } from '@/ai/flows/email-availability-check';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { GoogleIcon } from '../icons/google-icon';
import { LinkedinIcon } from '../icons/linkedin-icon';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';

const formSchema = z.object({
  name: z.string().min(2, { message: 'Name must be at least 2 characters.' }),
  email: z.string().email({ message: 'Please enter a valid email.' }),
  password: z.string().min(8, { message: 'Password must be at least 8 characters.' }),
  role: z.enum(['citizen', 'official', 'analyst'], {
    required_error: 'You need to select a role.',
  }),
});

interface SignUpFormProps {
    onSignUpSuccess: (role: string) => void;
}

export function SignUpForm({ onSignUpSuccess }: SignUpFormProps) {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { name: '', email: '', password: '', role: 'citizen' },
    mode: 'onTouched',
  });

  const [emailStatus, setEmailStatus] = useState<'idle' | 'checking' | 'available' | 'unavailable'>('idle');
  const emailValue = form.watch('email');

  useEffect(() => {
    const emailState = form.getFieldState('email');
    if (!emailValue || emailState.invalid) {
      setEmailStatus('idle');
      return;
    }

    const handler = setTimeout(async () => {
      if (emailState.isDirty && !emailState.invalid) {
        setEmailStatus('checking');
        try {
          const result = await checkEmailAvailability({ email: emailValue });
          if (result.isAvailable) {
            setEmailStatus('available');
            if (form.getValues('email') === emailValue) {
               form.clearErrors('email');
            }
          } else {
            setEmailStatus('unavailable');
            if (form.getValues('email') === emailValue) {
              form.setError('email', { type: 'manual', message: 'This email is already taken.' });
            }
          }
        } catch (error) {
          console.error('Error checking email availability:', error);
          setEmailStatus('idle');
        }
      }
    }, 500); // 500ms debounce

    return () => {
      clearTimeout(handler);
    };
  }, [emailValue, form]);
  
  const EmailStatusIcon = useMemo(() => {
    if(form.getFieldState('email').invalid && emailStatus !== 'checking') return null;
    switch (emailStatus) {
      case 'checking':
        return <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />;
      case 'available':
        return <CheckCircle className="h-4 w-4 text-chart-2" />;
      case 'unavailable':
        return <XCircle className="h-4 w-4 text-destructive" />;
      default:
        return null;
    }
  }, [emailStatus, form]);


  function onSubmit(values: z.infer<typeof formSchema>) {
    // This is a mock-up. In a real app, you'd handle registration here.
    console.log('Sign up values:', values);
    alert(`Signed up successfully as a ${values.role} (mock)!`);
    onSignUpSuccess(values.role);
  }

  return (
    <div className="bg-card h-full flex items-center justify-center p-6 md:p-0">
      <div className="w-full max-w-sm">
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="flex flex-col justify-center h-full"
          >
            <div className="space-y-4 text-center">
              <h1 className="text-3xl font-bold font-headline text-foreground">Create Account</h1>
              <div className="flex justify-center space-x-4">
                <Button variant="outline" size="icon" aria-label="Sign up with Google">
                  <GoogleIcon className="h-5 w-5" />
                </Button>
                <Button variant="outline" size="icon" aria-label="Sign up with GitHub">
                  <Github className="h-5 w-5" />
                </Button>
                <Button variant="outline" size="icon" aria-label="Sign up with LinkedIn">
                  <LinkedinIcon className="h-5 w-5" />
                </Button>
              </div>
              <p className="text-sm text-muted-foreground">or use your email for registration</p>
              <div className="space-y-4 text-left">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="sr-only">Name</FormLabel>
                      <FormControl>
                        <Input placeholder="Name" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="sr-only">Email</FormLabel>
                      <div className="relative">
                        <FormControl>
                          <Input type="email" placeholder="Email" {...field} />
                        </FormControl>
                        <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
                          {EmailStatusIcon}
                        </div>
                      </div>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="sr-only">Password</FormLabel>
                      <FormControl>
                        <Input type="password" placeholder="Password" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="role"
                  render={({ field }) => (
                    <FormItem className="space-y-3">
                      <FormLabel>Select your role</FormLabel>
                      <FormControl>
                        <RadioGroup
                          onValueChange={field.onChange}
                          defaultValue={field.value}
                          className="flex justify-around"
                        >
                          <FormItem className="flex items-center space-x-2 space-y-0">
                            <FormControl>
                              <RadioGroupItem value="citizen" id="citizen" />
                            </FormControl>
                            <Label htmlFor="citizen" className="font-normal">Citizen</Label>
                          </FormItem>
                          <FormItem className="flex items-center space-x-2 space-y-0">
                            <FormControl>
                              <RadioGroupItem value="official" id="official" />
                            </FormControl>
                            <Label htmlFor="official" className="font-normal">Official</Label>
                          </FormItem>
                           <FormItem className="flex items-center space-x-2 space-y-0">
                            <FormControl>
                              <RadioGroupItem value="analyst" id="analyst" />
                            </FormControl>
                            <Label htmlFor="analyst" className="font-normal">Analyst</Label>
                          </FormItem>
                        </RadioGroup>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <Button type="submit" className="w-full uppercase tracking-wider font-bold bg-primary hover:bg-primary/90 text-primary-foreground">
                Sign Up
              </Button>
            </div>
          </form>
        </Form>
      </div>
    </div>
  );
}
