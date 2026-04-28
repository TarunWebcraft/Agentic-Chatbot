from langchain_core.messages import HumanMessage, SystemMessage

from graph.state import AgentState
from services.llm import get_llm
from utils.logger import get_logger

logger = get_logger(__name__)

_SYSTEM = """You are a reasoning agent in a multi-agent pipeline.

Given research data, synthesise the key facts and insights relevant to the user's question.
Be analytical and concise — surface what matters, discard noise."""


def reasoner_node(state: AgentState) -> dict:
    logger.info("[%s] Reasoner running", state["session_id"])

    llm = get_llm(provider=state.get("provider"), model=state.get("model"))

    parts = [
        f"User Question: {state['user_query']}",
        f"\nResearch Data:\n{state.get('research_data', 'No research data.')}",
    ]
    if state.get("memory_context"):
        parts.append(f"\nPrior context from memory:\n{state['memory_context']}")

    try:
        response = llm.invoke([
            SystemMessage(content=_SYSTEM),
            HumanMessage(content="\n".join(parts)),
        ])
        reasoning = response.content
    except Exception as exc:
        logger.warning("[%s] Reasoner LLM failed: %s — using raw research data", state["session_id"], exc)
        reasoning = state.get("research_data", "")

    return {
        "reasoning": reasoning,
        "agent_path": state.get("agent_path", []) + ["reasoner"],
    }
