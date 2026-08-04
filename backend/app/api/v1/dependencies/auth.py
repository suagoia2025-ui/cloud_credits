from uuid import UUID

from fastapi import Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.security import AuthUser, get_current_user
from app.domain.models import Workspace
from app.infrastructure.database import get_db, set_workspace_context


def get_workspace(
    user: AuthUser = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> Workspace:
    workspace = db.query(Workspace).filter_by(owner_user_id=user.user_id).first()
    if workspace is None:
        workspace = Workspace(owner_user_id=user.user_id, name="My Workspace")
        db.add(workspace)
        db.commit()
        db.refresh(workspace)
    return workspace


def get_authenticated_db(
    workspace: Workspace = Depends(get_workspace),
    db: Session = Depends(get_db),
) -> Session:
    set_workspace_context(db, workspace.id)
    return db


def get_workspace_id(workspace: Workspace = Depends(get_workspace)) -> UUID:
    return workspace.id
