from pydantic_settings import BaseSettings
from functools import lru_cache

class Settings(BaseSettings):
    SUPABASE_URL: str
    SUPABASE_KEY: str  # Service Role Key for Admin operations
    SUPABASE_ANON_KEY: str
    JWT_SECRET: str
    ALGORITHM: str = "HS256"
    
    class Config:
        env_file = ".env"

@lru_cache()
def get_settings():
    return Settings()
