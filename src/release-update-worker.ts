import {buildInfo} from './build-info';
import {autoPrepareSignedUpdate} from './release-install-stage';
import {chooseRelease,parseReleaseIndex,releaseIndexURL,type ReleaseIndex,type ReleaseInfo} from './release-index';

export const releaseAutoKey='releaseUpdateAutoV1';
export const releaseResultKey='releaseUpdateResultV1';
export const releaseScheduleKey='releaseUpdateScheduleV2';
// Reuse the old name to replace a periodic alarm in-place. The V2 record owns the due time.
export const releaseAlarm='vgen-tool-nya-release-daily';
export const releaseRetryAlarm='vgen-tool-nya-release-retry';
export const releaseNoticeKey='releaseUpdateNoticesV1';
export const releaseNoticeLeaseKey='releaseUpdateNoticeLeaseV1';
const noticeLeaseMs=8_000;
type NoticeLease={tag:string;token:string;tabId:number;documentId?:string;expiresAt:number;presented?:true};
const minute=60_000,interval=24*60*minute,initialDelay=15*minute,fetchTimeout=12_000,maxBytes=8192;
const baseRetry=15*minute,maxRetry=4*60*minute;
const commands=new Set(['release-update-status','release-update-auto','release-update-check','release-update-badge','release-update-notice-claim','release-update-notice-presented','release-update-notice-release']);
export const isReleaseUpdateMessage=(value:unknown)=>typeof value==='string'&&commands.has(value);

type LastError='request'|'invalid-cache'|'interrupted';
type Result={
 schema:2;lastAttemptAt:number;lastSuccessAt:number;nextCheckAt:number;
 lastValidIndex?:ReleaseIndex;failureCount:number;lastError?:LastError;pending?:true;
};
export type ReleaseStatus={
 supported:boolean;auto:boolean;checkedAt:number;lastSuccessAt:number;nextCheckAt:number;
 state:'unsupported'|'unknown'|'checking'|'retrying'|'current'|'available'|'failed';available:ReleaseInfo|null;
};
function parsedIndex(value:unknown){try{return parseReleaseIndex(value)}catch{return undefined}}
const asRecord=(value:unknown)=>value&&typeof value==='object'?value as Record<string,unknown>:{};
function timestamp(value:unknown,max=Number.MAX_SAFE_INTEGER){
 return typeof value==='number'&&Number.isSafeInteger(value)&&value>0&&value<=max?value:0;
}
const failures=(value:unknown)=>typeof value==='number'&&Number.isInteger(value)?Math.max(1,Math.min(5,value)):1;
export function nextAutomaticCheck(at:number,error:boolean,count=1){
 return at+(error?Math.min(maxRetry,baseRetry*2**(failures(count)-1)):interval);
}
function loadResult(v2:unknown,v1:unknown,now:number,running:boolean):Result{
 const x=asRecord(v2),old=asRecord(v1);
 if(x.schema===2){
  const index=parsedIndex(x.lastValidIndex),lastAttemptAt=timestamp(x.lastAttemptAt,now),lastSuccessAt=index?timestamp(x.lastSuccessAt,now):0;
  const base:Result={schema:2,lastAttemptAt,lastSuccessAt,nextCheckAt:now,lastValidIndex:index,failureCount:0};
  if(x.pending===true){
   if(running)return {...base,pending:true,nextCheckAt:timestamp(x.nextCheckAt)||now+minute};
   return {...base,lastError:'interrupted',failureCount:x.lastError==='request'?failures(x.failureCount):0};
  }
  if(x.lastError==='request'&&lastAttemptAt){
   const count=failures(x.failureCount);
   // A completed attempt may have spent up to fetchTimeout on the network.
   const earliest=nextAutomaticCheck(lastAttemptAt,true,count);
   const nextCheckAt=timestamp(x.nextCheckAt,earliest+fetchTimeout+minute);
   return {...base,lastError:'request',failureCount:count,nextCheckAt:Math.max(earliest,nextCheckAt)};
  }
  if(lastSuccessAt)return {...base,nextCheckAt:nextAutomaticCheck(lastSuccessAt,false)};
  if(x.lastError==='invalid-cache'||x.lastError==='interrupted'||lastAttemptAt||x.lastSuccessAt||'lastValidIndex' in x&&!index){
   return {...base,lastError:'invalid-cache'};
  }
  const initialDue=timestamp(x.nextCheckAt,now+initialDelay);
  return {...base,nextCheckAt:initialDue||now};
 }
 if(v2!==undefined)return {schema:2,lastAttemptAt:0,lastSuccessAt:0,nextCheckAt:now,failureCount:0,lastError:'invalid-cache'};
 const at=timestamp(old.at,now),index=parsedIndex(old.index);
 const base:Result={schema:2,lastAttemptAt:at,lastSuccessAt:0,nextCheckAt:now,failureCount:0};
 if(at&&old.error===true){
  const count=failures(old.failures);
  return {...base,lastValidIndex:index,lastError:'request',failureCount:count,nextCheckAt:nextAutomaticCheck(at,true,count)};
 }
 if(index&&at)return {...base,lastValidIndex:index,lastSuccessAt:at,nextCheckAt:nextAutomaticCheck(at,false)};
 if(v1!==undefined)return {...base,lastError:'invalid-cache'};
 return {...base,nextCheckAt:now+initialDelay};
}
async function fetchIndex(signal:AbortSignal):Promise<ReleaseIndex>{
 const response=await fetch(releaseIndexURL,{credentials:'omit',redirect:'error',cache:'no-cache',referrerPolicy:'no-referrer',signal});
 if(!response.ok||!response.body||Number(response.headers.get('Content-Length'))>maxBytes)throw Error('Release index unavailable');
 const reader=response.body.getReader(),decoder=new TextDecoder('utf-8',{fatal:true});
 let bytes=0,text='';
 try{
  for(;;){const {done,value}=await reader.read();if(done)break;
   bytes+=value.byteLength;if(bytes>maxBytes)throw Error('Release index too large');text+=decoder.decode(value,{stream:true});
  }
  return parseReleaseIndex(JSON.parse(text+decoder.decode()));
 }catch(e){void reader.cancel().catch(()=>{});throw e}
}
function extensionPage(sender:chrome.runtime.MessageSender){
 if(sender.id!==chrome.runtime.id)return false;
 try{const page=new URL(sender.url??'');const options=new URL(chrome.runtime.getURL('options.html'));
  return page.protocol===options.protocol&&page.host===options.host&&page.pathname===options.pathname;
 }catch{return false}
}
function siteFrame(sender:chrome.runtime.MessageSender){
 return sender.id===chrome.runtime.id&&sender.tab?.id!=null&&sender.frameId===0&&/^https:\/\/vgen\.co\//.test(sender.url??'');
}

