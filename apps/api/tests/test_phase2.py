from fastapi.testclient import TestClient
from app.main import app
from app.core.database import Base, SessionLocal, engine
from app.seed import seed_database


def setup_module():
    Base.metadata.create_all(bind=engine)
    with SessionLocal() as db:
        seed_database(db)


def test_healthcheck():
    client = TestClient(app)
    res = client.get("/health")
    assert res.status_code == 200
    assert res.json()["status"] == "ok"


def test_categories_seeded():
    client = TestClient(app)
    res = client.get("/api/categories")
    assert res.status_code == 200
    assert len(res.json()) == 14


def test_mock_auth_me():
    client = TestClient(app)
    res = client.get("/api/me")
    assert res.status_code == 200
    assert res.json()["clerk_id"] == "demo_user_001"
