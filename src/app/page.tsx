
'use client';

import { AuthForm } from '@/components/auth/auth-form';
import { useRouter } from 'next/navigation';
import { Waves } from 'lucide-react';

export default function Home() {
  const router = useRouter();

  const handleLoginSuccess = (role: string, name: string) => {
    router.push(`/dashboard?role=${role}&name=${encodeURIComponent(name)}`);
  };

  const handleSignUpSuccess = (role: string, name: string) => {
    router.push(`/dashboard?role=${role}&name=${encodeURIComponent(name)}`);
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-background p-4 md:p-8 font-body">
       <div className="flex items-center mb-8">
        <Waves className="h-12 w-12 text-primary" />
        <h1 className="ml-4 text-4xl font-headline font-bold text-center text-primary">
          CORSAIR
        </h1>
      </div>
      <p className="text-center text-muted-foreground mb-8 max-w-md">
        A unified platform for reporting and monitoring ocean hazards in real-time.
      </p>
      <AuthForm onLoginSuccess={handleLoginSuccess} onSignUpSuccess={handleSignUpSuccess} />
    </main>
  );
}
