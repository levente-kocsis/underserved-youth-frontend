from fastapi import Depends, FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware

from .auth import create_session_token, require_session, verify_access_token
from .config import settings
from .schemas import TokenRequest, TokenResponse

app = FastAPI(title="Underserved Youth Dashboard API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins_list,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/health")
def health() -> dict:
    return {"status": "ok"}


@app.post("/api/auth/verify", response_model=TokenResponse)
def verify(request: TokenRequest) -> TokenResponse:
    if not verify_access_token(request.token):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect access token",
        )

    token, expires_in = create_session_token()
    return TokenResponse(access_token=token, expires_in=expires_in)


@app.get("/api/me")
def me(session: dict = Depends(require_session)) -> dict:
    return {"scope": session.get("scope")}
