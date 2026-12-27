import test from 'node:test';
import assert from 'node:assert/strict';
import { rememberFrame, trackColor } from '../src/replay/history.ts';
import type { Frame } from '../src/contract.ts';
const frame=(index:number, description:string):Frame=>({run_id:'test',index,time_s:index/6,width:960,height:540,objects:[],rails:[],events:[{kind:'annotation',description}],synthetic:true});
test('observed history is chronological, idempotent on repeated frames and replaceable',()=>{
  const history=rememberFrame(rememberFrame([],frame(12,'later')),frame(0,'start'));
  assert.deepEqual(history.map(e=>e.index),[0,12]);
  const revisited=rememberFrame(history,frame(12,'updated'));
  assert.equal(revisited.length,2); assert.equal(revisited[1].description,'updated');
});
test('skipped frames are never fabricated',()=>assert.deepEqual(rememberFrame([],frame(12,'event')).map(e=>e.index),[12]));
test('track colour is deterministic',()=>assert.equal(trackColor('TRAIN-01'),trackColor('TRAIN-01')));
