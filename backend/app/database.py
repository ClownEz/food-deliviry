from sqlalchemy import create_engine, text
from sqlalchemy.orm import sessionmaker, DeclarativeBase

from config import settings

engine = create_engine(settings.DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


class Base(DeclarativeBase):
    pass


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def create_tables():
    from app.models import user, dish, cart, order
    from app.models.order import PromoCode
    Base.metadata.create_all(bind=engine)

    migrations = [
        "ALTER TABLE users ADD COLUMN bonus_balance DECIMAL(10,2) NOT NULL DEFAULT 0",
        "ALTER TABLE orders ADD COLUMN delivery_fee DECIMAL(10,2) NOT NULL DEFAULT 0",
        "ALTER TABLE orders ADD COLUMN distance_km DECIMAL(10,2) NOT NULL DEFAULT 0",
        "ALTER TABLE orders ADD COLUMN bonus_earned DECIMAL(10,2) NOT NULL DEFAULT 0",
        "ALTER TABLE orders ADD COLUMN bonus_used DECIMAL(10,2) NOT NULL DEFAULT 0",
        "ALTER TABLE orders ADD COLUMN promo_code_id INT NULL",
        "ALTER TABLE orders ADD COLUMN promo_discount INT NOT NULL DEFAULT 0",
    ]
    with engine.begin() as conn:
        for stmt in migrations:
            try:
                conn.execute(text(stmt))
            except Exception:
                pass
