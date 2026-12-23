import { AUTH_ERROR_CODES, type AuthErrorCode } from '@/constants/routes';

export const AUTH_ERROR_MESSAGES: Record<AuthErrorCode, string> = {
  [AUTH_ERROR_CODES.auth]: 'Sign-in link expired or invalid. Please try signing in again.',
  [AUTH_ERROR_CODES.resetExpired]:
    'Password reset link expired. Please request a new one.',
};
