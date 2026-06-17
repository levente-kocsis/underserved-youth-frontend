import base64
import binascii
import hmac
from datetime import datetime, timedelta, timezone

import jwt
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

from .config import settings

JWT_ALGORITHM = "HS256"

bearer_scheme = HTTPBearer()


def _decode_access_token() -> str:
    try:
        return base64.b64decode(settings.access_token_encoded).decode("utf-8")
    except (binascii.Error, UnicodeDecodeError) as exc:
        raise RuntimeError(
            "ACCESS_TOKEN_ENCODED is not valid base64-encoded text"
        ) from exc


def verify_access_token(candidate: str) -> bool:
    expected = _decode_access_token()
    return hmac.compare_digest(candidate, expected)


def create_session_token() -> tuple[str, int]:
    expires_in = settings.jwt_expires_minutes * 60
    expires_at = datetime.now(timezone.utc) + timedelta(minutes=settings.jwt_expires_minutes)
    payload = {"exp": expires_at, "scope": "dashboard"}
    token = jwt.encode(payload, settings.jwt_secret_key, algorithm=JWT_ALGORITHM)
    return token, expires_in


def require_session(
    credentials: HTTPAuthorizationCredentials = Depends(bearer_scheme),
) -> dict:
    try:
        return jwt.decode(
            credentials.credentials,
            settings.jwt_secret_key,
            algorithms=[JWT_ALGORITHM],
        )
    except jwt.PyJWTError as exc:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired session",
        ) from exc
