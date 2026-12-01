import test from 'node:test';import assert from 'node:assert/strict';
import {analyze,evaluate,seed,mutate,related,ticket} from '../backend/domain.mjs';
const rows=()=>seed(Date.now()), change=(t,action,value,note,index)=>mutate(t,{action,value,note,index},[t],'engineer',Date.now());
test('SLA uses severity of impact',()=>{let t=ticket('A','VPN outage','All users disconnected',0);assert.equal(t.sla,4*3600000)});
test('unknown symptoms abstain',()=>assert.equal(analyze('Strange message','No further details').source,null));
test('report grouping needs service and time window',()=>{let r=rows();assert.equal(related(r[0],r).length,2);r[3].created-=8*86400000;assert.equal(related(r[0],r).length,1)});
test('misses are visible in the offline fixture',()=>{const r=evaluate();assert.ok(r.correct<r.results.length);assert.ok(r.perClass.length>1)});
test('resolution requires evidence, failed checks block, reopening clears checks',()=>{const t=rows()[2];assert.throws(()=>change(t,'status','Resolved','Done'));change(t,'check','Fail','Focus still stuck',0);assert.throws(()=>change(t,'status','Resolved','Done'));t.checks.forEach((c,i)=>change(t,'check','Pass','Verified using keyboard',i));change(t,'status','Resolved','Passed both tests');change(t,'status','Reopened');assert.ok(t.checks.every(c=>c.state==='Pending'));assert.ok(t.events.some(e=>e.note.includes('Passed both tests')))});
test('employee cannot approve QA',()=>{let t=rows()[0];assert.throws(()=>mutate(t,{action:'check'},[t],'employee',0),e=>e.status===403)});

test('published root and demo static assets match their route content',async()=>{
 const {readFile}=await import('node:fs/promises');
 assert.equal(await readFile('dist/client/index.html','utf8'),await readFile('frontend/landing.html','utf8'));
 assert.equal(await readFile('dist/client/demo.html','utf8'),await readFile('frontend/index.html','utf8'));
});
