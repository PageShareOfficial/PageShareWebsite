"""Anonymous feed must pass None user id without user-scoped SQL errors."""

from datetime import datetime, timezone
from unittest.mock import MagicMock, patch
from uuid import uuid4
from app.services.poll_service import get_polls_for_posts, get_results
from app.services.post_service import _get_user_interactions

def test_get_user_interactions_with_none_user_skips_db():
    db = MagicMock()
    post_id = uuid4()
    result = _get_user_interactions(db, None, [post_id])
    assert result == {post_id: (False, False)}
    db.query.assert_not_called()

def test_get_polls_for_posts_with_none_user_and_no_polls():
    db = MagicMock()
    db.query.return_value.filter.return_value.all.return_value = []
    post_id = uuid4()
    assert get_polls_for_posts(db, [post_id], None) == {}

def test_get_results_with_none_user_returns_no_vote():
    poll_id = uuid4()
    db = MagicMock()
    mock_poll = MagicMock()
    mock_poll.options = ["A", "B"]
    mock_poll.duration_days = 7
    mock_poll.created_at = datetime.now(timezone.utc)

    query_mock = MagicMock()
    query_mock.filter.return_value.group_by.return_value = []
    query_mock.filter.return_value.first.return_value = None
    db.query.return_value = query_mock

    with patch("app.services.poll_service.get_poll_by_id", return_value=mock_poll):
        _, _, user_vote, _, _ = get_results(db, poll_id, None)

    assert user_vote is None
    