'use client';

import AuthProtectedRouteHandler from '@/components/auth/AuthProtectedRouteHandler';
import AuthQueryHandler from '@/components/auth/AuthQueryHandler';
import AuthReturnHandler from '@/components/auth/AuthReturnHandler';

/** Guest auth side-effects: query prompts, protected-route overlay, OAuth return. */
export default function GuestAuthEffects() {
  return (
    <>
      <AuthQueryHandler />
      <AuthProtectedRouteHandler />
      <AuthReturnHandler />
    </>
  );
}
