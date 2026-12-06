"""Public prediction leaderboard (30d Net RR ranking)."""

from __future__ import annotations
from dataclasses import dataclass
from datetime import datetime, timedelta, timezone
from typing import NamedTuple, Optional
from uuid import UUID
from sqlalchemy import case, func
from sqlalchemy.orm import Session
from app.models.prediction import Prediction
from app.models.user import User
from app.schemas.prediction import PredictionLeaderboardEntryResponse
from app.services.billing_constants import PLAN_ID_INVESTOR
from app.services.prediction_analytics_service import (
    _analyst_user_ids,
    _ids_meeting_leaderboard_minimum,
    _prediction_setup_rr,
    _settled_window_filters,
    _win_rate_percent,
)
from app.services.prediction_constants import (
    ANALYTICS_LOOKBACK_DAYS,
    OUTCOME_LOSS,
    OUTCOME_WIN,
    PREDICTION_STATUS_ACTIVE,
    PREDICTION_STATUS_INVALID,
)
from app.services.prediction_rr_utils import net_rr_contribution
from app.services.subscription_service import (
    get_active_plan_ids_for_users,
    get_user_plan_id,
)
from app.services.admin_access_service import is_admin_user_id

DEFAULT_LEADERBOARD_PER_PAGE = 20
MAX_LEADERBOARD_PER_PAGE = 50

@dataclass(frozen=True)
class LeaderboardEntryRow:
    user_id: UUID
    rank: int
    net_rr_30d: float
    net_pnl_percent_30d: Optional[float]
    win_rate_percent: Optional[float]
    predictions_count: int
    wins: int
    pending_count: int = 0

class AnalystLifetimeStats(NamedTuple):
    total: int
    wins: int
    losses: int
    pending: int

EMPTY_LIFETIME_STATS = AnalystLifetimeStats(total=0, wins=0, losses=0, pending=0)

def _is_valid_leaderboard_rank(rank: int) -> bool:
    return isinstance(rank, int) and rank >= 1

def masked_leaderboard_display_name(rank: int) -> str:
    """Public label when identity is redacted for the viewer."""
    if not _is_valid_leaderboard_rank(rank):
        return "Analyst"
    return f"Analyst_{rank}"

def masked_leaderboard_username(rank: int) -> str:
    """Non-profile placeholder username for redacted rows."""
    if not _is_valid_leaderboard_rank(rank):
        return "analyst"
    return f"analyst_{rank}"

def leaderboard_avatar_initials(display_name: Optional[str]) -> str:
    """
    Initials from display name for masked avatars (same rules as AvatarWithFallback:
    first letter of up to two whitespace-separated words).
    """
    if not isinstance(display_name, str):
        return "?"
    words = [part for part in display_name.strip().split() if part]
    if not words:
        return "?"
    return "".join(word[0] for word in words[:2]).upper()

def resolve_leaderboard_viewer_plan_id(
    db: Session, viewer_user_id: Optional[UUID]
) -> Optional[str]:
    """Plan used for leaderboard visibility. Admins see the board as investors do."""
    if viewer_user_id is None:
        return None
    if is_admin_user_id(db, viewer_user_id):
        return PLAN_ID_INVESTOR
    return get_user_plan_id(db, viewer_user_id)

def should_reveal_leaderboard_identity(
    *,
    viewer_plan_id: Optional[str],
    viewer_user_id: Optional[UUID],
    entry_user_id: UUID,
) -> bool:
    """
    Investors see everyone. Anyone may see their own row (analyst competition).
    Free / anonymous / other analysts see peers redacted.
    """
    if viewer_plan_id == PLAN_ID_INVESTOR:
        return True
    if viewer_user_id is not None and viewer_user_id == entry_user_id:
        return True
    return False

