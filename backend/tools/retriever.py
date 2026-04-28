from services.memory import retrieve_memory
from utils.logger import get_logger

logger = get_logger(__name__)


def retrieve_documents(query: str, k: int = 3) -> list[str]:
    """Retrieve top-k relevant chunks from the FAISS long-term memory store."""
    logger.debug("FAISS retrieve: k=%d query='%.60s'", k, query)
    return retrieve_memory(query, k=k)
