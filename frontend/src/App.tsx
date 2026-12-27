import { useState } from 'react';
import { useReplay } from './replay/useReplay.ts';
import { ReplayPage } from './replay/ReplayPage.tsx';
import { ResultsPage } from './results/ResultsPage.tsx';

export default function App() {
  const [page,setPage] = useState<'replay'|'results'>('replay');
  const replay = useReplay();
  function navigate(next: 'replay'|'results') {
    replay.pause(); setPage(next);
  }
  return <div className="shell">
    <header className="app-header">
      <a href="#main" className="brand" onClick={()=>navigate('replay')}><span className="brandmark"><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M8 4v24M24 4v24M6 9h20M6 16h20M6 23h20" stroke="currentColor" strokeWidth="2.5" fill="none"/></svg></span>
        <span><strong>Smart Yard</strong><small>Computer vision portfolio</small></span></a>
      <nav aria-label="Main navigation"><button aria-current={page==='replay'?'page':undefined} onClick={()=>navigate('replay')}>Supervision</button><button aria-current={page==='results'?'page':undefined} onClick={()=>navigate('results')}>Model results</button></nav>
      <a className="repository" href="https://github.com/JusteOgodja/Smart-Yard-portfolio" target="_blank" rel="noreferrer">Source repository ↗</a>
    </header>
    <main id="main">{page==='replay'?<ReplayPage replay={replay}/>:<ResultsPage/>}
      <footer><span>Smart Yard / Portfolio by Juste OGODJA</span><span>Original research evidence and synthetic replay are separate.</span></footer>
    </main>
  </div>;
}
