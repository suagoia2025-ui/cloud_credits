from sqlalchemy import ForeignKey, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.domain.models.base import Base


class CreditProgram(Base):
    __tablename__ = "credit_programs"

    id: Mapped[str] = mapped_column(String(64), primary_key=True)
    provider_id: Mapped[str] = mapped_column(ForeignKey("providers.id"))
    name: Mapped[str] = mapped_column(String(255))
    type: Mapped[str] = mapped_column(String(32))
    credit_amount: Mapped[str] = mapped_column(String(255))
    eligibility: Mapped[str] = mapped_column(Text)
    official_url: Mapped[str] = mapped_column(String(512))

    provider: Mapped["Provider"] = relationship(back_populates="credit_programs")


from app.domain.models.provider import Provider  # noqa: E402
