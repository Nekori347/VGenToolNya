import assert from 'node:assert/strict';
import test from 'node:test';
import {registerReleaseUpdateWorker,nextAutomaticCheck,releaseAlarm,releaseRetryAlarm,releaseAutoKey,releaseNoticeKey,releaseNoticeLeaseKey,releaseResultKey,releaseScheduleKey} from '../src/release-update-worker';
import {buildInfo} from '../src/build-info';

const beforeBuild={...buildInfo};
const version='0.3.3',tag='v0.3.4',minute=60_000,day=24*60*minute,epoch=Date.UTC(2026,11,18,1);
const release={tag,manifestVersion:'0.3.4.1',sha256:'a'.repeat(64)};
const index=(stable=release)=>({schema:1,stable,beta:null});
const options={id:'extension',url:'chrome-extension://extension/options.html'};
const site={id:'extension',url:'https://vgen.co/',frameId:0,tab:{id:1,active:true}};
const tick=()=>new Promise(r=>setImmediate(r));
const realFetch=globalThis.fetch,realNow=Date.now;
let now;
test.beforeEach(()=>{Object.assign(buildInfo,{channel:'stable',version});now=epoch;Date.now=()=>now});
test.afterEach(()=>{Object.assign(buildInfo,beforeBuild);Date.now=realNow;globalThis.fetch=realFetch;delete globalThis.chrome});
function fixture(values={},oldAlarms={}){
 const memory=new Map(Object.entries(values)),alarms=new Map(Object.entries(oldAlarms)),tabMsgs=[],events={},alarmCreates=[];
 function event(name){return {addListener:f=>events[name]=f}}
 globalThis.chrome={
  storage:{local:{
   get:async k=>Object.fromEntries((Array.isArray(k)?k:[k]).filter(key=>memory.has(key)).map(key=>[key,structuredClone(memory.get(key))])),
   set:async o=>{for(const [k,v] of Object.entries(o))memory.set(k,structuredClone(v))},
  }},
  tabs:{query:async()=>[{id:1},{id:2}],get:async id=>({id,active:id===1,url:'https://vgen.co/'}),sendMessage:async(id,m)=>{tabMsgs.push([id,m])}},
  runtime:{id:'extension',getURL:p=>'chrome-extension://extension/'+p,getManifest:()=>({version:'0.3.3.92'}),onStartup:event('start'),onInstalled:event('installed'),onMessage:event('message'),sendMessage:async()=>{}},
  alarms:{get:async key=>alarms.get(key),clear:async key=>alarms.delete(key),create:async(key,data)=>{alarmCreates.push([key,data]);alarms.set(key,{name:key,scheduledTime:data.when,...data})},onAlarm:event('alarm')},
 };
 registerReleaseUpdateWorker();
 const ask=(type,sender=options,body={})=>new Promise(resolve=>assert.equal(events.message({type,...body},sender,resolve),true));
 const status=async()=>(await ask('release-update-status')).value;
 const fire=async(time,name=releaseAlarm)=>{now=time;if(!alarms.get(name)?.periodInMinutes)alarms.delete(name);events.alarm({name});await tick();await status()};
 return {memory,alarms,alarmCreates,tabMsgs,events,ask,status,fire};
}
function response(value=index()){return Response.json(value)}
function deferred(){
 let resolve;const promise=new Promise(done=>resolve=done);return {promise,resolve};
}
test('bounded retry planner separates successful check age from failures',()=>{
 assert.equal(nextAutomaticCheck(0,false),day);
 assert.deepEqual([1,2,3,4,5,6].map(n=>nextAutomaticCheck(0,true,n)/minute),[15,30,60,120,240,240]);
});
test('initial one-shot and successful manual check use their actual due times instead of a fixed phase',async()=>{
 let calls=0;globalThis.fetch=async()=>{calls++;return response(index(null))};
 const x=fixture({},{
  [releaseAlarm]:{scheduledTime:now+minute,periodInMinutes:1440},[releaseRetryAlarm]:{scheduledTime:now+900_000},
 });
 assert.equal((await x.status()).state,'unknown');
 assert.deepEqual([...x.alarms.keys()],[releaseAlarm]);
 assert.equal(x.alarms.get(releaseAlarm).scheduledTime,epoch+15*minute);
 assert.equal(x.alarms.get(releaseAlarm).periodInMinutes,undefined);
 now=epoch+2*minute;
 assert.equal((await x.ask('release-update-check')).value.state,'current');
 assert.equal(x.alarms.get(releaseAlarm).scheduledTime,epoch+day+2*minute);
 await x.fire(epoch+day); // obsolete early phase from the old scheduler
 assert.equal(calls,1);
 assert.equal(x.alarms.get(releaseAlarm).scheduledTime,epoch+day+2*minute);
 await x.fire(epoch+day+2*minute);
 assert.equal(calls,2);
 assert.equal(x.alarms.get(releaseAlarm).scheduledTime,epoch+2*day+2*minute);
});
test('healthy V1 cache migrates, and worker/startup/open events do not reset an existing due time',async()=>{
 let calls=0;globalThis.fetch=async()=>{calls++;return response()};
 const old={at:now-minute,error:false,index:index(null)};
 const x=fixture({[releaseResultKey]:old});
 const first=await x.status();
 assert.deepEqual(first,{supported:true,auto:true,checkedAt:old.at,lastSuccessAt:old.at,nextCheckAt:old.at+day,state:'current',available:null});
 assert.equal(x.memory.get(releaseScheduleKey).lastSuccessAt,old.at);
 assert.deepEqual(x.memory.get(releaseResultKey),old);
 const created=x.alarmCreates.length;
 await x.ask('release-update-badge',site);x.events.start();x.events.installed();await tick();
 assert.equal(calls,0);assert.equal(x.alarmCreates.length,created);
 now=old.at+day+120*minute; // service worker absent until after the due time
 const y=fixture(Object.fromEntries(x.memory));
 await tick();
 assert.equal((await y.status()).state,'available');assert.equal(calls,1);
 assert.equal(y.alarms.get(releaseAlarm).scheduledTime,now+day);
});
test('invalid cache can never be current, including when auto is off; manual can recover',async()=>{
 let calls=0;globalThis.fetch=async()=>{calls++;return response(index(null))};
 const stale={at:now-minute,error:false,index:{schema:3,stable:null,beta:null}};
 const x=fixture({[releaseAutoKey]:false,[releaseResultKey]:stale});
 assert.equal((await x.status()).state,'retrying');assert.equal(calls,0);assert.equal(x.alarms.size,0);
 assert.equal((await x.ask('release-update-check')).value.state,'current');assert.equal(calls,1);
 const newer=x.memory.get(releaseScheduleKey);
 const y=fixture({[releaseAutoKey]:false,[releaseScheduleKey]:{...newer,lastValidIndex:{schema:99}}});
 assert.equal((await y.status()).state,'retrying');
 assert.equal((await y.status()).lastSuccessAt,0);
 await y.ask('release-update-auto',options,{enabled:true});await tick();
 assert.equal((await y.status()).state,'current');assert.equal(calls,2);
});
test('site, background and manual triggers join one in-flight index request, without overwriting a notice claim',async()=>{
 let calls=0;const network=deferred();globalThis.fetch=()=>{calls++;return network.promise};
 const old={at:now-day-minute,error:false,index:index()};
 const x=fixture({[releaseResultKey]:old});
 assert.equal((await x.status()).state,'checking');
 const work=x.ask('release-update-check');
 const site2={...site,tab:{id:2,active:false}};
 const claims=Promise.all([x.ask('release-update-notice-claim',site,{tag}),x.ask('release-update-notice-claim',site,{tag})]);
 await Promise.all([x.ask('release-update-badge',site),x.ask('release-update-badge',site2)]);x.events.start();
 assert.deepEqual((await claims).map(r=>r.value.claimed),[true,false]);
 assert.equal(calls,1);
 now+=2500;network.resolve(response());
 assert.equal((await work).value.available.tag,tag);
 assert.equal((await x.status()).lastSuccessAt,now);
 assert.equal((await x.status()).nextCheckAt,now+day);
 assert.deepEqual(x.memory.get(releaseNoticeKey),[tag]);
 assert.equal((await x.ask('release-update-notice-claim',site,{tag})).value.claimed,false);
 await tick();
 assert.deepEqual(x.tabMsgs.map(([id,m])=>[id,m.available,m.currentVersion,m.targetTag]),[[1,true,version,tag],[2,true,version,tag]]);
});
test('failed check keeps its last valid index and timestamp, with bounded retry and no false current',async()=>{
 let calls=0;globalThis.fetch=async()=>{calls++;throw Error('network offline')};
 const old={at:now-minute,error:false,index:index()};
 const x=fixture({[releaseResultKey]:old});
 const error=(await x.ask('release-update-check')).value;
 assert.equal(error.state,'failed');assert.equal(error.available.tag,tag);assert.equal(error.lastSuccessAt,old.at);
 assert.equal(x.alarms.size,1);assert.equal(x.alarms.get(releaseAlarm).scheduledTime,epoch+15*minute);
 await x.fire(epoch+14*minute);assert.equal(calls,1);
 await x.fire(epoch+15*minute);assert.equal(calls,2);
 assert.equal(x.memory.get(releaseScheduleKey).failureCount,2);
 assert.equal(x.alarms.get(releaseAlarm).scheduledTime,epoch+45*minute);
 globalThis.fetch=async()=>{calls++;return response(index(null))};
 await x.fire(epoch+45*minute);
 assert.equal((await x.status()).state,'current');
 assert.equal(x.memory.get(releaseScheduleKey).failureCount,0);
 assert.equal(x.alarms.get(releaseAlarm).scheduledTime,epoch+45*minute+day);
});
test('cancelling an automatic request does not block a manual check or write a failed attempt',async()=>{
 let calls=0;globalThis.fetch=(input,{signal})=>{
  calls++;
  if(calls>1)return Promise.resolve(response(index(null)));
  return new Promise((resolve,reject)=>signal.addEventListener('abort',()=>reject(Error('cancelled')),{once:true}));
 };
 const x=fixture({[releaseResultKey]:{at:now-day-minute,error:false,index:index()}});
 assert.equal((await x.status()).state,'checking');
 const cancel=x.ask('release-update-auto',options,{enabled:false});
 const manual=x.ask('release-update-check');
 await cancel;
 assert.equal((await manual).value.state,'current');assert.equal(calls,2);
 assert.equal(x.memory.get(releaseAutoKey),false);assert.equal(x.alarms.size,0);
 assert.equal(x.memory.get(releaseScheduleKey).failureCount,0);
 await x.ask('release-update-badge',site);await tick();assert.equal(calls,2);
});
test('interrupted persisted request is recovered on worker boot; non-release channels stay idle',async()=>{
 let calls=0;globalThis.fetch=async()=>{calls++;return response(index(null))};
 const interrupted={schema:2,lastAttemptAt:now-minute,lastSuccessAt:now-2*minute,lastValidIndex:index(),failureCount:2,lastError:'request',nextCheckAt:now+minute,pending:true};
 const x=fixture({[releaseScheduleKey]:interrupted});
 await tick();assert.equal((await x.status()).state,'current');assert.equal(calls,1);
 Object.assign(buildInfo,{channel:'dev'});
 const y=fixture({[releaseScheduleKey]:interrupted},{[releaseAlarm]:{scheduledTime:now+minute}});
 assert.equal((await y.ask('release-update-check')).value.state,'unsupported');
 assert.equal(y.alarms.size,0);assert.equal(calls,1);
});
test('one active and top-level notice claim per available tag across tabs and worker reload',async()=>{
 const current={at:now,error:false,index:index()};
 const x=fixture({[releaseResultKey]:current});globalThis.fetch=async()=>assert.fail('fresh cache must not fetch');
 for(const b of [{...site,frameId:1},{...site,url:'https://not.vgen.co/'},{...site,tab:{id:2,active:false}},options]){
  assert.equal((await x.ask('release-update-notice-claim',b,{tag})).value.claimed,false);
 }
 const claims=await Promise.all([x.ask('release-update-notice-claim',site,{tag}),x.ask('release-update-notice-claim',site,{tag})]);
 assert.deepEqual(claims.map(r=>r.value.claimed),[true,false]);
 const y=fixture(Object.fromEntries(x.memory));
 assert.equal((await y.ask('release-update-notice-claim',site,{tag})).value.claimed,false);
 const next={...release,tag:'v0.3.5',manifestVersion:'0.3.5.1'};
 y.memory.set(releaseScheduleKey,{...y.memory.get(releaseScheduleKey),lastValidIndex:index(next)});
 assert.equal((await y.ask('release-update-notice-claim',site,{tag})).value.claimed,false);
 assert.equal((await y.ask('release-update-notice-claim',site,{tag:next.tag})).value.claimed,true);
});


