import bcrypt
from datetime import datetime, timedelta, timezone
from jose import JWTError, jwt
from config import settings

def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode(), bcrypt.gensalt()).decode()

def verify_password(plain: str, hashed: str) -> bool:
    return bcrypt.checkpw(plain.encode(), hashed.encode())

def create_token(data:dict) -> str:
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + timedelta(minutes=settings.JWT_EXPIRES_MINUTES)
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, settings.JWT_SECRET, algorithm=settings.JWT_ALGORITHM)

def decode_token(token:str) -> dict | None:
    try:
        return jwt.decode(token,settings.JWT_SECRET,algorithms=[settings.JWT_ALGORITHM])
    except JWTError:
        return None

