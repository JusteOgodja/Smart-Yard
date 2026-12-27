import type { Replay } from './useReplay.ts';

export function ReplayControls({ replay }: { replay: Replay }) {
  const { run, index, displayFrame, frame, playing, history, seek, toggle, error } = replay;
  const last = Math.max(0, (run?.frame_count ?? 1) - 1);
  return <div className="replay-controls">
    <div className="timeline">
      <div className="timeline-caption"><strong>Replay timeline</strong>
        <span>{run ? `Frame ${index+1} of ${run.frame_count}` : 'No run selected'}</span></div>
      <input aria-label="Seek frame" type="range" min={0} max={last} value={index}
        disabled={!run} onChange={e=>seek(Number(e.target.value))}/>
      <div className="timeline-markers" aria-label="Observed event markers">
        {[...new Set(history.map(event => event.index))].map(i =>
          <button key={i} className="timeline-marker" style={{left:`${last ? i/last*100 : 0}%`}}
            title={`Observed annotation at frame ${i+1}`} aria-label={`Jump to observed event at frame ${i+1}`} onClick={()=>seek(i)}/>)}
      </div>
    </div>
    <div className="transport">
      <button aria-label="Previous frame" disabled={!run||index===0} onClick={()=>seek(index-1)}>‹</button>
      <button className="primary-button" disabled={!run||!!error||(!playing&&!frame)} onClick={toggle}>{playing?'Ⅱ Pause':'▶ Play'}</button>
      <button aria-label="Next frame" disabled={!run||index>=last} onClick={()=>seek(index+1)}>›</button>
      <button disabled={!run} onClick={()=>seek(0)}>Reset</button>
      <span className="timecode">{displayFrame ? displayFrame.time_s.toFixed(2) : '—'} s <small>/ {run?(last/run.fps).toFixed(2):'—'} s</small></span>
    </div>
  </div>;
}
