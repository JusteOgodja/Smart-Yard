export type Run = { id: string; label: string; frame_count: number; fps: number; synthetic: true };
export type Point = [number,number];
export type Track = { id: string; label: string; bbox: [number,number,number,number]; confidence: number };
export type ReplayEvent = { kind: string; description: string };
export type Frame = { run_id:string; index:number; time_s:number; width:number; height:number; objects:Track[]; rails:Point[][]; events:ReplayEvent[]; synthetic:true };
type RecordValue=Record<string,unknown>;
function record(v:unknown):RecordValue { if (!v || typeof v !== 'object' || Array.isArray(v)) throw new Error('Malformed replay object'); return v as RecordValue; }
function string(v:unknown):string { if(typeof v!=='string' || v.trim()==='') throw new Error('Invalid text field'); return v; }
function num(v:unknown,min=0,max=Number.MAX_VALUE):number { if(typeof v!=='number'||!Number.isFinite(v)||v<min||v>max) throw new Error('Invalid numeric field'); return v; }
function integer(v:unknown,min=0):number { const n=num(v,min); if(!Number.isSafeInteger(n)) throw new Error('Invalid integer field'); return n; }
function array(v:unknown):unknown[] { if(!Array.isArray(v)) throw new Error('Invalid list'); return v; }
function synthetic(v:unknown):true {if(v!==true) throw new Error('Only explicitly synthetic runs are supported'); return true;}
function point(v:unknown,w:number,h:number):Point { const a=array(v); if(a.length!==2) throw new Error('Invalid rail point'); return [num(a[0],0,w),num(a[1],0,h)]; }
export function parseRuns(payload:unknown):Run[] {
 const runs=array(record(payload).runs).map(v=>{ const r=record(v);return {id:string(r.id),label:string(r.label),frame_count:integer(r.frame_count,1),fps:num(r.fps,0.01,240),synthetic:synthetic(r.synthetic)};});
 if(new Set(runs.map(r=>r.id)).size!==runs.length) throw new Error('Duplicate run identifiers');return runs;
}
export function parseFrame(payload:unknown,run:Run,index:number):Frame {
 const f=record(payload); const width=integer(f.width,1);const height=integer(f.height,1);
 if(f.run_id!==run.id||integer(f.index)!==index||index>=run.frame_count) throw new Error('Unexpected frame identity');
 const objects=array(f.objects).map(v=>{const o=record(v);const a=array(o.bbox);if(a.length!==4) throw new Error('Malformed bounding box');
 const x=num(a[0],0,width),y=num(a[1],0,height),w=num(a[2],0.01,width-x),h=num(a[3],0.01,height-y);
 return {id:string(o.id),label:string(o.label),bbox:[x,y,w,h] as Track['bbox'],confidence:num(o.confidence,0,1)};});
 if(new Set(objects.map(o=>o.id)).size!==objects.length) throw new Error('Duplicate track identifiers');
 return {run_id:run.id,index,time_s:num(f.time_s),width,height,objects,rails:array(f.rails).map(v=>{const points=array(v).map(p=>point(p,width,height));if(points.length<2)throw new Error('Rail requires at least two points');return points;}),
 events:array(f.events).map(v=>{const e=record(v);return {kind:string(e.kind),description:string(e.description)};}),synthetic:synthetic(f.synthetic)};
}
export function clampIndex(index:number,run:Run):number {return Math.max(0,Math.min(run.frame_count-1,Math.round(index)));}
export function framePath(run:Run,index:number){return '/api/runs/'+encodeURIComponent(run.id)+'/frames/'+clampIndex(index,run);}
export async function fetchJson(path:string,signal:AbortSignal):Promise<unknown> {const response=await fetch(path,{signal,headers:{Accept:'application/json'}});if(!response.ok)throw new Error('Replay API returned HTTP '+response.status);return response.json();}
