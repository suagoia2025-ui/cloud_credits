"""Pytest configuration for FastAPI integration tests."""

from __future__ import annotations

import os

# Must be set before app modules load Settings.
os.environ.setdefault("AUTH_ENABLED", "true")
os.environ.setdefault("SUPABASE_JWT_SECRET", "integration-test-jwt-secret")
os.environ.setdefault(
    "DATABASE_URL",
    "postgresql://cloud:cloud@localhost:5433/cloud_credits",
)
