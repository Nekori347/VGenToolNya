import {blockListEntryLimit,identityBlockListFile,type BlockIdentity,type BlockListFailure} from './block-list-data';
import {blockBatchSize,type BlockListRow} from './block-list-batch';
import type {NativeBlockOperation,NativeBlockResponse} from './trusted-native-block-list';

export type BlockListSessionRequest={kind:'read'|'plan'|'apply'|'cancel';identities:readonly BlockIdentity[];proof?:string};
const ticketPattern=/^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i;
export function parseBlockListSessionRequest(value:any):BlockListSessionRequest|null{
 if(value?.kind==='read'||value?.kind==='cancel'){
  if(value.proof!==undefined&&!ticketPattern.test(String(value.proof)))return null;
  return {kind:value.kind,identities:[],proof:value.proof};
 }
 if(value?.kind!=='plan'&&value?.kind!=='apply')return null;
 if(!Array.isArray(value.identities)||value.identities.length>blockListEntryLimit||
  (value.kind==='apply'&&(typeof value.proof!=='string'||!ticketPattern.test(value.proof))))return null;
 try{return {kind:value.kind,identities:identityBlockListFile(value.identities).identities,proof:value.proof}}catch{return null}
}
type NativeDispatch=(command:NativeBlockOperation)=>Promise<NativeBlockResponse>;
type NativeValue=Extract<NativeBlockResponse,{ok:true}>['value'];
type NativeSnapshot=Extract<NativeValue,{kind:'snapshot'}>;
type NativeRows=Extract<NativeValue,{kind:'rows'}>;
type ScopedSession={controller:AbortController;expires:number;timer?:ReturnType<typeof setTimeout>;proof?:string;plan?:{snapshot:NativeSnapshot;identities:readonly BlockIdentity[];rows:BlockListRow[]};applying?:true};
type ScopedRead={scope:string;request:Promise<NativeSnapshot>};
const failure=(code:BlockListFailure)=>({failure:code});
class SessionFailure extends Error{constructor(readonly reason:BlockListFailure){super(reason)}}
const replyRow=(target:BlockIdentity,state:string):BlockListRow=>({...target,state});
const blockedSet=(native:NativeSnapshot)=>new Set(native.list.identities.map(row=>row.userID));
const sameContext=(a:NativeSnapshot,b:NativeSnapshot)=>a.context.actor===b.context.actor&&a.context.page===b.context.page;
const chunked=function*(items:number[]){for(let i=0;i<items.length;i+=blockBatchSize)yield items.slice(i,i+blockBatchSize)};

