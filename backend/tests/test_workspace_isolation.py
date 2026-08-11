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


def test_user_cannot_patch_another_users_credit_account(client: TestClient) -> None:
    user_a = str(uuid.uuid4())
    user_b = str(uuid.uuid4())
    external_id = f"iso-patch-{uuid.uuid4().hex[:8]}"

    create_resp = client.post(
        "/api/v1/credit-accounts",
        headers=_auth_header(user_a),
        json={
            "externalId": external_id,
            "provider": "aws",
            "label": "Patch Isolation",
            "balance": 500,
            "consumed": 0,
        },
    )
    assert create_resp.status_code == 201, create_resp.text

    patch_b = client.patch(
        f"/api/v1/credit-accounts/{external_id}",
        headers=_auth_header(user_b),
        json={"label": "Hacked"},
    )
    assert patch_b.status_code == 404

    patch_a = client.patch(
        f"/api/v1/credit-accounts/{external_id}",
        headers=_auth_header(user_a),
        json={"label": "Updated Label", "balance": 400},
    )
    assert patch_a.status_code == 200
    assert patch_a.json()["label"] == "Updated Label"
    assert patch_a.json()["balance"] == 400

    client.delete(f"/api/v1/credit-accounts/{external_id}", headers=_auth_header(user_a))


def test_user_cannot_delete_another_users_project(client: TestClient) -> None:
    user_a = str(uuid.uuid4())
    user_b = str(uuid.uuid4())
    external_id = f"iso-proj-{uuid.uuid4().hex[:8]}"

    create_resp = client.post(
        "/api/v1/projects",
        headers=_auth_header(user_a),
        json={
            "externalId": external_id,
            "name": "Isolation Project",
            "type": "lab",
            "providers": ["aws"],
            "monthlyEstimateUsd": 100,
        },
    )
    assert create_resp.status_code == 201, create_resp.text

    delete_b = client.delete(
        f"/api/v1/projects/{external_id}",
        headers=_auth_header(user_b),
    )
    assert delete_b.status_code == 404

    patch_b = client.patch(
        f"/api/v1/projects/{external_id}",
        headers=_auth_header(user_b),
        json={"name": "Stolen"},
    )
    assert patch_b.status_code == 404

    patch_a = client.patch(
        f"/api/v1/projects/{external_id}",
        headers=_auth_header(user_a),
        json={"name": "Renamed Project", "monthlyEstimateUsd": 75},
    )
    assert patch_a.status_code == 200
    assert patch_a.json()["name"] == "Renamed Project"

    delete_a = client.delete(
        f"/api/v1/projects/{external_id}",
        headers=_auth_header(user_a),
    )
    assert delete_a.status_code == 204


def test_user_cannot_read_or_mutate_another_users_challenges(client: TestClient) -> None:
    user_a = str(uuid.uuid4())
    user_b = str(uuid.uuid4())
    external_id = f"iso-chal-{uuid.uuid4().hex[:8]}"

    create_resp = client.post(
        "/api/v1/challenges",
        headers=_auth_header(user_a),
        json={
            "externalId": external_id,
            "title": "AWS Hackathon 2026",
            "provider": "aws",
            "category": "hackathon",
            "status": "applied",
        },
    )
    assert create_resp.status_code == 201, create_resp.text

    list_b = client.get("/api/v1/challenges", headers=_auth_header(user_b))
    assert list_b.status_code == 200
    ids_b = {c["id"] for c in list_b.json()}
    assert external_id not in ids_b

    patch_b = client.patch(
        f"/api/v1/challenges/{external_id}",
        headers=_auth_header(user_b),
        json={"status": "completed"},
    )
    assert patch_b.status_code == 404

    delete_b = client.delete(
        f"/api/v1/challenges/{external_id}",
        headers=_auth_header(user_b),
    )
    assert delete_b.status_code == 404

    list_a = client.get("/api/v1/challenges", headers=_auth_header(user_a))
    assert external_id in {c["id"] for c in list_a.json()}

    client.delete(f"/api/v1/challenges/{external_id}", headers=_auth_header(user_a))


def test_unauthenticated_dashboard_returns_401(client: TestClient) -> None:
    response = client.get("/api/v1/dashboard")
    assert response.status_code == 401


def test_user_cannot_see_or_mutate_another_users_billing_connection(
    client: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    from cryptography.fernet import Fernet

    monkeypatch.setattr(settings, "BILLING_ENCRYPTION_KEY", Fernet.generate_key().decode())

    user_a = str(uuid.uuid4())
    user_b = str(uuid.uuid4())

    put_a = client.put(
        "/api/v1/billing/connections/aws",
        headers=_auth_header(user_a),
        json={"accessKeyId": "AKIA_TEST", "secretAccessKey": "secret-test"},
    )
    assert put_a.status_code == 200, put_a.text

    list_b = client.get("/api/v1/billing/connections", headers=_auth_header(user_b))
    assert list_b.status_code == 200
    aws_b = next(item for item in list_b.json() if item["provider"] == "aws")
    assert aws_b["status"] == "disconnected"

    delete_b = client.delete(
        "/api/v1/billing/connections/aws",
        headers=_auth_header(user_b),
    )
    assert delete_b.status_code == 404

    list_a = client.get("/api/v1/billing/connections", headers=_auth_header(user_a))
    aws_a = next(item for item in list_a.json() if item["provider"] == "aws")
    assert aws_a["status"] == "connected"

    client.delete("/api/v1/billing/connections/aws", headers=_auth_header(user_a))

