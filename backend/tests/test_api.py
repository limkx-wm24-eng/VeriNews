import json

import pytest
from fastapi.testclient import TestClient

from app.config import MAX_BODY_BYTES, MAX_TEXT_LENGTH
from app.main import create_app, get_verification_service


@pytest.fixture
def client():
    return TestClient(create_app(), raise_server_exceptions=False)


def test_health_requires_no_secrets(client, monkeypatch):
    for name in ("LLM_API_KEY", "TAVILY_API_KEY", "SVM_MODEL_PATH"):
        monkeypatch.delenv(name, raising=False)
    response = client.get("/api/health")
    assert response.status_code == 200
    assert response.json()["status"] == "ok"
    assert all(item["status"] == "unavailable" for item in response.json()["components"])
    assert "no-store" in response.headers["cache-control"]


def test_valid_submission_preserves_input_without_inventing_claims(client):
    text = "  Acme did not increase revenue by RM 2.5 million on 1 May 2025.\r\n📈  "
    response = client.post("/api/verify", json={"text": text, "article_url": "https://example.com/article"})
    assert response.status_code == 200
    body = response.json()
    assert body["original_text"] == text
    assert body["extraction"]["status"] == "unavailable"
    assert body["claims"] == []
    assert body["status"] == "unavailable"
    assert body["context"]["status"] == "not_performed"
    assert body["processing_time_ms"] >= 0
    assert len(body["request_id"]) == 36
    assert '"verdict"' not in response.text


@pytest.mark.parametrize("text", ["", "  \n\t", "12345 $$$", "Revenue\x00 grew", "x" * (MAX_TEXT_LENGTH + 1), 42])
def test_invalid_text_returns_field_error(client, text):
    response = client.post("/api/verify", json={"text": text})
    assert response.status_code == 422
    assert "text" in response.json()["error"]["fields"]
    assert "traceback" not in response.text.lower()


@pytest.mark.parametrize("url", [
    "file:///etc/passwd", "javascript:alert(1)", "http://localhost", "http://127.0.0.1/a",
    "http://[::1]", "http://169.254.169.254/latest", "https://10.0.0.1/", "http://192.168.1.2",
    "http://2130706433/", "http://0x7f.0.0.1/", "http://127.1", "https://user:secret@example.com",
    "https://example.com:8080", "https://host.local", "https://host.internal", "https://localhost./",
    "https://good.com\\@127.0.0.1", "https://example.com/\nfoo", "not a URL",
])
def test_rejects_unsafe_or_malformed_urls(client, url):
    response = client.post("/api/verify", json={"text": "Acme reported revenue.", "article_url": url})
    assert response.status_code == 422
    assert "article_url" in response.json()["error"]["fields"]
    assert "secret" not in response.text


def test_optional_url_and_boundary_text(client):
    response = client.post("/api/verify", json={"text": "A" * MAX_TEXT_LENGTH})
    assert response.status_code == 200
    assert response.json()["context"]["article_url"] is None


def test_rejects_extra_fields_and_invalid_json(client):
    assert client.post("/api/verify", json={"text": "Revenue rose.", "mode": "benchmark"}).status_code == 422
    response = client.post("/api/verify", content="{invalid", headers={"Content-Type": "application/json"})
    assert response.status_code == 422
    assert response.json()["error"]["code"] == "validation_error"


def test_body_limit_and_content_type(client):
    response = client.post("/api/verify", content=json.dumps({"text": "x" * MAX_BODY_BYTES}), headers={"Content-Type": "application/json"})
    assert response.status_code == 413
    assert client.post("/api/verify", content="hello").status_code == 415


def test_cors_uses_explicit_local_origins(client):
    headers = {"Origin": "http://localhost:5173", "Access-Control-Request-Method": "POST", "Access-Control-Request-Headers": "Content-Type"}
    response = client.options("/api/verify", headers=headers)
    assert response.status_code == 200
    assert response.headers["access-control-allow-origin"] == "http://localhost:5173"
    headers["Origin"] = "https://untrusted.example"
    assert client.options("/api/verify", headers=headers).status_code == 400


def test_unhandled_failure_does_not_expose_secrets():
    class BrokenService:
        async def verify(self, request):
            raise RuntimeError("private-key-secret")
    app = create_app()
    app.dependency_overrides[get_verification_service] = lambda: BrokenService()
    response = TestClient(app, raise_server_exceptions=False).post("/api/verify", json={"text": "Revenue rose."})
    assert response.status_code == 500
    assert response.json()["error"]["code"] == "internal_error"
    assert "private-key-secret" not in response.text


def test_not_found_is_structured(client):
    response = client.get("/api/missing")
    assert response.status_code == 404
    assert response.json()["error"]["code"] == "http_error"
