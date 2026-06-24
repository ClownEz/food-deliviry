from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.auth.dependencies import get_admin_user
from app.models.user import User
from app.models.order import Order, OrderItem, OrderMessage, PromoCode
from app.schemas.order import OrderOut, OrderMessageCreate, OrderMessageOut, OrderStatus, PromoCodeCreate, PromoCodeOut

router = APIRouter(prefix="/admin", tags=["admin"])


@router.get("/orders", response_model=list[OrderOut])
def get_all_orders(
    status: str | None = None,
    skip: int = 0,
    limit: int = 20,
    current_user: User = Depends(get_admin_user),
    db: Session = Depends(get_db),
):
    query = db.query(Order)
    if status:
        query = query.filter(Order.status == status)
    return query.order_by(Order.created_at.desc()).offset(skip).limit(limit).all()


@router.patch("/orders/{order_id}/status", response_model=OrderOut)
def update_status(order_id: int, body: OrderStatus, current_user: User = Depends(get_admin_user), db: Session = Depends(get_db)):
    order = db.query(Order).filter(Order.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="order is not found")
    order.status = body.status
    db.commit()
    db.refresh(order)
    return order


@router.post("/orders/{order_id}/message")
def create_message():
    return None


@router.get("/promo-codes", response_model=list[PromoCodeOut])
def get_promo_codes(
    current_user: User = Depends(get_admin_user),
    db: Session = Depends(get_db),
):
    return db.query(PromoCode).order_by(PromoCode.created_at.desc()).all()


@router.post("/promo-codes", response_model=PromoCodeOut, status_code=status.HTTP_201_CREATED)
def create_promo_code(
    body: PromoCodeCreate,
    current_user: User = Depends(get_admin_user),
    db: Session = Depends(get_db),
):
    existing = db.query(PromoCode).filter(PromoCode.code == body.code).first()
    if existing:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Promo code already exists")
    promo = PromoCode(
        code=body.code,
        discount_percent=body.discount_percent,
        max_uses=body.max_uses,
    )
    db.add(promo)
    db.commit()
    db.refresh(promo)
    return promo


@router.patch("/promo-codes/{promo_id}/toggle", response_model=PromoCodeOut)
def toggle_promo_code(
    promo_id: int,
    current_user: User = Depends(get_admin_user),
    db: Session = Depends(get_db),
):
    promo = db.query(PromoCode).filter(PromoCode.id == promo_id).first()
    if not promo:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Promo code not found")
    promo.is_active = not promo.is_active
    db.commit()
    db.refresh(promo)
    return promo


@router.delete("/promo-codes/{promo_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_promo_code(
    promo_id: int,
    current_user: User = Depends(get_admin_user),
    db: Session = Depends(get_db),
):
    promo = db.query(PromoCode).filter(PromoCode.id == promo_id).first()
    if not promo:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Promo code not found")
    db.delete(promo)
    db.commit()
    

    

