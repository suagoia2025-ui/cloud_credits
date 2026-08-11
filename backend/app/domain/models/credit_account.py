from datetime import date, datetime
from uuid import UUID, uuid4

from sqlalchemy import Date, DateTime, ForeignKey, Numeric, String, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.domain.models.base import Base, TimestampMixin, UUIDMixin


class CreditAccount(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "credit_accounts"
    __table_args__ = (
        UniqueConstraint("workspace_id", "external_id", name="uq_credit_accounts_workspace_external"),
    )

    external_id: Mapped[str] = mapped_column(String(64), index=True)
    workspace_id: Mapped[UUID] = mapped_column(ForeignKey("workspaces.id"), index=True)
    provider_id: Mapped[str] = mapped_column(ForeignKey("providers.id"))
    label: Mapped[str] = mapped_column(String(255))
    balance: Mapped[float] = mapped_column(Numeric(12, 2))
    consumed: Mapped[float] = mapped_column(Numeric(12, 2))
    currency: Mapped[str] = mapped_column(String(3), default="USD")
    expires_at: Mapped[date | None] = mapped_column(Date, nullable=True)
    warning_threshold: Mapped[int] = mapped_column(default=70)
    critical_threshold: Mapped[int] = mapped_column(default=90)
    last_synced_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)

    workspace: Mapped["Workspace"] = relationship(back_populates="credit_accounts")
    provider: Mapped["Provider"] = relationship(back_populates="credit_accounts")


from app.domain.models.provider import Provider  # noqa: E402
from app.domain.models.workspace import Workspace  # noqa: E402
