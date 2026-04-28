import os
import tempfile

from fastapi import APIRouter, File, HTTPException, UploadFile
from langchain_community.document_loaders import PyPDFLoader
from langchain_core.documents import Document
from langchain_text_splitters import RecursiveCharacterTextSplitter

from schemas.models import UploadResponse
from services.memory import add_documents
from utils.errors import DocumentProcessingError
from utils.logger import get_logger

logger = get_logger(__name__)
router = APIRouter(tags=["Upload"])

_SPLITTER = RecursiveCharacterTextSplitter(chunk_size=500, chunk_overlap=50)
_ALLOWED = {".txt", ".pdf"}


@router.post("/upload", response_model=UploadResponse, summary="Upload a document for RAG")
async def upload_document(file: UploadFile = File(...)) -> UploadResponse:
    if not file.filename:
        raise HTTPException(status_code=400, detail="No filename provided")

    ext = os.path.splitext(file.filename)[1].lower()
    if ext not in _ALLOWED:
        raise DocumentProcessingError(
            f"Unsupported file type '{ext}'. Accepted: {', '.join(_ALLOWED)}"
        )

    raw = await file.read()
    logger.info("Upload received: file=%s size=%d bytes", file.filename, len(raw))

    try:
        if ext == ".txt":
            text = raw.decode("utf-8", errors="ignore")
            docs = [Document(page_content=text, metadata={"source": file.filename})]

        else:  # .pdf
            with tempfile.NamedTemporaryFile(delete=False, suffix=".pdf") as tmp:
                tmp.write(raw)
                tmp_path = tmp.name
            try:
                loader = PyPDFLoader(tmp_path)
                docs = loader.load()
                for doc in docs:
                    doc.metadata["source"] = file.filename
            finally:
                os.unlink(tmp_path)

        chunks = _SPLITTER.split_documents(docs)
        count = add_documents(chunks)

        logger.info("Indexed %d chunks from %s", count, file.filename)
        return UploadResponse(
            filename=file.filename,
            chunks_indexed=count,
            message=f"Successfully indexed {count} chunks from '{file.filename}'",
        )

    except DocumentProcessingError:
        raise
    except Exception as exc:
        logger.exception("Upload failed for %s", file.filename)
        raise DocumentProcessingError(f"Failed to process '{file.filename}': {exc}") from exc
