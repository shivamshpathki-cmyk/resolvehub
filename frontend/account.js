const element=id=>document.getElementById(id);
async function request(path,body){
 const res=await fetch('/api/'+path,body?{method:'POST',headers:{'content-type':'application/json','x-resolvehub':'1'},body:JSON.stringify(body)}:{});
 const value=await res.json();
 if(!res.ok)throw Error(typeof value.error==='string'?value.error:'Check the submitted fields.');
 return value;
}
async function refresh(){
 const result=await request('admin/accounts');
 element('admin').hidden=false;
 for(const [id,values] of [['members',result.members.map(m=>m.name+' · '+m.role)],['audit',result.audit.map(a=>a.actor+' · '+a.detail)]]){
 element(id).replaceChildren(...values.map(value=>{const li=document.createElement('li');li.textContent=value;return li}));
 }
}
for(const id of ['login','create'])element(id).addEventListener('submit',async e=>{
 e.preventDefault();const form=e.currentTarget;
 try{const data=await request(id==='login'?'login':'admin/accounts',Object.fromEntries(new FormData(form)));form.reset();element('feedback').textContent=id==='login'?'Signed in.':'Account created.';if(id==='login'&&data.role!=='admin'){location.assign('/demo');return}await refresh()}catch(err){element('feedback').textContent=err.message}
});
refresh().catch(()=>{});
