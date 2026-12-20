from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.core.auth import get_current_user
from app.core.database import get_db
from app.core.security import encrypt_secret, validate_ollama_url
from app.models.entities import EncryptedProviderKey, User

router = APIRouter(prefix="/api/settings", tags=["settings"])

ALLOWED_PROVIDERS = {
    "mock",
    "openai",
    "anthropic",
    "gemini",
    "xai",
    "perplexity",
    "mistral",
    "ollama",
    "other",
}


class ProviderKeyPayload(BaseModel):
    provider: str
    api_key: str = ""
    ollama_base_url: str | None = None


@router.get("/providers")
def list_configured_providers(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Return configured provider names only — never return raw or encrypted keys."""
    rows = (
        db.query(EncryptedProviderKey)
        .filter(EncryptedProviderKey.user_id == current_user.id)
        .all()
    )
    return [{"provider": r.provider, "configured": True} for r in rows]


@router.post("/providers")
def save_provider_key(
    payload: ProviderKeyPayload,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    provider = payload.provider.lower().strip()
    if provider not in ALLOWED_PROVIDERS:
        raise HTTPException(status_code=400, detail="Unsupported AI provider")

    validated_url: str | None = None
    if provider == "ollama":
        if not payload.ollama_base_url:
            raise HTTPException(status_code=400, detail="Ollama requires a server-reachable URL")
        try:
            validated_url = validate_ollama_url(payload.ollama_base_url)
        except ValueError as exc:
            raise HTTPException(status_code=400, detail=str(exc)) from exc

    encrypted = encrypt_secret(payload.api_key or "ollama-no-key")

    existing = (
        db.query(EncryptedProviderKey)
        .filter(
            EncryptedProviderKey.user_id == current_user.id,
            EncryptedProviderKey.provider == provider,
        )
        .first()
    )
    if existing:
        existing.encrypted_key = encrypted
        existing.ollama_base_url = validated_url
    else:
        db.add(
            EncryptedProviderKey(
                user_id=current_user.id,
                provider=provider,
                encrypted_key=encrypted,
                ollama_base_url=validated_url,
            )
        )
    db.commit()
    return {"provider": provider, "status": "saved"}
