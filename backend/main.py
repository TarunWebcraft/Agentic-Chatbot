from contextlib import asynccontextmanager
from typing import AsyncIterator

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from config import settings
from utils.logger import get_logger
from utils.errors import AgentError, agent_error_handler, generic_error_handler
from routes import health, chat, upload, auth

logger = get_logger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncIterator[None]:
    logger.info("Starting %s v%s", settings.APP_NAME, settings.APP_VERSION)

    # 1. Warm up FAISS (loads or creates index; also downloads embedding model on first run)
    from services.memory import get_store
    get_store()
    logger.info("FAISS memory store ready")

    # 2. Compile LangGraph and attach to app.state so routes can access it
    from graph.builder import build_graph
    app.state.graph = build_graph()
    logger.info("LangGraph compiled and ready")

    yield

    logger.info("Shutting down %s", settings.APP_NAME)


def create_app() -> FastAPI:
    app = FastAPI(
        title=settings.APP_NAME,
        version=settings.APP_VERSION,
        description=(
            "Production Multi-Agent AI System · FastAPI + LangGraph\n\n"
            "**Flow:** Planner → [Researcher → Reasoner] | [Direct] → Generator\n\n"
            "**Memory:** short-term (conversation state) + long-term (FAISS)\n\n"
            "**LLM providers:** Groq · OpenAI · Gemini"
        ),
        lifespan=lifespan,
        docs_url="/docs",
        redoc_url="/redoc",
        openapi_url="/openapi.json",
    )

    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.ALLOWED_ORIGINS,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    app.add_exception_handler(AgentError, agent_error_handler)       # type: ignore[arg-type]
    app.add_exception_handler(Exception, generic_error_handler)      # type: ignore[arg-type]

    app.include_router(health.router)                         # GET  /health
    app.include_router(auth.router,   prefix="/api/v1")       # POST /api/v1/auth/{signup,login} · GET /me
    app.include_router(chat.router,   prefix="/api/v1")       # POST /api/v1/chat
    app.include_router(upload.router, prefix="/api/v1")       # POST /api/v1/upload

    return app


app = create_app()


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8000,
        reload=settings.DEBUG,
        log_level=settings.LOG_LEVEL.lower(),
    )
