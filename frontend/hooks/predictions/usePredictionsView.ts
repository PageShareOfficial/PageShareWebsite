import { useAuth } from '@/contexts/AuthContext';
import { useSubscription } from '@/hooks/billing/useSubscription';
import { resolvePredictionsPageHeader } from '@/utils/predictions/predictionsPageHeader';

export type PredictionsViewVariant = 'free' | 'analyst' | 'investor';

function resolveVariant(
  isResolving: boolean,
  isAnalystPlan: boolean,
  isInvestorPlan: boolean,
  isPremium: boolean
): { variant: PredictionsViewVariant; isResolving: boolean } {
  if (isResolving) {
    if (isAnalystPlan) {
      return { variant: 'analyst', isResolving: true };
    }
    if (isInvestorPlan) {
      return { variant: 'investor', isResolving: true };
    }
    return { variant: 'free', isResolving: true };
  }
  if (isAnalystPlan) {
    return { variant: 'analyst', isResolving: false };
  }
  if (isInvestorPlan) {
    return { variant: 'investor', isResolving: false };
  }
  if (!isPremium) {
    return { variant: 'free', isResolving: false };
  }
  return { variant: 'analyst', isResolving: false };
}

export function usePredictionsView(): {
  variant: PredictionsViewVariant;
  isResolving: boolean;
} {
  const { isPremium, isAnalystPlan, isInvestorPlan, isLoading } = useSubscription();
  return resolveVariant(isLoading, isAnalystPlan, isInvestorPlan, isPremium);
}

export function usePredictionsPageHeader() {
  const { session } = useAuth();
  const { variant } = usePredictionsView();
  return resolvePredictionsPageHeader(Boolean(session), variant);
}
