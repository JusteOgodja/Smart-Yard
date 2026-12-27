import { useEffect, useState } from 'react';
import { clampIndex, fetchJson, framePath, parseFrame, parseRuns, type Frame, type Run } from '../contract.ts';
import { rememberFrame, type ObservedEvent } from './history.ts';

export function useReplay() {
  const [runs, setRuns] = useState<Run[]>([]);
  const [run, setRun] = useState<Run | null>(null);
  const [index, setIndex] = useState(0);
  const [frame, setFrame] = useState<Frame | null>(null);
  const [history, setHistory] = useState<ObservedEvent[]>([]);
  const [playing, setPlaying] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [retry, setRetry] = useState(0);
  const [frameRetry, setFrameRetry] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true); setError(''); setRuns([]); setRun(null);
    setFrame(null); setHistory([]); setPlaying(false);
    fetchJson('/api/runs', controller.signal).then(parseRuns).then(data => {
      if (controller.signal.aborted) return;
      setRuns(data); setRun(data[0] ?? null); setIndex(0);
    }).catch(e => { if (!controller.signal.aborted) setError(String(e.message ?? e)); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [retry]);

  useEffect(() => {
    if (!run) return;
    const controller = new AbortController();
    setLoading(true); setError('');
    fetchJson(framePath(run, index), controller.signal)
      .then(payload => parseFrame(payload, run, index))
      .then(next => {
        if (controller.signal.aborted) return;
        setFrame(next); setHistory(previous => rememberFrame(previous, next));
      }).catch(e => {
        if (!controller.signal.aborted) { setFrame(null); setError(String(e.message ?? e)); setPlaying(false); }
      }).finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [run, index, frameRetry]);

  const current = frame && run && frame.run_id === run.id && frame.index === index ? frame : null;
  const pending = loading || Boolean(run && !current && !error);
  useEffect(() => {
    if (!playing || !run || !current) return;
    if (index >= run.frame_count - 1) { setPlaying(false); return; }
    const timer = window.setTimeout(() => setIndex(i => clampIndex(i + 1, run)), Math.max(50, 1000 / run.fps));
    return () => window.clearTimeout(timer);
  }, [playing, run, current, index]);

  function choose(id: string) {
    if (id === run?.id) return;
    setPlaying(false); setFrame(null); setHistory([]); setError(''); setIndex(0);
    setRun(runs.find(candidate => candidate.id === id) ?? null);
  }
  function seek(next: number) {
    if (run) { setPlaying(false); setIndex(clampIndex(next, run)); }
  }
  function toggle() {
    if (playing) setPlaying(false);
    else if (run && current && !error) {
      if (index === run.frame_count - 1) setIndex(0);
      setPlaying(true);
    }
  }
  return { runs, run, index, frame: current, displayFrame: current ?? (playing && !error && frame?.run_id === run?.id ? frame : null), history, playing, loading: pending, error,
    choose, seek, toggle, pause: () => setPlaying(false),
    retry: () => run ? setFrameRetry(v => v + 1) : setRetry(v => v + 1) };
}
export type Replay = ReturnType<typeof useReplay>;