test('a new document retries an unpresented lease and remembers only an acknowledged display',async()=>{
 const x=fixture({[releaseResultKey]:{at:now,error:false,index:index()}});
 const first={...site,documentId:'first'},next={...site,documentId:'next'};
 const requested=await x.ask('release-update-notice-claim',first,{tag,prepare:true});
 const lease=requested.value;
 assert(lease.claimed&&typeof lease.token==='string');
 assert.equal(x.memory.get(releaseNoticeKey),undefined);
 assert.equal(x.memory.get(releaseNoticeLeaseKey).documentId,'first');
 assert.equal((await x.ask('release-update-notice-presented',next,{token:lease.token})).value.settled,false);
 assert.deepEqual((await x.ask('release-update-notice-claim',next,{tag,prepare:true})).value,{claimed:false,retryAt:lease.expiresAt});
 const y=fixture(Object.fromEntries(x.memory));
 assert.deepEqual((await y.ask('release-update-notice-claim',next,{tag,prepare:true})).value,{claimed:false,retryAt:lease.expiresAt});
 now=lease.expiresAt+1;
 const got=(await y.ask('release-update-notice-claim',next,{tag,prepare:true})).value;
 assert(got.claimed&&got.token!==lease.token);
 assert.equal((await y.ask('release-update-notice-presented',first,{token:lease.token})).value.settled,false);
 assert.equal((await y.ask('release-update-notice-presented',next,{token:got.token})).value.settled,true);
 assert.deepEqual(y.memory.get(releaseNoticeKey),[tag]);
 const z=fixture(Object.fromEntries(y.memory));
 assert.equal((await z.ask('release-update-notice-claim',next,{tag,prepare:true})).value.claimed,false);
});
test('a live document can release a reservation without spending the notice',async()=>{
 const x=fixture({[releaseResultKey]:{at:now,error:false,index:index()}});
 const first={...site,documentId:'first'},next={...site,documentId:'next'};
 const got=(await x.ask('release-update-notice-claim',first,{tag,prepare:true})).value;
 assert.equal((await x.ask('release-update-notice-release',first,{token:got.token})).value.settled,true);
 assert.equal(x.memory.get(releaseNoticeLeaseKey),null);
 assert.equal(x.memory.get(releaseNoticeKey),undefined);
 assert.equal((await x.ask('release-update-notice-claim',next,{tag,prepare:true})).value.claimed,true);
});


