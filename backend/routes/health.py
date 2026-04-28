from fastapi import APIRouter

from config import settings
from schemas.models import HealthResponse, ServiceStatus

router = APIRouter(tags=["Health"])


def _status(key: str | None) -> ServiceStatus:
    return ServiceStatus.CONFIGURED if key else ServiceStatus.NOT_CONFIGURED


@router.get("/health", response_model=HealthResponse, summary="System health check")
async def health_check() -> HealthResponse:
    return HealthResponse(
        status="healthy",
        version=settings.APP_VERSION,
        services={
            "groq": _status(settings.GROQ_API_KEY),
            "openai": _status(settings.OPENAI_API_KEY),
            "gemini": _status(settings.GEMINI_API_KEY),
            "tavily": _status(settings.TAVILY_API_KEY),
        },
    )
