/**
 * Route-related constants shared between client code, middleware, and utilities.
 * Keeping them here avoids duplication and keeps behavior consistent.
 */

/**
 * Reserved routes that should NOT be treated as usernames.
 * These are static routes in the app that take priority over dynamic [username] routes.
 */
export const RESERVED_ROUTES = new Set<string>([
  // Current routes
  'api',
  'analytics',
  'bookmarks',
  'cookies',
  'events',
  'discussions',
  'labs',
  'onboarding',
  'plans',
  'predictions',
  'submit-prediction',
  'privacy',
  'settings',
  'terms',
  'watchlist',
  'myanalysts',
  'offline',
  'ticker',
  'disclaimer',
  'coming-soon',

  // Future routes (reserve them now to prevent username conflicts)
  'discover',
  'explore',
  'notifications',
  'messages',
  'search',
  'trending',
  'help',
  'about',
  'support',
  'login',
  'signup',
  'logout',
  'register',
  'auth',
  'admin',
  'dashboard',

  // System routes
  '_next',
  'favicon.ico',
  'robots.txt',
  'sitemap.xml',
]);

/**
 * Routes that require an authenticated user.
 * The client auth overlay opens on these paths when the visitor is signed out.
 */
export const AUTH_PROTECTED_ROUTES = new Set<string>([
  'submit-prediction',
  'analytics',
  'myanalysts',
  'onboarding',
  'settings',
  'bookmarks',
  'watchlist',
  'ticker',
  'admin',
]);

/**
 * Auth-related routes (login, reset, callback).
 * Used by middleware to allow unauthenticated access.
 */
export const AUTH_ROUTES = new Set<string>([
  'auth',
]);

