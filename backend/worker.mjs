import {api} from './api.mjs';
import html from '../frontend/index.html';
import landing from '../frontend/landing.html';
import js from 'virtual:client';
import icon from '../frontend/icon.svg';
import css from '../frontend/app.css';
import schema from '../docs/openapi.json';
import swagger from '../docs/swagger.html';
export default {async fetch(req,env){
 const started=Date.now(),id=crypto.randomUUID(),p=new URL(req.url).pathname;
 const assets={'/icon.svg':[icon,'image/svg+xml'],'/':[landing,'text/html'],'/demo':[html,'text/html'],'/app.js':[js,'application/javascript'],'/app.css':[css,'text/css'],'/openapi.json':[JSON.stringify(schema),'application/json'],'/docs':[swagger,'text/html']};
 const file=assets[p];const res=file&&req.method==='GET'?new Response(file[0],{headers:{'content-type':file[1]+'; charset=utf-8'}}):p.startsWith('/api/')?await api(req,env):new Response('Not found',{status:404});
 res.headers.set('x-content-type-options','nosniff');res.headers.set('referrer-policy','same-origin');res.headers.set('x-request-id',id);res.headers.set('content-security-policy',p==='/docs'?"default-src 'self'; script-src 'self' https://cdn.jsdelivr.net 'unsafe-inline'; style-src 'self' https://cdn.jsdelivr.net 'unsafe-inline'; img-src 'self' data:; frame-ancestors 'none'":"default-src 'self'; base-uri 'none'; object-src 'none'; frame-ancestors 'none'; form-action 'self'");
 console.log(JSON.stringify({id,route:p.startsWith('/api/tickets/')?'/api/tickets/:id':p.slice(0,64),status:res.status,ms:Date.now()-started}));return res;
}};
