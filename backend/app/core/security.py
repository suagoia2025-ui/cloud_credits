from dataclasses import dataclass
from functools import lru_cache

import jwt
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from jwt import PyJWKClient

from app.core.config import settings

bearer_scheme = HTTPBearer(auto_error=False)


@dataclass(frozen=True)
class AuthUser:
    user_id: str
    email: str | None = None


@lru_cache(maxsize=1)
def _get_jwks_client(jwks_url: str) -> PyJWKClient:
    return PyJWKClient(jwks_url, cache_keys=True)


def _decode_with_jwks(token: str, jwks_url: str) -> dict:
    client = _get_jwks_client(jwks_url)
    header = jwt.get_unverified_header(token)
    signing_key = client.get_signing_key_from_jwt(token)
    algorithms = [header["alg"]] if header.get("alg") else ["ES256", "RS256"]
    return jwt.decode(
        token,
        signing_key.key,
        algorithms=algorithms,
        audience="authenticated",
    )


def _decode_with_legacy_secret(token: str) -> dict:
    return jwt.decode(
        token,
        settings.SUPABASE_JWT_SECRET,
        algorithms=["HS256"],
        audience="authenticated",
    )


def decode_supabase_jwt(token: str) -> AuthUser:
    if not settings.auth_configured:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Auth not configured",
        )

    header = jwt.get_unverified_header(token)
    algorithm = header.get("alg", "")
    jwks_url = settings.supabase_jwks_url

    try:
        if algorithm == "HS256" and settings.SUPABASE_JWT_SECRET:
            payload = _decode_with_legacy_secret(token)
        elif jwks_url:
            payload = _decode_with_jwks(token, jwks_url)
        elif settings.SUPABASE_JWT_SECRET:
            payload = _decode_with_legacy_secret(token)
        else:
            raise HTTPException(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                detail="Auth not configured",
            )
    except jwt.PyJWTError as exc:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token",
        ) from exc

    sub = payload.get("sub")
    if not sub:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid token payload",
        )
    return AuthUser(user_id=str(sub), email=payload.get("email"))


async def get_current_user(
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer_scheme),
) -> AuthUser:
    if not settings.auth_required:
        return AuthUser(user_id=settings.DEMO_WORKSPACE_OWNER_ID, email="demo@local.dev")

    if credentials is None or credentials.scheme.lower() != "bearer":
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Missing bearer token",
        )
    return decode_supabase_jwt(credentials.credentials)
