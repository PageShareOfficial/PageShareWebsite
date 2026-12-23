'use client';

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { safeReturnPath } from '@/utils/auth/authGate';

export type AuthOverlayView = 'signin' | 'signup';

type OpenAuthOptions = Readonly<{
  view?: AuthOverlayView;
  error?: string | null;
  /** Path to land on after a successful sign-in. */
  returnTo?: string | null;
  /** Path to restore when the overlay is dismissed on an auth-only URL. */
  dismissTo?: string | null;
}>;

interface AuthOverlayContextValue {
  isOpen: boolean;
  initialView: AuthOverlayView;
  initialError: string | null;
  returnTo: string | null;
  openAuth: (options?: OpenAuthOptions) => void;
  /** Clears overlay state and returns `dismissTo` when the guest closed without signing in. */
  closeAuth: () => string | null;
}

const AuthOverlayContext = createContext<AuthOverlayContextValue | null>(null);

export function AuthOverlayProvider({ children }: Readonly<{ children: ReactNode }>) {
  const [isOpen, setIsOpen] = useState(false);
  const [initialView, setInitialView] = useState<AuthOverlayView>('signin');
  const [initialError, setInitialError] = useState<string | null>(null);
  const [returnTo, setReturnTo] = useState<string | null>(null);
  const [dismissTo, setDismissTo] = useState<string | null>(null);

  const openAuth = useCallback((options?: OpenAuthOptions) => {
    setInitialView(options?.view ?? 'signin');
    setInitialError(options?.error ?? null);
    setReturnTo(safeReturnPath(options?.returnTo ?? null));
    setDismissTo(safeReturnPath(options?.dismissTo ?? null));
    setIsOpen(true);
  }, []);

  const closeAuth = useCallback((): string | null => {
    const dismissTarget = dismissTo;
    setIsOpen(false);
    setInitialError(null);
    setReturnTo(null);
    setDismissTo(null);
    return dismissTarget;
  }, [dismissTo]);

  const value = useMemo(
    () => ({ isOpen, initialView, initialError, returnTo, openAuth, closeAuth }),
    [closeAuth, initialError, initialView, isOpen, openAuth, returnTo],
  );

  return <AuthOverlayContext.Provider value={value}>{children}</AuthOverlayContext.Provider>;
}

export function useAuthOverlay(): AuthOverlayContextValue {
  const context = useContext(AuthOverlayContext);
  if (!context) {
    throw new Error('useAuthOverlay must be used within AuthOverlayProvider');
  }
  return context;
}
