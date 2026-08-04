from collections.abc import Generator
from uuid import UUID

from sqlalchemy import create_engine, text
from sqlalchemy.orm import Session, sessionmaker

from app.core.config import settings

engine = create_engine(settings.DATABASE_URL, pool_pre_ping=True)
SessionLocal = sessionmaker(bind=engine, autocommit=False, autoflush=False)


def set_workspace_context(db: Session, workspace_id: UUID) -> None:
    db.execute(
        text("SELECT set_config('app.current_workspace_id', :wid, true)"),
        {"wid": str(workspace_id)},
    )


def get_db() -> Generator[Session, None, None]:
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def get_db_for_workspace(workspace_id: UUID) -> Generator[Session, None, None]:
    db = SessionLocal()
    try:
        set_workspace_context(db, workspace_id)
        yield db
    finally:
        db.close()
