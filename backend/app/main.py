from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.middleware.security import SecurityHeadersMiddleware
from app.api.v1.routers.dashboard import router as dashboard_router
from app.api.v1.routers.health import router as health_router
from app.core.config import settings
from app.core.logging import log

app = FastAPI(
    title="Cloud Credits Hub API",
    version="0.2.0",
    description="Read API for multi-cloud credit tracking",
)

app.add_middleware(SecurityHeadersMiddleware)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins_list,
    allow_credentials=True,
    allow_methods=["GET", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type"],
)

app.include_router(health_router)
app.include_router(dashboard_router)


@app.on_event("startup")
def on_startup() -> None:
    log.info("api.startup", env=settings.APP_ENV)
