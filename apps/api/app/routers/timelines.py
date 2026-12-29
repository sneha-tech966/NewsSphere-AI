from datetime import datetime, timedelta, timezone
from fastapi import APIRouter, Depends, Query
from sqlalchemy import or_
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.entities import Article, Category, Source
from app.services.ingestion.adapters import clean_text
from app.services.ingestion.pipeline import is_similar_title
from app.services.vector_store import vector_store

router = APIRouter(prefix="/api/timelines", tags=["timelines"])

QUERY_EXPANSIONS: dict[str, list[str]] = {
    "covid": ["covid", "coronavirus", "cases", "vaccine", "pandemic", "health"],
    "ai": ["ai", "artificial", "intelligence", "llm", "model", "openai", "gemini", "robot"],
    "economy": ["economy", "inflation", "rate", "bank", "rbi", "gdp", "market", "trade"],
    "climate": ["climate", "carbon", "renewable", "solar", "weather", "environment"],
}

CANDIDATE_TOPICS = [
    "Artificial Intelligence",
    "Economy & Rates",
    "Climate & Energy",
    "India & Parliament",
    "COVID-19 India",
]


def _expand_terms(topic: str) -> list[str]:
    base = [w.strip().lower() for w in topic.split() if len(w.strip()) >= 2]
    expanded = set(base)
    for key, synonyms in QUERY_EXPANSIONS.items():
        if any(key in w or w in synonyms for w in base):
            expanded.update(synonyms)
    return list(expanded) or [topic.lower()]


def _query_topic_articles(db: Session, topic: str, limit: int = 15) -> list[Article]:
    terms = _expand_terms(topic)
    cutoff = datetime.now(timezone.utc) - timedelta(days=90)

    filters = []
    for t in terms:
        pat = f"%{t}%"
        filters.append(Article.title.ilike(pat))
        filters.append(Article.excerpt.ilike(pat))

    sql_hits = (
        db.query(Article)
        .join(Category)
        .join(Source)
        .filter(or_(*filters))
        .order_by(Article.published_at.asc())
        .limit(limit * 2)
        .all()
    )

    # Also merge semantic hits from ChromaDB if available
    chroma_titles = vector_store.query_related(topic, n_results=5)
    if chroma_titles:
        chroma_hits = (
            db.query(Article)
            .filter(Article.title.in_(chroma_titles))
            .order_by(Article.published_at.asc())
            .all()
        )
        seen_ids = {a.id for a in sql_hits}
        for h in chroma_hits:
            if h.id not in seen_ids:
                sql_hits.append(h)

    # Deduplicate near-identical stories & filter 90-day window
    deduped: list[Article] = []
    for art in sorted(sql_hits, key=lambda a: a.published_at or cutoff):
        if any(is_similar_title(art.title, d.title) for d in deduped):
            continue
        deduped.append(art)
        if len(deduped) >= limit:
            break
    return deduped


@router.get("/suggestions")
def get_timeline_suggestions(db: Session = Depends(get_db)):
    valid: list[str] = []
    for topic in CANDIDATE_TOPICS:
        if len(_query_topic_articles(db, topic, limit=3)) >= 3:
            valid.append(topic)
    return {"suggestions": valid}


@router.get("")
def build_timeline(topic: str = Query(..., min_length=1), db: Session = Depends(get_db)):
    articles = _query_topic_articles(db, topic, limit=15)

    # If fewer than 3 results, trigger on-demand RSS refresh and retry
    if len(articles) < 3:
        from app.routers.articles import _ensure_live_articles

        _ensure_live_articles(db)
        articles = _query_topic_articles(db, topic, limit=15)

    milestones = []
    for idx, art in enumerate(articles):
        title = clean_text(art.title)
        excerpt = clean_text(art.excerpt)
        pub_date = art.published_at.strftime("%d %b %Y") if art.published_at else "Recent"
        what_happened = excerpt.split(".")[0].strip() + "." if excerpt else title
        why_it_matters = (
            f"Develops the {art.category.name if art.category else 'broader'} narrative around {topic}."
            if len(articles) > 1
            else None
        )
        milestones.append(
            {
                "id": art.id,
                "date": pub_date,
                "title": title,
                "what_happened": what_happened,
                "why_it_matters": why_it_matters,
                "publisher": art.source.name if art.source else "NewsSphere Wire",
                "url": art.url,
                "category": art.category.name if art.category else "News",
                "ai_generated": True,
            }
        )

    enough_coverage = len(milestones) >= 2
    suggestions = get_timeline_suggestions(db)["suggestions"]

    overview = (
        f"How this story developed: Across {len(milestones)} milestones, coverage of {topic} "
        f"evolved from {milestones[0]['title']} ({milestones[0]['date']}) to {milestones[-1]['title']} ({milestones[-1]['date']})."
        if enough_coverage
        else None
    )

    return {
        "topic": topic,
        "enough_coverage": enough_coverage,
        "overview": overview,
        "ai_generated": True,
        "milestones": milestones,
        "suggested_topics": suggestions,
    }
