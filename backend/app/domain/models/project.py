from uuid import UUID

from sqlalchemy import ForeignKey, Numeric, String, Table, Column, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.domain.models.base import Base, TimestampMixin, UUIDMixin

project_providers = Table(
    "project_providers",
    Base.metadata,
    Column("project_id", ForeignKey("projects.id"), primary_key=True),
    Column("provider_id", ForeignKey("providers.id"), primary_key=True),
)


class Project(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "projects"
    __table_args__ = (
        UniqueConstraint("workspace_id", "external_id", name="uq_projects_workspace_external"),
    )

    external_id: Mapped[str] = mapped_column(String(64), index=True)
    workspace_id: Mapped[UUID] = mapped_column(ForeignKey("workspaces.id"), index=True)
    name: Mapped[str] = mapped_column(String(255))
    type: Mapped[str] = mapped_column(String(32))
    monthly_estimate_usd: Mapped[float] = mapped_column(Numeric(12, 2))

    workspace: Mapped["Workspace"] = relationship(back_populates="projects")
    providers: Mapped[list["Provider"]] = relationship(secondary=project_providers)


from app.domain.models.provider import Provider  # noqa: E402
from app.domain.models.workspace import Workspace  # noqa: E402
