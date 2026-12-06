import { describe, expect, it } from 'vitest';
import {
  LEADERBOARD_SETTLED_MINIMUM,
  needsSettledCallsToRank,
  settledCallsTowardRank,
} from '@/utils/predictions/leaderboardEligibility';

describe('settledCallsTowardRank', () => {
  it('caps the filled squares at the ranking minimum', () => {
    expect(settledCallsTowardRank(0)).toBe(0);
    expect(settledCallsTowardRank(3.9)).toBe(3);
    expect(settledCallsTowardRank(9)).toBe(LEADERBOARD_SETTLED_MINIMUM);
  });

  it('treats missing and invalid counts as none', () => {
    expect(settledCallsTowardRank(Number.NaN)).toBe(0);
    expect(settledCallsTowardRank(-2)).toBe(0);
  });
});

describe('needsSettledCallsToRank', () => {
  it('is true only while the 30-day settled count is under the minimum', () => {
    expect(needsSettledCallsToRank(null)).toBe(false);
    expect(needsSettledCallsToRank(undefined)).toBe(false);
    expect(needsSettledCallsToRank(4)).toBe(true);
    expect(needsSettledCallsToRank(5)).toBe(false);
  });
});
