import { AuthForm } from '@/components/auth/auth-form';

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-background p-4 md:p-8 font-body">
      <h1 className="text-4xl font-headline font-bold text-center mb-8 text-primary">
        Auth Swapper
      </h1>
      <AuthForm />
    </main>
  );
}
