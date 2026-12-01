import {build} from 'esbuild';
import {mkdir,writeFile,copyFile} from 'node:fs/promises';
const client=(await build({entryPoints:['frontend/app.tsx'],bundle:true,minify:true,write:false,define:{'process.env.NODE_ENV':'"production"'}})).outputFiles[0].text;
await mkdir('dist/client',{recursive:true});await mkdir('dist/.openai',{recursive:true});
await writeFile('dist/client/app.js',client);
for(const name of ['index.html','app.css','landing.html','account.html','account.js','icon.svg'])await copyFile('frontend/'+name,'dist/client/'+name);
await copyFile('.openai/hosting.json','dist/.openai/hosting.json');
await build({entryPoints:['backend/worker.mjs'],bundle:true,minify:true,format:'esm',outfile:'dist/server/index.js',loader:{'.html':'text','.css':'text','.svg':'text'},plugins:[{name:'client',setup(b){b.onResolve({filter:/^virtual:client$/},()=>({path:'client',namespace:'virtual'}));b.onLoad({filter:/.*/,namespace:'virtual'},()=>({contents:client,loader:'text'}));}}]});
