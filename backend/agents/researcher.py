from graph.state import AgentState
from tools.search import search_web
from tools.retriever import retrieve_documents
from utils.logger import get_logger

logger = get_logger(__name__)


def researcher_node(state: AgentState) -> dict:
    logger.info("[%s] Researcher running", state["session_id"])

    query = state["user_query"]

    # ── Web search ────────────────────────────────────────────────────────────
    web_results = search_web(query)
    sources = [r.get("url", "") for r in web_results if isinstance(r, dict) and r.get("url")]

    if web_results:
        web_text = "\n\n".join(
            f"[Web Source: {r.get('url', 'N/A')}]\n{r.get('content') or r.get('snippet', '')}"
            for r in web_results if isinstance(r, dict)
        )
    else:
        web_text = "No web results found."

    # ── FAISS document retrieval (RAG) ────────────────────────────────────────
    doc_chunks = retrieve_documents(query, k=3)

    if doc_chunks:
        doc_text = "\n\n".join(f"[Uploaded Document]: {chunk}" for chunk in doc_chunks)
        tool_used = "tavily_search + faiss_rag"
        logger.info("[%s] RAG: %d document chunks retrieved", state["session_id"], len(doc_chunks))
    else:
        doc_text = ""
        tool_used = "tavily_search"

    # ── Combine ───────────────────────────────────────────────────────────────
    research_data = f"## Web Results\n{web_text}"
    if doc_text:
        research_data += f"\n\n## Relevant Documents (from uploaded files)\n{doc_text}"

    logger.info("[%s] Research complete: %d web sources, %d doc chunks, tool=%s",
                state["session_id"], len(sources), len(doc_chunks), tool_used)

    return {
        "research_data": research_data,
        "tool_used": tool_used,
        "sources": sources,
        "agent_path": state.get("agent_path", []) + ["researcher"],
    }
