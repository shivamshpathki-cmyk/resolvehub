import http from 'node:http';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync,readdirSync} from 'node:fs';
import worker from '../dist/server/index.js';
export function localDB(path=':memory:'){
 const db=new DatabaseSync(path);db.exec('PRAGMA foreign_keys=ON');
 db.exec('CREATE TABLE IF NOT EXISTS local_migrations(name TEXT PRIMARY KEY)');
 const migrations=readdirSync('drizzle').filter(f=>f.endsWith('.sql')).sort();
 for(const name of migrations){
   if(db.prepare('SELECT name FROM local_migrations WHERE name=?').get(name))continue;
   db.exec('BEGIN');
   try{
     const legacy=name===migrations[0]&&db.prepare("SELECT name FROM sqlite_master WHERE name='tickets'").get();
     if(!legacy)db.exec(readFileSync('drizzle/'+name,'utf8'));
     db.prepare('INSERT INTO local_migrations VALUES (?)').run(name);
     db.exec('COMMIT');
   }catch(error){db.exec('ROLLBACK');throw error}
 }
 function prepare(sql,args=[]){const s=db.prepare(sql);return {bind:(...a)=>prepare(sql,a),first:()=>s.get(...args),all:()=>({results:s.all(...args)}),run:()=>({meta:{changes:s.run(...args).changes}})}}
 return {prepare,batch(stmts){db.exec('BEGIN');try{for(const s of stmts)s.run();db.exec('COMMIT')}catch(e){db.exec('ROLLBACK');throw e}}};
}
if(process.argv[1]?.endsWith('/dev.mjs')){
 const db=localDB('demo.db');const port=Number(process.env.PORT||(process.argv.includes('--port')?process.argv[process.argv.indexOf('--port')+1]:5173));http.createServer(async(req,res)=>{try{const chunks=[];for await(const c of req)chunks.push(c);let r=await worker.fetch(new Request('http://'+req.headers.host+req.url,{method:req.method,headers:req.headers,body:chunks.length?Buffer.concat(chunks):undefined}),{DB:db});res.writeHead(r.status,Object.fromEntries(r.headers));res.end(Buffer.from(await r.arrayBuffer()))}catch{res.writeHead(500);res.end()}}).listen(port,'0.0.0.0',()=>console.log('Listening on '+port));
}
