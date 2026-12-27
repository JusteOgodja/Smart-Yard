# Smart Yard replay frontend

Original React/Vite UI for explicitly synthetic, precomputed railway-vision replay fixtures. The schematic represents coordinates from the API, not a camera image. No operational decision, model inference, control, or accuracy measurement is performed.

## Run

Requires Node 22+ and the backend listening at 127.0.0.1:8012.

```sh
npm ci --ignore-scripts
npm run dev
```

Open http://127.0.0.1:5173. Vite proxies /api to the local backend. Playback retrieves sequential frames at the nominal fixture speed (network/render latency may slow playback), and selecting/seek pauses playback. The frame list is never fabricated when the API is unavailable.

```sh
npm run test
npm run lint
npm run typecheck
npm run build
```

No external assets, analytics, network font, or third-party source code included; dependency code is installed from npm under its own licenses. The frontend consumes GET /api/runs and GET /api/runs/{id}/frames/{index}. Track bounding boxes are in fixture pixel units [x,y,width,height], rail points in the same coordinate system, confidence is a fixture number in [0,1]. This UI deliberately refuses non-synthetic data.

For an HTTP integration smoke, start the backend on 8012 and run npm run preview -- --port 5173 in another terminal. With both services listening locally, execute node --experimental-strip-types tests/http-smoke.mjs. This checks the actual built page and asset plus API proxy and sample frames, not browser interactions.

The production image is served by the separate public FastAPI entry point at the same origin; see the root README. The public service does not expose the local SSE extension.
