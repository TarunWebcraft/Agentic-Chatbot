from __future__ import annotations

import json
import uuid
from typing import AsyncGenerator

from fastapi import APIRouter, Request
from fastapi.responses import StreamingResponse
from langchain_core.messages import AIMessage, HumanMessage

from schemas.models import AgentName, ChatRequest, ChatResponse
from services.session import get_session_messages
from utils.errors import AgentError, GraphExecutionError
from utils.logger import get_logger

logger = get_logger(__name__)
router = APIRouter(tags=["Chat"])

_VALID_AGENT_NAMES = {e.value for e in AgentName}


# ── Streaming helpers ─────────────────────────────────────────────────────────

async def _stream_events(graph, state: dict) -> AsyncGenerator[str, None]:
    """
    Real token-by-token streaming using LangGraph astream_events.
    Only tokens from the 'generator' node are emitted so the client
    doesn't see planner/reasoner intermediate output.
    Final SSE frame carries session metadata.
    """
    final_result: dict = {}

    async for event in graph.astream_events(state, version="v2"):
        kind = event.get("event")

        # Stream tokens live from the generator node's LLM only
        if kind == "on_chat_model_stream":
            node = event.get("metadata", {}).get("langgraph_node", "")
            if node == "generator":
                chunk = event.get("data", {}).get("chunk")
                if chunk and getattr(chunk, "content", None):
                    yield f"data: {json.dumps({'type': 'token', 'content': chunk.content})}\n\n"

        # Capture final graph state
        elif kind == "on_chain_end" and event.get("name") == "LangGraph":
            final_result = event.get("data", {}).get("output", {})

    # Emit metadata frame so the client knows agent_path, sources, plan
    agent_path = [a for a in final_result.get("agent_path", []) if a in _VALID_AGENT_NAMES]
    yield f"data: {json.dumps({'type': 'done', 'agent_path': agent_path, 'sources': final_result.get('sources', []), 'plan': final_result.get('plan', ''), 'session_id': state['session_id']})}\n\n"


# ── Route ─────────────────────────────────────────────────────────────────────

@router.post(
    "/chat",
    summary="Submit a query to the multi-agent pipeline",
    responses={
        200: {"description": "JSON response or SSE stream when stream=true"},
        502: {"description": "LLM provider error"},
        500: {"description": "Agent pipeline error"},
    },
)
async def chat(payload: ChatRequest, request: Request):
    session_id = payload.session_id or str(uuid.uuid4())
    logger.info(
        "[%s] /chat | provider=%s | stream=%s | query=%.80s",
        session_id, payload.provider, payload.stream, payload.query,
    )

    # Load persisted session history (empty list for new sessions)
    session_history = get_session_messages(session_id)

    # Merge explicit history from request with persisted session messages
    request_history = [
        HumanMessage(content=m.content) if m.role == "user" else AIMessage(content=m.content)
        for m in payload.history
    ]
    history = session_history if session_history else request_history

    initial_state = {
        "user_query":     payload.query,
        "session_id":     session_id,
        "provider":       payload.provider.value,
        "model":          payload.model,
        "messages":       history,
        "plan":           "",
        "research_data":  "",
        "tool_used":      "",
        "sources":        [],
        "reasoning":      "",
        "final_answer":   "",
        "memory_context": "",
        "agent_path":     [],
        "error":          None,
    }

    graph = request.app.state.graph

    # ── Streaming response ────────────────────────────────────────────────────
    if payload.stream:
        return StreamingResponse(
            _stream_events(graph, initial_state),
            media_type="text/event-stream",
            headers={
                "Cache-Control": "no-cache",
                "X-Accel-Buffering": "no",     # disables nginx buffering
            },
        )

    # ── Standard JSON response ────────────────────────────────────────────────
    try:
        result = await graph.ainvoke(initial_state)
    except AgentError:
        raise
    except Exception as exc:
        logger.exception("[%s] Graph execution failed", session_id)
        raise GraphExecutionError(f"Agent pipeline failed: {exc}") from exc

    agent_path = [AgentName(a) for a in result.get("agent_path", []) if a in _VALID_AGENT_NAMES]

    return ChatResponse(
        session_id=session_id,
        answer=result.get("final_answer", ""),
        agent_path=agent_path,
        sources=result.get("sources", []),
        metadata={
            "provider":  payload.provider,
            "model":     payload.model,
            "plan":      result.get("plan", "direct"),
            "tool_used": result.get("tool_used", ""),
        },
    )
