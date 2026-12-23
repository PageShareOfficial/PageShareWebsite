'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import LoadingState from '@/components/app/common/LoadingState';
import EmailSignUpForm from './EmailSignUpForm';
import EmailSignInForm from './EmailSignInForm';
import ForgotPasswordForm from './ForgotPasswordForm';
import GoogleIcon from './GoogleIcon';
import ReturningAccountSignIn from './ReturningAccountSignIn';
import AuthErrorBanner from './AuthErrorBanner';
import { useRememberedAccount } from '@/hooks/user/useRememberedAccount';
import { getErrorMessage } from '@/utils/error/getErrorMessage';
import { stashAuthReturnTo } from '@/utils/auth/authGate';
import { usePostAuthReturnPath } from '@/hooks/auth/usePostAuthReturnPath';
import { Lock, Shield } from '@/constants/icons';

type AuthView = 'signin' | 'signup' | 'forgot';

const HEADINGS: Record<AuthView, { title: string; subtitle: string }> = {
  signin: {
    title: 'Welcome to PageShare',
    subtitle: 'Sign in to publish predictions or explore analyst track records.',
  },
  signup: {
    title: 'Create your account',
    subtitle: 'Publish predictions or explore analyst track records.',
  },
  forgot: {
    title: 'Reset your password',
    subtitle: "Enter your email and we'll send you a reset link.",
  },
};

const RETURNING_HEADING = { title: 'Welcome back', subtitle: '' };

function AuthHeading({
  title,
  subtitle,
  showIcon,
}: Readonly<{
  title: string;
  subtitle: string;
  showIcon: boolean;
}>) {
  return (
    <div className="flex flex-col items-center text-center mb-4 sm:mb-6">
      {showIcon && (
        <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-full border border-cyan-500/30 bg-cyan-500/10 sm:mb-4 sm:h-12 sm:w-12">
          <Lock className="h-4 w-4 text-cyan-400 sm:h-5 sm:w-5" />
        </div>
      )}
      <h2 className="text-lg font-bold text-white text-balance sm:text-2xl">{title}</h2>
      {subtitle && (
        <p className="mt-1 max-w-[18rem] px-1 text-xs leading-snug text-gray-500 text-balance sm:mt-1.5 sm:max-w-none sm:text-sm sm:leading-normal">
          {subtitle}
        </p>
      )}
    </div>
  );
}

function SecurityNote() {
  return (
    <div className="mt-4 flex items-center justify-center gap-2 text-center text-[10px] text-gray-500 sm:mt-6 sm:text-xs">
      <Shield className="w-3.5 h-3.5 text-cyan-400/70 shrink-0" />
      <span>Your data is encrypted and always secure.</span>
    </div>
  );
}

function GoogleAuthSection({
  isLoading,
  onClick,
}: Readonly<{
  isLoading: boolean;
  onClick: () => void;
}>) {
  return (
    <>
      <div className="relative my-4 sm:my-5">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-white/10" />
        </div>
        <div className="relative flex justify-center text-sm">
          <span className="bg-[#0d1117] px-3 text-gray-500">or</span>
        </div>
      </div>
      <button
        type="button"
        onClick={onClick}
        disabled={isLoading}
        className="flex w-full items-center justify-center gap-2.5 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-50 touch-manipulation sm:gap-3 sm:px-6 sm:py-3 sm:text-base"
      >
        {isLoading ? (
          <LoadingState text="Connecting..." size="sm" inline />
        ) : (
          <>
            <GoogleIcon />
            <span>Continue with Google</span>
          </>
        )}
      </button>
    </>
  );
}

const MODE_SWITCH: Partial<Record<AuthView, { prompt: string; action: string; target: AuthView }>> =
  {
    signin: { prompt: 'New here?', action: 'Create account', target: 'signup' },
    signup: { prompt: 'Already have an account?', action: 'Sign in', target: 'signin' },
  };

function AuthModeSwitch({
  view,
  onSwitch,
}: Readonly<{
  view: AuthView;
  onSwitch: (nextView: AuthView) => void;
}>) {
  const modeSwitch = MODE_SWITCH[view];
  if (!modeSwitch) return null;
  return (
    <p className="mt-4 text-center text-sm text-gray-500 sm:mt-5">
      {modeSwitch.prompt}{' '}
      <button
        type="button"
        onClick={() => onSwitch(modeSwitch.target)}
        className="text-cyan-400 font-medium hover:underline"
      >
        {modeSwitch.action}
      </button>
    </p>
  );
}

interface AuthTabsProps {
  initialError?: string;
  initialView?: Extract<AuthView, 'signin' | 'signup'>;
}

export default function AuthTabs({ initialError, initialView = 'signin' }: AuthTabsProps) {
  const [view, setView] = useState<AuthView>(initialView);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(initialError ?? null);
  const { signInWithGoogle } = useAuth();
  const returnPath = usePostAuthReturnPath();
  const { account: rememberedAccount, forgetAccount } = useRememberedAccount();
  const isReturningView = Boolean(rememberedAccount) && view === 'signin';

  const switchView = (nextView: AuthView) => {
    setView(nextView);
    setError(null);
  };

  useEffect(() => {
    const openSignup = () => {
      if (isReturningView) return;
      setView('signup');
      setError(null);
    };
    window.addEventListener('pageshare:open-signup', openSignup);
    return () => window.removeEventListener('pageshare:open-signup', openSignup);
  }, [isReturningView]);

  const handleGoogleAuth = async (loginHint?: string) => {
    setIsLoading(true);
    setError(null);
    try {
      stashAuthReturnTo(returnPath);
      await signInWithGoogle({ loginHint });
    } catch (err) {
      setError(getErrorMessage(err, 'Sign in failed'));
    } finally {
      setIsLoading(false);
    }
  };

  const handleUseAnotherAccount = () => {
    forgetAccount();
    switchView('signin');
  };

  const heading = isReturningView ? RETURNING_HEADING : HEADINGS[view];

  return (
    <div
      id="auth"
      className="w-full max-w-md rounded-xl border border-cyan-500/25 bg-linear-to-b from-[#111827]/90 to-black/95 p-4 pt-11 shadow-[0_0_50px_rgba(34,211,238,0.12)] backdrop-blur-xs sm:rounded-2xl sm:p-8 sm:pt-8"
    >
      <AuthHeading {...heading} showIcon={!isReturningView} />

      {isReturningView && rememberedAccount ? (
        <ReturningAccountSignIn
          account={rememberedAccount}
          error={error}
          isGoogleLoading={isLoading}
          onContinueWithGoogle={() => void handleGoogleAuth(rememberedAccount.email)}
          onError={setError}
          onForgotPassword={() => switchView('forgot')}
          onUseAnotherAccount={handleUseAnotherAccount}
        />
      ) : (
        <>
          <AuthErrorBanner message={error} />

          {view === 'forgot' && <ForgotPasswordForm onBack={() => switchView('signin')} />}
          {view === 'signup' && <EmailSignUpForm variant="landing" onError={setError} />}
          {view === 'signin' && (
            <EmailSignInForm
              variant="landing"
              onError={setError}
              onForgotPassword={() => switchView('forgot')}
            />
          )}

          {view !== 'forgot' && (
            <GoogleAuthSection isLoading={isLoading} onClick={() => void handleGoogleAuth()} />
          )}
        </>
      )}

      {!isReturningView && <AuthModeSwitch view={view} onSwitch={switchView} />}
      <SecurityNote />
    </div>
  );
}
