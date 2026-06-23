from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.auth.dependencies import get_admin_user
from app.models.user import User
from app.models.order import Order, OrderItem, OrderMessage
from app.schemas.order import OrderOut, OrderMessageCreate, OrderMessageOut,OrderStatus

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

@router.patch("/orders/{order_id}/status" , response_model=OrderOut)
def update_status(order_id : int,body : OrderStatus, current_user : User = Depends(get_admin_user) , db : Session = Depends(get_db)):
    order = db.query(Order).filter(Order.id == order_id).first()
    if not order : 
        raise HTTPException(status_code=404 , detail="order is not found")
    order.status = body.status
    db.commit()
    db.refresh(order)
    return order
@router.post("/orders/{order_id}/message")
def create_message():
    return None
    

    

