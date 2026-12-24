'use client';

import { Suspense } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { AuthOverlayProvider } from '@/contexts/AuthOverlayContext';
import { PremiumOverlayProvider } from '@/contexts/PremiumOverlayContext';
import AuthOverlay from '@/components/auth/AuthOverlay';
import GuestAuthEffects from '@/components/auth/GuestAuthEffects';
import { SavedAnalystsProvider } from '@/hooks/predictions/useSavedAnalysts';
import PremiumOverlay from '@/components/app/plans/PremiumOverlay';
import CheckoutReturnBanner from '@/components/app/billing/CheckoutReturnBanner';
import AppShellLayout from '@/components/app/layout/AppShellLayout';
import MobileAppMenuPanel from '@/components/app/layout/MobileAppMenuPanel';
import MobileBottomTabBar from '@/components/app/layout/MobileBottomTabBar';
import { MobileAppMenuProvider } from '@/contexts/MobileAppMenuContext';

type AppShellClientProps = Readonly<{
  children: React.ReactNode;
  /** Server-side hint used until the client session has loaded. */
  initialSignedIn: boolean;
}>;

export default function AppShellClient({ children, initialSignedIn }: AppShellClientProps) {
  const { session, loading } = useAuth();
  const isSignedIn = loading ? initialSignedIn : Boolean(session);

  return (
    <SavedAnalystsProvider>
      <AuthOverlayProvider>
        <PremiumOverlayProvider>
          <MobileAppMenuProvider>
            <AppShellLayout>{children}</AppShellLayout>
            <MobileBottomTabBar />
            <MobileAppMenuPanel />
          </MobileAppMenuProvider>
          {isSignedIn ? (
            <Suspense fallback={null}>
              <CheckoutReturnBanner />
            </Suspense>
          ) : null}
          <Suspense fallback={null}>
            <GuestAuthEffects />
          </Suspense>
          <AuthOverlay />
          <PremiumOverlay />
        </PremiumOverlayProvider>
      </AuthOverlayProvider>
    </SavedAnalystsProvider>
  );
}