test('re-enabling automatic checks before an aborted read settles preserves the exact next alarm',async()=>{
 const stopped=deferred();let calls=0;
 globalThis.fetch=(input,{signal})=>{
  calls++;
  if(calls>1)return Promise.resolve(response(index(null)));
  signal.addEventListener('abort',()=>{},{once:true}); // network teardown can settle late
  return stopped.promise;
 };
 const x=fixture({[releaseResultKey]:{at:now-day-minute,error:false,index:index()}});
 assert.equal((await x.status()).state,'checking');
 await x.ask('release-update-auto',options,{enabled:false});
 await x.ask('release-update-auto',options,{enabled:true});
 assert.equal(x.memory.get(releaseAutoKey),true);
 stopped.resolve(response()); // stale response must be ignored despite auto now being true
 await tick();await x.status();await tick();
 const next=await x.status();
 assert.equal(calls,2);
 assert.equal(next.state,'current');assert.equal(next.available,null);
 assert.equal(next.auto,true);assert.equal(x.alarms.get(releaseAlarm).scheduledTime,now+day);
 assert.equal(x.memory.get(releaseScheduleKey).failureCount,0);
});
test('a corrupt V2 envelope cannot fall back to an older misleading V1 success',async()=>{
 const x=fixture({[releaseAutoKey]:false,[releaseScheduleKey]:{schema:99},[releaseResultKey]:{at:now,error:false,index:index(null)}});
 assert.equal((await x.status()).state,'retrying');
 assert.equal((await x.status()).lastSuccessAt,0);
});


