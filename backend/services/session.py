from __future__ import annotations

from collections import defaultdict
from langchain_core.messages import BaseMessage
from utils.logger import get_logger

logger = get_logger(__name__)

# In-process session store: session_id → message history
# For multi-instance production, swap this backing store for Redis.
_sessions: dict[str, list[BaseMessage]] = defaultdict(list)

_MAX_HISTORY = 20  # keep last N messages per session


def get_session_messages(session_id: str) -> list[BaseMessage]:
    return list(_sessions[session_id])


def save_session_messages(session_id: str, messages: list[BaseMessage]) -> None:
    _sessions[session_id].extend(messages)
    if len(_sessions[session_id]) > _MAX_HISTORY:
        _sessions[session_id] = _sessions[session_id][-_MAX_HISTORY:]
    logger.debug("Session %s: %d messages stored", session_id, len(_sessions[session_id]))


def clear_session(session_id: str) -> None:
    _sessions.pop(session_id, None)
    logger.info("Session %s cleared", session_id)
