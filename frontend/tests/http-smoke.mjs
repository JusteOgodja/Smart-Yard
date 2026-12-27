import assert from 'node:assert/strict';
import { parseRuns, parseFrame, framePath } from '../src/contract.ts';
const base=process.env.SMART_YARD_SMOKE_URL ?? 'http://127.0.0.1:5173';
async function get(path){
 const response=await fetch(base+path,{signal:AbortSignal.timeout(8000)});
 assert.ok(response.ok,path+' HTTP '+response.status);
 return response;
}
const html=await (await get('/')).text();
assert.ok(html.includes('Smart Yard'));
const asset=html.match(/src="([^"]+\.js)"/)?.[1];
assert.ok(asset);
assert.ok((await (await get(asset)).text()).includes('Synthetic replay console'));
const runs=parseRuns(await (await get('/api/runs')).json());
assert.ok(runs.length);
for(const run of runs){
 for(const i of [...new Set([0,Math.floor(run.frame_count/2),run.frame_count-1])]){
   const f=parseFrame(await (await get(framePath(run,i))).json(),run,i);
   console.log('FRAME',run.id,i,f.objects.length,f.rails.length);
 }
}
if (process.env.SMART_YARD_PUBLIC_SMOKE === '1') {
 const health=await (await get('/api/health')).json();
 assert.equal(health.mode, 'synthetic_replay');
 assert.equal(health.live_inference, false);
 assert.equal(health.control_enabled, false);
 for (const path of ['/docs','/openapi.json','/.env','/backend/main.py','/api/runs/yard-morning/events','/api/unknown']) {
  const res=await fetch(base+path,{signal:AbortSignal.timeout(8000)});
  assert.equal(res.status,404,path);
 }
 const control=await fetch(base+'/api/control',{method:'POST',signal:AbortSignal.timeout(8000)});
 assert.ok([404,405].includes(control.status));
 const headers=(await get('/')).headers;
 assert.equal(headers.get('x-content-type-options'),'nosniff');
 assert.ok(headers.get('content-security-policy').includes("frame-ancestors 'none'"));
}
console.log('FRONTEND + SAME-ORIGIN READ API OK');
