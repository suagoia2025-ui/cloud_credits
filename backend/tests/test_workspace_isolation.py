"""Integration tests for workspace isolation between authenticated users."""

from __future__ import annotations

import uuid
from datetime import datetime, timedelta, timezone

import jwt
import pytest
from fastapi.testclient import TestClient
from sqlalchemy import text

from app.core.config import settings
from app.infrastructure.database import engine
from app.main import app


def _make_token(user_id: str) -> str:
    payload = {
        "sub": user_id,
        "aud": "authenticated",
        "exp": datetime.now(timezone.utc) + timedelta(hours=1),
    }
    return jwt.encode(payload, settings.SUPABASE_JWT_SECRET, algorithm="HS256")


def _auth_header(user_id: str) -> dict[str, str]:
    return {"Authorization": f"Bearer {_make_token(user_id)}"}


@pytest.fixture(scope="module")
def client() -> TestClient:
    if not settings.auth_required:
        pytest.skip("Auth must be enabled for isolation tests")
    try:
        with engine.connect() as conn:
            conn.execute(text("SELECT 1"))
    except Exception as exc:
        pytest.skip(f"PostgreSQL not available: {exc}")
    return TestClient(app)


def test_two_users_cannot_read_each_others_credit_accounts(client: TestClient) -> None:
    user_a = str(uuid.uuid4())
    user_b = str(uuid.uuid4())
    external_id = f"iso-test-{uuid.uuid4().hex[:8]}"

    create_resp = client.post(
        "/api/v1/credit-accounts",
        headers=_auth_header(user_a),
        json={
            "externalId": external_id,
            "provider": "aws",
            "label": "Isolation Test Account",
            "balance": 999,
            "consumed": 0,
        },
    )
    assert create_resp.status_code == 201, create_resp.text
    assert create_resp.json()["id"] == external_id

    dashboard_a = client.get("/api/v1/dashboard", headers=_auth_header(user_a))
    assert dashboard_a.status_code == 200
    ids_a = {a["id"] for a in dashboard_a.json()["creditAccounts"]}
    assert external_id in ids_a

    dashboard_b = client.get("/api/v1/dashboard", headers=_auth_header(user_b))
    assert dashboard_b.status_code == 200
    ids_b = {a["id"] for a in dashboard_b.json()["creditAccounts"]}
    assert external_id not in ids_b

    delete_resp = client.delete(
        f"/api/v1/credit-accounts/{external_id}",
        headers=_auth_header(user_a),
    )
    assert delete_resp.status_code == 204


def test_unauthenticated_dashboard_returns_401(client: TestClient) -> None:
    response = client.get("/api/v1/dashboard")
    assert response.status_code == 401
