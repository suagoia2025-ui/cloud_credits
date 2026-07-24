from datetime import date
from uuid import UUID, uuid4

from sqlalchemy import Date, ForeignKey, Numeric, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.domain.models.base import Base


class CreditAccount(Base):
    __tablename__ = "credit_accounts"

    id: Mapped[UUID] = mapped_column(primary_key=True, default=uuid4)
    external_id: Mapped[str] = mapped_column(String(64), unique=True, index=True)
    provider_id: Mapped[str] = mapped_column(ForeignKey("providers.id"))
    label: Mapped[str] = mapped_column(String(255))
    balance: Mapped[float] = mapped_column(Numeric(12, 2))
    consumed: Mapped[float] = mapped_column(Numeric(12, 2))
    currency: Mapped[str] = mapped_column(String(3), default="USD")
    expires_at: Mapped[date | None] = mapped_column(Date, nullable=True)
    warning_threshold: Mapped[int] = mapped_column(default=70)
    critical_threshold: Mapped[int] = mapped_column(default=90)

    provider: Mapped["Provider"] = relationship(back_populates="credit_accounts")


from app.domain.models.provider import Provider  # noqa: E402
