import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parseMetrics, groupMetrics, finalAndPeak } from '../src/results/metrics.ts';
const csv=readFileSync(new URL('../../docs/assets/validation-metrics.csv',import.meta.url),'utf8');
test('all four complete validation traces come from the archived CSV',()=>{
  const rows=parseMetrics(csv), groups=groupMetrics(rows);
  assert.equal(rows.length,280); assert.deepEqual(groups.map(g=>g.length),[80,60,80,60]);
  const best=finalAndPeak(groups.find(g=>g[0].run==='detect/train5')!);
  assert.equal(best.final.epoch,60);
  assert.equal((best.final.map50*100).toFixed(2),'89.90');
  assert.equal((best.final.map50_95*100).toFixed(2),'70.07');
  assert.equal(best.peak.epoch,60);
  assert.equal(finalAndPeak(groups[2]).peak.epoch,43);
});
test('malformed/duplicate historical results do not silently render',()=>{
  assert.throws(()=>parseMetrics(csv+'\n'+csv.trim().split(/\r?\n/)[1]));
  assert.throws(()=>parseMetrics(csv.replace('0.87229','2.0')));
});
