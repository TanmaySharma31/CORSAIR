
'use client';

import { AuthForm } from '@/components/auth/auth-form';
import { useRouter } from 'next/navigation';
import { CorsairIcon } from '@/components/icons/corsair-icon';
import { LanguageSelector } from '@/components/language-selector';
import { Translated as TranslatedText } from '@/hooks/use-translated-text';
import dynamic from 'next/dynamic';

// Dynamically import Iridescence to avoid SSR issues with WebGL
const Iridescence = dynamic(() => import('@/components/Iridescence'), { ssr: false });

export default function Home() {
  const router = useRouter();

  const handleAuthSuccess = () => {
    router.push(`/dashboard`);
  };

  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center p-4 md:p-8 font-body overflow-hidden">
      {/* Animated Iridescence Background */}
      <div className="fixed inset-0 z-0">
        <Iridescence 
          color={[0.2, 0.4, 0.8]} // Ocean blue theme
          speed={0.6} 
          amplitude={0.2}
          mouseReact={true}
          className="w-full h-full"
        />
      </div>

      {/* Subtle overlay to improve readability */}
      <div className="fixed inset-0 z-10 bg-black/10" />
      
      {/* Content Container */}
      <div className="relative z-30 flex h-screen w-full flex-col items-center justify-center py-4">
        {/* Language Selector in top right */}
        <div className="absolute top-4 right-4 z-40">
          <LanguageSelector variant="button" />
        </div>
        
        {/* Centered Content */}
        <div className="flex flex-col items-center justify-center flex-1 w-full max-w-6xl mx-auto px-4">
          {/* Header */}
          <div className="flex items-center justify-center mb-4 md:mb-6 z-40 relative w-full max-w-2xl mx-auto">
            <CorsairIcon className="h-12 w-auto sm:h-16 md:h-20 lg:h-24 xl:h-28 drop-shadow-lg" 
                         width={400} 
                         height={120} />
          </div>
          
          {/* Description */}
          <p className="text-center text-white/90 mb-4 md:mb-6 max-w-xs sm:max-w-sm md:max-w-md text-sm sm:text-base px-2 drop-shadow-sm z-40 relative">
            <TranslatedText text="A unified platform for reporting and monitoring ocean hazards in real-time." />
          </p>
          
          {/* Auth form with enhanced visibility */}
          <div className="relative z-50 w-full flex items-center justify-center">
            <AuthForm onLoginSuccess={handleAuthSuccess} onSignUpSuccess={handleAuthSuccess} />
          </div>
        </div>
      </div>
    </main>
  );
}
