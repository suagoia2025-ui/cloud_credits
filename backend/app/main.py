import fastapi
from fastapi.middleware.cors import CORSMiddleware

from app.api.middleware.security import SecurityHeadersMiddleware
from app.api.v1.routers.billing import router as billing_router
from app.api.v1.routers.challenges import router as challenges_router
from app.api.v1.routers.credits import router as credits_router
from app.api.v1.routers.dashboard import router as dashboard_router
from app.api.v1.routers.health import router as health_router
from app.api.v1.routers.programs import router as programs_router
from app.core.config import settings
from app.core.logging import log

app = fastapi.FastAPI(
    title="Cloud Credits Hub API",
    version="0.2.1",
    description="Multi-cloud credit tracking with auth and CRUD",
)

app.add_middleware(SecurityHeadersMiddleware)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins_list,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type"],
)

app.include_router(health_router)
app.include_router(programs_router)
app.include_router(dashboard_router)
app.include_router(credits_router)
app.include_router(challenges_router)
app.include_router(billing_router)


@app.on_event("startup")
def on_startup() -> None:
    log.info("api.startup", env=settings.APP_ENV, auth=settings.auth_required)
