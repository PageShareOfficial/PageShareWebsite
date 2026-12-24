import type { PredictionsViewVariant } from '@/hooks/predictions/usePredictionsView';

export type PredictionsPageHeader = {
  title: string;
  showSubmit: boolean;
};

export function resolvePredictionsPageHeader(
  isSignedIn: boolean,
  variant: PredictionsViewVariant,
): PredictionsPageHeader {
  if (!isSignedIn) {
    return { title: 'Predictions', showSubmit: true };
  }
  if (variant === 'investor') {
    return { title: 'Dashboard', showSubmit: false };
  }
  return { title: 'Dashboard', showSubmit: true };
}
