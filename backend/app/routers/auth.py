"""
Authentication router — login endpoint returning JWT token.
"""

import os
from fastapi import APIRouter, HTTPException, status, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from datetime import datetime

from app.models.schemas import LoginRequest, TokenResponse
from app.auth.jwt_handler import (
    verify_password, create_access_token,
    ADMIN_USERNAME, ADMIN_PASSWORD, get_password_hash
)
from app.database import get_db, UserRecord
from sqlalchemy import select

router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.post("/login", response_model=TokenResponse)
async def login(request: LoginRequest, db: AsyncSession = Depends(get_db)):
    """Authenticate user and return JWT access token."""

    # Check admin credentials (hardcoded for simplicity, extend with DB lookup)
    if request.username == ADMIN_USERNAME and request.password == ADMIN_PASSWORD:
        token = create_access_token({"sub": request.username, "is_admin": True})
        return TokenResponse(
            access_token=token,
            token_type="bearer",
            username=request.username,
            is_admin=True,
        )

    # Check DB users
    result = await db.execute(
        select(UserRecord).where(UserRecord.username == request.username)
    )
    user = result.scalar_one_or_none()
    if user and verify_password(request.password, user.hashed_password):
        # Update last login
        user.last_login = datetime.utcnow()
        await db.commit()
        token = create_access_token({"sub": user.username, "is_admin": user.is_admin})
        return TokenResponse(
            access_token=token,
            token_type="bearer",
            username=user.username,
            is_admin=user.is_admin,
        )

    raise HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Invalid username or password",
    )


@router.post("/register")
async def register(request: LoginRequest, db: AsyncSession = Depends(get_db)):
    """Register a new non-admin user."""
    result = await db.execute(
        select(UserRecord).where(UserRecord.username == request.username)
    )
    existing = result.scalar_one_or_none()
    if existing:
        raise HTTPException(status_code=400, detail="Username already exists")

    user = UserRecord(
        username=request.username,
        hashed_password=get_password_hash(request.password),
        is_admin=False,
    )
    db.add(user)
    await db.commit()
    return {"message": "User created successfully", "username": request.username}
