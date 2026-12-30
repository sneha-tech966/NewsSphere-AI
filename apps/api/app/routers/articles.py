import time
from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.entities import Article, Category, Source, Summary
from app.services.ingestion.pipeline import run_source_ingestion
from app.services.search import get_search_backend

router = APIRouter(prefix="/api", tags=["articles"])

_LAST_INGEST_TS: float = 0.0
_INGEST_INTERVAL_SECONDS = 300  # Refresh live RSS feeds every 5 minutes

DEFAULT_LIVE_FEEDS = [
    ("BBC World", "https://feeds.bbci.co.uk/news/world/rss.xml"),
    ("BBC Business", "https://feeds.bbci.co.uk/news/business/rss.xml"),
    ("BBC Technology", "https://feeds.bbci.co.uk/news/technology/rss.xml"),
    ("BBC Science & Environment", "https://feeds.bbci.co.uk/news/science_and_environment/rss.xml"),
    ("BBC Health", "https://feeds.bbci.co.uk/news/health/rss.xml"),
    ("BBC Education", "https://feeds.bbci.co.uk/news/education/rss.xml"),
    ("BBC Entertainment", "https://feeds.bbci.co.uk/news/entertainment_and_arts/rss.xml"),
    ("BBC Sport", "https://feeds.bbci.co.uk/sport/rss.xml"),
    ("The Hindu National", "https://www.thehindu.com/news/national/feeder/default.rss"),
    ("The Hindu Economy", "https://www.thehindu.com/business/Economy/feeder/default.rss"),
    ("The Hindu Opinion", "https://www.thehindu.com/opinion/feeder/default.rss"),
    ("The Hindu Editorial", "https://www.thehindu.com/opinion/editorial/feeder/default.rss"),
    ("MIT Technology Review AI", "https://www.technologyreview.com/topic/artificial-intelligence/feed"),
    ("BBC Hindi", "https://feeds.bbci.co.uk/hindi/rss.xml"),
    ("BBC Marathi", "https://feeds.bbci.co.uk/marathi/rss.xml"),
]


def _ensure_live_articles(db: Session) -> None:
    global _LAST_INGEST_TS
    now = time.time()
    if now - _LAST_INGEST_TS < _INGEST_INTERVAL_SECONDS:
        return
    _LAST_INGEST_TS = now

    try:
        existing_sources = {s.url: s for s in db.query(Source).all()}
    except Exception:
        db.rollback()
        return

    for name, url in DEFAULT_LIVE_FEEDS:
        try:
            src = existing_sources.get(url)
            if not src:
                src = Source(name=name, adapter_type="rss", url=url, allows_full_text=False, is_active=True)
                db.add(src)
                db.flush()
            run_source_ingestion(db, src)
        except Exception:
            db.rollback()
            continue


def _serialize_article(article: Article, summary: Summary | None = None) -> dict:
    return {
        "id": article.id,
        "title": article.title,
        "url": article.url,
        "image_url": article.image_url,
        "excerpt": article.excerpt,
        "category": article.category.name if article.category else None,
        "category_slug": article.category.slug if article.category else None,
        "publisher": article.source.name if article.source else None,
        "allows_full_text": bool(article.source.allows_full_text) if article.source else False,
        "licensed_full_text": article.licensed_full_text if (article.source and article.source.allows_full_text) else None,
        "published_at": article.published_at.isoformat() if article.published_at else None,
        "summary": {
            "quick": summary.quick_summary,
            "detailed": summary.detailed_explanation,
            "provider": summary.provider_used,
            "language": summary.language,
        }
        if summary
        else None,
    }


@router.get("/articles")
def list_articles(
    background_tasks: BackgroundTasks,
    category: str | None = Query(default=None),
    limit: int = Query(default=150, le=300),
    db: Session = Depends(get_db),
):
    if db.query(Article).count() == 0:
        _ensure_live_articles(db)
    else:
        background_tasks.add_task(_ensure_live_articles, db)
    q = db.query(Article).join(Category).join(Source)
    if category:
        q = q.filter(Category.slug == category)
    articles = q.order_by(Article.published_at.desc()).limit(limit).all()
    return [_serialize_article(a, a.summaries[0] if a.summaries else None) for a in articles]


@router.get("/articles/{article_id}")
def get_article(article_id: int, language: str = "en", db: Session = Depends(get_db)):
    article = db.query(Article).filter(Article.id == article_id).first()
    if not article:
        raise HTTPException(status_code=404, detail="Article not found")
    summary = (
        db.query(Summary)
        .filter(Summary.article_id == article.id, Summary.language == language)
        .first()
    )
    return _serialize_article(article, summary)


@router.get("/search")
def search_articles(
    q: str = Query(default=""),
    category: str | None = Query(default=None),
    publisher: str | None = Query(default=None),
    db: Session = Depends(get_db),
):
    backend = get_search_backend()
    results = backend.search(db, query=q, category_slug=category, publisher=publisher)
    return [_serialize_article(a, a.summaries[0] if a.summaries else None) for a in results]
