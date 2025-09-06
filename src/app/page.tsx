
'use client';

import { AuthForm } from '@/components/auth/auth-form';
import { useRouter } from 'next/navigation';

export default function Home() {
  const router = useRouter();

  const handleLoginSuccess = (role: string) => {
    router.push(`/dashboard?role=${role}`);
  };

  const handleSignUpSuccess = (role: string) => {
    router.push(`/dashboard?role=${role}`);
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-background p-4 md:p-8 font-body">
      <h1 className="text-4xl font-headline font-bold text-center mb-8 text-primary">
        Auth Swapper
      </h1>
      <AuthForm onLoginSuccess={handleLoginSuccess} onSignUpSuccess={handleSignUpSuccess} />
    </main>
  );
}
