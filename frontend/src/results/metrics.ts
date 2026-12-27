export type Metric = { run: string; task: 'box' | 'mask'; epoch: number; precision: number; recall: number; map50: number; map50_95: number };
export function parseMetrics(csv: string): Metric[] {
  const [header, ...rows] = csv.trim().split(/\r?\n/);
  if (header !== 'run,task,epoch,precision,recall,map50,map50_95') throw new Error('Unexpected historical metrics header');
  const points = rows.map(line=>{
    const [run,task,...fields] = line.split(',');
    const [epoch,precision,recall,map50,map50_95] = fields.map(Number);
    if (!run || (task !== 'box' && task !== 'mask') || fields.length !== 5 || fields.some(s=>!s.trim()) ||
      !Number.isInteger(epoch) || epoch < 1 || [precision,recall,map50,map50_95].some(v=>!Number.isFinite(v)||v<0||v>1)) throw new Error('Invalid historical metric row');
    return {run,task,epoch,precision,recall,map50,map50_95} as Metric;
  });
  if (new Set(points.map(p=>`${p.run}/${p.epoch}`)).size!==points.length) throw new Error('Duplicate historical epoch');
  return points;
}
export function groupMetrics(points: Metric[]): Metric[][] {
  const groups = new Map<string, Metric[]>();
  points.forEach(point=>groups.set(point.run,[...(groups.get(point.run)??[]),point]));
  return [...groups.values()].map(group=>group.sort((a,b)=>a.epoch-b.epoch));
}
export function finalAndPeak(group: Metric[]) {
  if (!group.length) throw new Error('Empty historical run');
  return { final: group[group.length-1], peak: group.reduce((best,row)=>row.map50_95>best.map50_95?row:best) };
}
