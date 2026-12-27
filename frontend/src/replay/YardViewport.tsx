import type { Frame } from '../contract.ts';
import { trackColor } from './history.ts';

export function YardViewport({ frame }: { frame: Frame }) {
  const { width: w, height: h } = frame;
  return <svg className="schematic" viewBox={`0 0 ${w} ${h}`} role="img" aria-label="Synthetic rail geometry and tracked train bounding boxes">
    <defs>
      <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
        <path d="M40 0H0V40" fill="none" stroke="#355263" strokeWidth="1" opacity=".48"/>
      </pattern>
      <pattern id="sleepers" width="25" height="80" patternUnits="userSpaceOnUse">
        <rect x="8" y="2" width="5" height="76" rx="1" fill="#5f6d74" opacity=".48"/>
      </pattern>
    </defs>
    <rect width={w} height={h} fill="#122938"/>
    <rect width={w} height={h} fill="url(#grid)"/>
    {frame.rails.map((rail, i) => <g key={i}>
      <polyline points={rail.map(p => p.join(',')).join(' ')} stroke="#223d4a" strokeWidth="15" fill="none" strokeLinejoin="round"/>
      <polyline points={rail.map(p => p.join(',')).join(' ')} stroke="#8298a2" strokeWidth="3" fill="none"/>
      <polyline points={rail.map(p => p.join(',')).join(' ')} stroke="#c4d0d3" strokeWidth="1" fill="none"/>
    </g>)}
    {/* Sleepers are only decorative on the two straight paired fixture tracks. */}
    {frame.rails.length === 4 && frame.rails.every(rail => rail.length === 2 && rail[0][1] === rail[1][1]) &&
      [0, 2].map(i => <g key={i}><rect x={frame.rails[i][0][0]} y={frame.rails[i][0][1]+4}
        width={frame.rails[i][1][0]-frame.rails[i][0][0]} height={frame.rails[i+1][0][1]-frame.rails[i][0][1]-8} fill="url(#sleepers)"/>
        <text x="24" y={frame.rails[i][0][1]-15} className="lane-label">TRACK {i/2+1}</text></g>)}
    {frame.objects.map(o => {
      const [x,y,bw,bh]=o.bbox, c=trackColor(o.id), p=Math.min(bw,bh)*.13;
      return <g key={o.id}>
        <rect x={x+p} y={y+p} width={Math.max(1,bw-2*p)} height={Math.max(1,bh-2*p)} rx={p} fill={c} opacity=".24"/>
        <rect x={x+p*2} y={y+p*2} width={bw*.22} height={Math.max(1,bh-4*p)} rx="3" fill={c} opacity=".58"/>
        <path d={`M${x+bw*.38} ${y+bh*.28} H${x+bw-p*2} M${x+bw*.38} ${y+bh*.72} H${x+bw-p*2}`} stroke={c} strokeWidth="2" opacity=".7"/>
        <rect x={x} y={y} width={bw} height={bh} rx="3" fill="none" stroke={c} strokeWidth="2" strokeDasharray="8 4"/>
        <rect x={x} y={Math.max(0,y-25)} width={Math.min(130,bw)} height="22" rx="3" fill={c}/>
        <text x={x+6} y={Math.max(16,y-9)} fill="#102733" fontSize="13" fontWeight="700">{o.id}</text>
      </g>;
    })}
    <g fill="#a6becb" fontSize="13"><text x="24" y="30">SCHEMATIC / SYNTHETIC</text><text x={w-24} y="30" textAnchor="end">{w} × {h} px</text>
      <text x="24" y={h-23}>Coordinate space, not camera footage</text></g>
  </svg>;
}
