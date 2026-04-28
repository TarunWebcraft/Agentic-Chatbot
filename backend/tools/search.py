from typing import Any

from config import settings
from utils.logger import get_logger

logger = get_logger(__name__)


def search_web(query: str, max_results: int = 3) -> list[dict[str, Any]]:
    """
    Run a Tavily web search and return a list of result dicts.
    Returns [] when TAVILY_API_KEY is not configured.
    """
    if not settings.TAVILY_API_KEY:
        logger.warning("TAVILY_API_KEY not set — skipping web search")
        return []

    try:
        from tavily import TavilyClient
        client = TavilyClient(api_key=settings.TAVILY_API_KEY)
        response = client.search(query=query, max_results=max_results)
        results = response.get("results", [])
        logger.info("Tavily: %d results for '%.60s'", len(results), query)
        return results
    except Exception as exc:
        logger.error("Tavily search failed: %s", exc)
        return []
