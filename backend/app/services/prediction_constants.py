"""Prediction business rules — must stay aligned with frontend predictionRules.ts."""

from datetime import timedelta

# --- Timing & limits (create / settle) ---
LOCK_DURATION = timedelta(minutes=3)
MIN_EXPIRY_OFFSET = timedelta(minutes=30)
MAX_EXPIRY_OFFSET = timedelta(hours=48)
MIN_RISK_REWARD = 1.2
MIN_TARGET_MOVE_PCT = 0.01
MIN_STOP_MOVE_PCT = 0.005
MAX_PREDICTIONS_PER_DAY = 5
# Scheduled settle: stays well inside the serverless request timeout.
SETTLE_DUE_PER_RUN = 20
SETTLE_RUN_TIME_BUDGET_SECONDS = 25.0
MAX_THESIS_LENGTH = 300
MIN_CONFIDENCE = 0.5
MAX_CONFIDENCE = 0.95

# --- Enums (DB / API string values) ---
PREDICTION_TYPE_TARGET = "target"
PREDICTION_STATUS_ACTIVE = "active"
PREDICTION_STATUS_COMPLETED = "completed"
PREDICTION_STATUS_EXPIRED = "expired"
PREDICTION_STATUS_INVALID = "invalid"
POSITION_LONG = "long"
POSITION_SHORT = "short"
OUTCOME_WIN = "win"
OUTCOME_LOSS = "loss"
OUTCOME_EXPIRED = "expired"
RESOLUTION_SOURCE_COINBASE = "coinbase"
ANCHOR_STATUS_NONE = "none"
ANCHOR_STATUS_PENDING = "pending"
ANCHOR_STATUS_SUBMITTED = "submitted"
ANCHOR_STATUS_CONFIRMED = "confirmed"
ANCHOR_STATUS_FAILED = "failed"
ANCHOR_RETRY_STATUSES = frozenset(
    {ANCHOR_STATUS_PENDING, ANCHOR_STATUS_FAILED, ANCHOR_STATUS_SUBMITTED}
)
ANCHOR_RETRY_BATCH_LIMIT = 20

RESOLVED_OUTCOMES = frozenset({OUTCOME_WIN, OUTCOME_LOSS, OUTCOME_EXPIRED})
RESOLVED_STATUSES = frozenset(
    {PREDICTION_STATUS_COMPLETED, PREDICTION_STATUS_EXPIRED}
)

# --- Analytics dashboard ---
ANALYTICS_LOOKBACK_DAYS = 30
ANALYTICS_TOP_ASSETS_LIMIT = 5
# Settled calls inside the lookback window required before a public rank.
MIN_LEADERBOARD_RESOLVED_30D = 5
