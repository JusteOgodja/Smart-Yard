"""Same-origin, read-only deployment of the independent synthetic replay.

The local API retains its tested SSE extension. Only bounded frame reads,
the scenario list, health, and the compiled frontend are exposed here.
No user data, private source, uploads, external cameras, or model inference.
"""
from pathlib import Path

from fastapi import FastAPI, Request
from fastapi.staticfiles import StaticFiles

from .main import read_router


def create_app(dist: Path | None = None) -> FastAPI:
    assets = dist if dist is not None else Path(__file__).resolve().parents[1] / "frontend" / "dist"
    if not (assets / "index.html").is_file():
        raise RuntimeError("Build frontend/dist before starting the public replay")
    app = FastAPI(
        title="Smart Yard | Public synthetic replay",
        docs_url=None,
        redoc_url=None,
        openapi_url=None,
    )

    @app.middleware("http")
    async def response_security(request: Request, call_next):
        response = await call_next(request)
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["Referrer-Policy"] = "no-referrer"
        response.headers["X-Frame-Options"] = "DENY"
        response.headers["Permissions-Policy"] = "camera=(), microphone=(), geolocation=()"
        response.headers["Content-Security-Policy"] = (
            "default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; "
            "img-src 'self' data:; font-src 'self'; connect-src 'self'; "
            "base-uri 'none'; form-action 'none'; frame-ancestors 'none'; object-src 'none'"
        )
        if request.url.path == "/" or request.url.path.startswith("/api/"):
            response.headers["Cache-Control"] = "no-store"
        return response

    app.include_router(read_router)
    app.mount("/", StaticFiles(directory=assets, html=True), name="frontend")
    return app
