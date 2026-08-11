from uuid import UUID

from sqlalchemy import String, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.domain.models.base import Base, TimestampMixin, UUIDMixin


class Workspace(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "workspaces"
    __table_args__ = (UniqueConstraint("owner_user_id", name="uq_workspaces_owner_user_id"),)

    owner_user_id: Mapped[str] = mapped_column(String(128), index=True)
    name: Mapped[str] = mapped_column(String(255), default="My Workspace")

    credit_accounts: Mapped[list["CreditAccount"]] = relationship(back_populates="workspace")
    projects: Mapped[list["Project"]] = relationship(back_populates="workspace")
    security_checks: Mapped[list["SecurityCheck"]] = relationship(back_populates="workspace")
    challenges: Mapped[list["Challenge"]] = relationship(back_populates="workspace")
    billing_connections: Mapped[list["BillingConnection"]] = relationship(
        back_populates="workspace"
    )


from app.domain.models.billing_connection import BillingConnection  # noqa: E402
from app.domain.models.credit_account import CreditAccount  # noqa: E402
from app.domain.models.challenge import Challenge  # noqa: E402
from app.domain.models.project import Project  # noqa: E402
from app.domain.models.security_check import SecurityCheck  # noqa: E402
