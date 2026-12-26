"""Application configuration powered by pydantic-settings."""

from functools import lru_cache
from typing import List

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    app_env: str = Field(default="development")
    host: str = Field(default="0.0.0.0")
    port: int = Field(default=8000)
    log_level: str = Field(default="INFO")

    # Internal auth shared with Express backend
    internal_api_key: str = Field(default="miulearn-dev-internal-api-key")
    admin_seed_key: str = Field(default="")

    # Gemini API configuration (supports key rotation via GEMINI_API_KEYS)
    gemini_api_key: str = Field(default="")
    gemini_api_keys: str = Field(default="")
    gemini_model: str = Field(default="gemini-3.5-flash-lite")
    gemini_fallback_model: str = Field(default="gemini-3.5-flash")
    gemini_embedding_model: str = Field(default="gemini-embedding-001")
    embedding_dimension: int = Field(default=768)

    # Optional OpenAI-compatible fallback (e.g. Groq) on 429 rate limits
    fallback_llm_base_url: str = Field(default="https://api.groq.com/openai/v1")
    fallback_llm_api_key: str = Field(default="")
    fallback_llm_model: str = Field(default="llama-3.3-70b-versatile")

    # Deterministic offline fallback when API keys are absent (dev/testing)
    allow_offline_fallback: bool = Field(default=True)

    # Supabase / PostgreSQL pgvector
    supabase_url: str = Field(default="")
    supabase_service_role_key: str = Field(default="")
    database_url: str = Field(default="")

    # Document processing guardrails
    max_doc_size_mb: int = Field(default=20)
    max_doc_pages: int = Field(default=200)
    chunk_max_chars: int = Field(default=1400)
    chunk_overlap_chars: int = Field(default=150)

    # CORS origins (comma-separated)
    cors_origins: str = Field(default="http://localhost:5001,http://localhost:5173")

    @property
    def is_production(self) -> bool:
        return self.app_env.lower() == "production"

    @property
    def gemini_key_pool(self) -> List[str]:
        keys: List[str] = []
        if self.gemini_api_keys.strip():
            keys.extend(k.strip() for k in self.gemini_api_keys.split(",") if k.strip())
        if self.gemini_api_key.strip() and self.gemini_api_key.strip() not in keys:
            keys.insert(0, self.gemini_api_key.strip())
        return keys

    @property
    def cors_origin_list(self) -> List[str]:
        return [o.strip() for o in self.cors_origins.split(",") if o.strip()]

    @property
    def max_doc_size_bytes(self) -> int:
        return self.max_doc_size_mb * 1024 * 1024


@lru_cache(maxsize=1)
def get_settings() -> Settings:
    return Settings()
