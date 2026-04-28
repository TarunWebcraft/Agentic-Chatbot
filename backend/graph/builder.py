from langgraph.graph import StateGraph, START, END
from langgraph.graph.state import CompiledStateGraph

from graph.state import AgentState
from agents.planner import planner_node
from agents.researcher import researcher_node
from agents.reasoner import reasoner_node
from agents.generator import generator_node
from utils.logger import get_logger

logger = get_logger(__name__)


def _route_after_planner(state: AgentState) -> str:
    """Conditional edge: send to 'researcher' or skip straight to 'generator'."""
    plan = state.get("plan", "direct")
    logger.debug("Conditional route: plan=%s", plan)
    return "researcher" if plan == "research" else "generator"


def build_graph() -> CompiledStateGraph:
    """
    Compile and return the LangGraph StateGraph.

    Flow:
        START
          └─► planner
                ├─► (research) researcher ──► reasoner ──► generator ──► END
                └─► (direct)                              generator ──► END
    """
    graph = StateGraph(AgentState)

    # ── Nodes ──────────────────────────────────────────────────────────────────
    graph.add_node("planner",    planner_node)
    graph.add_node("researcher", researcher_node)
    graph.add_node("reasoner",   reasoner_node)
    graph.add_node("generator",  generator_node)

    # ── Edges ──────────────────────────────────────────────────────────────────
    graph.add_edge(START, "planner")

    graph.add_conditional_edges(
        "planner",
        _route_after_planner,
        {
            "researcher": "researcher",
            "generator":  "generator",
        },
    )

    graph.add_edge("researcher", "reasoner")
    graph.add_edge("reasoner",   "generator")
    graph.add_edge("generator",  END)

    compiled = graph.compile()
    logger.info(
        "LangGraph compiled | flow: planner → [researcher → reasoner →] generator → END"
    )
    return compiled