def build_leaderboard_entry_response(
    *,
    row: LeaderboardEntryRow,
    user: User,
    subscription_plan_id: Optional[str],
    viewer_plan_id: Optional[str],
    viewer_user_id: Optional[UUID],
) -> PredictionLeaderboardEntryResponse:
    """Build one leaderboard entry, redacting identity when the viewer is not entitled."""
    reveal = should_reveal_leaderboard_identity(
        viewer_plan_id=viewer_plan_id,
        viewer_user_id=viewer_user_id,
        entry_user_id=row.user_id,
    )
    return PredictionLeaderboardEntryResponse(
        rank=row.rank,
        username=user.username if reveal else masked_leaderboard_username(row.rank),
        display_name=(
            user.display_name if reveal else masked_leaderboard_display_name(row.rank)
        ),
        profile_picture_url=user.profile_picture_url if reveal else None,
        subscription_plan_id=subscription_plan_id,
        avatar_initials=(
            None
            if reveal
            else leaderboard_avatar_initials(user.display_name or user.username)
        ),
        net_rr_30d=row.net_rr_30d,
        net_pnl_percent_30d=row.net_pnl_percent_30d,
        win_rate_percent=row.win_rate_percent,
        predictions_count=row.predictions_count,
        wins=row.wins,
        pending_count=row.pending_count,
    )

def _count_where(condition):
    """SQL aggregate: number of rows in the group matching ``condition``."""
    return func.coalesce(func.sum(case((condition, 1), else_=0)), 0)

def _lifetime_stats_by_analyst(
    db: Session, analyst_ids: set[UUID]
) -> dict[UUID, AnalystLifetimeStats]:
    """Return user_id -> lifetime totals; pending = active and not yet resolved."""
    if not analyst_ids:
        return {}

    is_pending = (Prediction.status == PREDICTION_STATUS_ACTIVE) & Prediction.outcome.is_(None)
    rows = (
        db.query(
            Prediction.user_id,
            func.count(Prediction.id),
            _count_where(Prediction.outcome == OUTCOME_WIN),
            _count_where(Prediction.outcome == OUTCOME_LOSS),
            _count_where(is_pending),
        )
        .filter(
            Prediction.user_id.in_(analyst_ids),
            Prediction.status != PREDICTION_STATUS_INVALID,
        )
        .group_by(Prediction.user_id)
        .all()
    )
    return {
        user_id: AnalystLifetimeStats(
            total=int(total), wins=int(wins), losses=int(losses), pending=int(pending)
        )
        for user_id, total, wins, losses, pending in rows
    }

def _net_rr_30d_by_analyst(
    db: Session,
    analyst_ids: set[UUID],
    *,
    now: datetime,
) -> dict[UUID, float]:
    since = now - timedelta(days=ANALYTICS_LOOKBACK_DAYS)
    net_by_user: dict[UUID, float] = {uid: 0.0 for uid in analyst_ids}
    rows = (
        db.query(Prediction)
        .filter(Prediction.user_id.in_(analyst_ids), *_settled_window_filters(since))
        .all()
    )
    for row in rows:
        setup_rr = _prediction_setup_rr(row)
        net_by_user[row.user_id] += net_rr_contribution(row.outcome, setup_rr)
    return {uid: round(net, 2) for uid, net in net_by_user.items()}

def _net_pnl_percent_30d_by_analyst(
    db: Session,
    analyst_ids: set[UUID],
    *,
    now: datetime,
) -> dict[UUID, float]:
    """Sum of closed-trade returns, in percent, over the last 30 days."""
    since = now - timedelta(days=ANALYTICS_LOOKBACK_DAYS)
    totals: dict[UUID, float] = {}
    rows = (
        db.query(Prediction.user_id, Prediction.return_pct)
        .filter(
            Prediction.user_id.in_(analyst_ids),
            *_settled_window_filters(since),
            Prediction.return_pct.isnot(None),
        )
        .all()
    )
    for user_id, return_pct in rows:
        totals[user_id] = totals.get(user_id, 0.0) + float(return_pct) * 100.0
    return {user_id: round(total, 2) for user_id, total in totals.items()}

