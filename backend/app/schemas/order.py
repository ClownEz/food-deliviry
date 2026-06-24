from __future__ import annotations

from datetime import datetime
from pydantic import BaseModel

from app.schemas.dish import DishOut


class CartItemOut(BaseModel):
    id: int
    dish_id: int
    quantity: int
    dish: DishOut | None = None

    model_config = {"from_attributes": True}


class CartAddRequest(BaseModel):
    dish_id: int
    quantity: int = 1


class CartUpdateRequest(BaseModel):
    quantity: int


class OrderItemOut(BaseModel):
    id: int
    dish_id: int
    quantity: int
    price: float
    dish: DishOut | None = None

    model_config = {"from_attributes": True}


class OrderCreate(BaseModel):
    delivery_address: str
    phone: str
    payment_method: str
    comment: str | None = None
    latitude: float
    longitude: float
    promo_code: str | None = None
    bonus_use: float = 0


class OrderOut(BaseModel):
    id: int
    user_id: int
    status: str
    total: float
    delivery_address: str
    delivery_fee: float = 0
    distance_km: float = 0
    bonus_earned: float = 0
    bonus_used: float = 0
    promo_discount: int = 0
    phone: str
    payment_method: str
    comment: str | None = None
    created_at: datetime
    items: list[OrderItemOut]

    model_config = {"from_attributes": True}


class OrderMessageCreate(BaseModel):
    message : str

class OrderMessageOut(BaseModel):
    id : int
    user_id : int
    order_id : int
    message : str
    created_at : datetime

    model_config = {"from_attributes": True}


class OrderStatus(BaseModel):
    status : str


class PromoCodeValidate(BaseModel):
    code: str


class PromoCodeCreate(BaseModel):
    code: str
    discount_percent: int
    max_uses: int = 0


class PromoCodeOut(BaseModel):
    id: int
    code: str
    discount_percent: int
    is_active: bool
    max_uses: int = 0
    current_uses: int = 0
    created_at: datetime

    model_config = {"from_attributes": True}