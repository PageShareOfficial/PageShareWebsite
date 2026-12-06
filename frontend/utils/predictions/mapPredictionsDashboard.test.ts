import { describe, expect, it } from 'vitest';
import type {
  MyPredictionAnalyticsSummary,
  PredictionLeaderboardEntry,
} from '@/lib/api/predictionApi';
import {
  mapAnalystScoreSummary,
  mapLeaderboardEntry,
} from '@/utils/predictions/mapPredictionsDashboard';

const API_ENTRY: PredictionLeaderboardEntry = {
  rank: 2,
  username: 'mayacrypto',
  display_name: 'Maya Chen',
  net_rr_30d: 3.5,
  win_rate_percent: 70,
  predictions_count: 12,
  wins: 7,
  pending_count: 3,
};

const SUMMARY: MyPredictionAnalyticsSummary = {
  subject: {
    id: 'user-1',
    username: 'maya',
    display_name: 'Maya',
    profile_picture_url: null,
    bio: null,
    joined_at: '2026-01-01T00:00:00Z',
  },
  total_predictions: 6,
  wins: 2,
  losses: 1,
  resolved_count_30d: 3,
};

describe('mapAnalystScoreSummary', () => {
  it('keeps the 30-day settled count used by the rank squares', () => {
    expect(mapAnalystScoreSummary(SUMMARY).resolvedCount30d).toBe(3);
  });

  it('treats a missing settled count as zero', () => {
    const { resolved_count_30d: _omitted, ...withoutCount } = SUMMARY;
    expect(mapAnalystScoreSummary(withoutCount).resolvedCount30d).toBe(0);
  });
});

describe('mapLeaderboardEntry', () => {
  it('maps the pending count', () => {
    expect(mapLeaderboardEntry(API_ENTRY).pendingCount).toBe(3);
  });

  it('defaults pending count to 0 when the API omits it', () => {
    const { pending_count: _omitted, ...withoutPending } = API_ENTRY;
    expect(mapLeaderboardEntry(withoutPending).pendingCount).toBe(0);
  });

  it('maps a missing 30-day PnL to null', () => {
    expect(mapLeaderboardEntry(API_ENTRY).netPnlPercent30d).toBeNull();
    expect(
      mapLeaderboardEntry({ ...API_ENTRY, net_pnl_percent_30d: -2.5 }).netPnlPercent30d
    ).toBe(-2.5);
  });

  it('gives the blue tick only when the API sends an analyst plan', () => {
    expect(mapLeaderboardEntry(API_ENTRY).subscriptionPlanId).toBeUndefined();
    expect(
      mapLeaderboardEntry({ ...API_ENTRY, subscription_plan_id: 'analyst' })
        .subscriptionPlanId
    ).toBe('analyst');
  });

  it('keeps the resolved counts alongside pending', () => {
    const entry = mapLeaderboardEntry(API_ENTRY);
    expect(entry.predictionsCount).toBe(12);
    expect(entry.verifiedCount).toBe(7);
  });
});
