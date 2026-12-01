export const catalog = [
 ['Network','Remote access','VPN connection fails','vpn|tunnel','Reconnect from a second network','Confirm access to an internal resource'],
 ['Application','Checkout API','HTTP 500 after a release','500|endpoint|api','Repeat the failed request in staging','Confirm the expected response and review logs'],
 ['Accessibility','Agent portal','Keyboard navigation stops','keyboard|focus|tab key','Navigate the workflow using only the keyboard','Confirm focus returns after closing the dialog'],
 ['Identity','Identity service','Authentication troubleshooting','sign-in|login|authentication|password','Test a fresh sign-in','Verify access to the expected resource'],
 ['Email','Mail service','Mail delivery troubleshooting','email|mailbox','Send a test message','Confirm delivery in the recipient mailbox'],
 ['Hardware','Endpoint fleet','Workstation hardware checks','monitor|hardware|display cable','Test with a known-working accessory','Confirm normal operation after restart'],
 ['Database','Data platform','Database connection failures','database|migration','Check migration state in staging','Run a read and write test'],
 ['Software','Software catalog','Application installation failures','install|installer','Check installation logs','Launch the installed application'],
 ['Performance','Web platform','Slow application requests','slow|latency','Measure a repeat request','Compare timing with the service objective'],
 ['Deployment','Release pipeline','Deployment checks','rollout|deployment','Review release status','Run the service smoke test'],
 ['Network','Office network','Network reachability','network|dns','Verify local connectivity','Check name resolution']
].map(([category,service,title,pattern,...steps],i)=>({id:'KB-'+(101+i),category,service,title,pattern,steps}));
export const statuses=['Open','Under review','In progress','Pending user response','Pending verification','Resolved','Closed','Reopened'];
export const transitions={'Open':['Under review','In progress'],'Under review':['In progress','Pending user response'],'In progress':['Pending user response','Pending verification'],'Pending user response':['In progress'],'Pending verification':['In progress','Resolved'],'Resolved':['Closed','Reopened'],'Closed':['Reopened'],'Reopened':['In progress']};
export class Problem extends Error {constructor(status,message){super(message);this.status=status}}
function ensure(value,msg){if(!value)throw new Problem(422,msg)}
export function clean(value,min,max){ensure(typeof value==='string'&&value.trim().length>=min&&value.trim().length<=max,'Enter '+min+' to '+max+' characters.');return value.trim()}
export function analyze(title,description){
 const input=(title+' '+description).toLowerCase();
 const source=catalog.find(a=>new RegExp(a.pattern).test(input));
 const critical=/all users|company.wide|outage/.test(input);
 return {mode:'Rule-based · v1',category:source?.category??'Unclassified',service:source?.service??'Unassigned service',priority:critical?'High':'Normal',source:source?.id??null,evidence:source?input.match(new RegExp(source.pattern))[0]:null,hypothesis:source?'Investigate the symptoms using '+source.id+'. The root cause is unconfirmed.':'Insufficient evidence. Request manual investigation.',steps:source?.steps??['Reproduce the reported symptom','Verify recovery with the reporter']};
}
export function ticket(id,title,description,created,reporter='Demo visitor'){
 const advice=analyze(title,description);
 return {id,title,description,created,updated:created,reporter,status:'Open',assigned:'Unassigned',priority:advice.priority,severity:advice.priority==='High'?'Major':'Moderate',category:advice.category,service:advice.service,sla:created+(advice.priority==='High'?4:24)*3600000,advice,review:null,group:null,resolution:null,checks:advice.steps.map(label=>({label,state:'Pending',note:''})),events:[{at:created,type:'Report',note:'Incident reported',actor:reporter}]};
}
export function seed(now){
 const rows=[
 ['VPN disconnects after client update','The VPN tunnel disconnects when accessing employee tools.','Maya Chen',68],
 ['Checkout returns HTTP 500','All users see a 500 error when submitting an order.','Leo Park',52],
 ['Keyboard focus gets stuck in filters','The keyboard cannot leave the filter panel in the agent portal.','Ari Bell',44],
 ['Remote VPN tunnel unavailable','The VPN fails after reconnecting from home.','Sam Rivera',31],
 ['VPN disconnects on second network','The VPN tunnel drops on both home and office networks.','Emery Cole',24],
 ['Sign-in prompt keeps repeating','Login loops after entering a valid password.','Noor Ali',12],
 ['Unexpected banner in workspace','A message appears without any diagnostic details.','Jules Reed',8]];
 return rows.map(([title,desc,user,mins],i)=>{let t=ticket('RH-'+(1042-i),title,desc,now-mins*60000,user);if(i<3){t.status=i===2?'Pending verification':'In progress';t.assigned='Demo engineer';t.events.push({at:t.created+60000,type:'Status',note:t.status,actor:t.assigned})}return t});
}
export function related(t,rows){return rows.filter(x=>x.id!==t.id&&x.service===t.service&&x.service!=='Unassigned service'&&Math.abs(x.created-t.created)<=7*86400000).map(x=>x.id)}
export function releases(now){return [{id:'release-42',name:'Checkout API v2.8.1',service:'Checkout API',at:now-64*60000,status:'Success',simulated:true},{id:'release-41',name:'Remote client v4.2',service:'Remote access',at:now-110*60000,status:'Success',simulated:true}]}
export function mutate(t,cmd,rows,role,now,identity){
 const actor=identity||(role==='employee'?'Demo employee':'Demo engineer');
 if(role==='employee'&&!['comment','confirm','reopen'].includes(cmd.action))throw new Problem(403,'Engineer access required.');
 let note='';
 switch(cmd.action){
 case 'status':case 'reopen':case 'confirm':{
 const next=cmd.action==='reopen'?'Reopened':cmd.action==='confirm'?'Closed':cmd.value;
 ensure(transitions[t.status]?.includes(next),'This status change is unavailable.');
 if(next==='Resolved'){ensure(t.checks.every(c=>c.state==='Pass'&&c.note),'Pass all required checks and record evidence.');t.resolution={note:clean(cmd.note,4,500),at:now,actor}}
 if(next==='Reopened'){t.checks=t.checks.map(c=>({...c,state:'Pending',note:''}));t.resolution=null}
 note=t.status+' → '+next+(next==='Resolved'?' · '+t.resolution.note:'');t.status=next;break}
 case 'assign':t.assigned=clean(cmd.value,2,60);note='Assigned to '+t.assigned;break;
 case 'comment':note=clean(cmd.note,2,800);break;
 case 'review':ensure(['Accepted','Rejected','Edited','Manual investigation'].includes(cmd.value),'Choose a review decision.');t.review={decision:cmd.value,note:clean(cmd.note,3,500),at:now};note=t.review.decision+' · '+t.review.note;break;
 case 'check':{ensure(!['Resolved','Closed'].includes(t.status),'Reopen before editing evidence.');let c=t.checks[cmd.index];ensure(c&&Number.isInteger(cmd.index),'Unknown check.');ensure(['Pass','Fail'].includes(cmd.value),'Choose pass or fail.');c.note=clean(cmd.note,3,500);c.state=cmd.value;note=c.label+' · '+c.state+' · '+c.note;break}
 case 'group':{ensure(!rows.some(x=>x.group===t.id),'Ungroup child reports first.');ensure(!cmd.value||related(t,rows).includes(cmd.value)&&!rows.find(x=>x.id===cmd.value).group,'Select a related parent incident.');t.group=cmd.value||null;note=t.group?'Linked to '+t.group:'Group removed';break}
 default:throw new Problem(422,'Unknown action.');
 }
 ensure(t.events.length<150,'This demo incident has reached its history limit.');
 t.events.push({type:cmd.action,note,at:now,actor});t.updated=now;return t;
}
export const cases=[
 ['VPN tunnel drops','Network','Normal','KB-101'],['All users see HTTP 500','Application','High','KB-102'],['Cannot use tab key','Accessibility','Normal','KB-103'],['Mail stops for all users','Unclassified','High',null],['Database migration stalls','Database','Normal','KB-107'],['Mailbox delay','Email','Normal','KB-105'],['Laptop screen flickers','Hardware','Normal','KB-106'],['Mystery message','Unclassified','Normal',null],['Keyboard focus lost','Accessibility','Normal','KB-103'],['VPN outage','Network','High','KB-101'],['Login loop','Identity','Normal','KB-104'],['Orders time out','Application','Normal','KB-102']
];
export function evaluate(){
 const results=cases.map(([text,expected,priority,source])=>({text,expected,priority,source,actual:analyze(text,'')}));
 const labels=[...new Set(results.flatMap(x=>[x.expected,x.actual.category]))];
 const perClass=labels.map(label=>{let tp=results.filter(x=>x.expected===label&&x.actual.category===label).length,pred=results.filter(x=>x.actual.category===label).length,truth=results.filter(x=>x.expected===label).length;return {label,precision:pred?tp/pred:0,recall:truth?tp/truth:0,f1:pred+truth?2*tp/(pred+truth):0}});
 return {results,perClass,correct:results.filter(x=>x.expected===x.actual.category).length,priorityCorrect:results.filter(x=>x.priority===x.actual.priority).length,retrievalCorrect:results.filter(x=>x.source===x.actual.source).length};
}
