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
            dialect = db.bind.dialect.name if db.bind else "sqlite"
            if dialect == "postgresql":
                ts_query = func.plainto_tsquery("english", query)
                ts_vector = func.to_tsvector("english", Article.title + " " + Article.excerpt)
                stmt = stmt.filter(ts_vector.op("@@")(ts_query))
            else:
                pattern = f"%{query.strip()}%"
                stmt = stmt.filter(or_(Article.title.ilike(pattern), Article.excerpt.ilike(pattern)))

        return stmt.order_by(Article.published_at.desc()).limit(limit).all()


def get_search_backend() -> SearchBackend:
    return PostgresSearchBackend()
