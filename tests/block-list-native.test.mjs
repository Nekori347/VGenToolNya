import test from 'node:test';
import assert from 'node:assert/strict';
import {parseNativeBlock,runBlockListStage} from '../src/trusted-native-block-list.ts';
import {createBlockListSessions,parseBlockListSessionRequest} from '../src/block-list-session.ts';
import {previewBlockSession,applyBlockSession,retryBlockIdentities} from '../src/block-list-batch.ts';
import {blockListFileSpec,blockListByteLimit,blockListShareJSON,inspectBlockList,inspectBlockListForPreview,isNativeBlockListURL} from '../src/block-list-data.ts';
import {discoverBlockTransport,nativeBlockWriteSurface} from '../src/native-block-list-transport.ts';

const uid=n=>'10000000-aaaa-bbbb-cccc-'+String(n).padStart(12,'0');
const file=identities=>({format:'VGenToolNya-block-list',schemaVersion:2,identities});
const item=(n,handle)=>({userID:uid(n),handle});
const ids=(...numbers)=>numbers.map(n=>item(n,'User_'+n));
const read={kind:'read',identities:[]};
const discard=proof=>({kind:'cancel',identities:[],proof});
const plan=identities=>({kind:'plan',identities});
const apply=(identities,proof)=>({kind:'apply',identities,proof});
const snapshot=()=>({kind:'snapshot'});

function simulated({initial=ids(2),writable=true}={}){
 let scope={actor:'a'.repeat(64),page:'b'.repeat(64)},self=uid(1),rateAt=0,wait,failList=false;
 const known=new Map(initial.map(row=>[row.userID,row])),calls=[];
 const run=async command=>{
  calls.push(command);
  if(command.kind==='snapshot'){
   if(wait)await wait;
   if(failList)return {ok:false,reason:'incomplete'};
   return {ok:true,value:{kind:'snapshot',list:file([...known.values()]),context:{...scope},self,writeAvailable:writable}};
  }
  if(command.expected.actor!==scope.actor||command.expected.page!==scope.page)return {ok:false,reason:'accountChanged'};
  let halt=false,wrote=false;
  const result=command.identities.map(row=>{
   if(halt)return {...row,state:'deferred'};
   if(command.kind==='probe')return {...row,state:'ready'};
   wrote=true;
   if(rateAt===+row.userID.slice(-12)){halt=true;return {...row,state:'failed'}}
   known.set(row.userID,row);
   return {...row,state:'unverified'};
  });
  return {ok:true,value:{kind:'rows',result,halt,wrote}};
 };
 return {run,calls,known,rateAt:value=>rateAt=value,readGate:promise=>wait=promise,listFails:value=>failList=value,actor:()=>{scope={...scope,actor:'c'.repeat(64)};self=uid(8)},page:()=>{scope={...scope,page:'e'.repeat(64)}},canWrite:value=>writable=value};
}
function action(fixture,options){
 const sessions=createBlockListSessions(options);
 return (op,scope='doc/active')=>sessions.dispatch(scope,op,fixture.run);
}
const snapshots=f=>f.calls.filter(c=>c.kind==='snapshot').length;

