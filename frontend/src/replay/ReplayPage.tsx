import type { Replay } from './useReplay.ts';
import { YardViewport } from './YardViewport.tsx';
import { ReplayControls } from './ReplayControls.tsx';
import { Inspector } from './Inspector.tsx';

export function ReplayPage({ replay }: { replay: Replay }) {
  const { runs, run, frame, displayFrame, loading, error, playing, choose, retry } = replay;
  return <>
    <div className="page-heading"><div><p className="section-label">Railway computer vision</p><h1>Yard supervision</h1>
      <p>Explore track identities, rail geometry and annotated events in a read-only replay.</p></div>
      <aside className="scope-note"><b>Illustrative replay</b><span>No live camera, control system, or validated safety decisions.</span></aside></div>
    {error && <div role="alert" className="error"><div><b>Replay unavailable</b><p>{error}</p></div><button onClick={retry}>Retry</button></div>}
    <section className="scenario-picker" aria-label="Replay scenarios">
      {runs.map((item,i)=><button key={item.id} className={`scenario ${run?.id===item.id?'active':''}`}
        aria-pressed={run?.id===item.id} onClick={()=>choose(item.id)}>
        <span className="scenario-icon" aria-hidden="true"><svg viewBox="0 0 44 44"><path d="M5 12H39M5 18H39M5 28H39M5 34H39" stroke="currentColor" strokeWidth="1.5"/><rect x="9" y="9" width="14" height="12" rx="2" fill="currentColor"/>{i===1&&<rect x="24" y="25" width="12" height="12" rx="2" fill="currentColor"/>}</svg></span>
        <span><strong>{item.label}</strong><small>{item.frame_count} frames · {item.fps} fps · {((item.frame_count-1)/item.fps).toFixed(1)} s</small></span>
        <span className="scenario-indicator" aria-hidden="true">{run?.id===item.id?'●':'○'}</span>
      </button>)}
      {!runs.length && <p className="empty-copy">{loading?'Retrieving scenarios…':'No scenarios available.'}</p>}
    </section>
    <div className="workspace">
      <section className="panel replay-panel">
        <div className="panel-heading"><div><h2>{run?.label ?? 'Replay viewport'}</h2><p>Read-only, deterministic fixture</p></div>
          <span className={`status ${error?'failure':''}`} role="status"><i/>{error?'Unavailable':loading?(displayFrame?'Loading next frame':'Loading'):playing?'Playing':frame?'Ready':'Idle'}</span></div>
        <div className="viewport">{displayFrame ? <YardViewport frame={displayFrame}/> : <div className="empty"><h3>{loading?'Loading selected frame…':error?'Frame unavailable':'Select a scenario'}</h3><p>{error?'Reconnect to the local API and retry.':'No unverified fallback footage is shown.'}</p></div>}</div>
        <div className="legend"><span><i className="rail-key"/> Rail geometry</span><span><i className="box-key"/> Tracked object</span><span>Illustrative coordinates</span></div>
        <ReplayControls replay={replay}/>
      </section>
      <Inspector replay={replay}/>
    </div>
  </>;
}
