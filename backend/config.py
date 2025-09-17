from pydantic_settings import BaseSettings, SettingsConfigDict
from typing import Optional
import os

class Settings(BaseSettings):
    # Database
    DATABASE_URL: str
    
    # Security
    SECRET_KEY: str
    ALGORITHM: str
    ACCESS_TOKEN_EXPIRE_MINUTES: int
    
    # CORS
    ALLOWED_ORIGINS: list
    
    # Redis (for caching and background tasks)
    REDIS_URL: str
    
    # Email settings
    SMTP_HOST: Optional[str] = None
    SMTP_PORT: int
    SMTP_USERNAME: Optional[str] = None
    SMTP_PASSWORD: Optional[str] = None
    
    # File uploads
    UPLOAD_DIR: str
    MAX_FILE_SIZE: int
    
    # ML Models
    MODELS_DIR: str
    
    # Environment
    ENVIRONMENT: str
    DEBUG: bool
    
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

settings = Settings()

# Ensure directories exist
os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
os.makedirs(settings.MODELS_DIR, exist_ok=True)