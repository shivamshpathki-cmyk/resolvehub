// Both runtimes execute the same pure decision functions. No database credentials enter this process.
import {seed,mutate,ticket,related,releases,evaluate,catalog} from './domain.mjs';
import {mergeArticles,reviseArticle} from './articles.mjs';
import {readFileSync} from 'node:fs';
const {op,args}=JSON.parse(readFileSync(0,'utf8'));
const operations={mergeArticles,reviseArticle,seed,mutate,ticket,workspace:(role,rows,start,events)=>({role,tickets:rows.map(t=>({...t,related:related(t,rows)})).sort((a,b)=>b.created-a.created),articles:catalog,deployments:role==='engineer'?[...releases(start),...events]:[],evaluation:role==='engineer'?evaluate():null})};
try{console.log(JSON.stringify({data:operations[op](...args)}))}catch(e){console.log(JSON.stringify({error:e.message,status:e.status||500}))}
