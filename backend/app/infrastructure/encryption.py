"""Fernet encryption for billing credentials at rest."""

import json

from cryptography.fernet import Fernet, InvalidToken
from fastapi import HTTPException

from app.core.config import settings


def _fernet() -> Fernet:
    key = settings.BILLING_ENCRYPTION_KEY
    if not key:
        raise HTTPException(
            status_code=503,
            detail="Billing encryption not configured (BILLING_ENCRYPTION_KEY)",
        )
    return Fernet(key.encode() if isinstance(key, str) else key)


def encrypt_json(data: dict) -> str:
    return _fernet().encrypt(json.dumps(data).encode()).decode()


def decrypt_json(blob: str) -> dict:
    try:
        raw = _fernet().decrypt(blob.encode()).decode()
        return json.loads(raw)
    except (InvalidToken, json.JSONDecodeError) as exc:
        raise HTTPException(status_code=500, detail="Failed to decrypt billing credentials") from exc
