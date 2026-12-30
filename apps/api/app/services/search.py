from abc import ABC, abstractmethod
from sqlalchemy import func, or_
from sqlalchemy.orm import Session

from app.models.entities import Article, Category, Source


class SearchBackend(ABC):
    """Search interface allowing PostgreSQL FTS now and OpenSearch later."""

    @abstractmethod
    def search(
        self,
        db: Session,
        query: str = "",
        category_slug: str | None = None,
        publisher: str | None = None,
        limit: int = 20,
    ) -> list[Article]:
        raise NotImplementedError


class PostgresSearchBackend(SearchBackend):
    def search(
        self,
        db: Session,
        query: str = "",
        category_slug: str | None = None,
        publisher: str | None = None,
        limit: int = 20,
    ) -> list[Article]:
        stmt = db.query(Article).join(Category).join(Source)

        if category_slug:
            stmt = stmt.filter(Category.slug == category_slug)
        if publisher:
            stmt = stmt.filter(Source.name.ilike(f"%{publisher}%"))

        if query.strip():
            words = [w.strip() for w in query.strip().split() if len(w.strip()) >= 2]
            if not words:
                words = [query.strip()]
            word_filters = []
            for w in words:
                if len(w) <= 3:
                    # Short acronyms like "AI" should match whole words, not "said" or "detail"
                    for pat in (f"% {w} %", f"{w} %", f"% {w}", f"% {w}.%", f"% {w},%"):
                        word_filters.append(Article.title.ilike(pat))
                        word_filters.append(Article.excerpt.ilike(pat))
                else:
                    pattern = f"%{w}%"
                    word_filters.append(Article.title.ilike(pattern))
                    word_filters.append(Article.excerpt.ilike(pattern))
            stmt = stmt.filter(or_(*word_filters))

        return stmt.order_by(Article.published_at.desc()).limit(limit).all()


def get_search_backend() -> SearchBackend:
    return PostgresSearchBackend()
