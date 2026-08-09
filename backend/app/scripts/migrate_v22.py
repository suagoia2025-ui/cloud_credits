"""Add challenges table and workspace RLS (v2.2)."""

from sqlalchemy import text

from app.domain.models import Challenge  # noqa: F401 — register model
from app.domain.models.base import Base
from app.infrastructure.database import engine

RLS_SQL = """
ALTER TABLE challenges ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS workspace_isolation ON challenges;
CREATE POLICY workspace_isolation ON challenges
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
    print("migrate_v22: challenges table + RLS applied")