export function createBlockListSessions({now=()=>Date.now(),ttl=15*60_000}={}){
 const sessions=new Map<string,ScopedSession>();
 const pendingReads=new Map<string,ScopedRead>();
 function clear(scope:string,session:ScopedSession){
  session.controller.abort();
  if(session.timer!==undefined)clearTimeout(session.timer);
  if(sessions.get(scope)===session)sessions.delete(scope);
 }
 function expire(scope:string,session:ScopedSession){
  if(session.timer!==undefined)clearTimeout(session.timer);
  session.expires=now()+ttl;
  session.timer=setTimeout(()=>clear(scope,session),ttl);
  (session.timer as unknown as {unref?:()=>void}).unref?.(); // Node regression; Chrome uses a numeric timer.
 }
 const check=(scope:string,session:ScopedSession)=>{
  if(session.controller.signal.aborted||sessions.get(scope)!==session)throw new SessionFailure('accountChanged');
  if(session.expires<=now()&&!session.applying){clear(scope,session);throw new SessionFailure('expired')}
 };
 async function call(run:NativeDispatch,command:NativeBlockOperation){
  const response=await run(command);
  if(!response||!response.ok)throw new SessionFailure(response&&'reason' in response?response.reason:'unavailable');
  return response.value;
 }
 function readOnce(scope:string,phase:string,run:NativeDispatch){
  const readKey=JSON.stringify([scope,phase]);
  const existing=pendingReads.get(readKey);
  if(existing)return existing.request;
  const request=call(run,{kind:'snapshot'}).then(value=>{
   if(value.kind!=='snapshot')throw new SessionFailure('incomplete');
   return value;
  });
  const entry={scope,request};
  pendingReads.set(readKey,entry);
  const release=()=>{if(pendingReads.get(readKey)===entry)pendingReads.delete(readKey)};
  void request.then(release,release);
  return request;
 }
 function forgetReads(scope:string){
  for(const [id,entry] of pendingReads)if(entry.scope===scope)pendingReads.delete(id);
 }
 function cancel(scope:string,ticket?:string){
  const session=sessions.get(scope);
  if(session&&(!ticket||ticket===session.proof))clear(scope,session);
  if(!ticket)forgetReads(scope);
 }
 async function targets(run:NativeDispatch,command:Extract<NativeBlockOperation,{kind:'probe'|'block'}>):Promise<NativeRows>{
  const response=await call(run,command);
  if(response.kind!=='rows'||response.result.length!==command.identities.length||
   response.result.some((row,index)=>row.userID!==command.identities[index].userID))throw new SessionFailure('unavailable');
  return response;
 }
 async function dispatch(scope:string,op:BlockListSessionRequest,run:NativeDispatch){
  try{
   if(op.kind==='cancel'){cancel(scope,op.proof);return {discarded:true}}
   if(op.kind==='read'){
    const snapshot=await readOnce(scope,'view',run);
    return {list:snapshot.list,unresolved:0,pagination:false,scope:'complete' as const};
   }
   if(op.kind==='plan'){
    const old=sessions.get(scope);
    if(old?.applying)return failure('unavailable');
    if(old){clear(scope,old);forgetReads(scope)}
    if(sessions.size>=64){
     const inactive=[...sessions].find(([,entry])=>!entry.applying);
     if(!inactive)return failure('unavailable');
     clear(...inactive);
    }
    const session:ScopedSession={controller:new AbortController(),expires:0};
    sessions.set(scope,session);expire(scope,session);
    let keep=false;
    try{
     const snapshot=await readOnce(scope,'view',run);
     check(scope,session);
     const existing=blockedSet(snapshot),missing:number[]=[];
     const rows=op.identities.map((entry,index)=>{
      if(entry.userID===snapshot.self)return replyRow(entry,'self');
      if(existing.has(entry.userID))return replyRow(entry,'already');
      missing.push(index);return replyRow(entry,'deferred');
     });
     let paused=false;
     for(const indexes of chunked(missing)){
      check(scope,session);
      const batch=await targets(run,{kind:'probe',expected:snapshot.context,identities:indexes.map(i=>op.identities[i])});
      check(scope,session);
      indexes.forEach((i,n)=>rows[i]=batch.result[n]);
      if(batch.halt){paused=true;break}
     }
     const writeAvailable=snapshot.writeAvailable&&!paused;
     if(writeAvailable&&rows.some(row=>row.state==='ready')){
      session.proof=crypto.randomUUID();
      session.plan={snapshot,identities:op.identities,rows};
      expire(scope,session);keep=true;
     }
     return {actor:snapshot.context.actor,result:rows,proof:session.proof,writeAvailable,halt:paused};
    }finally{if(!keep)clear(scope,session)}
   }
   const session=sessions.get(scope);
   if(!session||session.applying||!session.proof||op.proof!==session.proof||!session.plan)return failure('expired');
   check(scope,session);
   if(op.identities.length!==session.plan.identities.length||op.identities.some((target,index)=>target.userID!==session.plan!.identities[index].userID))return failure('expired');
   const ticket=session.proof;
   session.proof=undefined;session.applying=true;
   if(session.timer!==undefined)clearTimeout(session.timer);
   const {snapshot,identities,rows:preview}=session.plan;
   try{
    const latest=await readOnce(scope,'confirm:'+ticket,run);
    check(scope,session);
    if(!sameContext(snapshot,latest))return failure('accountChanged');
    if(!latest.writeAvailable)return failure('writeUnavailable');
    const existing=blockedSet(latest),pending:number[]=[];
    const result=preview.map((row,index)=>{
     if(row.state==='self')return row;
     if(existing.has(identities[index].userID))return {...row,state:'already'};
     if(row.state==='ready'){pending.push(index);return {...row,state:'deferred'}}
     // In particular an account that was previously already blocked but became
     // unblocked after preview is not authorized to be written in this session.
     return row.state==='already'?{...row,state:'deferred'}:row;
    });
    let wrote=false,paused=false;
    for(const indexes of chunked(pending)){
     check(scope,session);
     try{
      const batch=await targets(run,{kind:'block',expected:latest.context,identities:indexes.map(i=>identities[i])});
      check(scope,session);
      indexes.forEach((i,n)=>result[i]=batch.result[n]);
      wrote||=batch.wrote;paused||=batch.halt;
      if(paused)break;
     }catch(error){
      check(scope,session);
      if(error instanceof SessionFailure&&(error.reason==='accountChanged'||error.reason==='writeUnavailable')){
       paused=true;break;
      }
      // An interrupted scripting response could have occurred after sending a
      // request. Normalize that slice as unverified until authoritative readback.
      indexes.forEach(i=>result[i]={...result[i],state:'unverified'});wrote=true;paused=true;break;
     }
    }
    if(wrote){
     try{
      const verified=await readOnce(scope,'readback:'+ticket,run);
      check(scope,session);
      if(!sameContext(latest,verified))return failure('accountChanged');
      const after=blockedSet(verified);
      for(const i of pending)if(result[i].state==='unverified'&&after.has(identities[i].userID))result[i]={...result[i],state:'blocked'};
     }catch(error){
      check(scope,session);
      if(error instanceof SessionFailure&&error.reason==='accountChanged')return failure('accountChanged');
      paused=true;
     }
    }
    return {result,halt:paused};
   }finally{clear(scope,session)}
  }catch(error){return failure(error instanceof SessionFailure?error.reason:'unavailable')}
 }
 return {dispatch};
}