export function registerReleaseUpdateWorker(){
 if(!chrome.alarms||typeof chrome.runtime.getManifest!=='function')return;
 const installed={channel:buildInfo.channel,version:buildInfo.version,manifestVersion:chrome.runtime.getManifest().version};
 const supported=installed.channel==='beta'||installed.channel==='stable';
 const local=chrome.storage.local;
 type Work={manual:boolean;cancelled?:true;controller:AbortController;job:Promise<ReleaseStatus>};
 let active:Work|undefined;
 let stateQueue=Promise.resolve(),noticeQueue=Promise.resolve();
 function withState<T>(run:()=>Promise<T>){
  const next=stateQueue.then(run);stateQueue=next.then(()=>{},()=>{});return next;
 }
 const read=async()=>{
  const values=await local.get([releaseAutoKey,releaseScheduleKey,releaseResultKey]);
  const raw=values[releaseScheduleKey];
  return {auto:supported&&values[releaseAutoKey]!==false,result:loadResult(raw,values[releaseResultKey],Date.now(),!!active),needsMigration:asRecord(raw).schema!==2};
 };
 const save=(result:Result)=>local.set({[releaseScheduleKey]:result});
 function status(auto:boolean,result:Result):ReleaseStatus{
  const available=chooseRelease(result.lastValidIndex,installed);
  const state=!supported?'unsupported':active?'checking':result.lastError==='request'?'failed':
   result.lastError||result.lastSuccessAt>0&&Date.now()>=result.nextCheckAt?'retrying':
   available?'available':result.lastSuccessAt&&result.lastValidIndex?'current':'unknown';
  return {supported,auto,checkedAt:result.lastAttemptAt,lastSuccessAt:result.lastSuccessAt,nextCheckAt:auto?result.nextCheckAt:0,state,available};
 }
 const get=()=>withState(async()=>{const {auto,result}=await read();return status(auto,result)});
 function badge(snapshot:ReleaseStatus){
  const release=snapshot.available;
  return {available:!!release,currentVersion:installed.version,targetVersion:release?.tag.slice(1)??null,targetTag:release?.tag??null};
 }
 function noticeTransaction<T>(run:()=>Promise<T>){
  const next=noticeQueue.then(run);noticeQueue=next.then(()=>{},()=>{});return next;
 }
 async function readNotice(){
  const values=await local.get([releaseNoticeKey,releaseNoticeLeaseKey]),raw=asRecord(values[releaseNoticeLeaseKey]);
  const expiresAt=raw?.expiresAt,now=Date.now();
  const lease=typeof raw?.token==='string'&&typeof raw?.tag==='string'&&Number.isInteger(raw?.tabId)&&
   typeof expiresAt==='number'&&expiresAt>now&&expiresAt<=now+noticeLeaseMs?raw as NoticeLease:undefined;
  const v=values[releaseNoticeKey];
  const seen:string[]=Array.isArray(v)?v.filter(x=>typeof x==='string'&&x.length<=64).slice(-32):[];
  return {seen,lease};
 }
 function claimNotice(sender:chrome.runtime.MessageSender,tag:unknown,prepare:unknown){
  return noticeTransaction(async()=>{
   if(typeof tag!=='string'||!siteFrame(sender)||sender.tab?.active!==true)return {claimed:false};
   const snapshot=await get();if(snapshot.available?.tag!==tag)return {claimed:false};
   const {id}=sender.tab;
   try{const current=await chrome.tabs.get(id!);if(!current.active||!/^https:\/\/vgen\.co\//.test(current.url??sender.url??''))return {claimed:false}}catch{return {claimed:false}}
   const {seen,lease}=await readNotice();
   if(seen.includes(tag))return {claimed:false};
   if(lease?.tag===tag)return lease.presented===true?{claimed:false}:{claimed:false,retryAt:lease.expiresAt};
   // An already-open document can still have the former content script. Its
   // claim has no presentation receipt, so honor the old contract until reload.
   if(prepare!==true){
    await local.set({[releaseNoticeKey]:[...seen.slice(-31),tag]});
    return {claimed:true};
   }
   // Don't spend the per-version notice until this document presents it.
   // A bounded, persisted lease also survives an MV3 worker sleep/restart.
   const next:NoticeLease={tag,token:crypto.randomUUID(),tabId:id!,documentId:sender.documentId,expiresAt:Date.now()+noticeLeaseMs};
   await local.set({[releaseNoticeLeaseKey]:next});
   return {claimed:true,token:next.token,expiresAt:next.expiresAt};
  });
 }
 function settleNotice(sender:chrome.runtime.MessageSender,token:unknown,shown:boolean){
  return noticeTransaction(async()=>{
   if(typeof token!=='string'||!siteFrame(sender))return {settled:false};
   const {seen,lease}=await readNotice();
   if(!lease||lease.token!==token||lease.tabId!==sender.tab?.id||lease.documentId!==sender.documentId)return {settled:false};
   // Keep the receipt in the same bounded record so a lost reply can be
   // acknowledged without repeating the write or reopening a completed lease.
   if(lease.presented===true)return {settled:shown};
   if(!shown)await local.set({[releaseNoticeLeaseKey]:null});
   else await local.set({
    [releaseNoticeLeaseKey]:{...lease,presented:true},
    [releaseNoticeKey]:seen.includes(lease.tag)?seen:[...seen.slice(-31),lease.tag]
   });
   return {settled:true};
  });
 }
 const notifyAbout=()=>chrome.runtime.sendMessage({type:'release-update-state'}).catch(()=>{});
 async function notify(snapshot:ReleaseStatus){
  const tabs=await chrome.tabs.query({url:'https://vgen.co/*'});
  await Promise.all(tabs.flatMap(t=>t.id==null?[]:[chrome.tabs.sendMessage(t.id,{type:'release-update-availability',...badge(snapshot)},{frameId:0}).catch(()=>{})]));
 }
 async function alignAlarm(auto:boolean,result:Result){
  // The old retry alarm is retired. A single one-shot covers regular checks, retries and recovery.
  if(await chrome.alarms.get(releaseRetryAlarm))await chrome.alarms.clear(releaseRetryAlarm);
  const alarm=await chrome.alarms.get(releaseAlarm);
  if(!auto){if(alarm)await chrome.alarms.clear(releaseAlarm);return}
  const when=result.nextCheckAt;
  if(alarm?.periodInMinutes===undefined&&alarm?.scheduledTime===when)return;
  await chrome.alarms.create(releaseAlarm,{when});
 }
 async function runAttempt(work:Work,before:Result,started:Result):Promise<ReleaseStatus>{
  const timer=setTimeout(()=>work.controller.abort(),fetchTimeout);
  let index:ReleaseIndex|undefined;
  try{index=await fetchIndex(work.controller.signal)}catch{/* Reuse the last validated index, if any. */}
  finally{clearTimeout(timer)}
  return withState(async()=>{
   const {auto}=await read();
   active=undefined;
   // Turning auto-check off cancels only the background attempt, not a manual check that joined it.
   if(work.cancelled||!work.manual&&!auto){
    await save(before);await alignAlarm(auto,before).catch(()=>{});
    if(auto)onWake(); // Auto-check may have been re-enabled before abort settled.
    void notifyAbout();return status(auto,before);
   }
   const now=Date.now(),count=index?0:Math.min(5,before.failureCount+1);
   const next:Result={
    schema:2,lastAttemptAt:started.lastAttemptAt,lastSuccessAt:index?now:before.lastSuccessAt,
    nextCheckAt:nextAutomaticCheck(now,!index,count),lastValidIndex:index??before.lastValidIndex,
    failureCount:count,lastError:index?undefined:'request'
   };
   await save(next);await alignAlarm(auto,next).catch(()=>{});
   const snapshot=status(auto,next);
   if(index)void autoPrepareSignedUpdate(snapshot.available).catch(()=>{});
   void notifyAbout();void notify(snapshot).catch(()=>{});return snapshot;
  });
 }
 async function check(reason:'wake'|'entry'|'manual'):Promise<ReleaseStatus>{
  const manual=reason==='manual';
  type Ticket={snapshot:ReleaseStatus}|{job:Promise<ReleaseStatus>;restart?:true};
  const ticket=await withState<Ticket>(async()=>{
   const {auto,result,needsMigration}=await read(),now=Date.now();
   if(!supported||!manual&&!auto){
    await alignAlarm(false,result).catch(()=>{});
    return {snapshot:status(auto,result)};
   }
   if(active){
    if(active.cancelled&&!manual)return {snapshot:status(auto,result)};
    if(manual&&active.cancelled)return {job:active.job,restart:true};
    if(manual)active.manual=true;
    return {job:active.job};
   }
   if(!manual&&now<result.nextCheckAt&&(reason!=='entry'||result.lastAttemptAt!==0||result.lastSuccessAt!==0)){
    if(needsMigration)await save(result);
    await alignAlarm(auto,result).catch(()=>{});
    return {snapshot:status(auto,result)};
   }
   // Persist the attempt before network I/O. If Chrome stops the worker mid-fetch,
   // the next wake recognizes it as interrupted and can catch up.
   const started:Result={...result,lastAttemptAt:now,nextCheckAt:now+minute,pending:true};
   await save(started);
   const work:Work={manual,controller:new AbortController(),job:Promise.resolve(status(auto,result))};
   active=work;
   work.job=runAttempt(work,result,started).finally(()=>{if(active===work)active=undefined});
   await alignAlarm(auto,started).catch(()=>{});
   void notifyAbout();
   return {job:work.job};
  });
  if('snapshot' in ticket)return ticket.snapshot;
  if(ticket.restart){await ticket.job.catch(()=>{});return check(reason)}
  return ticket.job;
 }
 function onWake(){void check('wake').catch(()=>{})}
 chrome.runtime.onStartup.addListener(onWake);chrome.runtime.onInstalled.addListener(onWake);
 chrome.alarms.onAlarm.addListener(event=>{if(event.name===releaseAlarm||event.name===releaseRetryAlarm)onWake()});
 chrome.runtime.onMessage.addListener((msg,sender,reply)=>{
  if(!isReleaseUpdateMessage(msg?.type))return;
  void (async()=>{
   if(msg.type==='release-update-notice-claim')return claimNotice(sender,msg.tag,msg.prepare);
   if(msg.type==='release-update-notice-presented'||msg.type==='release-update-notice-release'){
    return settleNotice(sender,msg.token,msg.type==='release-update-notice-presented');
   }
   if(msg.type==='release-update-badge'&&siteFrame(sender)){
    const snapshot=await get();void check('entry').catch(()=>{});return badge(snapshot);
   }
   if(!extensionPage(sender))throw Error('Unsupported update operation');
   if(msg.type==='release-update-badge')return badge(await get());
   if(msg.type==='release-update-auto'&&supported&&typeof msg.enabled==='boolean'){
    const snapshot=await withState(async()=>{
     await local.set({[releaseAutoKey]:msg.enabled});
     if(!msg.enabled&&active&&!active.manual){active.cancelled=true;active.controller.abort()}
     const {auto,result}=await read();
     await alignAlarm(auto,result).catch(()=>{});
     return status(auto,result);
    });
    if(msg.enabled)onWake();
    return snapshot;
   }
   return msg.type==='release-update-check'?check('manual'):get();
  })().then(value=>reply({ok:true,value}),()=>reply({ok:false,error:'Update API unavailable'}));
  return true;
 });
 onWake();
}
