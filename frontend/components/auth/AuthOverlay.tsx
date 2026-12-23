'use client';

import { createPortal } from 'react-dom';
import { useCallback, useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { X } from '@/constants/icons';
import AuthTabs from '@/components/auth/AuthTabs';
import { useAuth } from '@/contexts/AuthContext';
import { useAuthOverlay } from '@/contexts/AuthOverlayContext';
import { dismissPathAfterAuthClose } from '@/utils/auth/authGate';

function usePortalReady(): boolean {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);
  return mounted;
}

function useLockBodyScroll(locked: boolean): void {
  useEffect(() => {
    if (!locked) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [locked]);
}

export default function AuthOverlay() {
  const { isOpen, closeAuth, initialView, initialError } = useAuthOverlay();
  const { session } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const mounted = usePortalReady();

  const handleDismiss = useCallback(() => {
    const dismissTarget = closeAuth();
    const redirectTo = dismissPathAfterAuthClose({
      hasSession: Boolean(session),
      currentPathname: pathname,
      dismissTarget,
    });
    if (redirectTo) {
      router.replace(redirectTo);
    }
  }, [closeAuth, pathname, router, session]);

  useEffect(() => {
    if (session) {
      closeAuth();
    }
  }, [closeAuth, session]);

  useLockBodyScroll(isOpen);

  useEffect(() => {
    if (!isOpen) return;
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') handleDismiss();
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [handleDismiss, isOpen]);

  if (!mounted || !isOpen) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-210 flex min-h-0 flex-col bg-black/80 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Sign in or sign up"
      onClick={handleDismiss}
    >
      <div
        className="flex min-h-0 flex-1 items-center justify-center overflow-y-auto overscroll-contain px-3 py-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))] sm:px-4 sm:py-6"
        onClick={handleDismiss}
      >
        <div
          className="relative my-auto w-full max-w-md shrink-0"
          onClick={(event) => event.stopPropagation()}
        >
          <button
            type="button"
            onClick={handleDismiss}
            className="absolute right-2 top-2 z-10 rounded-full border border-white/15 bg-black/90 p-2 text-gray-300 transition-colors hover:bg-white/10 hover:text-white sm:-right-2 sm:-top-2 touch-manipulation"
            aria-label="Close sign in"
          >
            <X className="h-4 w-4" />
          </button>
          <AuthTabs
            key={`${initialView}-${initialError ?? ''}`}
            initialView={initialView}
            initialError={initialError ?? undefined}
          />
        </div>
      </div>
    </div>,
    document.body,
  );
}
