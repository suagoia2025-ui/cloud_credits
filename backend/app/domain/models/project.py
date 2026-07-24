from uuid import UUID, uuid4

from sqlalchemy import ForeignKey, Numeric, String, Table, Column
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.domain.models.base import Base

project_providers = Table(
    "project_providers",
    Base.metadata,
    Column("project_id", ForeignKey("projects.id"), primary_key=True),
    Column("provider_id", ForeignKey("providers.id"), primary_key=True),
)


class Project(Base):
    __tablename__ = "projects"

    id: Mapped[UUID] = mapped_column(primary_key=True, default=uuid4)
    external_id: Mapped[str] = mapped_column(String(64), unique=True, index=True)
    name: Mapped[str] = mapped_column(String(255))
    type: Mapped[str] = mapped_column(String(32))
    monthly_estimate_usd: Mapped[float] = mapped_column(Numeric(12, 2))

    providers: Mapped[list["Provider"]] = relationship(secondary=project_providers)


from app.domain.models.provider import Provider  # noqa: E402
