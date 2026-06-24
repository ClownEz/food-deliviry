import math
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.auth.dependencies import get_current_user
from app.models.user import User
from app.models.cart import CartItem
from app.models.order import Order, OrderItem, PromoCode
from app.schemas.order import OrderCreate, OrderOut, PromoCodeValidate, PromoCodeOut

router = APIRouter(prefix="/orders", tags=["orders"])

VITEBSK_LAT = 55.1904
VITEBSK_LON = 30.2049
FREE_DELIVERY_KM = 3
PRICE_PER_KM = 3
MAX_DELIVERY_KM = 60
BONUS_PERCENT = 10


def haversine_km(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    R = 6371
    dlat = math.radians(lat2 - lat1)
    dlon = math.radians(lon2 - lon1)
    a = math.sin(dlat / 2) ** 2 + math.cos(math.radians(lat1)) * math.cos(math.radians(lat2)) * math.sin(dlon / 2) ** 2
    c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))
    return R * c


@router.post("/promo/validate", response_model=PromoCodeOut)
def validate_promo(
    body: PromoCodeValidate,
    db: Session = Depends(get_db),
):
    promo = (
        db.query(PromoCode)
        .filter(
            PromoCode.code == body.code,
            PromoCode.is_active == True,
        )
        .first()
    )
    if not promo:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Invalid promo code")
    if promo.max_uses > 0 and promo.current_uses >= promo.max_uses:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Promo code has expired")
    return promo


@router.post("", response_model=OrderOut, status_code=status.HTTP_201_CREATED)
def create_order(
    body: OrderCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    cart_items = (
        db.query(CartItem)
        .filter(CartItem.user_id == current_user.id)
        .all()
    )
    if not cart_items:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Cart is empty")

    distance = haversine_km(VITEBSK_LAT, VITEBSK_LON, body.latitude, body.longitude)
    if distance > MAX_DELIVERY_KM:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Delivery radius is limited to {MAX_DELIVERY_KM} km. Your distance is {distance:.1f} km",
        )

    delivery_fee = max(0, (distance - FREE_DELIVERY_KM)) * PRICE_PER_KM

    subtotal = sum(item.dish.price * item.quantity for item in cart_items)

    promo_code = None
    promo_discount = 0
    if body.promo_code:
        promo_code = (
            db.query(PromoCode)
            .filter(
                PromoCode.code == body.promo_code,
                PromoCode.is_active == True,
            )
            .first()
        )
        if not promo_code:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid promo code")
        if promo_code.max_uses > 0 and promo_code.current_uses >= promo_code.max_uses:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Promo code has expired")
        promo_discount = promo_code.discount_percent

    discount_amount = round(subtotal * promo_discount / 100, 2)
    bonus_use = 0
    if body.bonus_use > 0:
        if promo_discount > 0:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Cannot use bonuses with a promo code")
        max_bonus = subtotal - discount_amount
        bonus_use = min(body.bonus_use, current_user.bonus_balance, max_bonus)
        bonus_use = round(bonus_use, 2)

    total = subtotal - discount_amount - bonus_use + delivery_fee

    bonus_earned = 0
    if promo_discount == 0:
        bonus_earned = round(subtotal * BONUS_PERCENT / 100, 2)

    order = Order(
        user_id=current_user.id,
        status="pending",
        total=total,
        delivery_address=body.delivery_address,
        delivery_fee=delivery_fee,
        distance_km=round(distance, 2),
        bonus_earned=bonus_earned,
        bonus_used=bonus_use,
        promo_code_id=promo_code.id if promo_code else None,
        promo_discount=promo_discount,
        phone=body.phone,
        payment_method=body.payment_method,
        comment=body.comment,
    )
    db.add(order)
    db.flush()

    for cart_item in cart_items:
        order_item = OrderItem(
            order_id=order.id,
            dish_id=cart_item.dish_id,
            quantity=cart_item.quantity,
            price=cart_item.dish.price,
        )
        db.add(order_item)

    for cart_item in cart_items:
        db.delete(cart_item)

    current_user.bonus_balance = round(current_user.bonus_balance - bonus_use + bonus_earned, 2)
    if promo_code:
        promo_code.current_uses += 1

    db.commit()
    db.refresh(order)
    return order


@router.get("", response_model=list[OrderOut])
def get_orders(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return (
        db.query(Order)
        .filter(Order.user_id == current_user.id)
        .order_by(Order.created_at.desc())
        .all()
    )


@router.get("/{order_id}", response_model=OrderOut)
def get_order(
    order_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    order = (
        db.query(Order)
        .filter(Order.id == order_id, Order.user_id == current_user.id)
        .first()
    )
    if not order:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Order not found")
    return order
