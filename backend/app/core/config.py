from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    DATABASE_URL: str = "postgresql://cloud:cloud@localhost:5433/cloud_credits"
    ALLOWED_ORIGINS: str = "http://localhost:3000"
    APP_ENV: str = "development"

    AUTH_ENABLED: bool = False
    SUPABASE_JWT_SECRET: str = ""
    SUPABASE_URL: str = ""
    DEMO_WORKSPACE_OWNER_ID: str = "00000000-0000-0000-0000-000000000001"
    BILLING_ENCRYPTION_KEY: str = ""

    @property
    def allowed_origins_list(self) -> list[str]:
        return [origin.strip() for origin in self.ALLOWED_ORIGINS.split(",") if origin.strip()]

    @property
    def supabase_jwks_url(self) -> str | None:
        if not self.SUPABASE_URL:
            return None
        return f"{self.SUPABASE_URL.rstrip('/')}/auth/v1/.well-known/jwks.json"

    @property
    def auth_configured(self) -> bool:
        return bool(self.SUPABASE_JWT_SECRET or self.supabase_jwks_url)

    @property
    def auth_required(self) -> bool:
        return self.AUTH_ENABLED and self.auth_configured


settings = Settings()
