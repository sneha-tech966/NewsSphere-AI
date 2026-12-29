from datetime import datetime, timedelta, timezone
from fastapi.testclient import TestClient

from app.core.database import Base, SessionLocal, engine
from app.main import app
from app.models.entities import Article, Category, Source
from app.services.ingestion.adapters import clean_text


def setup_module():
    Base.metadata.create_all(bind=engine)


def test_clean_text_decodes_entities_and_strips_tags():
    raw = "AI models &amp; <b>robots</b> are evolving&#8230;"
    assert clean_text(raw) == "AI models & robots are evolving…"


def test_timeline_sorting_dedupe_and_empty_state():
    with SessionLocal() as db:
        cat = db.query(Category).first()
        src = db.query(Source).first()
        if not src:
            src = Source(name="Test Wire", adapter_type="rss", url="https://test.example/rss", allows_full_text=False)
            db.add(src)
            db.flush()

        now = datetime.now(timezone.utc)
        for idx, (title, days_ago) in enumerate([
            ("Later AI Milestone", 1),
            ("Earlier AI Milestone", 5),
            ("Earlier AI Milestone", 4),  # near-duplicate title
        ]):
            url = f"https://test.example/ai-{idx}-{days_ago}"
            if not db.query(Article).filter(Article.url == url).first():
                db.add(
                    Article(
                        source_id=src.id,
                        category_id=cat.id,
                        title=title,
                        url=url,
                        excerpt="AI research progress.",
                        published_at=now - timedelta(days=days_ago),
                    )
                )
        db.commit()

    client = TestClient(app)
    res = client.get("/api/timelines?topic=AI")
    assert res.status_code == 200
    data = res.json()
    assert data["enough_coverage"] is True
    assert data["milestones"][0]["title"] == "Earlier AI Milestone"

    empty_res = client.get("/api/timelines?topic=xyznonexistenttopic999")
    assert empty_res.status_code == 200
    assert empty_res.json()["enough_coverage"] is False
