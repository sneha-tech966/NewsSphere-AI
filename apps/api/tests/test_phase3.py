from datetime import datetime, timezone
from fastapi.testclient import TestClient

from app.core.database import Base, SessionLocal, engine
from app.main import app
from app.models.entities import Source
from app.seed import seed_database
from app.services.ingestion.adapters import IngestedItem
from app.services.ingestion.pipeline import categorize_text, ingest_items


def setup_module():
    Base.metadata.create_all(bind=engine)
    with SessionLocal() as db:
        seed_database(db)


def test_categorize_text():
    assert categorize_text("RBI holds repo rate steady", "Inflation cools") == "economy"
    assert categorize_text("New open-weight LLM released", "AI benchmark") == "ai"


def test_deduplication_and_licensing():
    with SessionLocal() as db:
        src = db.query(Source).first()
        items = [
            IngestedItem(
                title="Unique Quantum Computing Breakthrough",
                url="https://example.com/articles/quantum-1",
                excerpt="Researchers achieved lower error rates.",
                published_at=datetime.now(timezone.utc),
                licensed_full_text="Full licensed text",
            ),
            IngestedItem(
                title="Unique Quantum Computing Breakthrough",
                url="https://example.com/articles/quantum-1",
                excerpt="Duplicate URL should be skipped.",
                published_at=datetime.now(timezone.utc),
            ),
        ]
        added = ingest_items(db, src, items)
        assert added == 1


def test_search_endpoint():
    client = TestClient(app)
    res = client.get("/api/search?q=central")
    assert res.status_code == 200
    assert len(res.json()) >= 1
