from __future__ import annotations

from datetime import datetime
from typing import Any
from pydantic import BaseModel


class CategoryOut(BaseModel):
    id: int
    name: str

    model_config = {"from_attributes": True}


class DishCreate(BaseModel):
    name: str
    description: str
    price: float
    weight: str
    image: str
    category_id: int
    spicy: bool | None = None
    vegetarian: bool | None = None
    tags: list[str] | None = None


class DishUpdate(BaseModel):
    name: str | None = None
    description: str | None = None
    price: float | None = None
    weight: str | None = None
    image: str | None = None
    category_id: int | None = None
    spicy: bool | None = None
    vegetarian: bool | None = None
    tags: list[str] | None = None


class DishOut(BaseModel):
    id: int
    name: str
    description: str
    price: float
    weight: str
    image: str
    category_id: int
    spicy: bool | None = None
    vegetarian: bool | None = None
    tags: Any = None
    created_at: datetime
    category: CategoryOut | None = None

    model_config = {"from_attributes": True}