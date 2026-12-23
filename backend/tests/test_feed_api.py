"""HTTP-level tests for the public feed endpoint."""

from datetime import datetime, timezone
from unittest.mock import MagicMock, patch
from uuid import uuid4
from fastapi import FastAPI
from fastapi.testclient import TestClient
from app.api.feed import router
from app.database import get_db
from app.middleware.auth import get_optional_user
from app.services.post_service import _get_user_interactions

def _client() -> TestClient:
    app = FastAPI()
    app.include_router(router, prefix="/api/v1")
    app.dependency_overrides[get_db] = lambda: MagicMock()
    app.dependency_overrides[get_optional_user] = lambda: None
    return TestClient(app)

def test_feed_allows_anonymous_requests():
    with patch("app.api.feed.get_feed", return_value=([], 0)):
        response = _client().get("/api/v1/feed")
    assert response.status_code == 200
    body = response.json()
    assert body["data"] == []
    assert body["pagination"]["total"] == 0


def test_anonymous_feed_with_posts_uses_guest_interactions():
    post_id = uuid4()
    author_id = uuid4()
    post = MagicMock()
    post.id = post_id
    post.original_post_id = None
    post.repost_type = None
    post.content = "Hello"
    post.media_urls = None
    post.gif_url = None
    post.created_at = datetime.now(timezone.utc)

    author = MagicMock()
    author.id = author_id
    author.username = "alice"
    author.display_name = "Alice"
    author.profile_picture_url = None
    author.is_admin = False

    db = MagicMock()

    with (
        patch("app.api.feed.get_feed", return_value=([(post, author)], 1)),
        patch("app.api.feed._get_stats_for_posts", return_value={post_id: (1, 2, 3)}),
        patch("app.api.feed._get_user_interactions", wraps=_get_user_interactions) as interactions,
        patch("app.api.feed.get_post_tickers", return_value=[]),
        patch("app.api.feed.get_polls_for_posts", return_value={}),
        patch("app.api.feed.load_subscription_plan_map", return_value={}),
        patch("app.api.feed._build_original_post_response", return_value=None),
    ):
        app = FastAPI()
        app.include_router(router, prefix="/api/v1")
        app.dependency_overrides[get_db] = lambda: db
        app.dependency_overrides[get_optional_user] = lambda: None
        response = TestClient(app).get("/api/v1/feed")

    assert response.status_code == 200
    body = response.json()
    assert len(body["data"]) == 1
    assert body["data"][0]["user_interactions"] == {"liked": False, "reposted": False}
    interactions.assert_called_once()
    assert interactions.call_args[0][1] is None