"""Migrate schema to v2.1: workspaces, workspace_id columns, RLS."""

from sqlalchemy import text

from app.domain.models.base import Base
from app.domain.models import Workspace  # noqa: F401 — register models
from app.infrastructure.database import SessionLocal, engine
from app.scripts.seed_reference import seed_reference

RLS_TABLES = ("credit_accounts", "projects", "security_checks")

RLS_SQL = """
ALTER TABLE {table} ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS workspace_isolation ON {table};
CREATE POLICY workspace_isolation ON {table}
  USING (
    workspace_id = NULLIF(current_setting('app.current_workspace_id', true), '')::uuid
  )
  WITH CHECK (
    workspace_id = NULLIF(current_setting('app.current_workspace_id', true), '')::uuid
  );
"""

ADD_WORKSPACE_COLUMN = """
ALTER TABLE {table} ADD COLUMN IF NOT EXISTS workspace_id UUID REFERENCES workspaces(id);
ALTER TABLE {table} ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT NOW();
ALTER TABLE {table} ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW();
"""

# v2 had global unique on external_id; v2.1 scopes by workspace
DROP_LEGACY_UNIQUE = """
ALTER TABLE credit_accounts DROP CONSTRAINT IF EXISTS credit_accounts_external_id_key;
ALTER TABLE projects DROP CONSTRAINT IF EXISTS projects_external_id_key;
DROP INDEX IF EXISTS ix_credit_accounts_external_id;
DROP INDEX IF EXISTS ix_projects_external_id;
CREATE UNIQUE INDEX IF NOT EXISTS uq_credit_accounts_workspace_external
  ON credit_accounts (workspace_id, external_id);
CREATE UNIQUE INDEX IF NOT EXISTS uq_projects_workspace_external
  ON projects (workspace_id, external_id);
"""

# v2 rows without workspace block v2.1 seed (global PK / unique on id)
CLEANUP_ORPHAN_ROWS = """
DELETE FROM project_providers
  WHERE project_id IN (SELECT id FROM projects WHERE workspace_id IS NULL);
DELETE FROM projects WHERE workspace_id IS NULL;
DELETE FROM credit_accounts WHERE workspace_id IS NULL;
DELETE FROM security_checks WHERE workspace_id IS NULL;
"""

FIX_SECURITY_CHECKS_PK = """
ALTER TABLE security_checks DROP CONSTRAINT IF EXISTS security_checks_pkey;
ALTER TABLE security_checks ALTER COLUMN workspace_id SET NOT NULL;
ALTER TABLE security_checks ADD PRIMARY KEY (id, workspace_id);
"""


def migrate() -> None:
    Base.metadata.create_all(bind=engine)

    with engine.begin() as conn:
        conn.execute(text(DROP_LEGACY_UNIQUE))
        for table in RLS_TABLES:
            conn.execute(text(ADD_WORKSPACE_COLUMN.format(table=table)))
        conn.execute(text(CLEANUP_ORPHAN_ROWS))
        # Only alter PK when table is empty or already composite
        row = conn.execute(
            text(
                "SELECT COUNT(*) FROM security_checks WHERE workspace_id IS NULL"
            )
        ).scalar()
        if row == 0:
            conn.execute(text(FIX_SECURITY_CHECKS_PK))
        for table in RLS_TABLES:
            conn.execute(text(RLS_SQL.format(table=table)))

    db = SessionLocal()
    try:
        seed_reference(db)
    finally:
        db.close()

    print("Migration v2.1 completed.")


if __name__ == "__main__":
    migrate()
