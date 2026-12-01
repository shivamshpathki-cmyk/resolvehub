const base='https://api.github.com/repos/shivamshpathki-cmyk/resolvehub';
async function get(path){
 const res=await fetch(base+path,{headers:{'User-Agent':'ResolveHub-portfolio','Accept':'application/vnd.github+json'},signal:AbortSignal.timeout(7000),cf:{cacheEverything:true,cacheTtl:120}});
 if(!res.ok)throw Error('GitHub temporarily unavailable');
 return res.json();
}
export async function repositoryActivity(){
 const [commits,prs,releases,workflows]=await Promise.all([get('/commits?per_page=4'),get('/pulls?state=all&per_page=4'),get('/releases?per_page=4'),get('/actions/runs?per_page=4')]);
 return {repository:'shivamshpathki-cmyk/resolvehub',recordedAt:Date.now(),commits:commits.map(c=>({name:c.commit.message.split('\n')[0],url:c.html_url,at:c.commit.committer.date})),pulls:prs.map(p=>({name:p.title,url:p.html_url,at:p.updated_at})),releases:releases.map(r=>({name:r.tag_name,url:r.html_url,at:r.published_at})),runs:workflows.workflow_runs.map(r=>({name:r.name+' · '+(r.conclusion||r.status),url:r.html_url,at:r.created_at}))};
}
