from langchain_core.messages import HumanMessage, SystemMessage

from graph.state import AgentState
from services.llm import get_llm
from utils.logger import get_logger

logger = get_logger(__name__)

_SYSTEM = """You are a routing planner in a multi-agent AI system.

Decide whether the user query requires external research or can be answered from general knowledge.

Reply with exactly ONE word:
- research  → query needs current info, news, recent events, specific data, or external sources.
              ALSO use "research" when the user references an uploaded file, document, PDF, or report,
              or asks about content they have shared (e.g. "my document", "the file", "what does it say",
              "based on the uploaded", "from my PDF", "summarize my document").
- direct    → query can be fully answered from general knowledge alone with no need for external sources.

No explanation. One word only."""


def planner_node(state: AgentState) -> dict:
    logger.info("[%s] Planner running", state["session_id"])

    llm = get_llm(provider=state.get("provider"), model=state.get("model"))

    try:
        response = llm.invoke([
            SystemMessage(content=_SYSTEM),
            HumanMessage(content=state["user_query"]),
        ])
        raw = response.content.strip().lower()
        plan = "research" if "research" in raw else "direct"
    except Exception as exc:
        logger.warning("[%s] Planner LLM failed (%s) — defaulting to direct", state["session_id"], exc)
        plan = "direct"

    logger.info("[%s] Planner decision: %s", state["session_id"], plan)

    return {
        "plan": plan,
        "memory_context": "",
        "agent_path": state.get("agent_path", []) + ["planner"],
    }
