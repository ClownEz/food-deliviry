from __future__ import annotations
from datetime import datetime
from typing import TYPE_CHECKING

from sqlalchemy import Text, String, DateTime, DECIMAL, func, ForeignKey, Integer, Boolean
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.database import Base

if TYPE_CHECKING:
    from app.models.user import User
    from app.models.dish import Dish


class PromoCode(Base):
    __tablename__ = "promo_codes"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    code: Mapped[str] = mapped_column(String(50), unique=True, index=True)
    discount_percent: Mapped[int] = mapped_column(Integer, default=0)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    max_uses: Mapped[int] = mapped_column(Integer, default=0)
    current_uses: Mapped[int] = mapped_column(Integer, default=0)
    created_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())


class Order(Base):
    __tablename__ = "orders"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    user_id: Mapped[int] = mapped_column(Integer, ForeignKey("users.id"))
    status: Mapped[str] = mapped_column(String(20), default="pending")
    total: Mapped[float] = mapped_column(DECIMAL(10, 2))
    delivery_address: Mapped[str] = mapped_column(Text)
    delivery_fee: Mapped[float] = mapped_column(DECIMAL(10, 2), default=0)
    distance_km: Mapped[float] = mapped_column(DECIMAL(10, 2), default=0)
    bonus_earned: Mapped[float] = mapped_column(DECIMAL(10, 2), default=0)
    bonus_used: Mapped[float] = mapped_column(DECIMAL(10, 2), default=0)
    promo_code_id: Mapped[int | None] = mapped_column(Integer, ForeignKey("promo_codes.id"), nullable=True)
    promo_discount: Mapped[int] = mapped_column(Integer, default=0)
    created_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())
    phone : Mapped[str] = mapped_column(String(20) )
    payment_method : Mapped[str] = mapped_column(String(20))
    comment : Mapped[str | None] = mapped_column(Text,nullable=True)

    user: Mapped["User"] = relationship(back_populates="orders")
    items: Mapped[list["OrderItem"]] = relationship(back_populates="order")
    promo_code: Mapped["PromoCode | None"] = relationship()


class OrderItem(Base):
    __tablename__ = "order_items"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    order_id: Mapped[int] = mapped_column(Integer, ForeignKey("orders.id"))
    dish_id: Mapped[int] = mapped_column(Integer, ForeignKey("dishes.id"))
    quantity: Mapped[int] = mapped_column(Integer, default=1)
    price: Mapped[float] = mapped_column(DECIMAL(10, 2))

    order: Mapped["Order"] = relationship(back_populates="items")
    dish: Mapped["Dish"] = relationship(back_populates="order_items")


class OrderMessage(Base):
    __tablename__ = "order_messages"

    id : Mapped[int] = mapped_column(primary_key=True,autoincrement=True)
    order_id : Mapped[int] = mapped_column(Integer,ForeignKey("orders.id"))
    user_id : Mapped[int] = mapped_column(Integer,ForeignKey("users.id"))
    message : Mapped[Text] = mapped_column(Text)
    created_at : Mapped[DateTime] = mapped_column(DateTime,server_default=func.now())