from sqlalchemy import String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.domain.models.base import Base


class Provider(Base):
    __tablename__ = "providers"

    id: Mapped[str] = mapped_column(String(32), primary_key=True)
    name: Mapped[str] = mapped_column(String(100))
    short_name: Mapped[str] = mapped_column(String(32))
    color: Mapped[str] = mapped_column(String(32))
    icon: Mapped[str] = mapped_column(String(32))

    credit_accounts: Mapped[list["CreditAccount"]] = relationship(back_populates="provider")
    credit_programs: Mapped[list["CreditProgram"]] = relationship(back_populates="provider")
    challenges: Mapped[list["Challenge"]] = relationship(back_populates="provider")
    billing_connections: Mapped[list["BillingConnection"]] = relationship(
        back_populates="provider"
    )


from app.domain.models.billing_connection import BillingConnection  # noqa: E402
from app.domain.models.credit_account import CreditAccount  # noqa: E402
from app.domain.models.credit_program import CreditProgram  # noqa: E402
from app.domain.models.challenge import Challenge  # noqa: E402
