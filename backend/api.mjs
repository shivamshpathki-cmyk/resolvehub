import {seed,ticket,mutate,Problem,clean,catalog,releases,evaluate,related} from './domain.mjs';
import {mergeArticles,reviseArticle} from './articles.mjs';
import {repositoryActivity} from './github.mjs';
const day=86400000;
const json=(data,status=200,headers={})=>Response.json(data,{status,headers:{'cache-control':'no-store',...headers}});
const digest=async text=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text))),n=>n.toString(16).padStart(2,'0')).join('');
async function input(req){const raw=await req.text();if(raw.length>10000)throw new Problem(413,'Payload too large.');try {let v=JSON.parse(raw||'{}');if(!v||typeof v!=='object'||Array.isArray(v))throw Error();return v}catch{throw new Problem(400,'Expected a JSON object.')}}
async function webhook(req,env){
 if(!env.GITHUB_WEBHOOK_SECRET||!env.GITHUB_REPOSITORY)return json({error:'Integration is disabled.'},503);
 const raw=await req.arrayBuffer();if(raw.byteLength>1000000)return json({error:'Payload too large.'},413);
 const sig=req.headers.get('x-hub-signature-256')||'';
 const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(env.GITHUB_WEBHOOK_SECRET),{name:'HMAC',hash:'SHA-256'},false,['verify']);
 if(!/^sha256=[a-f0-9]{64}$/.test(sig)||!await crypto.subtle.verify('HMAC',key,Uint8Array.from(sig.slice(7).match(/../g),x=>parseInt(x,16)),raw))return json({error:'Invalid signature.'},401);
 const e=JSON.parse(new TextDecoder().decode(raw));if(e.repository?.full_name!==env.GITHUB_REPOSITORY||e.repository?.private!==false)return json({error:'Repository unavailable.'},403);
 if(req.headers.get('x-github-event')!=='deployment_status')return json({ignored:true},202);
 const s=e.deployment_status,id=String(s?.id||'');if(!/^\d+$/.test(id)||!s?.created_at||!Number.isFinite(Date.parse(s.created_at)))return json({error:'Invalid status.'},422);
 await env.DB.prepare('INSERT INTO releases(id,data) VALUES (?,?) ON CONFLICT(id) DO NOTHING').bind(id,JSON.stringify({id,at:Date.parse(s.created_at),service:env.GITHUB_SERVICE||'Unmapped service',name:e.repository.full_name+' '+String(e.deployment?.sha||'').slice(0,7),status:s.state,simulated:false})).run();
 return json({received:true});
}
export async function api(req,env){
 try{
 const u=new URL(req.url),p=u.pathname,db=env.DB,now=Date.now(),post=req.method==='POST';
 if(p==='/api/health'&&req.method==='GET')return json({status:'ok'});
 if(p==='/api/ready'&&req.method==='GET'){await db.prepare('SELECT id FROM sessions LIMIT 1').first();return json({status:'ready'})}
 if(p==='/api/github'&&post)return await webhook(req,env);
 if(!['GET','POST'].includes(req.method))throw new Problem(405,'Unsupported method.');
 if(post&&(req.headers.get('x-resolvehub')!=='1'||(req.headers.has('origin')&&req.headers.get('origin')!==u.origin)))throw new Problem(403,'Same-origin request required.');
 const raw=req.headers.get('cookie')?.match(/(?:^|;\s*)rh=([a-f0-9-]{36})\b/)?.[1];
 const sid=raw?await digest(raw):'',session=sid?await db.prepare('SELECT * FROM sessions WHERE id=? AND expires>?').bind(sid,now).first():null;
 if(p==='/api/demo'&&post){
 if(session)return json({role:session.role});
 const body=await input(req),role=body.role==='employee'?'employee':'engineer';
 await db.prepare('DELETE FROM sessions WHERE expires<=?').bind(now).run();
 const key=crypto.randomUUID(),id=await digest(key),expires=now+day;
 const starter=seed(now);if(role==='employee')starter[0].reporter='Demo employee';
 const inserts=starter.map(t=>db.prepare('INSERT INTO tickets(id,sid,version,data) VALUES (?,?,1,?)').bind(id+t.id,id,JSON.stringify(t)));
 const capacity=await db.prepare('SELECT count(*) AS n FROM sessions').first();if(capacity.n>=1000)throw new Problem(429,'Demo is at capacity. Try later.');
 await db.batch([db.prepare('INSERT INTO sessions(id,expires,role) VALUES (?,?,?)').bind(id,expires,role),...inserts]);
 return json({role},201,{'set-cookie':'rh='+key+'; HttpOnly; SameSite=Strict; Path=/; Max-Age=86400'+(u.protocol==='https:'?'; Secure':'')});
 }
 if(!session)throw new Problem(401,'Start a demo session.');
 if(p==='/api/github/activity'&&!post){if(session.role!=='engineer')throw new Problem(403,'Engineer access required.');return json(await repositoryActivity())}
 if(p==='/api/logout'&&post){await db.prepare('DELETE FROM sessions WHERE id=?').bind(sid).run();return json({ended:true},200,{'set-cookie':'rh=; Max-Age=0; Path=/; HttpOnly; SameSite=Strict'})}
 const records=(await db.prepare('SELECT data,version FROM tickets WHERE sid=? ORDER BY id').bind(sid).all()).results.map(r=>({...JSON.parse(r.data),version:r.version}));
 const articles=mergeArticles((await db.prepare('SELECT data FROM articles WHERE sid=?').bind(sid).all()).results.map(r=>JSON.parse(r.data)));
 const visible=records.filter(t=>session.role==='engineer'||t.reporter==='Demo employee');
 if(p==='/api/workspace'&&!post){let history=session.role==='engineer'?(await db.prepare('SELECT data FROM releases ORDER BY id DESC LIMIT 25').all()).results.map(r=>JSON.parse(r.data)):[];return json({role:session.role,tickets:visible.sort((a,b)=>b.created-a.created).map(t=>({...t,related:related(t,visible)})),articles,deployments:session.role==='engineer'?[...releases(session.expires-day),...history]:[],evaluation:session.role==='engineer'?evaluate():null})}
 if(p==='/api/articles'&&post){
 if(session.role!=='engineer')throw new Problem(403,'Engineer access required.');
 const v=await input(req),previous=v.id?articles.find(a=>a.id===v.id):null;
 if(v.id&&!previous)throw new Problem(404,'Article unavailable.');
 if(!previous&&articles.length>=35)throw new Problem(429,'Article limit reached.');
 const article=reviseArticle(v,previous,'Demo engineer',now);
 const result=await db.prepare('INSERT INTO articles(key,sid,data,version) VALUES (?,?,?,?) ON CONFLICT(key) DO UPDATE SET data=excluded.data,version=excluded.version WHERE articles.version=?').bind(sid+article.id,sid,JSON.stringify(article),article.version,v.version).run();
 if(!result.meta.changes)throw new Problem(409,'Article changed.');
 return json({id:article.id,version:article.version});
 }
 if(p==='/api/tickets'&&post){if(records.length>=75)throw new Problem(429,'Demo ticket limit reached.');
 const v=await input(req),t=ticket('RH-'+crypto.randomUUID().slice(0,8),clean(v.title,4,120),clean(v.description,8,1400),now,session.role==='employee'?'Demo employee':'Demo engineer');
 const source=articles.find(a=>a.id===t.advice.source);if(source){t.advice.steps=source.steps;t.checks=source.steps.map(label=>({label,state:'Pending',note:''}))}
 await db.prepare('INSERT INTO tickets(id,sid,version,data) VALUES (?,?,1,?)').bind(sid+t.id,sid,JSON.stringify(t)).run();return json({id:t.id},201)}
 if(p.startsWith('/api/tickets/')&&post){const id=decodeURIComponent(p.slice(13)),t=visible.find(t=>t.id===id);if(!t)throw new Problem(404,'Ticket unavailable.');
 const cmd=await input(req);if(cmd.version!==t.version)throw new Problem(409,'The ticket changed. Refresh and try again.');
 const version=t.version;delete t.version;mutate(t,cmd,visible,session.role,now);
 let sql='UPDATE tickets SET data=?,version=version+1 WHERE id=? AND sid=? AND version=?';
 const params=[JSON.stringify(t),sid+id,sid,version];
 if(cmd.action==='group'&&cmd.value){
 sql+=" AND EXISTS (SELECT 1 FROM tickets AS parent WHERE parent.id=? AND json_extract(parent.data,'$.group') IS NULL) AND NOT EXISTS (SELECT 1 FROM tickets AS child WHERE child.sid=? AND json_extract(child.data,'$.group')=?)";
 params.push(sid+cmd.value,sid,id);
 }
 const result=await db.prepare(sql).bind(...params).run();
 if(!result.meta.changes)throw new Problem(409,'The ticket changed. Refresh and try again.');return json({id,version:version+1})}
 return json({error:'Unknown endpoint.'},404)
 }catch(e){if(!(e instanceof Problem))console.error(JSON.stringify({event:'request_error',type:e.name}));return json({error:e instanceof Problem?e.message:'Service temporarily unavailable.'},e.status||503)}
}
