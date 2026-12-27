from fastapi.testclient import TestClient
import pytest

from backend.public import create_app


def test_missing_frontend_fails_closed(tmp_path):
    with pytest.raises(RuntimeError, match="Build frontend"):
        create_app(tmp_path)


@pytest.fixture
def client(tmp_path):
    (tmp_path / "index.html").write_text("<h1>Smart Yard</h1>", encoding="utf-8")
    (tmp_path / "example.js").write_text("console.log('replay');", encoding="utf-8")
    return TestClient(create_app(tmp_path))


def test_frontend_and_read_only_api_share_origin(client):
    html = client.get("/")
    assert html.status_code == 200 and "Smart Yard" in html.text
    assert "frame-ancestors 'none'" in html.headers["content-security-policy"]
    assert html.headers["x-content-type-options"] == "nosniff"
    assert client.get("/example.js").status_code == 200
    health = client.get("/api/health").json()
    assert health["mode"] == "synthetic_replay" and not health["live_inference"]
    run = client.get("/api/runs").json()["runs"][0]
    frame = client.get(f"/api/runs/{run['id']}/frames/0").json()
    assert frame["synthetic"] is True
    assert client.get(f"/api/runs/{run['id']}/frames/{run['frame_count']}").status_code == 404


def test_public_excludes_stream_mutation_and_docs(client):
    assert client.get("/api/runs/yard-morning/events").status_code == 404
    assert client.post("/api/control", json={"command": "move"}).status_code in {404, 405}
    assert client.post("/api/runs").status_code == 405
    assert client.get("/docs").status_code == 404
    assert client.get("/openapi.json").status_code == 404
    assert client.get("/.env").status_code == 404
    assert client.get("/backend/main.py").status_code == 404
    assert client.get("/api/not-a-route").status_code == 404
