from __future__ import annotations

from typing import Annotated, Optional
from typing_extensions import TypedDict
from langchain_core.messages import BaseMessage
from langgraph.graph.message import add_messages


class AgentState(TypedDict):
    # ── Input ─────────────────────────────────────────────────────────────────
    user_query: str
    session_id: str
    provider: str
    model: Optional[str]

    # ── Short-term memory (auto-merged by LangGraph) ───────────────────────────
    messages: Annotated[list[BaseMessage], add_messages]

    # ── Planner output ────────────────────────────────────────────────────────
    plan: str                   # "research" | "direct"

    # ── Researcher output ─────────────────────────────────────────────────────
    research_data: str
    tool_used: str
    sources: list[str]

    # ── Reasoner output ───────────────────────────────────────────────────────
    reasoning: str

    # ── Generator output ──────────────────────────────────────────────────────
    final_answer: str

    # ── Long-term memory (retrieved from FAISS) ───────────────────────────────
    memory_context: str

    # ── Execution tracking ────────────────────────────────────────────────────
    agent_path: list[str]
    error: Optional[str]
