import {buildInfo} from './build-info';
import {autoPrepareSignedUpdate} from './release-install-stage';
import {chooseRelease,parseReleaseIndex,releaseIndexURL,type ReleaseIndex,type ReleaseInfo} from './release-index';

export const releaseAutoKey='releaseUpdateAutoV1';
export const releaseResultKey='releaseUpdateResultV1';
export const releaseAlarm='vgen-tool-nya-release-daily';
export const releaseRetryAlarm='vgen-tool-nya-release-retry';
export const releaseNoticeKey='releaseUpdateNoticesV1';
const minute=60_000,interval=24*60*minute,initialDelay=15,fetchTimeout=12_000,maxBytes=8192;
const baseRetry=15*minute,maxRetry=4*60*minute;
const commands=new Set(['release-update-status','release-update-auto','release-update-check','release-update-badge','release-update-notice-claim']);
export const isReleaseUpdateMessage=(value:unknown)=>typeof value==='string'&&commands.has(value);
type Result={at:number;error:boolean;failures?:number;index?:ReleaseIndex};
export type ReleaseStatus={supported:boolean;auto:boolean;checkedAt:number;state:'unknown'|'current'|'available'|'failed';available:ReleaseInfo|null};
function cached(x:any):Result{
 let index:ReleaseIndex|undefined;try{index=parseReleaseIndex(x?.index)}catch{}
 const at=typeof x?.at==='number'&&Number.isFinite(x.at)&&x.at>0?x.at:0;
 const failures=x?.error===true?Math.max(1,Math.min(5,Number.isInteger(x?.failures)?x.failures:1)):0;
 return {at,error:x?.error===true,failures,index};
}
export function nextAutomaticCheck(at:number,error:boolean,failures=1){
 return at+(error?Math.min(maxRetry,baseRetry*2**(Math.max(1,Math.min(5,failures))-1)):interval);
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
 let active:{manual:boolean;controller:AbortController;job:Promise<ReleaseStatus>}|undefined;
 let alarmQueue=Promise.resolve(),noticeQueue=Promise.resolve();
 const read=async()=>{
  const values=await local.get([releaseAutoKey,releaseResultKey]);
  return {auto:values[releaseAutoKey]!==false,result:cached(values[releaseResultKey])};
 };
 function status(auto:boolean,result:Result):ReleaseStatus{
  const available=chooseRelease(result.index,installed);
  return {supported,auto:supported&&auto,checkedAt:result.at,state:result.error?'failed':available?'available':result.at?'current':'unknown',available};
 }
 const get=async()=>{const {auto,result}=await read();return status(auto,result)};
 function badge(snapshot:ReleaseStatus){
  const release=snapshot.available;
  return {available:!!release,currentVersion:installed.version,targetVersion:release?.tag.slice(1)??null,targetTag:release?.tag??null};
 }
 function claimNotice(sender:chrome.runtime.MessageSender,tag:unknown){
  const next=noticeQueue.then(async()=>{
   if(typeof tag!=='string'||!siteFrame(sender)||sender.tab?.active!==true)return {claimed:false};
   const snapshot=await get();if(snapshot.available?.tag!==tag)return {claimed:false};
   const {id}=sender.tab;
   try{const current=await chrome.tabs.get(id!);if(!current.active||!/^https:\/\/vgen\.co\//.test(current.url??sender.url??''))return {claimed:false}}catch{return {claimed:false}}
   const v=(await local.get(releaseNoticeKey))[releaseNoticeKey];
   const seen=Array.isArray(v)?v.filter(x=>typeof x==='string'&&x.length<=64).slice(-32):[];
   if(seen.includes(tag))return {claimed:false};
   await local.set({[releaseNoticeKey]:[...seen.slice(-31),tag]});
   return {claimed:true};
  });
  noticeQueue=next.then(()=>{},()=>{});return next;
 }
 async function notify(snapshot:ReleaseStatus){
  const tabs=await chrome.tabs.query({url:'https://vgen.co/*'});
  await Promise.all(tabs.flatMap(t=>t.id==null?[]:[chrome.tabs.sendMessage(t.id,{type:'release-update-availability',...badge(snapshot)},{frameId:0}).catch(()=>{})]));
  // Open About entries in standalone tabs and extension iframes share this state.
  await chrome.runtime.sendMessage({type:'release-update-state'}).catch(()=>{});
 }
 function ensureAlarm(resetRetry=false){
  const next=alarmQueue.then(async()=>{
   const {auto,result}=await read();
   if(!supported||!auto){await Promise.all([chrome.alarms.clear(releaseAlarm),chrome.alarms.clear(releaseRetryAlarm)]);return}
   if(!await chrome.alarms.get(releaseAlarm))await chrome.alarms.create(releaseAlarm,{delayInMinutes:initialDelay,periodInMinutes:24*60});
   if(!result.error){await chrome.alarms.clear(releaseRetryAlarm);return}
   if(resetRetry||!await chrome.alarms.get(releaseRetryAlarm))await chrome.alarms.create(releaseRetryAlarm,{when:Math.max(Date.now()+minute,nextAutomaticCheck(result.at,true,result.failures))});
  });
  alarmQueue=next.catch(()=>{});return next;
 }
 async function check(manual:boolean):Promise<ReleaseStatus>{
  const {auto,result}=await read();
  if(!supported||!manual&&(!auto||result.at>0&&Date.now()>=result.at&&Date.now()<nextAutomaticCheck(result.at,result.error,result.failures)-(result.error?0:minute)))return status(auto,result);
  if(active){if(manual)active.manual=true;return active.job}
  const controller=new AbortController();
  const work={manual,controller,job:Promise.resolve(status(auto,result))};
  active=work;
  work.job=(async()=>{
   const timer=setTimeout(()=>controller.abort(),fetchTimeout);
   let next:Result;
   try{const index=await fetchIndex(controller.signal);next={at:Date.now(),error:false,index}}
   catch{next={...result,at:Date.now(),error:true,failures:Math.min(5,(result.failures??0)+1)}}
   finally{clearTimeout(timer)}
   const current=(await read()).auto;
   if(!work.manual&&!current)return status(false,result);
   await local.set({[releaseResultKey]:next});
   const snapshot=status(current,next);
   // A manual retry can advance the backoff; replace an older alarm instead of leaving it early.
   void ensureAlarm(true).catch(()=>{});
   if(!next.error)void autoPrepareSignedUpdate(snapshot.available).catch(()=>{});
   void notify(snapshot).catch(()=>{});return snapshot;
  })().finally(()=>{if(active===work)active=undefined});
  return work.job;
 }
 function boot(){void ensureAlarm().catch(()=>{})}
 function onStart(){boot();void check(false).catch(()=>{})}
 chrome.runtime.onStartup.addListener(onStart);chrome.runtime.onInstalled.addListener(boot);
 chrome.alarms.onAlarm.addListener(event=>{if(event.name===releaseAlarm||event.name===releaseRetryAlarm)void check(false).finally(boot).catch(()=>{})});
 chrome.runtime.onMessage.addListener((msg,sender,reply)=>{
  if(!isReleaseUpdateMessage(msg?.type))return;
  void (async()=>{
   if(msg.type==='release-update-notice-claim')return claimNotice(sender,msg.tag);
   if(msg.type==='release-update-badge'&&siteFrame(sender)){
    const snapshot=await get();void check(false).catch(()=>{});return badge(snapshot);
   }
   if(!extensionPage(sender))throw Error('Unsupported update operation');
   if(msg.type==='release-update-badge')return badge(await get());
   if(msg.type==='release-update-auto'&&supported&&typeof msg.enabled==='boolean'){
    await local.set({[releaseAutoKey]:msg.enabled});
    if(!msg.enabled&&active&&!active.manual)active.controller.abort();
    await ensureAlarm();
    if(msg.enabled)void check(false).catch(()=>{});
   }
   return msg.type==='release-update-check'?check(true):get();
  })().then(value=>reply({ok:true,value}),()=>reply({ok:false,error:'Update API unavailable'}));
  return true;
 });
 boot();
}
