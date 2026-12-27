# Smart Yard | Railway computer-vision supervision

**Computer vision · Machine learning · Data engineering · Full-stack replay**

Smart Yard is a collaborative railway computer-vision project focused on train detection, tracking and rail segmentation. I contributed to those components. This repository brings together the historical model evidence and an independent, read-only supervision demo.

[Open the interactive replay console](https://smart-yard-drab.vercel.app/) · [Historical ML results](docs/historical-results.md) · [Architecture](docs/architecture.md) · [My contribution](https://github.com/JusteOgodja/Projet-Innov-Siana/commit/1a33fdd2a2761e55726fa92d8d8b94e45933c82f) · [CI checks](https://github.com/JusteOgodja/Smart-Yard/actions)

![Synthetic Smart Yard replay console, showing schematic rails and illustrative tracked objects](docs/assets/synthetic-replay.png)

![Model validation view with complete public archived curves](docs/assets/model-validation.png)

## Evidence at a glance

| Original project: archived model validation | Value | Interpretation |
|---|---:|---|
| Train detection, run `detect/train5`, final epoch 60 | 89.90% mAP50 | Bounding-box validation, not an independent test |
| Train detection, same run and epoch | 70.07% mAP50–95 | Stricter average across IoU thresholds |
| Rail masks, six-class run `segment/train`, final epoch 80 | 29.01% mask mAP50–95 | Segmentation remains a limitation |
| Rail masks, one-class run `segment/train2`, final epoch 60 | 19.31% mask mAP50–95 | Different label scheme; not a controlled comparison |

These numbers come from preserved public training logs, **not from the synthetic replay or new training**. All four complete historical traces, precision/recall, final/peak epochs, configs, source links and limitations are documented in [Historical model results](docs/historical-results.md).

![Historical validation curves for four runs](docs/assets/validation-curves.svg)

## From model outputs to supervision

| Layer | Original team project | Independent replay application |
|---|---|---|
| Perception | YOLOv11 train detection and rail segmentation | Invented bounding boxes and rail polylines |
| Temporal processing | Tracking and occupancy/event records | Deterministic track IDs and fixture annotations |
| Application | FastAPI, structured replay and React interface | Local FastAPI, validated contracts, React replay and original SVG |
| Evidence | Historical public validation logs and personal commit | 16 backend and 10 frontend tests, typecheck, lint, build and HTTP smoke |

I separate the original team's vision pipeline from this independent application so the work can be explored without sharing industrial data or the private implementation. The demo does not establish real-time inference or operational railway reliability.

## Scope

This independent, AI-assisted implementation explores the *supervision/replay concept* using synthetic fixtures. It contains **no industrial images, videos, trained weights, real camera identifiers, real run records, or copied private repository code**. It is separate from the original collaborative implementation.

## What it demonstrates

- Read-only detection/rail/track annotations as bounded illustrative frames.
- Persistent synthetic track identifiers, run selection, frame seek, play/pause,
  a schematic SVG visualization and clickable observed-event timeline.
- FastAPI run/frame/SSE contracts; the UI uses bounded sequential HTTP frame
  retrieval. SSE is available separately and tested.
- Separate model-validation view loads the same archived CSV as the results report; final and peak strict-mAP summaries are calculated from the rows.
- Explicit synthetic labels, validation of bounds, duplicate IDs and malformed
  input, visible unavailable/error states rather than silent fabricated fallback.

The displayed confidence is a fixed illustrative fixture value, **not measured
model confidence or accuracy**. This does not perform live inference, OCR,
segmentation, railway actuation, safety signaling, collision avoidance or
operational decision-making. There is no actual railway connection.

## Repository layout

- `backend/`: API contracts, deterministic fixture generator, and read-only endpoints.
- `frontend/src/replay/`: playback state, observed history, viewport, controls and inspector.
- `frontend/src/results/`: validated CSV reader, summaries and validation charts.
- `docs/`: architecture, historical source register and screenshots.
- `tests/`, `frontend/tests/`: backend and frontend automated tests.
- `.github/workflows/`: continuous integration.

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
The local development command binds the backend to loopback; it has no authentication.

## Public synthetic replay deployment

The deployment image serves the compiled React application and the bounded
FastAPI frame-read API at the same HTTPS origin. It runs without credentials
or external data. The public application has no uploads, mutations, control
routes, OpenAPI UI, live inference or access to private project material.
The local-only SSE extension is not exposed on the public service.

To exercise the production entry point locally:

```sh
cd frontend && npm ci --ignore-scripts && npm run build && cd ..
python -m uvicorn backend.public:create_app --factory --host 127.0.0.1 --port 10000
```

Open http://127.0.0.1:10000. In another terminal, run
`SMART_YARD_SMOKE_URL=http://127.0.0.1:10000 SMART_YARD_PUBLIC_SMOKE=1 node --experimental-strip-types frontend/tests/http-smoke.mjs`
(POSIX shell). CI also tests the actual Docker image. Deploy using the root
`Dockerfile` and `render.yaml` on Render's Free web-service tier, with
`/api/health` as the health check and no credentials or storage services.
Free web services can sleep when idle; initial visits may take longer.

Alternatively, import this public repository into Vercel's Hobby plan with
**FastAPI** as the framework, the repository root (not `frontend/`), production
branch `main` and no output-directory or install-command override. The
`vercel.json` build command compiles the frontend and packages it with the
single Python 3.12 ASGI function in `app.py`; no Docker, API key,
database, paid integration or other environment variables are needed.
The same bounded public API and security headers are used. Verify
`/api/health`, the replay page and frame reads after import. Hobby is
subject to Vercel's usage limits and non-commercial terms; this demo does
not require paid compute. The Docker/Render setup remains available.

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

Backend 16/16 tests; frontend 10/10 contract, event-history and metrics tests; typecheck/lint/build passed.
Integrated HTTP smoke verified the built page, generated JS, frontend proxy
and 3 frame positions each on both synthetic runs.
A Chromium browser check also exercised scenario selection, frame seeking, play/pause, event navigation, historical epoch toggles and narrow-screen overflow.
Python tests used an existing matching-version isolated environment; frontend
dependencies were freshly installed from the official npm registry.
See [docs/architecture.md](docs/architecture.md).

## My contribution to the original project

Smart Yard was developed collaboratively. My contribution included train-detection and tracking scripts and rail-segmentation inference using YOLOv11. The corresponding code is available in [my public contribution, commit 1a33fdd](https://github.com/JusteOgodja/Projet-Innov-Siana/commit/1a33fdd2a2761e55726fa92d8d8b94e45933c82f).

The historical validation results document the original experiments, not new training or an independent test. I have kept the original project separate from this implementation: no model, dataset or private source was fetched or run for the replay demo. Additional team material would require permission and verification of applicable rights before publication. No repository-wide license has been selected.
