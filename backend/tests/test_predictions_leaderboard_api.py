"""HTTP-level tests for public prediction leaderboard."""

from unittest.mock import MagicMock, patch
from fastapi import FastAPI
from fastapi.testclient import TestClient
from app.api import predictions
from app.database import get_db
from app.middleware.auth import get_optional_user

def _client() -> TestClient:
    app = FastAPI()
    app.include_router(predictions.router, prefix="/api/v1")
    app.dependency_overrides[get_db] = lambda: MagicMock()
    app.dependency_overrides[get_optional_user] = lambda: None
    return TestClient(app)

def test_leaderboard_allows_anonymous_requests():
    with (
        patch(
            "app.api.predictions.list_prediction_leaderboard",
            return_value=([], 0),
        ),
        patch("app.api.predictions.load_leaderboard_users", return_value={}),
        patch("app.api.predictions.plan_ids_for_leaderboard", return_value={}),
    ):
        response = _client().get("/api/v1/predictions/leaderboard")
    assert response.status_code == 200
    assert response.json()["data"] == []
    