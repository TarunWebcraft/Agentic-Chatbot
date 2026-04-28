from __future__ import annotations

import json
import threading
import time
import uuid
from pathlib import Path
from typing import Optional

from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from jose import JWTError, jwt
from passlib.context import CryptContext

from config import settings
from schemas.auth import UserPublic
from utils.logger import get_logger

logger = get_logger(__name__)

_pwd = CryptContext(schemes=["bcrypt"], deprecated="auto")
_oauth2 = OAuth2PasswordBearer(tokenUrl="/api/v1/auth/login", auto_error=False)
_lock = threading.Lock()


def _db_path() -> Path:
    p = Path(settings.USERS_DB_PATH)
    p.parent.mkdir(parents=True, exist_ok=True)
    if not p.exists():
        p.write_text("{}", encoding="utf-8")
    return p


def _load_users() -> dict[str, dict]:
    with _lock:
        try:
            return json.loads(_db_path().read_text(encoding="utf-8") or "{}")
        except json.JSONDecodeError:
            logger.warning("users.json corrupted; reinitialising")
            _db_path().write_text("{}", encoding="utf-8")
            return {}


def _save_users(users: dict[str, dict]) -> None:
    with _lock:
        _db_path().write_text(json.dumps(users, indent=2), encoding="utf-8")


def hash_password(plain: str) -> str:
    return _pwd.hash(plain)


def verify_password(plain: str, hashed: str) -> bool:
    return _pwd.verify(plain, hashed)


def find_user_by_email(email: str) -> Optional[dict]:
    email_l = email.lower()
    for u in _load_users().values():
        if u.get("email", "").lower() == email_l:
            return u
    return None


def create_user(name: str, email: str, password: str) -> dict:
    if find_user_by_email(email):
        raise HTTPException(status_code=409, detail="Email already registered")

    users = _load_users()
    user_id = str(uuid.uuid4())
    record = {
        "id": user_id,
        "name": name.strip(),
        "email": email.lower(),
        "password_hash": hash_password(password),
        "created_at": time.time(),
    }
    users[user_id] = record
    _save_users(users)
    logger.info("Created user %s (%s)", user_id, record["email"])
    return record


def authenticate_user(email: str, password: str) -> dict:
    user = find_user_by_email(email)
    if not user or not verify_password(password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    return user


def create_access_token(user_id: str) -> str:
    now = int(time.time())
    payload = {
        "sub": user_id,
        "iat": now,
        "exp": now + settings.JWT_EXPIRES_MIN * 60,
    }
    return jwt.encode(payload, settings.JWT_SECRET, algorithm=settings.JWT_ALGORITHM)


def to_public(user: dict) -> UserPublic:
    return UserPublic(
        id=user["id"],
        name=user["name"],
        email=user["email"],
        created_at=user["created_at"],
    )


async def get_current_user(token: Optional[str] = Depends(_oauth2)) -> dict:
    if not token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Not authenticated",
            headers={"WWW-Authenticate": "Bearer"},
        )
    try:
        payload = jwt.decode(token, settings.JWT_SECRET, algorithms=[settings.JWT_ALGORITHM])
        user_id: Optional[str] = payload.get("sub")
        if not user_id:
            raise JWTError("missing sub")
    except JWTError as exc:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token",
            headers={"WWW-Authenticate": "Bearer"},
        ) from exc

    users = _load_users()
    user = users.get(user_id)
    if not user:
        raise HTTPException(status_code=401, detail="User no longer exists")
    return user