test('5,000 rows preview uses one complete native read, concurrent consumers coalesce, no account probes for duplicates',async()=>{
 const source=Array.from({length:5000},(_,i)=>item(i+2,'Artist'));
 const f=simulated({initial:source}),run=action(f);
 let release;
 f.readGate(new Promise(resolve=>{release=resolve}));
 const pending=run(plan(source)),first=run(read),second=run(read);
 assert.equal(snapshots(f),1);
 release();
 const [preview,a,b]=await Promise.all([pending,first,second]);
 assert.equal(preview.result.length,5000);
 assert.ok(preview.result.every(row=>row.state==='already'));
 assert.equal(preview.proof,undefined);
 assert.equal(a.list.identities.length,5000);assert.deepEqual(a,b);
 assert.deepEqual(f.calls.map(c=>c.kind),['snapshot']);
 await run(plan(source));
 assert.equal(snapshots(f),2,'replacement preview always takes a new snapshot');
});
test('replacing a file never borrows the previous preview in-flight snapshot',async()=>{
 const f=simulated(),run=action(f);
 let release;
 f.readGate(new Promise(resolve=>{release=resolve}));
 const first=run(plan(ids(3)));
 const second=run(plan(ids(4)));
 assert.equal(snapshots(f),2);
 release();
 assert.deepEqual(await first,{failure:'accountChanged'});
 const active=await second;
 assert.equal(active.result[0].userID,uid(4));
 await run(discard(active.proof));
});
test('cross-account share preview confirms from fresh snapshot, writes only approved extras, then reads complete list once',async()=>{
 const f=simulated({initial:ids(2,8,9)}),run=action(f),target=ids(2,3,4,5);
 const p=await run(plan(target));
 assert.deepEqual(p.result.map(row=>row.state),['already','ready','ready','ready']);
 assert.equal(snapshots(f),1);
 const r=await run(apply(target,p.proof));
 assert.deepEqual(r.result.map(row=>row.state),['already','blocked','blocked','blocked']);
 assert.deepEqual(f.calls.filter(c=>c.kind==='block').flatMap(c=>c.identities.map(x=>x.userID)),ids(3,4,5).map(x=>x.userID));
 assert.equal(f.known.size,6);assert.equal(snapshots(f),3);
 assert.deepEqual(await run(apply(target,p.proof)),{failure:'expired'});
});
test('fresh confirmation never writes former duplicates or targets added since preview, and does not accept modified targets',async()=>{
 const f=simulated(),run=action(f),target=ids(2,3,4),p=await run(plan(target));
 f.known.delete(uid(2));f.known.set(uid(3),ids(3)[0]);
 assert.deepEqual(await run(apply(ids(2,3,7),p.proof)),{failure:'expired'});
 const result=await run(apply(target,p.proof));
 assert.deepEqual(result.result.map(x=>x.state),['deferred','already','blocked']);
 assert.deepEqual(f.calls.filter(x=>x.kind==='block').flatMap(x=>x.identities),ids(4));
});
test('125 targets split 40/40/40/5 with only preview, confirmation and final authoritative list fetches',async()=>{
 const f=simulated(),run=action(f),target=Array.from({length:125},(_,i)=>item(i+100,'Artist'));
 const p=await run(plan(target));assert.equal(snapshots(f),1);
 const result=await run(apply(target,p.proof));
 assert.equal(snapshots(f),3);
 assert.deepEqual(f.calls.filter(c=>c.kind==='probe').map(c=>c.identities.length),[40,40,40,5]);
 assert.deepEqual(f.calls.filter(c=>c.kind==='block').map(c=>c.identities.length),[40,40,40,5]);
 assert.ok(result.result.every(r=>r.state==='blocked'));
});
test('rate limit stops later batches, keeps verified progress, retry previews only unfinished targets',async()=>{
 const f=simulated(),run=action(f),target=Array.from({length:90},(_,i)=>item(i+100,'Artist'));
 const p=await run(plan(target));f.rateAt(142);
 const result=await run(apply(target,p.proof));
 assert.equal(result.halt,true);
 assert.equal(result.result.filter(r=>r.state==='blocked').length,42);
 assert.equal(result.result[42].state,'failed');assert.equal(result.result[89].state,'deferred');
 assert.deepEqual(f.calls.filter(c=>c.kind==='block').map(c=>c.identities.length),[40,40]);
 const remaining=retryBlockIdentities(target,result.result);
 assert.equal(remaining.length,48);f.rateAt(0);
 const retry=await run(plan(remaining)),done=await run(apply(remaining,retry.proof));
 assert.ok(done.result.every(r=>r.state==='blocked'));assert.equal(snapshots(f),6);
});
test('expiration, cancel, file replacement, stale page and account, loss of write witness and incomplete list all fail before blocking',async()=>{
 for(const outcome of ['expire','cancel','newfile','account','page','readonly','partial','scope']){
  let t=1;const f=simulated(),run=action(f,{now:()=>t,ttl:100000}),target=ids(3),p=await run(plan(target));
  if(outcome==='expire')t=100002;
  if(outcome==='cancel')await run(discard(p.proof));
  if(outcome==='newfile')await run(plan(ids(4)));
  if(outcome==='account')f.actor();
  if(outcome==='page')f.page();
  if(outcome==='readonly')f.canWrite(false);
  if(outcome==='partial')f.listFails(true);
  const result=await run(apply(target,p.proof),outcome==='scope'?'new-doc':undefined);
  assert.equal(result.failure,outcome==='account'||outcome==='page'?'accountChanged':outcome==='partial'?'incomplete':outcome==='readonly'?'writeUnavailable':'expired');
  assert.equal(f.calls.filter(x=>x.kind==='block').length,0);
 }
});
test('read-only preview works through the actual UI adapter and cannot apply or mint a token',async()=>{
 const f=simulated({writable:false}),run=action(f);
 assert.equal((await run(read)).scope,'complete');
 const preview=await previewBlockSession(ids(1,2,3),run);
 assert.deepEqual(preview.result.map(x=>x.state),['self','already','ready']);
 assert.equal(preview.writeAvailable,false);
 assert.equal(preview.proof,undefined);
 await assert.rejects(applyBlockSession(preview,run),/writeUnavailable/);
 assert.equal(f.calls.filter(c=>c.kind==='block').length,0);
});
test('native phase authenticates current account, checks each target again, and uses only scoped request options',async()=>{
 const base={account:uid(1),restricted:false,store:{}};
 let active=base,posts=[],calls=[],switchDuring=false;
 const req=async(path,config)=>{
  calls.push(path);assert.equal(config.skipAuthRefresh,true);
  if(path==='/user/block'){
   assert.equal(config.method,'POST');
   if(switchDuring)active={...base,account:uid(9)};
   const payload=await config.getBody();posts.push(payload);return {status:200};
  }
  assert.equal(config.method,'GET');
  if(path==='/user/me')return {status:200,body:{userID:active.account}};
  if(path==='/user/blocks/all')return {status:200,body:{users:[]}};
  if(path==='/user/'+uid(3))return {status:200,body:{userID:uid(3),username:'Renamed'}};
  return {status:200,body:{userID:uid(50)}};
 };
 const run=(op,page='safety')=>runBlockListStage(op,()=>active,req,()=>true,page);
 const origin=await run(snapshot());assert.equal(origin.value.writeAvailable,true);
 const expected=origin.value.context,identities=ids(1,2,3);
 const before=await run({kind:'probe',expected,identities});
 assert.deepEqual(before.value.result.map(x=>x.state),['self','unresolved','ready']);
 assert.equal(before.value.result.at(-1).handle,'Renamed');
 assert.equal((await run({kind:'block',expected,identities},'other')).reason,'accountChanged');
 switchDuring=true;
 const failed=await run({kind:'block',expected,identities});
 assert.deepEqual(failed.value.result.map(x=>x.state),['self','unresolved','deferred']);
 assert.equal(posts.length,0);
 assert.equal(calls.filter(p=>p==='/user/blocks/all').length,1);
});
test('a POST already sent before the view loses its binding remains unverified',async()=>{
 const state={account:uid(1),restricted:false,store:{}};
 let live=true,writes=0;
 const request=async(path,options)=>{
  if(path==='/user/me')return {status:200,body:{userID:state.account}};
  if(path==='/user/blocks/all')return {status:200,body:{users:[]}};
  if(path==='/user/'+uid(3))return {status:200,body:{userID:uid(3)}};
  assert.equal(path,'/user/block');
  assert.deepEqual(await options.getBody(),{userID:uid(3)});
  writes++;live=false;return {status:200};
 };
 const stage=op=>runBlockListStage(op,()=>state,request,()=>true,'safety',()=>live);
 const first=await stage(snapshot());
 const result=await stage({kind:'block',expected:first.value.context,identities:ids(3)});
 assert.equal(result.ok,true);
 assert.deepEqual([writes,result.value.wrote,result.value.halt,result.value.result[0].state],[1,true,true,'unverified']);
});
test('native complete-read rejects known partial, mismatched and unidentifiable data without writes',async()=>{
 const actor={account:uid(1),restricted:false,store:{}};
 for(const metadata of [{pagination:{nextCursor:'x'}},{total:4},{users:[{}]},{isPartial:true}]){
  const req=async(path,opts)=>{assert.equal(opts.method,'GET');return path==='/user/me'?{status:200,body:{userID:actor.account}}:{status:200,body:{users:[],...metadata}}};
  assert.deepEqual(await runBlockListStage(snapshot(),()=>actor,req),{ok:false,reason:'incomplete'});
 }
});
test('external and native command limits are separate, and no URL or callable is user-selected',()=>{
 assert.equal(blockListFileSpec.encoding,'UTF-8');
 assert.equal(parseBlockListSessionRequest(plan(ids(1,2))).identities.length,2);
 assert.equal(parseBlockListSessionRequest(plan([{userID:'/user/block'}])),null);
 assert.equal(parseBlockListSessionRequest({kind:'apply',identities:ids(2),proof:'test'}),null);
 assert.equal(parseBlockListSessionRequest(plan(Array(5001).fill(ids(2)[0]))),null);
 assert.equal(parseNativeBlock({kind:'plan',identities:ids(2)}),null);
 const expected={actor:'a'.repeat(64),page:'b'.repeat(64)};
 assert.equal(parseNativeBlock({kind:'probe',expected,identities:Array(41).fill(ids(2)[0])}),null);
 assert.equal(parseNativeBlock({kind:'block',expected,identities:[{userID:'../test'}]}),null);
});

