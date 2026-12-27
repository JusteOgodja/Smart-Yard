import type { Replay } from './useReplay.ts';
import { trackColor } from './history.ts';

export function Inspector({ replay }: { replay: Replay }) {
  const { displayFrame: frame, history, seek, index } = replay;
  return <aside className="inspector">
    <section className="panel tracks-panel">
      <div className="panel-heading"><div><h2>Tracked objects</h2><p>Displayed frame only</p></div><span className="count">{frame?.objects.length ?? '—'}</span></div>
      <div className="inspector-body" role="region" aria-label="Tracked object details" tabIndex={0}>{frame?.objects.length ? frame.objects.map(o => <article className="track" key={o.id}>
        <div className="track-title"><span className="track-dot" style={{background:trackColor(o.id)}}/>{o.id}<span className="track-kind">{o.label}</span></div>
        <div className="track-details"><span>Fixture score</span><b>{Math.round(o.confidence*100)}%</b></div>
        <div className="score-meter"><span style={{width:`${o.confidence*100}%`, background:trackColor(o.id)}}/></div>
        <small>Box: {o.bbox.map(n=>n.toFixed(0)).join(' × ')} px</small>
      </article>) : <p className="empty-copy">{frame?'No objects in this frame.':'Waiting for selected frame.'}</p>}</div>
      <p className="panel-note">Scores are invented fixture values, not measured model confidence.</p>
    </section>
    <section className="panel events-panel">
      <div className="panel-heading"><div><h2>Observed events</h2><p>Annotations from visited frames</p></div><span className="count">{history.length}</span></div>
      <div className="event-list" role="region" aria-label="Observed event history" tabIndex={0}>{history.length ? [...history].reverse().map((event,i)=>
        <button className={`event-row ${event.index===index?'selected':''}`} key={`${event.index}-${i}`} onClick={()=>seek(event.index)}>
          <span className="event-time">{event.time.toFixed(1)} s</span>
          <span><strong>{event.kind.replaceAll('_',' ')}</strong><small>{event.description}</small></span>
          <span aria-hidden="true">›</span>
        </button>) : <p className="empty-copy">Play the replay or seek to an annotated frame.</p>}</div>
      <p className="panel-note">Select an observed event to revisit its frame. Skipped frames are not inferred.</p>
    </section>
  </aside>;
}
