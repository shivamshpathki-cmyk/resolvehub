import http from 'node:http';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync,readdirSync} from 'node:fs';
import worker from '../dist/server/index.js';
export function localDB(path=':memory:'){
 const db=new DatabaseSync(path);db.exec('PRAGMA foreign_keys=ON');
 if(!db.prepare("SELECT name FROM sqlite_master WHERE name='tickets'").get())for(const f of readdirSync('drizzle').filter(f=>f.endsWith('.sql')).sort())db.exec(readFileSync('drizzle/'+f,'utf8'));
 function prepare(sql,args=[]){const s=db.prepare(sql);return {bind:(...a)=>prepare(sql,a),first:()=>s.get(...args),all:()=>({results:s.all(...args)}),run:()=>({meta:{changes:s.run(...args).changes}})}}
 return {prepare,batch(stmts){db.exec('BEGIN');try{for(const s of stmts)s.run();db.exec('COMMIT')}catch(e){db.exec('ROLLBACK');throw e}}};
}
if(process.argv[1]?.endsWith('/dev.mjs')){
 const db=localDB('demo.db');const port=Number(process.env.PORT||(process.argv.includes('--port')?process.argv[process.argv.indexOf('--port')+1]:5173));http.createServer(async(req,res)=>{try{const chunks=[];for await(const c of req)chunks.push(c);let r=await worker.fetch(new Request('http://'+req.headers.host+req.url,{method:req.method,headers:req.headers,body:chunks.length?Buffer.concat(chunks):undefined}),{DB:db});res.writeHead(r.status,Object.fromEntries(r.headers));res.end(Buffer.from(await r.arrayBuffer()))}catch{res.writeHead(500);res.end()}}).listen(port,'0.0.0.0',()=>console.log('Listening on '+port));
}
