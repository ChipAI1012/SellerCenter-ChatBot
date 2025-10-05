from pydantic_settings import BaseSettings
from typing import List
import os


class Settings(BaseSettings):
    # Application
    APP_NAME: str = "AI Orchestrator Service"
    DEBUG: bool = True
    ENVIRONMENT: str = "local"  # local or production

    # Anthropic API
    ANTHROPIC_API_KEY: str
    CLAUDE_MODEL: str = "claude-sonnet-4-20250514"
    CLAUDE_MAX_TOKENS: int = 4000

    # Service URLs
    CHAT_SERVICE_URL: str = "http://localhost:3001"
    INTEGRATION_SERVICE_URL: str = "http://localhost:3005"
    ANALYTICS_SERVICE_URL: str = "http://localhost:3006"

    # CORS
    CORS_ORIGINS: List[str] = [
        "http://localhost:3000",
        "http://localhost:3010",
        "http://localhost:3020",
    ]

    # Database
    DATABASE_URL: str = "postgresql://postgres:postgres@localhost:5432/seller_chat"

    # Redis
    REDIS_URL: str = "redis://localhost:6379"
    REDIS_PASSWORD: str = "redispass"

    # Kafka
    KAFKA_BROKERS: str = "localhost:9092"

    # AI Settings
    AI_CONFIDENCE_THRESHOLD: float = 0.85
    AI_MAX_TURNS: int = 5

    class Config:
        env_file = "../../.env.local"
        case_sensitive = True

    @property
    def is_local(self) -> bool:
        """Check if running in local development environment"""
        return self.ENVIRONMENT == "local" or "localhost" in self.DATABASE_URL


settings = Settings()
