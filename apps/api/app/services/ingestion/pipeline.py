from sqlalchemy.orm import Session

from app.models.entities import Article, Category, Source
from app.services.ingestion.adapters import IngestedItem, LicensedAPIAdapter, RSSAdapter
from app.services.vector_store import vector_store

CATEGORY_KEYWORDS: dict[str, list[str]] = {
    "ai": ["ai", "llm", "machine learning", "neural", "model", "openai", "gemini"],
    "technology": ["tech", "software", "chip", "cloud", "cyber", "app", "digital"],
    "economy": ["inflation", "gdp", "central bank", "rate", "fiscal", "rbi", "trade"],
    "business": ["market", "startup", "merger", "earnings", "company", "ipo"],
    "science": ["climate", "space", "research", "physics", "biology", "quantum"],
    "health": ["health", "vaccine", "hospital", "medical", "nutrition", "disease"],
    "education": ["school", "university", "exam", "upsc", "student", "curriculum"],
    "environment": ["carbon", "renewable", "solar", "forest", "monsoon", "water"],
    "sports": ["cricket", "olympics", "football", "tournament", "match", "tennis"],
    "entertainment": ["film", "music", "cinema", "streaming", "festival", "book"],
    "india": ["india", "delhi", "mumbai", "parliament", "rupee", "monsoon"],
    "world": ["un", "europe", "us", "global", "treaty", "summit"],
    "editorials": ["editorial", "analysis", "perspective"],
    "opinion": ["opinion", "column", "viewpoint"],
}


def categorize_text(title: str, excerpt: str) -> str:
    text = f"{title} {excerpt}".lower()
    for slug, keywords in CATEGORY_KEYWORDS.items():
        if any(kw in text for kw in keywords):
            return slug
    return "world"


def is_similar_title(title_a: str, title_b: str) -> bool:
    """Lightweight token-overlap similarity check (complemented by ChromaDB in prod)."""
    tokens_a = set(title_a.lower().split())
    tokens_b = set(title_b.lower().split())
    if not tokens_a or not tokens_b:
        return False
    overlap = len(tokens_a & tokens_b) / max(len(tokens_a | tokens_b), 1)
    return overlap >= 0.8


def ingest_items(db: Session, source: Source, items: list[IngestedItem]) -> int:
    """Deduplicate by URL and title/embedding similarity, categorize, and store."""
    existing_urls = {u[0] for u in db.query(Article.url).all()}
    recent_titles = [t[0] for t in db.query(Article.title).order_by(Article.id.desc()).limit(200).all()]
    cat_map = {c.slug: c.id for c in db.query(Category).all()}

    added = 0
    for item in items:
        if item.url in existing_urls:
            continue
        if any(is_similar_title(item.title, t) for t in recent_titles):
            continue

        slug = categorize_text(item.title, item.excerpt)
        category_id = cat_map.get(slug) or next(iter(cat_map.values()))

        article = Article(
            source_id=source.id,
            category_id=category_id,
            title=item.title,
            url=item.url,
            image_url=item.image_url,
            excerpt=item.excerpt,
            licensed_full_text=item.licensed_full_text if source.allows_full_text else None,
            published_at=item.published_at,
        )
        db.add(article)
        db.flush()
        vector_store.index_article(article.id, article.title, article.excerpt, slug)
        existing_urls.add(item.url)
        recent_titles.append(item.title)
        added += 1

    db.commit()
    return added


def run_source_ingestion(db: Session, source: Source) -> int:
    adapter = LicensedAPIAdapter() if source.adapter_type == "api" else RSSAdapter()
    items = adapter.fetch(source.url, allows_full_text=source.allows_full_text)
    return ingest_items(db, source, items)
