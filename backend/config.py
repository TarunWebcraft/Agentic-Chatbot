from typing import Optional
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=True,
        extra="ignore",
    )

    # ── App ────────────────────────────────────────────────────────────────────
    APP_NAME: str = "Multi-Agent AI System"
    APP_VERSION: str = "1.0.0"
    DEBUG: bool = False

    # ── LLM defaults ──────────────────────────────────────────────────────────
    DEFAULT_LLM_PROVIDER: str = "groq"
    DEFAULT_GROQ_MODEL: str = "llama-3.1-8b-instant"
    DEFAULT_OPENAI_MODEL: str = "gpt-4o-mini"
    DEFAULT_GEMINI_MODEL: str = "gemini-2.5-pro"

    # ── API Keys ───────────────────────────────────────────────────────────────
    GROQ_API_KEY: Optional[str] = None
    OPENAI_API_KEY: Optional[str] = None
    GEMINI_API_KEY: Optional[str] = None
    TAVILY_API_KEY: Optional[str] = None

    # ── FAISS ──────────────────────────────────────────────────────────────────
    FAISS_INDEX_PATH: str = "data/faiss_index"

    # ── Logging ────────────────────────────────────────────────────────────────
    LOG_LEVEL: str = "INFO"

    # ── CORS ───────────────────────────────────────────────────────────────────
    ALLOWED_ORIGINS: list[str] = ["*"]

    # ── Auth / JWT ─────────────────────────────────────────────────────────────
    JWT_SECRET: str = "change-me-in-production-please-use-a-long-random-string"
    JWT_ALGORITHM: str = "HS256"
    JWT_EXPIRES_MIN: int = 60 * 24 * 7
    USERS_DB_PATH: str = "data/users.json"


settings = Settings()
