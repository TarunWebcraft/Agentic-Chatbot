from __future__ import annotations

from enum import Enum
from typing import Any, Optional
from pydantic import BaseModel, Field


# ── Enums ─────────────────────────────────────────────────────────────────────

class LLMProvider(str, Enum):
    GROQ = "groq"
    OPENAI = "openai"
    GEMINI = "gemini"


class AgentName(str, Enum):
    PLANNER = "planner"
    RESEARCHER = "researcher"
    REASONER = "reasoner"
    GENERATOR = "generator"


# ── Chat ──────────────────────────────────────────────────────────────────────

class ChatMessage(BaseModel):
    role: str = Field(..., pattern="^(user|assistant|system)$")
    content: str


class ChatRequest(BaseModel):
    query: str = Field(..., min_length=1, max_length=4000, description="User query")
    session_id: Optional[str] = Field(None, description="Reuse an existing session")
    provider: LLMProvider = Field(LLMProvider.GROQ, description="LLM provider to use")
    model: Optional[str] = Field(None, description="Override the default model")
    history: list[ChatMessage] = Field(default_factory=list, description="Prior conversation turns")
    stream: bool = Field(False, description="Enable server-sent-events streaming")


class ChatResponse(BaseModel):
    session_id: str
    answer: str
    agent_path: list[AgentName] = Field(default_factory=list, description="Agents invoked in order")
    sources: list[str] = Field(default_factory=list, description="Source URLs or doc references")
    metadata: dict[str, Any] = Field(default_factory=dict)


# ── Upload ────────────────────────────────────────────────────────────────────

class UploadResponse(BaseModel):
    filename: str
    chunks_indexed: int
    message: str


# ── Health ────────────────────────────────────────────────────────────────────

class ServiceStatus(str, Enum):
    CONFIGURED = "configured"
    NOT_CONFIGURED = "not_configured"
    ERROR = "error"


class HealthResponse(BaseModel):
    status: str
    version: str
    services: dict[str, ServiceStatus]
