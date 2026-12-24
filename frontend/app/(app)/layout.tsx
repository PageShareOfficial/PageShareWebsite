import { cookies } from 'next/headers';
import AppShellClient from '@/components/app/layout/AppShellClient';
import { hasSupabaseAuthCookie } from '@/lib/supabase/authCookie';

/**
 * Shared app shell for app routes (route group does not affect URLs).
 * Desktop: fixed left rail; tablet: in-flow rail; mobile: bottom navigation.
 * Desktop uses fixed left and right rails for both signed-in and guest visitors.
 */
export default async function AppShellLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const cookieStore = await cookies();
  const initialSignedIn = hasSupabaseAuthCookie(cookieStore.getAll().map(({ name }) => name));
  return <AppShellClient initialSignedIn={initialSignedIn}>{children}</AppShellClient>;
}
