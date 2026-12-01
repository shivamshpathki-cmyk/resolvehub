import {catalog,clean,Problem} from './domain.mjs';
export function mergeArticles(overrides){
 const byId=new Map(catalog.map(a=>[a.id,{...a,version:0,history:[]}]));
 for(const a of overrides)byId.set(a.id,a);
 return [...byId.values()];
}
export function reviseArticle(input,previous,actor,at){
 const title=clean(input.title,4,120),category=clean(input.category,2,60);
 const steps=Array.isArray(input.steps)?input.steps.map(x=>clean(x,4,350)):[];
 if(steps.length<1||steps.length>5)throw new Problem(422,'Provide one to five verification steps.');
 if((previous?.version||0)!==input.version)throw new Problem(409,'The article changed. Refresh and try again.');
 const history=previous?.history||[];
 if(history.length>=25)throw new Problem(429,'Article revision limit reached.');
 return {...previous,id:previous?.id||'KB-'+crypto.randomUUID().slice(0,8),category,title,steps,version:input.version+1,
 history:[...history,{at,actor,title:previous?.title||null,steps:previous?.steps||[],category:previous?.category||null}]};
}