test('known routes only: normal, encoded, approved campaign and named anchor forms',()=>{
 const url='https://vgen.co/settings?section=safety';
 for(const v of [url,url+'#block-list','https://vgen.co/settings?utm_source=local&section=s%61fety'])assert.equal(isNativeBlockListURL(v),true);
 for(const v of [url+'&section=safety',url+'&section=account',url+'&account=someone',url+'#other',url.replace('/settings','/settings/'),url.replace('vgen.co','www.vgen.co'),url.replace('vgen.co','x@vgen.co'),url.replace('https:','http:')])assert.equal(isNativeBlockListURL(v),false);
});
test('every permitted UTF-8 share, including the prior 530,107 byte case, enters preview',()=>{
 const old=Array.from({length:5000},(_,i)=>item(i,'SampledUser000001X'));
 const input=identities=>({format:'VGenToolNya-block-list',schemaVersion:2,identities});
 const oldData=blockListShareJSON(input(old));
 assert.equal(Buffer.byteLength(oldData),530107);
 for(const rows of [old,old.map(row=>({...row,handle:'\u{10400}'.repeat(64)})),old.map(row=>({...row,handle:'用户'.repeat(32)}))]){
  const serialized=blockListShareJSON(input(rows));
  assert.ok(Buffer.byteLength(serialized)+3<=blockListByteLimit);
  const preview=inspectBlockListForPreview(JSON.parse(serialized));
  assert.deepEqual(preview.file.identities,rows);
  assert.equal(preview.invalid.length,0);
 }
 const preview=inspectBlockListForPreview(input([old[0],{userID:'@lookalike',handle:'LooksValid'},old[0]]));
 assert.deepEqual(preview.file.identities,[old[0]]);
 assert.deepEqual(preview.invalid,[{state:'invalid',handle:'LooksValid'}]);
 assert.throws(()=>blockListShareJSON(input([old[0],{userID:'@lookalike'}])));
 assert.throws(()=>inspectBlockListForPreview(input([...old,old[0]])));
});
test('native discovery accepts runtime renumbering, refuses ambiguity and is not a trial execution',()=>{
 let called=0;const config={API_URL:'https://example.invalid'};
 async function wrapper(path,options={}){
  called++;
  const {body:b={},getBody:g,headers:h={},method:m="GET",signal:s,baseUrl:u=config.API_URL,skipAuthRefresh:a=false}=options;
  let req={method:m,headers:h,credentials:"include",signal:s};
  if("GET"!==m)req={...req,headers:{"Content-Type":"application/json",...h},body:JSON.stringify(g?await g():b)};
  const response=await fetch(u+path,req);
  return {status:response.status,headers:response.headers,body:await response.json()};
 }
 for(const [id,key] of [[442474,'f'],[888881,'letter']]){
  const namespace={};Object.defineProperty(namespace,key,{enumerable:true,value:wrapper});
  assert.deepEqual(discoverBlockTransport(new Map([[id,{namespaceObject:namespace}]])),{request:wrapper,writeTransport:true});
 }
 assert.equal(discoverBlockTransport(new Map([[1,{exports:{f:()=>0}}]])),undefined);
 // Duplicated aliases of one callable still identify one transport.
 assert.equal(discoverBlockTransport(new Map([[2,{exports:{f:wrapper}}],[3,{exports:{f:wrapper}}]])).request,wrapper);
 const twin=Function('return '+Function.prototype.toString.call(wrapper))();
 assert.equal(discoverBlockTransport(new Map([[2,{exports:{f:wrapper}}],[3,{exports:{f:twin}}]])),undefined);
 const accessor={};Object.defineProperty(accessor,'f',{enumerable:true,get:()=>{called++;return wrapper}});
 const lazy={};Object.defineProperty(lazy,'exports',{enumerable:true,get:()=>{called++;return {f:wrapper}}});
 assert.equal(discoverBlockTransport(new Map([[2,{exports:accessor}],[3,lazy]])),undefined);
 assert.equal(called,0);
 assert.equal(nativeBlockWriteSurface(()=>({id:"block-list"})),false);
});
