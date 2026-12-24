import { describe, expect, it } from 'vitest';
import { resolvePredictionsPageHeader } from '@/utils/predictions/predictionsPageHeader';

describe('resolvePredictionsPageHeader', () => {
  it('shows leaderboard-only chrome for guests', () => {
    expect(resolvePredictionsPageHeader(false, 'free')).toEqual({
      title: 'Predictions',
      showSubmit: true,
    });
  });

  it('shows dashboard title for signed-in analysts', () => {
    expect(resolvePredictionsPageHeader(true, 'free').showSubmit).toBe(true);
    expect(resolvePredictionsPageHeader(true, 'investor').showSubmit).toBe(false);
  });
});
