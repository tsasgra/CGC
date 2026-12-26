"""Internal API key & Admin seed authentication guards."""

import hmac
from typing import Optional

from fastapi import Header, HTTPException, status

from app.config import get_settings


def verify_internal_api_key(
    x_internal_api_key: Optional[str] = Header(default=None, alias="x-internal-api-key"),
) -> str:
    """Enforces `x-internal-api-key` matching between Backend and AI Service."""
    settings = get_settings()
    expected = settings.internal_api_key
    if not x_internal_api_key or not hmac.compare_digest(x_internal_api_key, expected):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Missing or invalid x-internal-api-key header.",
        )
    return x_internal_api_key


def verify_admin_seed_guard(
    x_internal_api_key: Optional[str] = Header(default=None, alias="x-internal-api-key"),
    x_admin_seed_key: Optional[str] = Header(default=None, alias="x-admin-seed-key"),
) -> str:
    """InternalAuth + optional extra AdminSeedGuard when ADMIN_SEED_KEY is set."""
    key = verify_internal_api_key(x_internal_api_key)
    settings = get_settings()
    if settings.admin_seed_key:
        if not x_admin_seed_key or not hmac.compare_digest(x_admin_seed_key, settings.admin_seed_key):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Invalid or missing x-admin-seed-key header for seed endpoint.",
            )
    return key
