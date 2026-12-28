import logging
from app.core.config import get_settings

logger = logging.getLogger(__name__)


class VectorStore:
    """ChromaDB-backed vector store for semantic article indexing and retrieval."""

    def __init__(self):
        self._client = None
        self._collection = None

    def _get_collection(self):
        if self._collection is not None:
            return self._collection
        try:
            import chromadb

            settings = get_settings()
            self._client = chromadb.HttpClient(
                host=settings.CHROMA_HOST, port=settings.CHROMA_PORT
            )
            self._collection = self._client.get_or_create_collection(name="articles")
            return self._collection
        except Exception as exc:
            logger.warning("ChromaDB unavailable (%s); falling back to SQL retrieval.", exc)
            return None

    def index_article(self, article_id: int, title: str, excerpt: str, category: str) -> None:
        col = self._get_collection()
        if col is None:
            return
        try:
            col.upsert(
                ids=[str(article_id)],
                documents=[f"{title}. {excerpt}"],
                metadatas=[{"article_id": article_id, "category": category, "title": title}],
            )
        except Exception as exc:
            logger.warning("ChromaDB upsert failed: %s", exc)

    def query_related(self, query_text: str, n_results: int = 3) -> list[str]:
        col = self._get_collection()
        if col is None:
            return []
        try:
            res = col.query(query_texts=[query_text], n_results=n_results)
            metas = res.get("metadatas", [[]])[0]
            return [m["title"] for m in metas if m and "title" in m]
        except Exception as exc:
            logger.warning("ChromaDB query failed: %s", exc)
            return []


vector_store = VectorStore()
