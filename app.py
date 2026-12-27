"""Vercel's native ASGI entry point; no local-only or mutation routes."""
from backend.public import create_app

# The Vercel build compiles frontend/dist before bundling the function.
app = create_app()