def _resolved_count_30d_by_analyst(
    db: Session,
    analyst_ids: set[UUID],
    *,
    now: datetime,
) -> dict[UUID, int]:
    """Settled predictions per user inside the ranking window."""
    since = now - timedelta(days=ANALYTICS_LOOKBACK_DAYS)
    rows = (
        db.query(Prediction.user_id, func.count(Prediction.id))
        .filter(
            Prediction.user_id.in_(analyst_ids),
            *_settled_window_filters(since),
        )
        .group_by(Prediction.user_id)
        .all()
    )
    return {user_id: int(count) for user_id, count in rows}

def _ordered_ranked_ids(
    ranked_ids: set[UUID], net_map: dict[UUID, float]
) -> list[UUID]:
    return sorted(
        ranked_ids,
        key=lambda uid: (-net_map.get(uid, 0.0), str(uid)),
    )

def _leaderboard_page(
    ordered_ids: list[UUID],
    *,
    page: int,
    per_page: int,
    net_map: dict[UUID, float],
    pnl_map: dict[UUID, Optional[float]],
    lifetime_map: dict[UUID, AnalystLifetimeStats],
) -> list[LeaderboardEntryRow]:
    offset = (page - 1) * per_page
    page_ids = ordered_ids[offset : offset + per_page]
    return [
        _leaderboard_row(
            user_id,
            rank,
            net_rr_30d=net_map.get(user_id, 0.0),
            net_pnl_percent_30d=pnl_map.get(user_id),
            stats=lifetime_map.get(user_id, EMPTY_LIFETIME_STATS),
        )
        for rank, user_id in enumerate(page_ids, start=offset + 1)
    ]

def list_prediction_leaderboard(
    db: Session,
    *,
    page: int = 1,
    per_page: int = DEFAULT_LEADERBOARD_PER_PAGE,
    now: Optional[datetime] = None,
) -> tuple[list[LeaderboardEntryRow], int]:
    """Rank users with enough settled 30-day calls by Net RR."""
    now = now or datetime.now(timezone.utc)
    safe_page = max(1, page)
    safe_per_page = max(1, min(per_page, MAX_LEADERBOARD_PER_PAGE))
    analyst_ids = _analyst_user_ids(db)
    if not analyst_ids:
        return [], 0

    resolved_counts = _resolved_count_30d_by_analyst(db, analyst_ids, now=now)
    ranked_ids = _ids_meeting_leaderboard_minimum(analyst_ids, resolved_counts)
    if not ranked_ids:
        return [], 0

    lifetime_map = _lifetime_stats_by_analyst(db, ranked_ids)
    net_map = _net_rr_30d_by_analyst(db, ranked_ids, now=now)
    pnl_map = _net_pnl_percent_30d_by_analyst(db, ranked_ids, now=now)
    ordered_ids = _ordered_ranked_ids(ranked_ids, net_map)
    entries = _leaderboard_page(
        ordered_ids,
        page=safe_page,
        per_page=safe_per_page,
        net_map=net_map,
        pnl_map=pnl_map,
        lifetime_map=lifetime_map,
    )
    return entries, len(ordered_ids)

def _leaderboard_row(
    user_id: UUID,
    rank: int,
    *,
    net_rr_30d: float,
    net_pnl_percent_30d: Optional[float],
    stats: AnalystLifetimeStats,
) -> LeaderboardEntryRow:
    return LeaderboardEntryRow(
        user_id=user_id,
        rank=rank,
        net_rr_30d=net_rr_30d,
        net_pnl_percent_30d=net_pnl_percent_30d,
        win_rate_percent=_win_rate_percent(stats.wins, stats.losses),
        predictions_count=stats.total,
        wins=stats.wins,
        pending_count=stats.pending,
    )

def load_leaderboard_users(
    db: Session, entries: list[LeaderboardEntryRow]
) -> dict[UUID, User]:
    if not entries:
        return {}
    user_ids = [entry.user_id for entry in entries]
    rows = db.query(User).filter(User.id.in_(user_ids)).all()
    return {user.id: user for user in rows}

def plan_ids_for_leaderboard(
    db: Session, entries: list[LeaderboardEntryRow]
) -> dict[UUID, str | None]:
    if not entries:
        return {}
    return get_active_plan_ids_for_users(
        db, [entry.user_id for entry in entries]
    )
