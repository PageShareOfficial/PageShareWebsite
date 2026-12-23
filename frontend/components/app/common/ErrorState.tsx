'use client';

import { TriangleAlert, RefreshCw, type LucideIcon } from '@/constants/icons';
import React from 'react';

interface ErrorStateProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
  retryDisabled?: boolean;
  /** Button text; override when the action is not a retry (e.g. navigating away). */
  actionLabel?: string;
  actionIcon?: LucideIcon;
  className?: string;
}

/**
 * Generic error state component
 */
export default function ErrorState({
  title = 'Something went wrong',
  message = 'Please try again in a moment.',
  onRetry,
  retryDisabled = false,
  actionLabel = 'Retry',
  actionIcon: ActionIcon = RefreshCw,
  className = '',
}: ErrorStateProps) {
  return (
    <div className={`flex flex-col items-center justify-center py-10 text-gray-300 ${className}`}>
      <TriangleAlert className="w-10 h-10 mb-4 text-amber-400" />
      <p className="text-lg font-semibold text-white mb-1">{title}</p>
      {message ? (
        <p className="text-sm text-gray-400 mb-4 text-center max-w-md">{message}</p>
      ) : null}
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          disabled={retryDisabled}
          className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 text-white rounded-lg hover:bg-white/20 transition-colors disabled:cursor-not-allowed disabled:opacity-50"
        >
          <ActionIcon className="w-4 h-4" />
          <span>{actionLabel}</span>
        </button>
      )}
    </div>
  );
}
