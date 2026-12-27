import { useState } from 'react';
import csv from '../../../docs/assets/validation-metrics.csv?raw';
import { finalAndPeak, groupMetrics, parseMetrics, type Metric } from './metrics.ts';

const groups = groupMetrics(parseMetrics(csv));
const source = 'https://github.com/JusteOgodja/Projet-Innov-Siana/blob/1a33fdd2a2761e55726fa92d8d8b94e45933c82f/yolo/runs/';
const names: Record<string,string> = { 'detect/train':'Detection / initial run', 'detect/train5':'Detection / later run', 'segment/train':'Segmentation / six classes', 'segment/train2':'Segmentation / one class' };
const percent=(value:number)=>(value*100).toFixed(2)+'%';
const detection = finalAndPeak(groups.find(group=>group[0].run==='detect/train5')!).final;
const segmentation = finalAndPeak(groups.find(group=>group[0].run==='segment/train')!).final;
function Plot({group}:{group:Metric[]}) {
  const last=group[group.length-1].epoch;
  const path=(key:'map50'|'map50_95')=>group.map((p,i)=>`${i===0?'M':'L'} ${44+(p.epoch-1)/Math.max(1,last-1)*410} ${168-p[key]*140}`).join(' ');
  return <svg viewBox="0 0 480 205" className="metric-chart" role="img" aria-label={`Validation mAP curves over ${last} epochs for ${group[0].run}`}>
    {[0,.25,.5,.75,1].map(v=><g key={v}><line x1="44" x2="454" y1={168-v*140} y2={168-v*140} stroke="#dce5e8"/><text x="35" y={172-v*140} textAnchor="end">{v*100}%</text></g>)}
    <path d={path('map50')} fill="none" stroke="#147a8b" strokeWidth="2.6"/>
    <path d={path('map50_95')} fill="none" stroke="#c07928" strokeWidth="2.6"/>
    <text x="44" y="188">1</text><text x="454" y="188" textAnchor="end">{last}</text><text x="250" y="201" textAnchor="middle">Epoch</text>
  </svg>;
}
export function ResultsPage() {
  const [summary,setSummary]=useState<'final'|'peak'>('final');
  return <>
    <div className="page-heading"><div><p className="section-label">Original project evidence</p><h1>Model validation</h1>
      <p>Four archived YOLOv11 training histories, preserved at their public source commit.</p></div>
      <aside className="scope-note"><b>Historical validation only</b><span>Not new training, independent test results, or live replay performance.</span></aside></div>
    <div className="results-summary">
      <div><span>Detection / later run</span><b>{percent(detection.map50)}</b><small>Box mAP50 at final epoch {detection.epoch}</small></div>
      <div><span>Detection / stricter metric</span><b>{percent(detection.map50_95)}</b><small>Box mAP50–95, same epoch</small></div>
      <div><span>Segmentation / six classes</span><b>{percent(segmentation.map50_95)}</b><small>Mask mAP50–95 at final epoch {segmentation.epoch}</small></div>
    </div>
    <div className="results-toolbar"><div><h2>Validation histories</h2><p>All {groups.reduce((sum, group)=>sum+group.length,0)} logged epochs; comparable measures within each run only.</p></div><div className="segmented" aria-label="Select metric summary">
      <button aria-pressed={summary==='final'} onClick={()=>setSummary('final')}>Final epoch</button>
      <button aria-pressed={summary==='peak'} onClick={()=>setSummary('peak')}>Peak strict mAP</button>
    </div></div>
    <div className="result-grid">{groups.map(group=>{
      const row=finalAndPeak(group)[summary];
      return <article className="panel result" key={row.run}>
        <div className="panel-heading"><div><h2>{names[row.run]??row.run}</h2><p>{row.run} · {row.task==='box'?'Box':'Mask'} metrics</p></div><span className="count">Epoch {row.epoch}</span></div>
        <div className="chart-wrap"><Plot group={group}/><div className="chart-legend"><span><i/> mAP50</span><span><i/> mAP50–95</span></div></div>
        <dl className="metric-grid">{(['precision','recall','map50','map50_95'] as const).map((key,i)=><div key={key}><dt>{['Precision','Recall','mAP50','mAP50–95'][i]}</dt><dd>{percent(row[key])}</dd></div>)}</dl>
        <a className="source-link" href={source+row.run+'/results.csv'} target="_blank" rel="noreferrer">Inspect original CSV ↗</a>
      </article>;
    })}</div>
    <section className="panel limitations"><h2>What these results establish</h2><p>Detection shows promising historical validation on the later run. Segmentation remains a limitation; the one- and six-class tasks cannot be compared as a controlled experiment. Peak metrics are retrospectively selected from each validation history.</p>
      <p>Independent test performance, tracking consistency, OCR, operational throughput and railway safety were not measured here.</p>
      <a href="https://github.com/JusteOgodja/Smart-Yard-portfolio/blob/main/docs/historical-results.md" target="_blank" rel="noreferrer">Read the methodology and source attribution ↗</a></section>
  </>;
}