test('a failed or lost presentation receipt can retry the same transaction without a second write',async()=>{
 const x=fixture({[releaseResultKey]:{at:now,error:false,index:index()}});
 const doc={...site,documentId:'shown'},other={...site,documentId:'other'};
 const got=(await x.ask('release-update-notice-claim',doc,{tag,prepare:true})).value;
 const request={token:got.token},storage=chrome.storage.local,write=storage.set;
 let attempts=0;
 storage.set=async data=>{
  if(!data[releaseNoticeLeaseKey]?.presented)return write(data);
  if(++attempts===1)throw Error('Before commit');
  await write(data);
  throw Error('Reply lost after commit');
 };
 assert.equal((await x.ask('release-update-notice-presented',doc,request)).ok,false);
 assert.equal(x.memory.get(releaseNoticeKey),undefined);
 assert.deepEqual((await x.ask('release-update-notice-claim',other,{tag,prepare:true})).value,{claimed:false,retryAt:got.expiresAt});
 assert.equal((await x.ask('release-update-notice-presented',doc,request)).ok,false);
 assert.deepEqual(x.memory.get(releaseNoticeKey),[tag]);
 assert.equal(x.memory.get(releaseNoticeLeaseKey).presented,true);
 assert.equal((await x.ask('release-update-notice-presented',doc,request)).value.settled,true);
 assert.equal((await x.ask('release-update-notice-presented',other,request)).value.settled,false);
 assert.equal((await x.ask('release-update-notice-release',doc,request)).value.settled,false);
 assert.equal(attempts,2);
 const y=fixture(Object.fromEntries(x.memory));
 assert.equal((await y.ask('release-update-notice-presented',doc,request)).value.settled,true);
 now=got.expiresAt+1;
 assert.equal((await y.ask('release-update-notice-presented',doc,request)).value.settled,false);
 assert.equal((await y.ask('release-update-notice-claim',other,{tag,prepare:true})).value.claimed,false);
});
