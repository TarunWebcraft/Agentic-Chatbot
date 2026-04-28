from __future__ import annotations

from pathlib import Path
from typing import Optional

from langchain_community.vectorstores import FAISS
from langchain_openai import OpenAIEmbeddings
from langchain_core.documents import Document

from config import settings
from utils.logger import get_logger

logger = get_logger(__name__)

_INDEX_PATH = Path(settings.FAISS_INDEX_PATH)

_embeddings: Optional[OpenAIEmbeddings] = None
_store: Optional[FAISS] = None


def _get_embeddings() -> OpenAIEmbeddings:
    global _embeddings
    if _embeddings is None:
        if not settings.OPENAI_API_KEY:
            raise RuntimeError("OPENAI_API_KEY is required for FAISS embeddings")
        logger.info("Initialising OpenAI embeddings (text-embedding-3-small)")
        _embeddings = OpenAIEmbeddings(
            model="text-embedding-3-small",
            api_key=settings.OPENAI_API_KEY,
        )
    return _embeddings


def get_store() -> FAISS:
    global _store
    if _store is not None:
        return _store

    embeddings = _get_embeddings()
    index_file = _INDEX_PATH / "index.faiss"

    if index_file.exists():
        logger.info("Loading existing FAISS index from %s", _INDEX_PATH)
        _store = FAISS.load_local(
            str(_INDEX_PATH),
            embeddings,
            allow_dangerous_deserialization=True,
        )
    else:
        logger.info("Creating new FAISS index at %s", _INDEX_PATH)
        _INDEX_PATH.mkdir(parents=True, exist_ok=True)
        _store = FAISS.from_texts(["__init__"], embeddings, metadatas=[{"type": "init"}])
        _store.save_local(str(_INDEX_PATH))

    return _store


_BATCH_SIZE = 50  # embed at most 50 chunks per OpenAI call to stay within rate limits


def _merge_docs(documents: list[Document]) -> None:
    """
    Safe add: create a fresh FAISS store from the docs and merge it into
    the global store. Avoids the LangChain __add 1-D vector bug.
    """
    global _store
    if not documents:
        return
    embeddings = _get_embeddings()
    store = get_store()
    for i in range(0, len(documents), _BATCH_SIZE):
        batch = documents[i : i + _BATCH_SIZE]
        tmp = FAISS.from_documents(batch, embeddings)
        store.merge_from(tmp)


def store_memory(text: str, metadata: dict | None = None) -> None:
    doc = Document(page_content=text, metadata=metadata or {})
    _merge_docs([doc])
    get_store().save_local(str(_INDEX_PATH))
    logger.debug("Stored %d chars to FAISS memory", len(text))


def retrieve_memory(query: str, k: int = 3, session_id: str | None = None) -> list[str]:
    """
    Retrieve top-k relevant chunks.
    When session_id is provided, prefer chunks from that session but fall back
    to global chunks if not enough session-specific results exist.
    """
    store = get_store()
    try:
        fetch_k = k * 4 if session_id else k
        docs = store.similarity_search(query, k=fetch_k)

        session_hits, global_hits = [], []
        for d in docs:
            if d.page_content == "__init__":
                continue
            if session_id and d.metadata.get("session_id") == session_id:
                session_hits.append(d.page_content)
            else:
                global_hits.append(d.page_content)

        combined = (session_hits + global_hits)[:k]
        return combined
    except Exception as exc:
        logger.warning("FAISS retrieval failed: %s", exc)
        return []


def add_documents(documents: list[Document]) -> int:
    _merge_docs(documents)
    get_store().save_local(str(_INDEX_PATH))
    logger.info("Indexed %d document chunks into FAISS", len(documents))
    return len(documents)
