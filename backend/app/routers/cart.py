from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.auth.dependencies import get_current_user
from app.models.user import User
from app.models.cart import CartItem
from app.schemas.order import CartItemOut, CartAddRequest, CartUpdateRequest

router = APIRouter(prefix="/cart", tags=["cart"])

@router.get("",response_model=list[CartItemOut])
def get_cart(
    current_user : User = Depends(get_current_user),
    db : Session = Depends(get_db),
):
    return db.query(CartItem).filter(CartItem.user_id == current_user.id).all()

@router.post("", response_model=CartItemOut, status_code=status.HTTP_201_CREATED)
def add_to_cart(
    body: CartAddRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    existing = (
        db.query(CartItem).filter(CartItem.user_id == current_user.id, CartItem.dish_id == body.dish_id).first()
    )
    
    if existing:
        existing.quantity += body.quantity
        db.commit()
        db.refresh(existing)
        return existing
        

    cart_item = CartItem(user_id = current_user.id ,  dish_id = body.dish_id , quantity = body.quantity)
    db.add(cart_item)
    db.commit()
    db.refresh(cart_item)
    return cart_item


@router.put("/{item_id}", response_model=CartItemOut)
def update_cart_item(
    item_id: int,
    body: CartUpdateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    item = (
        db.query(CartItem)
        .filter(CartItem.id == item_id, CartItem.user_id == current_user.id)
        .first()
    )
    if not item:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Cart item not found")

    if body.quantity <= 0:
        db.delete(item)
        db.commit()
        raise HTTPException(status_code=status.HTTP_204_NO_CONTENT)

    item.quantity = body.quantity
    db.commit()
    db.refresh(item)
    return item


@router.delete("/{item_id}", status_code=status.HTTP_204_NO_CONTENT)
def remove_cart_item(
    item_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    item = (
        db.query(CartItem)
        .filter(CartItem.id == item_id, CartItem.user_id == current_user.id)
        .first()
    )
    if not item:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Cart item not found")

    db.delete(item)
    db.commit()

