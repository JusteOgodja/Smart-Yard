# Smart Yard | Railway computer-vision portfolio

**Computer vision · Machine learning · Data engineering · Full-stack replay**

A non-confidential portfolio of a collaborative railway vision project, with historical model evidence and an independent, read-only synthetic supervision demo.

[Historical ML results](docs/historical-results.md) · [Architecture](docs/architecture.md) · [Personal contribution](https://github.com/JusteOgodja/Projet-Innov-Siana/commit/1a33fdd2a2761e55726fa92d8d8b94e45933c82f) · [CI checks](https://github.com/JusteOgodja/Smart-Yard-portfolio/actions)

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

| Layer | Original team project | Independent public showcase |
|---|---|---|
| Perception | YOLOv11 train detection and rail segmentation | Invented bounding boxes and rail polylines |
| Temporal processing | Tracking and occupancy/event records | Deterministic track IDs and fixture annotations |
| Application | FastAPI, structured replay and React interface | Local FastAPI, validated contracts, React replay and original SVG |
| Evidence | Historical public validation logs and personal commit | 16 backend and 10 frontend tests, typecheck, lint, build and HTTP smoke |

No claim of real-time model inference, operational railway reliability or individual ownership of the entire team system is made. The distinction is intentional: the demo is safe to share without the industrial data or private implementation.

## Showcase scope

A small, original portfolio reconstruction of the *supervision/replay concept* of
the collaborative Smart Yard railway computer-vision project. This showcase
contains **no industrial images, videos, trained weights, real camera identifiers,
real run records, or copied private repository code**. It is an independent
AI-assisted reconstruction for presentation, not a claim that these are the
original team source files or that the author built the whole team project alone.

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

Backend 16/16 tests; frontend 10/10 contract, event-history and metrics tests; typecheck/lint/build passed.
Integrated HTTP smoke verified the built page, generated JS, frontend proxy
and 3 frame positions each on both synthetic runs.
A Chromium browser check also exercised scenario selection, frame seeking, play/pause, event navigation, historical epoch toggles and narrow-screen overflow.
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
Publication of additional original team material requires the owner's explicit approval and verification of applicable
rights; no repository-wide license has been selected.
