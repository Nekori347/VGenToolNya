const fs=require('fs'),path=require('path'),{buildSync}=require('esbuild'),{chromium}=require('playwright');
const base=process.cwd(),project=path.resolve(base,'../../..'),dest=__dirname;
const entry=`
import React from 'react';
import {createRoot} from 'react-dom/client';
import {flushSync} from 'react-dom';
import {committedOwnerPath} from './react-committed';import {notificationOf,notificationsOf} from './notification-activity';import {semanticState} from './locale/semantic-state';
const h=React.createElement,app=document.body.appendChild(document.createElement('div')),root=createRoot(app);
const leaf=h('div',{className:'ChatChannelListPreview__Container notificationTitle'},h('span',{},'Request'));
function Item(props){return leaf}
const yes={heading:'Are you sure you want to update an active discount?',subHeading:'This will update all Services & Products that are currently using this discount.',confirmButtonLabel:'Save'};
const bench=[];const semantic=[];
for(const n of [32,64,128,256,512,1024]){
 let nodes=[],samples=[[],[]],correct=true,proof=0;
 for(let j=0;j<16;j++){
  const type=j%2?'regular':'system',activityCode=j+100;
  flushSync(()=>root.render(h('div',{},Array.from({length:n},(_,i)=>h(Item,{key:i,notification:{activityCode},lastMessage:{type,activityCode:29},...(j%2?{}:yes)})))));
  nodes=[...app.querySelectorAll('.notificationTitle')];
  for(const v of (j%2?[1,0]:[0,1])){const start=performance.now();for(let r=0;r<8;r++){for(const result of (v?notificationsOf(nodes):nodes.map(notificationOf))){if(result?.activityCode!==activityCode)correct=false;proof++}}samples[v].push((performance.now()-start)/8);}
  const c=nodes[0];const a=semanticState(c,'discount-delete-action','Save')?.messageId||null,b=semanticState(c,'chat-system-preview','Request')?.messageId||null;
  if(n===32&&j<6)semantic.push([j,a,b]);if((j%2?null:'actions.save')!==a||(j%2?null:'chat.thread.request')!==b)throw Error('semantic regression '+j+' '+a+' '+b);
 }
 if(!correct)throw Error('stale owner');const values=samples.map(s=>s.slice(3).sort((a,b)=>a-b));bench.push({n,baselineP50:values[0][6],candidateP50:values[1][6],baselineP90:values[0][11],candidateP90:values[1][11],reads:proof});
}
window.results={scope:'Offline Chromium, React '+React.version+'; each sweep reads every card once after a committed same-leaf render, no DOM indexing or network',bench,semantic};

`;
const js=buildSync({stdin:{contents:entry,loader:'ts',resolveDir:path.join(base,'src')},nodePaths:[path.join(project,'AgentWorkspaces/VGenToolNya-036-BusinessMedia/node_modules')],bundle:true,format:'iife',platform:'browser',write:false,define:{'process.env.NODE_ENV':'"production"'}}).outputFiles[0].text;
(async()=>{let browser;try{browser=await chromium.launch({headless:true,executablePath:path.join(project,'.cache/browsers/chromium-1254/chrome-win64/chrome.exe')});const ctx=await browser.newContext();await ctx.route('**/*',r=>r.abort());let page=await ctx.newPage();await page.setContent('<!doctype html><body>');await page.addScriptTag({content:js});const r=await page.evaluate(()=>window.results);console.log(JSON.stringify(r));await ctx.close()}finally{await browser?.close()}})().catch(e=>{console.error(e);process.exitCode=1})


