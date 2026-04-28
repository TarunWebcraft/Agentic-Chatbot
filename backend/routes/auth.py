from __future__ import annotations

from fastapi import APIRouter, Depends

from schemas.auth import TokenResponse, UserCreate, UserLogin, UserPublic
from services.auth import (
    authenticate_user,
    create_access_token,
    create_user,
    get_current_user,
    to_public,
)

router = APIRouter(tags=["Auth"], prefix="/auth")


@router.post("/signup", response_model=TokenResponse, status_code=201)
def signup(payload: UserCreate) -> TokenResponse:
    user = create_user(payload.name, payload.email, payload.password)
    token = create_access_token(user["id"])
    return TokenResponse(access_token=token, user=to_public(user))


@router.post("/login", response_model=TokenResponse)
def login(payload: UserLogin) -> TokenResponse:
    user = authenticate_user(payload.email, payload.password)
    token = create_access_token(user["id"])
    return TokenResponse(access_token=token, user=to_public(user))


@router.get("/me", response_model=UserPublic)
def me(user: dict = Depends(get_current_user)) -> UserPublic:
    return to_public(user)
