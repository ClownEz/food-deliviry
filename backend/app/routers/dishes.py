from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.dish import Category, Dish
from app.schemas.dish import CategoryOut, DishOut, DishCreate, DishUpdate
from app.auth.dependencies import get_admin_user
from app.models.user import User

router = APIRouter(prefix="/dishes", tags=["dishes"])


@router.get("/categories", response_model=list[CategoryOut])
def get_categories(db: Session = Depends(get_db)):
    return db.query(Category).all()

@router.get("", response_model=list[DishOut])
def get_dishes(category_id: int | None = None, db: Session = Depends(get_db)):
    d = db.query(Dish)
    if category_id is not None:
        d = d.filter(Dish.category_id == category_id)
    return d.all()

@router.post("", response_model=DishOut, status_code=status.HTTP_201_CREATED)
def create_dish(body:DishCreate,db: Session = Depends(get_db) , admin : User = Depends(get_admin_user)):
    dish = Dish(**body.model_dump())
    db.add(dish)
    db.commit()
    db.refresh(dish)
    return dish

@router.put("/{dish_id}", response_model=DishOut)
def update_dish(dish_id: int, body: DishUpdate, db: Session = Depends(get_db), admin: User = Depends(get_admin_user)):
    dish = db.query(Dish).filter(Dish.id == dish_id).first()
    if not dish:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Dish not found")
    for key, value in body.model_dump(exclude_unset=True).items():
        setattr(dish, key, value)
    db.commit()
    db.refresh(dish)
    return dish

@router.delete("/{dish_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_dish(dish_id: int, db: Session = Depends(get_db), admin: User = Depends(get_admin_user)):
    dish = db.query(Dish).filter(Dish.id == dish_id).first()
    if not dish:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Dish not found")
    db.delete(dish)
    db.commit()
    
