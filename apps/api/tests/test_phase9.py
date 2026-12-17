import pytest
from fastapi.testclient import TestClient

from app.core.database import Base, SessionLocal, engine
from app.core.security import decrypt_secret, encrypt_secret, validate_ollama_url
from app.main import app
from app.seed import seed_database


def setup_module():
    Base.metadata.create_all(bind=engine)
    with SessionLocal() as db:
        seed_database(db)


def test_key_encryption_roundtrip():
    secret = "sk-test-secret-12345"
    encrypted = encrypt_secret(secret)
    assert encrypted != secret
    assert decrypt_secret(encrypted) == secret


def test_ollama_ssrf_blocks_internal_addresses():
    with pytest.raises(ValueError):
        validate_ollama_url("http://127.0.0.1:11434")
    with pytest.raises(ValueError):
        validate_ollama_url("http://169.254.169.254/latest/meta-data/")


def test_provider_settings_never_return_keys():
    client = TestClient(app)
    res = client.post(
        "/api/settings/providers",
        json={"provider": "openai", "api_key": "sk-never-return-this"},
    )
    assert res.status_code == 200

    list_res = client.get("/api/settings/providers")
    assert list_res.status_code == 200
    assert "sk-never-return-this" not in list_res.text
