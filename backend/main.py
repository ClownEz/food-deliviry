from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

from app.database import create_tables, SessionLocal
from app.routers import auth, dishes, cart, orders, admin
from app.models.user import User
from app.models.order import PromoCode
from app.auth.utils import hash_password


@asynccontextmanager
async def lifespan(app: FastAPI):
    create_tables()
    db: Session = SessionLocal()
    admin_exists = db.query(User).filter(User.role == 1).first()
    if not admin_exists:
        admin = User(
            name="Admin",
            email="admin@foodexpress.com",
            phone="+375291111111",
            address="Минск",
            password_hash=hash_password("admin123"),
            role=1,
        )
        db.add(admin)
        db.commit()
    db.close()
    yield


app = FastAPI(title="Food Delivery API", lifespan=lifespan)

app.include_router(auth.router)
app.include_router(dishes.router)
app.include_router(cart.router)
app.include_router(orders.router)
app.include_router(admin.router)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", reload=True)
