import React,{useState} from 'react';
type Row=Record<string,any>;
function avg(values:number[]){return values.length?(values.reduce((x,y)=>x+y,0)/values.length/60000).toFixed(1)+' min':'No observations'}
export function Insights({page,rows,open}:{page:string,rows:Row[],open:(id:string)=>void}){
 const [days,setDays]=useState(7);
 const filtered=rows.filter(t=>Date.now()-t.created<=days*86400000);
 const history=filtered.flatMap(t=>t.events.map((e:Row)=>({...e,id:t.id,title:t.title}))).sort((a,b)=>b.at-a.at);
 const link=(t:Row)=><button className="ticketLink" onClick={()=>open(t.id)}>{t.title}</button>;
 if(page==='Reports'){
 const resolutions=filtered.filter(x=>x.resolution),first=filtered.flatMap(t=>{let e=t.events.find((e:Row)=>e.actor!==t.reporter);return e?[e.at-t.created]:[]});
 const checks=filtered.flatMap(t=>t.checks),values=[['Reported incidents',filtered.length],['First recorded response',avg(first)],['Time to current resolution',avg(resolutions.map(t=>t.resolution.at-t.created))],['Resolved within SLA',resolutions.length?resolutions.filter(x=>x.resolution.at<=x.sla).length+' / '+resolutions.length:'No resolutions'],['Reopening events',history.filter(e=>e.note.endsWith('→ Reopened')).length],['Passed mandatory checks',checks.filter(c=>c.state==='Pass').length+' / '+checks.length],['Confirmed child reports',filtered.filter(t=>t.group).length]];
 return <section className="panel"><label>Reports created in<select value={days} onChange={e=>setDays(Number(e.target.value))}><option value={1}>Last 24 hours</option><option value={7}>Last 7 days</option><option value={30}>Last 30 days</option></select></label><table><caption>Metrics for the selected reporting period</caption><thead><tr><th>Metric</th><th>Value</th></tr></thead><tbody>{values.map(([k,v])=><tr key={k}><th scope="row">{k}</th><td>{v}</td></tr>)}</tbody></table><p>Response starts at the first recorded action by someone other than the reporter. Resolution averages exclude currently open or reopened reports.</p></section>}
 if(page==='Incident intelligence')return <section className="panel"><h2>Potential relationships</h2>{filtered.filter(t=>t.related.length).map(t=><div className="check" key={t.id}>{link(t)}<p>{t.service} · {t.related.length} related reports · Parent {t.group||'unconfirmed'}</p></div>)}{!filtered.some(t=>t.related.length)&&<p>No related reports in this workspace.</p>}</section>;
 if(page==='Notifications')return <section className="panel"><h2>Needs attention</h2>{filtered.filter(t=>t.status==='Pending verification'||(!t.resolution&&t.sla<Date.now())||t.checks.some((c:Row)=>c.state==='Fail')).map(t=><div key={t.id} className="check">{link(t)}<p>{t.checks.some((c:Row)=>c.state==='Fail')?'Failed verification':t.sla<Date.now()?'SLA overdue':'Ready for verification'}</p></div>)}</section>;
 return <section className="panel"><h2>Workspace audit history</h2>{history.map((e,i)=><div className="activity" key={i}><small>{new Date(e.at).toLocaleString()}</small><div>{link(e)}<span>{e.actor} · {e.note}</span></div></div>)}</section>
}
