import json
import pytest
from fastapi.testclient import TestClient
from pydantic import ValidationError
from backend.main import app
from backend.contracts import Frame
from backend.replay import RUNS, frame_at

client=TestClient(app)

def test_every_frame_is_valid_and_deterministic():
    for run in RUNS:
        frames=[frame_at(run,i) for i in range(run.frame_count)]
        assert frames==[frame_at(run,i) for i in range(run.frame_count)]
        assert all(f.synthetic and f.index==i for i,f in enumerate(frames))
        assert frames[0].objects[0].id==frames[-1].objects[0].id
        assert frames[0].objects[0].bbox!=frames[-1].objects[0].bbox

@pytest.mark.parametrize("change", [
    {"synthetic":False},{"width":0},{"index":-1},{"rails":[[(1,1),(-1,0)]]},
    {"objects":[{"id":"x","label":"train","bbox":(0,0,0,5),"confidence":0.9}]},
    {"objects":[{"id":"x","label":"train","bbox":(0,0,20,20),"confidence":float("nan")}]},
])
def test_invalid_contract(change):
    frame=frame_at(RUNS[0],0).model_dump()
    with pytest.raises(ValidationError):
        Frame.model_validate({**frame,**change})

def test_listing_and_health():
    assert client.get("/api/health").json()["live_inference"] is False
    assert len(client.get("/api/runs").json()["runs"])==2

@pytest.mark.parametrize("path,status", [
    ("/api/runs/missing/frames/0",404),("/api/runs/yard-morning/frames/-1",404),
    ("/api/runs/yard-morning/frames/72",404),("/api/runs/yard-morning/frames/no",422),
    ("/api/runs/yard-morning/events?start=-1",422),("/api/runs/yard-morning/events?start=72",404),
])
def test_invalid_requests(path,status):
    assert client.get(path).status_code==status

def test_sse_matches_frame_and_starts_at_requested_index():
    response=client.get("/api/runs/yard-morning/events?start=4&limit=2")
    assert response.status_code==200
    assert "text/event-stream" in response.headers["content-type"]
    payloads=[json.loads(line[6:]) for line in response.text.splitlines() if line.startswith("data: ")]
    assert len(payloads)==2
    assert payloads==[client.get(f"/api/runs/yard-morning/frames/{n}").json() for n in (4,5)]

def test_no_control_api():
    assert client.post("/api/control",json={"command":"move"}).status_code==404
