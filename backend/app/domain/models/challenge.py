from datetime import date
from uuid import UUID

from sqlalchemy import Date, ForeignKey, String, Text, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.domain.models.base import Base, TimestampMixin, UUIDMixin


class Challenge(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "challenges"
    __table_args__ = (
        UniqueConstraint("workspace_id", "external_id", name="uq_challenges_workspace_external"),
    )

    external_id: Mapped[str] = mapped_column(String(64), index=True)
    workspace_id: Mapped[UUID] = mapped_column(ForeignKey("workspaces.id"), index=True)
    provider_id: Mapped[str] = mapped_column(ForeignKey("providers.id"))
    title: Mapped[str] = mapped_column(String(255))
    category: Mapped[str] = mapped_column(String(32))
    status: Mapped[str] = mapped_column(String(32), default="interested")
    deadline: Mapped[date | None] = mapped_column(Date, nullable=True)
    official_url: Mapped[str | None] = mapped_column(String(512), nullable=True)
    notes: Mapped[str | None] = mapped_column(Text, nullable=True)
    program_id: Mapped[str | None] = mapped_column(String(64), nullable=True)

    workspace: Mapped["Workspace"] = relationship(back_populates="challenges")
    provider: Mapped["Provider"] = relationship(back_populates="challenges")


from app.domain.models.provider import Provider  # noqa: E402
from app.domain.models.workspace import Workspace  # noqa: E402
