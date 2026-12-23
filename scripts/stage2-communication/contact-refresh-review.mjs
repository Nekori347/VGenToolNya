import {build} from 'esbuild';import {chromium} from 'playwright';import assert from 'node:assert/strict';import path from 'node:path';
const baseline=process.argv.includes('--baseline');
const bundle=await build({stdin:{resolveDir:process.cwd(),contents:`
import {clientManager,ClientsPanel} from './src/clients';import {resolvedClient,verifiedClient} from './src/client-binding';import {configWithDefaults} from './src/core';
const row={id:'fixture',username:'artist',bindingRevision:'r',userID:'old',note:'old note',noteOwnerID:'old'};
const past=Date.now()-8*3600000, fresh=Date.now(),seed=resolvedClient(row,row,{username:'artist',userID:'old',profileFetchedAt:past,identityVerifiedAt:past});
window.api={actor:'owner',mode:'conflict',reads:0,opens:0,saves:0};const a=window.api;
const cfg=window.cfg=configWithDefaults({clients:[seed]});
const lookup=async()=>{a.reads++; if(a.mode==='fail')throw Error('offline');if(a.mode==='defer')await new Promise(r=>a.go=r);return {username:'artist',userID:a.mode==='same'?'old':'new',profileFetchedAt:Date.now(),identityVerifiedAt:Date.now()}};
window.chrome={runtime:{sendMessage:async m=>{if(m.type==='native'&&m.op==='profile'){try{return{ok:true,value:await lookup()}}catch{return {ok:false,error:'offline'}}}if(m.type==='native-profile-chat-open'){a.opens++;return{ok:true,value:'opened'}}return{ok:true,value:null}}}};
const save=async()=>{a.saves++};const man=clientManager(document.querySelector('main'),cfg,save,lookup);
const panel=window.panel=new ClientsPanel(cfg,save,async op=>op==='communication-context'?{account:a.actor}:lookup(),()=>{});window.mount=()=>panel.sync();
window.oldTime=past;window.snapshot=()=>({verified:verifiedClient(cfg.clients[0]),id:cfg.clients[0].userID,noteOwner:cfg.clients[0].noteOwnerID,at:cfg.clients[0].profileFetchedAt,retry:cfg.clients[0].profileRetryAt,identityAt:cfg.clients[0].identityVerifiedAt,revision:cfg.clients[0].bindingRevision,...a});
`},bundle:true,write:false,format:'iife',define:{'import.meta.env.DEV':'false'}});
const br=await chromium.launch({headless:true,executablePath:process.env.VGEN_TEST_CHROME||chromium.executablePath(),args:['--disable-background-networking']});const results={};
try{for(const type of ['bulk','cancel','accept','offline','switchActor']){
 const p=await br.newPage();p.setDefaultTimeout(5500);await p.route('**/*',r=>r.request().url()==='https://fixture.invalid/'?r.fulfill({contentType:'text/html',body:'<main></main><aside data-nya-sidebar></aside>'}):r.abort());await p.goto('https://fixture.invalid/');await p.addScriptTag({content:bundle.outputFiles[0].text});const data=()=>p.evaluate(()=>window.snapshot());
 if(['bulk','cancel','accept'].includes(type)){
 if(type==='bulk')await p.locator('.vgt-dialog-body>div').first().locator('button').last().click();
 else {p.on('dialog',async d=>type==='accept'?d.accept():d.dismiss());await p.locator('.vgt-manage-row [aria-haspopup]').click();await p.locator('.vgt-manage-row [popover] button').nth(3).click()}
 await p.waitForFunction(()=>api.reads>0);await p.waitForFunction(()=>api.saves>0||!!document.querySelector('.vgt-manage-row .error'));const r=await data();results[type]={verified:r.verified,userID:r.id,noteOwner:r.noteOwner,saveCount:r.saves};if(!baseline){assert.equal(r.verified,type==='accept');assert.equal(r.id,type==='accept'?'new':'old');assert.equal(r.noteOwner,'old')}}
 else if(type==='offline'){await p.evaluate(()=>{api.mode='fail';mount()});await p.waitForFunction(()=>api.saves>0);const before=await data();await p.locator('button.vgt-avatar-chat').click();const after=await data();results.offline={oldTimeRetained:before.at===await p.evaluate(()=>oldTime),clickLookup:after.reads>before.reads,dispatch:after.opens,backoff:!!before.retry};if(!baseline){assert(results.offline.oldTimeRetained&&results.offline.backoff&&results.offline.clickLookup);assert.equal(after.opens,0)}}
 else{await p.evaluate(()=>{api.mode='defer';cfg.clients[0].profileFetchedAt=Date.now();delete cfg.clients[0].identityVerifiedAt;mount()});await p.locator('button.vgt-avatar-chat').click();const paused=await p.evaluate(()=>!!api.go);if(paused){await p.evaluate(()=>{api.actor='other';api.go()});await p.waitForFunction(()=>!panel.root.querySelector('.vgt-avatar-chat')?.hasAttribute('aria-busy'))}
 const r=await data();results.switchActor={paused,dispatch:r.opens,saves:r.saves};if(!baseline){assert(paused);assert.equal(r.opens,0);assert.equal(r.saves,0)}}await p.close()
 }console.log(JSON.stringify({baseline,scope:'real Chrome trusted button clicks on production settings/sidebar components; offline synthetic profiles, bridge/storage, no real account/network writes',results}));}finally{await br.close()}
