import logging
import sys
from typing import Optional


def get_logger(name: str, level: Optional[str] = None) -> logging.Logger:
    """
    Returns a named logger with a consistent format.
    Level defaults to INFO unless overridden or set via LOG_LEVEL env.
    """
    logger = logging.getLogger(name)

    if logger.handlers:
        return logger

    # Resolve level: explicit arg → env var → default INFO
    if level is None:
        try:
            from config import settings
            level = settings.LOG_LEVEL
        except Exception:
            level = "INFO"

    handler = logging.StreamHandler(sys.stdout)
    handler.setFormatter(
        logging.Formatter(
            fmt="%(asctime)s | %(levelname)-8s | %(name)s | %(message)s",
            datefmt="%Y-%m-%d %H:%M:%S",
        )
    )

    logger.addHandler(handler)
    logger.setLevel(getattr(logging, level.upper(), logging.INFO))
    logger.propagate = False

    return logger
