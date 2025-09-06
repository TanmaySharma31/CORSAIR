
'use client';

import React, { useState } from 'react';
import { SignUpForm } from './sign-up-form';
import { SignInForm } from './sign-in-form';
import { Button } from '@/components/ui/button';
import { Translated as TranslatedText } from '@/hooks/use-translated-text';

interface AuthFormProps {
  onLoginSuccess: () => void;
  onSignUpSuccess: () => void;
}


export function AuthForm({ onLoginSuccess, onSignUpSuccess }: AuthFormProps) {
  const [isSignUp, setIsSignUp] = useState(false);

  return (
    <div
      className={`bg-card rounded-xl sm:rounded-2xl shadow-xl sm:shadow-2xl relative overflow-hidden w-full max-w-sm sm:max-w-sm md:max-w-4xl min-h-[500px] sm:min-h-[640px] md:min-h-[550px] ${
        isSignUp ? 'right-panel-active' : ''
      }`}
    >
      <div className="form-container-base sign-up-container">
        <SignUpForm onSignUpSuccess={onSignUpSuccess} />
      </div>
      <div className="form-container-base sign-in-container">
        <SignInForm onLoginSuccess={onLoginSuccess} />
      </div>
      <div className="overlay-container hidden md:block">
        <div className="overlay">
          <div className="overlay-panel overlay-left">
            <h1 className="text-3xl font-bold font-headline">
              <TranslatedText text="Welcome Back!" />
            </h1>
            <p className="text-sm font-extralight leading-snug mt-5 mb-8">
              <TranslatedText text="Sign in to access your dashboard and view real-time ocean hazard data." />
            </p>
            <Button
              variant="outline"
              className="bg-transparent border-primary-foreground hover:bg-primary-foreground/10 text-primary-foreground uppercase tracking-wider font-bold"
              onClick={() => setIsSignUp(false)}
            >
              <TranslatedText text="Sign In" />
            </Button>
          </div>
          <div className="overlay-panel overlay-right">
            <h1 className="text-3xl font-bold font-headline">
              <TranslatedText text="Join CORSAIR!" />
            </h1>
            <p className="text-sm font-extralight leading-snug mt-5 mb-8">
              <TranslatedText text="Create an account to report incidents and help protect our coastlines." />
            </p>
            <Button
              variant="outline"
              className="bg-transparent border-primary-foreground hover:bg-primary-foreground/10 text-primary-foreground uppercase tracking-wider font-bold"
              onClick={() => setIsSignUp(true)}
            >
              <TranslatedText text="Sign Up" />
            </Button>
          </div>
        </div>
      </div>
       <div className="mt-3 sm:mt-4 text-center md:hidden p-3 sm:p-4">
          {isSignUp ? (
            <p className="text-xs sm:text-sm text-muted-foreground">
              <TranslatedText text="Already have an account?" />{' '}
              <Button variant="link" className="p-0 h-auto text-xs sm:text-sm" onClick={() => setIsSignUp(false)}>
                <TranslatedText text="Sign In" />
              </Button>
            </p>
          ) : (
            <p className="text-xs sm:text-sm text-muted-foreground">
              <TranslatedText text="Don't have an account?" />{' '}
               <Button variant="link" className="p-0 h-auto text-xs sm:text-sm" onClick={() => setIsSignUp(true)}>
                <TranslatedText text="Sign Up" />
              </Button>
            </p>
          )}
        </div>
    </div>
  );
}
