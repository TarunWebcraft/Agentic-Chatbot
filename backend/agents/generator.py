from langchain_core.messages import HumanMessage, SystemMessage, AIMessage

from graph.state import AgentState
from services.llm import get_llm
from services.session import save_session_messages
from utils.logger import get_logger

logger = get_logger(__name__)

_SYSTEM = """You are a helpful, precise AI assistant.

Provide a clear, well-structured answer. Use markdown formatting where appropriate.
Be direct and informative. Do not fabricate facts.
When document content is provided in the context, prioritize it and cite it explicitly."""


async def generator_node(state: AgentState) -> dict:
    logger.info("[%s] Generator running | plan=%s", state["session_id"], state.get("plan"))

    llm = get_llm(provider=state.get("provider"), model=state.get("model"))

    if state.get("plan") == "research":
        user_content = (
            f"Answer the following question using the reasoning and research below.\n\n"
            f"Question: {state['user_query']}\n\n"
            f"Reasoning:\n{state.get('reasoning') or state.get('research_data', '')}"
        )
    else:
        user_content = state["user_query"]

    if state.get("memory_context"):
        user_content += f"\n\nRelevant context from memory:\n{state['memory_context']}"

    messages = [
        SystemMessage(content=_SYSTEM),
        *state.get("messages", []),
        HumanMessage(content=user_content),
    ]

    chunks: list[str] = []
    async for chunk in llm.astream(messages):
        text = getattr(chunk, "content", None)
        if text:
            chunks.append(text)
    final_answer = "".join(chunks)
    logger.info("[%s] Generator complete | %d chars", state["session_id"], len(final_answer))

    new_messages = [
        HumanMessage(content=state["user_query"]),
        AIMessage(content=final_answer),
    ]

    try:
        save_session_messages(state["session_id"], new_messages)
    except Exception as exc:
        logger.warning("[%s] Session save failed (non-fatal): %s", state["session_id"], exc)

    return {
        "final_answer": final_answer,
        "messages": new_messages,
        "agent_path": state.get("agent_path", []) + ["generator"],
    }
