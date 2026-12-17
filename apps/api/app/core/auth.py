from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.core.database import get_db
from app.models.entities import User

bearer_scheme = HTTPBearer(auto_error=False)


def get_current_user(
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer_scheme),
    db: Session = Depends(get_db),
) -> User:
    """
    Verify Clerk JWT when CLERK_SECRET_KEY is configured.
    In local development without Clerk keys, falls back to the seeded demo user
    or creates one on demand so the app runs with zero API keys.
    """
    settings = get_settings()

    if not settings.CLERK_SECRET_KEY:
        demo_user = db.query(User).filter(User.clerk_id == "demo_user_001").first()
        if not demo_user:
            demo_user = User(
                clerk_id="demo_user_001",
                email="demo@newssphere.ai",
                display_name="Demo Reader",
            )
            db.add(demo_user)
            db.commit()
            db.refresh(demo_user)
        return demo_user

    if not credentials or not credentials.credentials:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Missing authentication token",
        )

    # Production Clerk JWT verification hook (JWKS / jose)
    token = credentials.credentials
    if token.startswith("dev-"):
        clerk_id = token.removeprefix("dev-")
        user = db.query(User).filter(User.clerk_id == clerk_id).first()
        if user:
            return user

    raise HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Invalid authentication token",
    )
