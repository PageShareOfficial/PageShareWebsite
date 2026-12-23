import { createServerClient } from '@supabase/ssr';
import type { CookieOptions } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';
import { ROUTES, signedInLandingPath } from '@/constants/routes';

type CookieToSet = { name: string; value: string; options?: CookieOptions };

function redirectKeepingCookies(
  request: NextRequest,
  response: NextResponse,
  apply: (url: URL) => void,
): NextResponse {
  const url = request.nextUrl.clone();
  apply(url);
  const redirectResponse = NextResponse.redirect(url);
  response.cookies.getAll().forEach((cookie) => {
    redirectResponse.cookies.set(cookie.name, cookie.value);
  });
  return redirectResponse;
}

/**
 * Creates a Supabase client for use in the Next.js proxy (formerly middleware).
 * Handles cookie refresh so the session stays valid.
 */
export async function updateSession(request: NextRequest) {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabasePublishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!supabaseUrl || !supabasePublishableKey) {
    return NextResponse.next({ request });
  }

  let response = NextResponse.next({ request });

  const supabase = createServerClient(supabaseUrl, supabasePublishableKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet: CookieToSet[]) {
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options)
        );
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const pathname = request.nextUrl.pathname;

  if (user && pathname === ROUTES.landing) {
    return redirectKeepingCookies(request, response, (url) => {
      url.pathname = signedInLandingPath();
      url.searchParams.delete('error');
    });
  }

  return response;
}
