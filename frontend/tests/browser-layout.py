"""Measure real Chromium layout during playback, including pending HTTP frames.

Run against the built same-origin app; no mocks or external/private sources.
"""
import os
import time

from playwright.sync_api import expect, sync_playwright

BASE = os.environ.get("SMART_YARD_SMOKE_URL", "http://127.0.0.1:10000")
CHROMIUM = os.environ.get("SMART_YARD_CHROMIUM")
PANELS = [
    ".replay-panel", ".viewport", ".schematic", ".replay-controls",
    ".transport", ".tracks-panel", ".inspector-body",
    ".events-panel", ".event-list", "footer",
]
# Include desktop, tablet (stacked viewport, side-by-side inspector), and mobile.
SIZES = [(1366, 768), (820, 1024), (390, 844), (320, 720)]


def verify(browser, size, scenario):
    width, height = size
    page = browser.new_page(viewport={"width": width, "height": height})
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    try:
        page.goto(BASE, wait_until="domcontentloaded")
        play = page.get_by_role("button", name="▶ Play")
        page.get_by_role("button", name=scenario, exact=False).click()
        play.wait_for()
        expect(play).to_be_enabled(timeout=15000)
        page.locator(".schematic").wait_for()
        tracks = page.locator(".track").count()
        assert tracks == (1 if "Yard A" in scenario else 2), tracks
        # Force a meaningful pending interval while leaving the real response untouched.
        def delay(route):
            time.sleep(0.10)
            route.continue_()
        page.route("**/api/runs/*/frames/*", delay)
        play.scroll_into_view_if_needed()
        page.evaluate("""selectors => {
          const rects = () => selectors.map(selector => {
            const el = document.querySelector(selector);
            if (!el) return null;
            const { x, y, width, height } = el.getBoundingClientRect();
            return [x + scrollX, y + scrollY, width, height];
          });
          const baseline = rects();
          const state = { baseline, samples: 0, delta: 0, failures: [],
            counts: new Set(), states: new Set(), frames: new Set() };
          window.layoutCheck = state;
          function sample() {
            state.samples++;
            const current = rects();
            current.forEach((r, i) => {
              if (!r || !baseline[i]) {
                if (state.failures.length < 10) state.failures.push(selectors[i] + ' disappeared');
                return;
              }
              const delta = Math.max(...r.map((n, j) => Math.abs(n - baseline[i][j])));
              state.delta = Math.max(state.delta, delta);
              if (delta > 1 && state.failures.length < 10)
                state.failures.push(selectors[i] + ': ' + delta.toFixed(2) + ' px');
            });
            state.counts.add(document.querySelectorAll('.track').length);
            state.states.add(document.querySelector('.status').textContent);
            state.frames.add(document.querySelector('.timeline-caption span').textContent);
            if (document.documentElement.scrollWidth > innerWidth && state.failures.length < 10)
              state.failures.push('horizontal overflow');
            requestAnimationFrame(sample);
          }
          requestAnimationFrame(sample);
        }""", PANELS)
        play.click()
        # Observe normal playback through at least one event-history growth.
        # Poll a monotonic count of visited frame captions rather than waiting for
        # one transient caption, which can be missed under loaded CI scheduling.
        deadline = time.monotonic() + 30
        while page.evaluate("layoutCheck.frames.size") < 16:
            if time.monotonic() >= deadline:
                raise AssertionError("Replay did not advance through 16 frames")
            page.wait_for_timeout(100)
        pause = page.get_by_role("button", name="Ⅱ Pause")
        if pause.is_visible():
            pause.click()
        # Capture after the next paint, with the paused frame loaded.
        expect(play).to_be_enabled(timeout=15000)
        page.wait_for_timeout(250)
        report = page.evaluate("""() => ({
          samples: layoutCheck.samples, delta: layoutCheck.delta,
          failures: layoutCheck.failures, counts: [...layoutCheck.counts],
          statuses: [...layoutCheck.states], frames: layoutCheck.frames.size,
          events: document.querySelectorAll('.event-row').length,
          aspect: (() => { const r=document.querySelector('.viewport').getBoundingClientRect(); return r.width/r.height; })()
        })""")
        assert report["samples"] > 20 and report["frames"] >= 12, report
        assert "Buffering" in report["statuses"], report
        assert report["counts"] == [tracks], report
        assert report["events"] > tracks, report
        assert abs(report["aspect"] - 16 / 9) < 0.01, report
        assert not report["failures"], report
        assert not errors, errors
        print(f"{width}×{height} {scenario}: {report['samples']} samples; "
              f"{report['frames']} frames; max displacement {report['delta']:.2f}px; "
              f"{report['events']} observed events; no overflow", flush=True)
    finally:
        page.close()


if __name__ == "__main__":
    with sync_playwright() as playwright:
        options = {"executable_path": CHROMIUM} if CHROMIUM else {}
        browser = playwright.chromium.launch(**options)
        try:
            for size in SIZES:
                for scenario in ("Yard A", "Yard B"):
                    verify(browser, size, scenario)
        finally:
            browser.close()
