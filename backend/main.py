"""Local read-only replay API. No external cameras, models, or controls."""
import asyncio
from fastapi import APIRouter, FastAPI, HTTPException, Query, Request
from fastapi.responses import StreamingResponse
from fastapi.middleware.cors import CORSMiddleware
from .contracts import Frame
from .replay import BY_ID, RUNS, frame_at

app=FastAPI(title="Smart Yard | Synthetic replay",version="0.1.0")
read_router=APIRouter()
app.add_middleware(CORSMiddleware,allow_origins=["http://localhost:5174","http://127.0.0.1:5174"],allow_methods=["GET"],allow_headers=["*"])

def require_run(run_id):
    run=BY_ID.get(run_id)
    if run is None: raise HTTPException(404,"Unknown synthetic run")
    return run

@read_router.get("/api/health")
def health():
    return {"status":"ok","mode":"synthetic_replay","live_inference":False,"control_enabled":False}

@read_router.get("/api/runs")
def runs():
    return {"runs":RUNS}

@read_router.get("/api/runs/{run_id}/frames/{index}",response_model=Frame)
def get_frame(run_id:str,index:int):
    run=require_run(run_id)
    if not 0<=index<run.frame_count:
        raise HTTPException(404,"Frame outside replay")
    return frame_at(run,index)

@app.get("/api/runs/{run_id}/events")
async def stream(run_id:str,request:Request,start:int=Query(0,ge=0),limit:int=Query(600,ge=1,le=600)):
    run=require_run(run_id)
    if start>=run.frame_count: raise HTTPException(404,"Frame outside replay")
    async def generate():
        for index in range(start,min(start+limit,run.frame_count)):
            if await request.is_disconnected(): break
            yield f"event: frame\ndata: {frame_at(run,index).model_dump_json()}\n\n"
            if index+1<min(start+limit,run.frame_count): await asyncio.sleep(1/run.fps)
    return StreamingResponse(generate(),media_type="text/event-stream",headers={"Cache-Control":"no-store","X-Content-Type-Options":"nosniff"})

app.include_router(read_router)
