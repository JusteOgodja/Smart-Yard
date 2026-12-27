# Architecture and data boundaries

```mermaid
flowchart LR
  G[Deterministic synthetic scene generator] --> V[Validated frame contract]
  V --> A[Local FastAPI read-only endpoints]
  A --> U[React replay UI / original SVG]
  A --> S[Bounded SSE contract for consumers]
```

The underlying original team system has additional camera-derived M1/M2/M3
artifacts not included here. The showcase presents the concept with wholly
invented fixtures and a new independent contract. Frame geometry is pixel-space
`[x,y,width,height]`, not geographic coordinates. The fixture uses two invented
runs, 72 and 84 frames at 6 fps. Rails are schematic polylines; train IDs and
events are deterministic. The UI never interprets the scene as live or safe.

To investigate the original ML pipeline locally, use only separately authorized
data and weights with documented licenses. Keep them outside the showcase.
An adapter must validate dimensions, timestamps, IDs and geometry before
mapping into any visualization contract, and mark data provenance honestly.
The showcase contract deliberately requires `synthetic: true`; it is not an
importer for real camera data. No input upload, file serving, control or
write operation exists in this API. The original code/test audit was performed
in a distinct private workspace and is not distributed with this showcase.

## Frontend boundaries

The application shell switches between two explicitly distinct views:

- **Supervision:** the replay hook owns network requests, aborts superseded
  requests, and validates every selected frame. During sequential playback the
  last same-run schematic can remain visible while the next frame is loading;
  the inspector never labels an earlier frame as current. The history stores
  only events from frames actually visited; selecting an event seeks to its
  frame. No inferred or invented event history is added.
- **Model results:** the view imports the single archived validation CSV under
  `docs/assets/`, validates the schema, groups the points by experiment,
  and derives the final or strict-mAP peak-row summaries. This view is independent
  of the replay API. It never turns synthetic fixture scores into model metrics.

Pure contracts, history helpers and metric parsing have dedicated unit tests.
The responsive layout is dependency-light; the backend API and private project
are unchanged.
