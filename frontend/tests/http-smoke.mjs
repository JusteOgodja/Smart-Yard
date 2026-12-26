import assert from 'node:assert/strict';
import { parseRuns, parseFrame, framePath } from '../src/contract.ts';
const base='http://127.0.0.1:5173';
async function get(path){
 const response=await fetch(base+path,{signal:AbortSignal.timeout(8000)});
 assert.ok(response.ok,path+' HTTP '+response.status);
 return response;
}
const html=await (await get('/')).text();
assert.ok(html.includes('Smart Yard'));
const asset=html.match(/src="([^"]+\.js)"/)?.[1];
assert.ok(asset);
assert.ok((await (await get(asset)).text()).includes('SYNTHETIC REPLAY'));
const runs=parseRuns(await (await get('/api/runs')).json());
assert.ok(runs.length);
for(const run of runs){
 for(const i of [...new Set([0,Math.floor(run.frame_count/2),run.frame_count-1])]){
   const f=parseFrame(await (await get(framePath(run,i))).json(),run,i);
   console.log('FRAME',run.id,i,f.objects.length,f.rails.length);
 }
}
console.log('LOCAL PREVIEW API PROXY + ASSET OK');
