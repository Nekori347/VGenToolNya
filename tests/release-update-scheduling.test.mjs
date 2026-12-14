import assert from 'node:assert/strict';
import test from 'node:test';
import {registerReleaseUpdateWorker,nextAutomaticCheck,releaseAlarm,releaseRetryAlarm,releaseAutoKey,releaseNoticeKey,releaseResultKey} from '../src/release-update-worker';
import {buildInfo} from '../src/build-info';
// This scenario models a 0.3.3 install, independently of the checkout version.
const beforeBuild={...buildInfo};
test.before(()=>{Object.assign(buildInfo,{channel:'stable',version:'0.3.3'})});
test.after(()=>{Object.assign(buildInfo,beforeBuild)});
const tag='v0.3.4';
const release={tag,manifestVersion:'0.3.4.1',sha256:'a'.repeat(64)};
const options={id:'extension',url:'chrome-extension://extension/options.html'};
const site={id:'extension',url:'https://vgen.co/',frameId:0,tab:{id:1,active:true}};
const tick=()=>new Promise(r=>setImmediate(r));
function fixture(values={}){
 const memory=new Map(Object.entries(values)),alarms=new Map(),tabMsgs=[],events={};
 function event(name){return {addListener:f=>events[name]=f};}
 globalThis.chrome={
  storage:{local:{
   get:async k=>Object.fromEntries((Array.isArray(k)?k:[k]).filter(key=>memory.has(key)).map(key=>[key,structuredClone(memory.get(key))])),
   set:async o=>{for(const [k,v] of Object.entries(o))memory.set(k,structuredClone(v));},
  }},
  tabs:{query:async()=>[{id:1},{id:2}],get:async id=>({id,active:id===1,url:'https://vgen.co/'}),sendMessage:async(id,m)=>{tabMsgs.push([id,m]);}},
  runtime:{id:'extension',getURL:p=>'chrome-extension://extension/'+p,getManifest:()=>({version:'0.3.3.92'}),onStartup:event('start'),onInstalled:event('installed'),onMessage:event('message'),sendMessage:async()=>{}},
  alarms:{get:async key=>alarms.get(key),clear:async key=>alarms.delete(key),create:async(key,data)=>{alarms.set(key,data)},onAlarm:event('alarm')},
 };
 registerReleaseUpdateWorker();
 const ask=(type,sender=options,body={})=>new Promise(resolve=>{assert.equal(events.message({type,...body},sender,resolve),true)});
 return {memory,alarms,tabMsgs,events,ask};
}
function response(available=release){return Response.json({schema:1,stable:available,beta:null})}
const clean=()=>{delete globalThis.chrome};
test('bounded retry planner separates successful check age from failures',()=>{
 assert.equal(nextAutomaticCheck(0,false),86_400_000);
 assert.deepEqual([1,2,3,4,5,6].map(n=>nextAutomaticCheck(0,true,n)/60_000),[15,30,60,120,240,240]);
});
test('fresh cache, stale entry, concurrent pages and manual changes share one worker request',async()=>{
 const f0=globalThis.fetch;
 try{
  const x=fixture({[releaseResultKey]:{at:Date.now(),error:false,index:{schema:1,stable:null,beta:null}}});let calls=0,resolve;
  globalThis.fetch=()=>{calls++;return new Promise(r=>resolve=r)};
  assert.equal((await x.ask('release-update-badge',site)).value.available,false);await tick();assert.equal(calls,0);
  x.memory.set(releaseResultKey,{at:Date.now()-87_000_000,error:false});
  await Promise.all([x.ask('release-update-badge',site),x.ask('release-update-badge',{...site,tab:{id:2,active:false}})]);await tick();assert.equal(calls,1);
  const manual=x.ask('release-update-check');await tick();assert.equal(calls,1);resolve(response());
  const out=await manual;assert.equal(out.value.available.tag,tag);
  await tick();assert.deepEqual(x.tabMsgs.map(([id,m])=>[id,m.available,m.currentVersion,m.targetTag]),[[1,true,'0.3.3',tag],[2,true,'0.3.3',tag]]);
  assert.equal((await x.ask('release-update-badge',site)).value.targetVersion,'0.3.4');
 }finally{globalThis.fetch=f0;clean();}
});
test('failure keeps the last known release, retries before the daily alarm, and disabled auto stays off',async()=>{
 const f0=globalThis.fetch;
 try{
  const x=fixture({[releaseResultKey]:{at:Date.now()-87_000_000,error:false,index:{schema:1,stable:release,beta:null}}});
  let calls=0;globalThis.fetch=async()=>{calls++;throw Error('network offline')};
  const error=(await x.ask('release-update-check')).value;assert.equal(error.state,'failed');assert.equal(error.available.tag,tag);
  await tick();assert.ok(x.alarms.has(releaseAlarm));assert.ok(x.alarms.get(releaseRetryAlarm).when-Date.now()<=900_000);
  x.events.start();await tick();assert.equal(calls,1);
  await x.ask('release-update-auto',options,{enabled:false});assert.equal(x.memory.get(releaseAutoKey),false);assert.equal(x.alarms.size,0);
  await x.ask('release-update-badge',site);await tick();assert.equal(calls,1);
  globalThis.fetch=async()=>{calls++;return response(null)};
  assert.equal((await x.ask('release-update-check')).value.state,'current');assert.equal(calls,2);
  await tick();assert.equal(x.alarms.size,0);
 }finally{globalThis.fetch=f0;clean();}
});
test('one active and top-level notice claim per available tag across tabs and worker reload',async()=>{
 const f0=globalThis.fetch;
 try{
  const current={at:Date.now(),error:false,index:{schema:1,stable:release,beta:null}};
  const x=fixture({[releaseResultKey]:current});globalThis.fetch=async()=>assert.fail('fresh cache must not fetch');
  for(const b of [{...site,frameId:1},{...site,url:'https://not.vgen.co/'},{...site,tab:{id:2,active:false}},options]){
   assert.equal((await x.ask('release-update-notice-claim',b,{tag})).value.claimed,false);
  }
  const claims=await Promise.all([x.ask('release-update-notice-claim',site,{tag}),x.ask('release-update-notice-claim',site,{tag})]);
  assert.deepEqual(claims.map(r=>r.value.claimed),[true,false]);
  const y=fixture({[releaseResultKey]:current,[releaseNoticeKey]:x.memory.get(releaseNoticeKey)});
  assert.equal((await y.ask('release-update-notice-claim',site,{tag})).value.claimed,false);
  const next={...release,tag:'v0.3.5',manifestVersion:'0.3.5.1'};
  y.memory.set(releaseResultKey,{...current,index:{...current.index,stable:next}});
  assert.equal((await y.ask('release-update-notice-claim',site,{tag})).value.claimed,false);
  assert.equal((await y.ask('release-update-notice-claim',site,{tag:next.tag})).value.claimed,true);
 }finally{globalThis.fetch=f0;clean();}
});

