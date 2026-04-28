from fastapi import Request
from fastapi.responses import JSONResponse

from utils.logger import get_logger

logger = get_logger(__name__)


# ── Custom exceptions ─────────────────────────────────────────────────────────

class AgentError(Exception):
    """Base exception for all agent/graph errors."""
    status_code: int = 500

    def __init__(self, message: str, status_code: int = 500) -> None:
        self.message = message
        self.status_code = status_code
        super().__init__(message)


class LLMProviderError(AgentError):
    """Raised when an LLM provider cannot be initialised or returns an error."""
    def __init__(self, message: str) -> None:
        super().__init__(message, status_code=502)


class GraphExecutionError(AgentError):
    """Raised when the LangGraph execution pipeline fails."""
    def __init__(self, message: str) -> None:
        super().__init__(message, status_code=500)


class DocumentProcessingError(AgentError):
    """Raised when document upload / ingestion fails."""
    def __init__(self, message: str) -> None:
        super().__init__(message, status_code=422)


class InvalidSessionError(AgentError):
    """Raised when a session_id refers to an unknown or expired session."""
    def __init__(self, session_id: str) -> None:
        super().__init__(f"Session not found: {session_id}", status_code=404)


# ── FastAPI exception handlers ────────────────────────────────────────────────

async def agent_error_handler(request: Request, exc: AgentError) -> JSONResponse:
    logger.error("AgentError [%s %s]: %s", request.method, request.url.path, exc.message)
    return JSONResponse(
        status_code=exc.status_code,
        content={"error": exc.message, "type": type(exc).__name__},
    )


async def generic_error_handler(request: Request, exc: Exception) -> JSONResponse:
    logger.exception("Unhandled error [%s %s]: %s", request.method, request.url.path, exc)
    return JSONResponse(
        status_code=500,
        content={"error": "Internal server error", "type": "InternalError"},
    )
