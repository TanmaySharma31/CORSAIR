
'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { Github } from 'lucide-react';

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

const formSchema = z.object({
  email: z.string().email({
    message: 'Please enter a valid email address.',
  }),
  password: z.string().min(1, {
    message: 'Password is required.',
  }),
});

interface SignInFormProps {
    onLoginSuccess: (role: string) => void;
}

export function SignInForm({ onLoginSuccess }: SignInFormProps) {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  function onSubmit(values: z.infer<typeof formSchema>) {
    // This is a mock-up. In a real app, you'd handle authentication here
    // and fetch the user's role from your database.
    console.log('Sign in values:', values);
    
    // For demonstration, we'll assign a role based on the email.
    let role = 'citizen'; // default role
    if (values.email.includes('official')) {
        role = 'official';
    } else if (values.email.includes('analyst')) {
        role = 'analyst';
    }

    alert(`Signed in successfully as ${role} (mock)!`);
    onLoginSuccess(role);
  }

  return (
    <div className="bg-card h-full flex items-center justify-center p-6 md:p-0">
      <div className="w-full max-w-sm">
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="flex flex-col justify-center h-full"
          >
            <div className="space-y-6 text-center">
              <h1 className="text-3xl font-bold font-headline text-foreground">Sign In</h1>
              <div className="flex justify-center space-x-4">
                <Button variant="outline" size="icon" aria-label="Sign in with Google">
                  <GoogleIcon className="h-5 w-5" />
                </Button>
                <Button variant="outline" size="icon" aria-label="Sign in with GitHub">
                  <Github className="h-5 w-5" />
                </Button>
                <Button variant="outline" size="icon" aria-label="Sign in with LinkedIn">
                  <LinkedinIcon className="h-5 w-5" />
                </Button>
              </div>
              <p className="text-sm text-muted-foreground">or use your email for login</p>
              <div className="space-y-4 text-left">
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="sr-only">Email</FormLabel>
                      <FormControl>
                        <Input type="email" placeholder="Email" {...field} />
                      </FormControl>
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
              </div>
              <Button
                variant="link"
                className="px-0 text-xs text-muted-foreground"
              >
                Forgot your password?
              </Button>
              <Button type="submit" className="w-full uppercase tracking-wider font-bold bg-primary hover:bg-primary/90 text-primary-foreground">
                Sign In
              </Button>
            </div>
          </form>
        </Form>
      </div>
    </div>
  );
}
