from typing import Optional

from langchain_core.language_models import BaseChatModel
from langchain_groq import ChatGroq
from langchain_openai import ChatOpenAI
from langchain_google_genai import ChatGoogleGenerativeAI

from config import settings
from utils.errors import LLMProviderError
from utils.logger import get_logger

logger = get_logger(__name__)


def get_llm(provider: Optional[str] = None, model: Optional[str] = None) -> BaseChatModel:
    """
    Factory that returns a LangChain chat model for the requested provider.
    Falls back to settings.DEFAULT_LLM_PROVIDER when provider is None.
    """
    resolved = (provider or settings.DEFAULT_LLM_PROVIDER).lower()
    logger.debug("Initialising LLM: provider=%s model=%s", resolved, model)

    try:
        if resolved == "openai":
            if not settings.OPENAI_API_KEY:
                raise LLMProviderError("OPENAI_API_KEY is not configured")
            return ChatOpenAI(
                model=model or settings.DEFAULT_OPENAI_MODEL,
                api_key=settings.OPENAI_API_KEY,
                temperature=0.7,
            )

        if resolved == "gemini":
            if not settings.GEMINI_API_KEY:
                raise LLMProviderError("GEMINI_API_KEY is not configured")
            return ChatGoogleGenerativeAI(
                model=model or settings.DEFAULT_GEMINI_MODEL,
                google_api_key=settings.GEMINI_API_KEY,
                temperature=0.7,
            )

        # default: groq
        if not settings.GROQ_API_KEY:
            raise LLMProviderError("GROQ_API_KEY is not configured")
        return ChatGroq(
            model=model or settings.DEFAULT_GROQ_MODEL,
            api_key=settings.GROQ_API_KEY,
            temperature=0.7,
        )

    except LLMProviderError:
        raise
    except Exception as exc:
        raise LLMProviderError(f"Failed to initialise {resolved} LLM: {exc}") from exc
