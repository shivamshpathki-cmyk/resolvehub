import {performance} from 'node:perf_hooks';
import {api} from '../backend/api.mjs';
import {localDB} from './dev.mjs';
const env={DB:localDB()};
const start=await api(new Request('https://fixture.test/api/demo',{method:'POST',headers:{'x-resolvehub':'1'},body:'{}'}),env);
const cookie=start.headers.get('set-cookie').split(';')[0];
async function read(){
 const r=await api(new Request('https://fixture.test/api/workspace',{headers:{cookie}}),env);
 if(r.status!==200)throw Error('Read failed');
 await r.json();
}
for(let i=0;i<20;i++)await read();
const samples=[];
for(let i=0;i<100;i++){const t=performance.now();await read();samples.push(performance.now()-t)}
samples.sort((a,b)=>a-b);
console.log(JSON.stringify({runtime:process.version,environment:'single process, in-memory SQLite adapter, no network',seeded_tickets:7,warmup:20,requests:100,median_ms:samples[49],p95_ms:samples[94]},null,2));
