from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    DATABASE_URL: str = "postgresql://cloud:cloud@localhost:5433/cloud_credits"
    ALLOWED_ORIGINS: str = "http://localhost:3000"
    APP_ENV: str = "development"

    AUTH_ENABLED: bool = False
    SUPABASE_JWT_SECRET: str = ""
    DEMO_WORKSPACE_OWNER_ID: str = "00000000-0000-0000-0000-000000000001"

    @property
    def allowed_origins_list(self) -> list[str]:
        return [origin.strip() for origin in self.ALLOWED_ORIGINS.split(",") if origin.strip()]

    @property
    def auth_required(self) -> bool:
        return self.AUTH_ENABLED and bool(self.SUPABASE_JWT_SECRET)


settings = Settings()
