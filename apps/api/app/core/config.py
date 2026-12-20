from functools import lru_cache
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    APP_NAME: str = "NewsSphere AI API"
    APP_ENV: str = "development"
    DATABASE_URL: str = "sqlite:///./newssphere_dev.db"
    REDIS_URL: str = "redis://localhost:6379/0"
    CHROMA_HOST: str = "localhost"
    CHROMA_PORT: int = 8001

    CORS_ORIGINS: str = "http://localhost:3000"
    ENCRYPTION_KEY: str = "dev-insecure-key-replace-in-production"

    CLERK_SECRET_KEY: str = ""
    CLERK_JWKS_URL: str = ""

    DEFAULT_AI_PROVIDER: str = "gemini"
    GEMINI_API_KEY: str = ""
    OLLAMA_BASE_URL: str = ""

    @property
    def cors_origins_list(self) -> list[str]:
        return [o.strip() for o in self.CORS_ORIGINS.split(",") if o.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()
