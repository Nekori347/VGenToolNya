import test from 'node:test';
import assert from 'node:assert/strict';
import 'fake-indexeddb/auto';
import {prepareSignedUpdate,releaseAutoDownloadKey as key} from '../src/release-install-stage.ts';
const target={tag:'v0.3.9',manifestVersion:'0.3.9.157',sha256:'1'.repeat(64)};
function events(){const subs=new Set();return {addListener:f=>subs.add(f),removeListener:f=>subs.delete(f),fire:(...args)=>{for(const f of subs)f(...args)},count:()=>subs.size};}
test('each preparation binds only its effective dependencies',async t=>{
 const priorChrome=globalThis.chrome,priorFetch=globalThis.fetch,priorLocks=Object.getOwnPropertyDescriptor(navigator,'locks');
 t.after(()=>{if(priorChrome===undefined)delete globalThis.chrome;else globalThis.chrome=priorChrome;globalThis.fetch=priorFetch;if(priorLocks)Object.defineProperty(navigator,'locks',priorLocks);else delete navigator.locks});
 for(const automatic of [false,true])for(const event of ['settings','fx','sync','downloads','other-origin','covered-origin','github','cdn','same-on','off','delete','queued-off','queued-revoked']){
  await t.test((automatic?'auto':'manual')+': '+event,async()=>{
   const changed=events(),removed=events();let permitted=true,enabled=true,release,abort,requests=0;
   const entered=Promise.withResolvers();
   globalThis.chrome={storage:{local:{get:async()=>({[key]:enabled})},onChanged:changed},permissions:{contains:async()=>permitted,onRemoved:removed},runtime:{getManifest:()=>({version:'0.3.3.92'})}};
   Object.defineProperty(navigator,'locks',{value:{request:(_n,_opts,fn)=>{if(event==='queued-off')enabled=false;if(event==='queued-revoked')permitted=false;return fn()}},configurable:true});
   globalThis.fetch=(_url,{signal})=>{requests++;abort=signal;entered.resolve();return new Promise((_,reject)=>{release=()=>reject(Error('fixture-end'));signal.addEventListener('abort',()=>reject(signal.reason),{once:true})})};
   const job=prepareSignedUpdate(target,{automatic}).then(()=>'',e=>e.message);
   if(event==='queued-revoked'||automatic&&event==='queued-off'){assert.equal(await job,event==='queued-revoked'?'download-permission':'download-disabled');assert.equal(requests,0)}
   else{
    await entered.promise;
    if(event==='settings')changed.fire({userSettings:{newValue:{theme:'auto'}}},'local');
    if(event==='fx')changed.fire({displayExchangeRates:{newValue:{rate:7}}},'local');
    if(event==='sync')changed.fire({[key]:{newValue:false}},'sync');
    if(event==='downloads')removed.fire({permissions:['downloads']});
    if(event==='other-origin')removed.fire({origins:['https://api.openai.com/*']});
    if(event==='covered-origin')removed.fire({origins:['https://github.com/*']});
    if(['github','cdn'].includes(event)){permitted=false;removed.fire({origins:[event==='github'?'https://github.com/*':'https://release-assets.githubusercontent.com/*']})}
    if(event==='same-on')changed.fire({[key]:{newValue:true}},'local');
    if(event==='off'||event==='delete'){enabled=false;changed.fire({[key]:event==='off'?{newValue:false}:{}},'local');}
    await new Promise(r=>setImmediate(r));
    const expected=['github','cdn'].includes(event)?'download-permission':automatic&&['off','delete'].includes(event)?'download-disabled':null;
    assert.equal(abort.aborted,Boolean(expected));release();assert.equal(await job,expected??'asset-network');
   }
   assert.equal(changed.count()+removed.count(),0);
  });
 }
});