"""Add billing_connections table, credit_accounts.last_synced_at, and RLS (v2.3)."""

from sqlalchemy import text

from app.domain.models import BillingConnection  # noqa: F401 — register model
from app.domain.models.base import Base
from app.infrastructure.database import engine

RLS_SQL = """
ALTER TABLE credit_accounts
  ADD COLUMN IF NOT EXISTS last_synced_at TIMESTAMPTZ;

ALTER TABLE billing_connections ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS workspace_isolation ON billing_connections;
CREATE POLICY workspace_isolation ON billing_connections
  USING (
    workspace_id = NULLIF(current_setting('app.current_workspace_id', true), '')::uuid
  )
  WITH CHECK (
    workspace_id = NULLIF(current_setting('app.current_workspace_id', true), '')::uuid
  );
"""


def migrate() -> None:
    Base.metadata.create_all(bind=engine)
    with engine.begin() as conn:
        conn.execute(text(RLS_SQL))


if __name__ == "__main__":
    migrate()
    print("migrate_v23: billing_connections + last_synced_at + RLS applied")
