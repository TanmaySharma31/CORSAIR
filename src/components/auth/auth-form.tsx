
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
  const [showVerificationCode, setShowVerificationCode] = useState(false);

  // Listen for changes in the signup form to detect when verification code should show
  const handleRoleChange = (needsVerification: boolean) => {
    setShowVerificationCode(needsVerification);
  };

  return (
    <div className="w-full max-w-sm sm:max-w-md lg:max-w-4xl">
      {/* Mobile/Tablet Vertical Layout (sm and below) */}
      <div className="lg:hidden">
        <div className={`auth-form-enhanced ocean-glow bg-white/95 backdrop-blur-md rounded-xl shadow-2xl relative overflow-hidden w-full min-h-[500px] border border-white/20 ${isSignUp && showVerificationCode ? 'expanded' : ''}`}>
          {!isSignUp ? (
            <div className="p-6 auth-slide-in-left">
              <SignInForm onLoginSuccess={onLoginSuccess} />
            </div>
          ) : (
            <div className="p-6 auth-slide-in-right">
              <SignUpForm onSignUpSuccess={onSignUpSuccess} onRoleChange={handleRoleChange} />
            </div>
          )}
          
          {/* Mobile Toggle Section */}
          <div className="border-t border-gray-200/50 bg-gray-50/60 backdrop-blur-sm p-4 text-center">
            {isSignUp ? (
              <div className="space-y-3">
                <p className="text-sm text-gray-600">
                  <TranslatedText text="Already have an account?" />
                </p>
                <Button 
                  variant="outline" 
                  className="w-full transition-all duration-200 hover:scale-[1.02] bg-white/80 hover:bg-white/90" 
                  onClick={() => setIsSignUp(false)}
                >
                  <TranslatedText text="Sign In" />
                </Button>
              </div>
            ) : (
              <div className="space-y-3">
                <p className="text-sm text-gray-600">
                  <TranslatedText text="Don't have an account?" />
                </p>
                <Button 
                  variant="outline" 
                  className="w-full transition-all duration-200 hover:scale-[1.02] bg-white/80 hover:bg-white/90" 
                  onClick={() => setIsSignUp(true)}
                >
                  <TranslatedText text="Sign Up" />
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Desktop Horizontal Layout (lg and above) */}
      <div 
        className={`hidden lg:block auth-form-enhanced ocean-glow bg-white/95 backdrop-blur-md rounded-2xl shadow-2xl relative overflow-hidden w-full min-h-[550px] border border-white/20 ${
          isSignUp ? 'right-panel-active' : ''
        } ${isSignUp && showVerificationCode ? 'expanded' : ''}`}
      >
        <div className="form-container-base sign-up-container">
          <SignUpForm onSignUpSuccess={onSignUpSuccess} onRoleChange={handleRoleChange} />
        </div>
        <div className="form-container-base sign-in-container">
          <SignInForm onLoginSuccess={onLoginSuccess} />
        </div>
        <div className="overlay-container">
          <div className="overlay bg-gradient-to-r from-blue-600 to-blue-700">
            <div className="overlay-panel overlay-left">
              <h1 className="text-3xl font-bold font-headline">
                <TranslatedText text="Welcome Back!" />
              </h1>
              <p className="text-sm font-extralight leading-snug mt-5 mb-8">
                <TranslatedText text="Sign in to access your dashboard and view real-time ocean hazard data." />
              </p>
              <Button
                variant="outline"
                className="bg-transparent border-white hover:bg-white/10 text-white uppercase tracking-wider font-bold transition-all duration-200 hover:scale-105"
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
                className="bg-transparent border-white hover:bg-white/10 text-white uppercase tracking-wider font-bold transition-all duration-200 hover:scale-105"
                onClick={() => setIsSignUp(true)}
              >
                <TranslatedText text="Sign Up" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
