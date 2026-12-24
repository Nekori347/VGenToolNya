// Isolated real workspace refresh and native event handlers; only fabricated previews cross the bridge.
import {build} from 'esbuild';import {chromium} from 'playwright';import fs from 'node:fs';import path from 'node:path';import {execFileSync} from 'node:child_process';import assert from 'node:assert/strict';
const ref=process.argv[2]||'candidate',p='src/chat-workspace.ts',source=ref==='stable'?execFileSync('git',['show','d2474622f0ac44696eeb711e26ab52b632397dc0:'+p],{encoding:'utf8'}):fs.readFileSync(p,'utf8');
const testCode=source.replace('return {schedule,prepare,','return {_refresh:refresh,_counts:()=>[drawerRows.size,drawerCached.size],schedule,prepare,')+'\nwindow.makeWs=createChatWorkspace;';
const js=(await build({stdin:{contents:testCode,sourcefile:'chat-workspace.ts',resolveDir:path.resolve('src'),loader:'ts'},bundle:true,write:false,format:'iife',define:{__BUILD_INFO__:'{}'}})).outputFiles[0].text;
const b=await chromium.launch({headless:true,...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{})});try{const p=await b.newPage();await p.route('**/*',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><html><head></head><body></body></html>'}));await p.goto('http://localhost/');await p.addScriptTag({content:js});
const result=await p.evaluate(async()=>{
 let stored=0,failed=0,fail=false;const tags=[];window.chrome??={};window.chrome.runtime={sendMessage:async m=>{if(m.action==='update'){if(fail){fail=false;failed++;return{ok:false}} stored+=m.items.length;tags.push(...m.items.map(v=>[v.cid,v.id,v.revision,v.text]))}return{ok:true,value:m.action==='drawer'?{hidden:[]}:[]}}};
 const config={chatListEnhanced:true,chatMessageCache:true,chatMessageSearch:false,localePacks:[],interfaceLanguage:'en-US'};const connection={account:'sample',filters:['all']};const w=makeWs(()=>config,async(op)=>op==='chat-records'?{account:'sample',token:1,connection,active:[],opened:[],changed:[],updates:[]}:null,{active:()=>false,toggle:async()=>{}},()=>{});await w._refresh();
 const send=(cid,id,revision,text,removed=false)=>document.dispatchEvent(new CustomEvent('nya-chat-list-changed',{detail:{account:'sample',cid,removed,previewOnly:true,...(!removed?{row:{cid,latest:{cid,id,revision,text},archived:false}}:{})}}));
 for(let i=0;i<64;i++){send('A',i<32?'edit':'item'+i,i,'sample '+i);await w._refresh();}
 send('B','B',0,'other');await w._refresh();const before=w._counts(),first=stored;await w._refresh();const unchanged=stored;
 send('A','item63',63,'corrected without timestamp change');await w._refresh();const corrected=stored;
 fail=true;send('B','B',1,'retry');await w._refresh();await w._refresh();const recovered=stored;
 send('A','',0,'',true);await w._refresh();const removed=w._counts();send('B','',0,'',true);await w._refresh();const empty=w._counts();
 w.dispose();return{before,removed,empty,first,unchanged,corrected,recovered,failed,distinct: new Set(tags.map(v=>JSON.stringify(v))).size};});
 fs.writeFileSync('evidence/drawer-'+ref+'.json',JSON.stringify(result,null,2));console.log(ref,result);assert.deepEqual(result.before,[2,2]);assert.deepEqual(result.removed,[1,1]);assert.deepEqual(result.empty,[0,0]);assert.deepEqual([result.first,result.unchanged,result.corrected,result.recovered,result.failed,result.distinct],[65,65,66,67,1,67]);
}finally{await b.close()}

