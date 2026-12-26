# Smart Yard — synthetic replay showcase

A small, original portfolio reconstruction of the *supervision/replay concept* of
the collaborative Smart Yard railway computer-vision project. This showcase
contains **no industrial images, videos, trained weights, real camera identifiers,
real run records, or copied private repository code**. It is an independent
AI-assisted reconstruction for presentation, not a claim that these are the
original team source files or that the author built the whole team project alone.

## What it demonstrates

- Read-only detection/rail/track annotations as bounded illustrative frames.
- Persistent synthetic track identifiers, run selection, frame seek, play/pause,
  a schematic SVG visualization and event timeline.
- FastAPI run/frame/SSE contracts; the UI uses bounded sequential HTTP frame
  retrieval. SSE is available separately and tested.
- Explicit synthetic labels, validation of bounds, duplicate IDs and malformed
  input, visible unavailable/error states rather than silent fabricated fallback.

The displayed confidence is a fixed illustrative fixture value, **not measured
model confidence or accuracy**. This does not perform live inference, OCR,
segmentation, railway actuation, safety signaling, collision avoidance or
operational decision-making. There is no actual railway connection.

## Local start

Use Python 3.11 and Node.js 22. Dependencies are pinned; npm lockfile is included.
From this directory:

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m uvicorn backend.main:app --host 127.0.0.1 --port 8012
```

In another terminal:

```powershell
cd frontend
npm ci --ignore-scripts
npm run dev
```

Open the local address reported by Vite (normally http://localhost:5173).
For production-build checks use `npm run build` and `npm run preview`.
Only loopback services are intended; there is no authentication.

## Validation

```powershell
.\.venv\Scripts\python.exe -m pip install -r requirements-dev.txt
.\.venv\Scripts\python.exe -m pytest -q
cd frontend
npm test
npm run typecheck
npm run lint
npm run build
```

Backend 16/16 tests; frontend 5/5 contract tests; typecheck/lint/build passed.
Integrated HTTP smoke verified the built page, generated JS, frontend proxy
and 3 frame positions each on both synthetic runs.
Python tests used an existing matching-version isolated environment; frontend
dependencies were freshly installed from the official npm registry.
See [docs/architecture.md](docs/architecture.md).

## Original project and contribution boundary

The team project includes precomputed vision modules and a replay/supervision
backend. Juste OGODJA has a verified personal public branch contribution:
[public fork, commit 1a33fdd](https://github.com/JusteOgodja/Projet-Innov-Siana/commit/1a33fdd2a2761e55726fa92d8d8b94e45933c82f),
authored by GitHub user JusteOgodja, titled "Commit yolo model." It includes
train-detection/tracking and rail-segmentation inference scripts. This establishes
a contribution, not sole authorship, accuracy, or the provenance/permission of
every dataset. No model or dataset was fetched or run for this showcase.
The original project remains separate; no private source is reproduced here.
Publication requires the owner's explicit approval and verification of applicable
rights; no repository-wide license has been selected.
