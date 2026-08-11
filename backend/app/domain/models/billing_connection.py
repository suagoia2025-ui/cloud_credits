from datetime import datetime
from uuid import UUID

from sqlalchemy import DateTime, ForeignKey, String, Text, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.domain.models.base import Base, TimestampMixin, UUIDMixin


class BillingConnection(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "billing_connections"
    __table_args__ = (
        UniqueConstraint("workspace_id", "provider_id", name="uq_billing_connections_workspace_provider"),
    )

    workspace_id: Mapped[UUID] = mapped_column(ForeignKey("workspaces.id"), index=True)
    provider_id: Mapped[str] = mapped_column(ForeignKey("providers.id"))
    credential_blob: Mapped[str] = mapped_column(Text)
    status: Mapped[str] = mapped_column(String(32), default="connected")
    last_error: Mapped[str | None] = mapped_column(Text, nullable=True)
    last_synced_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)

    workspace: Mapped["Workspace"] = relationship(back_populates="billing_connections")
    provider: Mapped["Provider"] = relationship(back_populates="billing_connections")


from app.domain.models.provider import Provider  # noqa: E402
from app.domain.models.workspace import Workspace  # noqa: E402
