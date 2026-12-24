import {blockDisplayHandle,blockListEntryLimit,identityBlockListFile,isBlockUserID,findNativeBlockList,type BlockIdentity,type BlockListFailure} from './block-list-data';
import {blockBatchSize,type BlockListRow} from './block-list-batch';
import {runtimeReader} from './native-chat-runtime-reader';
import {readBlockSafetyAccount,resolveBlockSafetySurface,sameBlockSafetySurface} from './block-list-safety-surface';
import {discoverBlockTransport,type NativeBlockRequest} from './native-block-list-transport';

const id=(value:unknown):value is string=>typeof value==='string'&&/^[-\w]{1,160}$/.test(value);
const key=(value:unknown):value is string=>typeof value==='string'&&/^[\da-f]{64}$/.test(value);
export type NativeBlockContext={actor:string;page:string};
export type NativeBlockOperation={kind:'snapshot'}|{kind:'probe'|'block';expected:NativeBlockContext;identities:readonly BlockIdentity[]};
export function parseNativeBlock(value:any):NativeBlockOperation|null{
 if(value?.kind==='snapshot')return {kind:'snapshot'};
 if(!['probe','block'].includes(value?.kind)||!key(value.expected?.actor)||!key(value.expected?.page)||
  !Array.isArray(value.identities)||!value.identities.length||value.identities.length>blockBatchSize)return null;
 try{return {kind:value.kind,expected:{actor:value.expected.actor,page:value.expected.page},identities:identityBlockListFile(value.identities).identities}}catch{return null}
}
type Snapshot={account:string;restricted:boolean;store:unknown};
const failure=(reason:BlockListFailure='unavailable')=>({ok:false as const,reason});
const success=<T>(value:T)=>({ok:true as const,value});
class NativeBlockFailure extends Error{constructor(readonly reason:BlockListFailure){super(reason)}}
async function stamp(value:unknown){
 const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(value)));
 return Array.from(new Uint8Array(hash),n=>n.toString(16).padStart(2,'0')).join('');
}
const blockedOrPaused=(status:unknown)=>typeof status!=='number'||status===401||status===403||status===408||status===429||status>=500;
export async function runBlockListStage(op:NativeBlockOperation,context:()=>Snapshot|undefined,request:NativeBlockRequest,canWrite=()=>false,pageSource='',revalidate=(_write:boolean)=>true){
 const original=context();
 if(!original||!id(original.account)||!original.store||original.restricted)return failure();
 const same=()=>{
  const c=context();return c?.account===original.account&&c.store===original.store&&!c.restricted;
 };
 const requireActor=()=>{if(!same())throw new NativeBlockFailure('accountChanged')};
 const read=(path:string)=>request(path,{method:'GET',signal:AbortSignal.timeout(10000),skipAuthRefresh:true});
 try{
  const nativeContext={actor:await stamp(['block-list-actor',original.account]),page:await stamp(['block-list-page',pageSource])};
  requireActor();
  if(op.kind==='snapshot'){
   const me=await read('/user/me');
   requireActor();
   if(me?.status!==200)return failure();
   if(me.body?.userID!==original.account||me.body?.moderation?.restriction?.status==='SUSPENDED')return failure('accountChanged');
   let r:any;
   try{r=await read('/user/blocks/all')}catch{return failure('incomplete')}
   requireActor();
   if(r?.status!==200||!Array.isArray(r.body?.users)||r.body.users.length>blockListEntryLimit) return failure('incomplete');
   const {body}=r;
   // The observed native "all" contract supplies one complete response. Do not guess at a continuation.
   if([body,body.pagination,body.pageInfo].some(info=>info&&(
    info.hasMore===true||info.hasNextPage===true||info.partial===true||info.complete===false||info.isPartial===true||
    (Number.isSafeInteger(info.totalPages)&&info.totalPages>1)||
    Boolean(info.next||info.nextPage||info.nextCursor||info.continuationToken)||
    (Number.isSafeInteger(info.total)&&info.total!==body.users.length)||
    (Number.isSafeInteger(info.totalCount)&&info.totalCount!==body.users.length)
   ))||body.users.some((row:unknown)=>!isBlockUserID((row as {userID?:unknown})?.userID)))return failure('incomplete');
   if(!revalidate(false))return failure('accountChanged');
   const list=identityBlockListFile(body.users.map((u:any)=>({userID:u?.userID,handle:u?.username})));
   return success({kind:'snapshot' as const,list,context:nativeContext,self:original.account.toLowerCase(),writeAvailable:canWrite()});
  }
  if(nativeContext.actor!==op.expected.actor||nativeContext.page!==op.expected.page)return failure('accountChanged');
  if(op.kind==='block'&&!canWrite())return failure('writeUnavailable');
  const result:BlockListRow[]=[];let halt=false,wrote=false;
  function finish(target:BlockIdentity,state:string,handle=target.handle){
   result.push(handle?{handle,userID:target.userID,state}:{userID:target.userID,state});
  }
  for(const target of op.identities){
   if(halt){finish(target,'deferred');continue}
   if(!same()||(op.kind==='block'&&!canWrite())){halt=true;finish(target,'deferred');continue}
   if(target.userID===original.account.toLowerCase()){finish(target,'self');continue}
   let remote:any;
   try{remote=await read('/user/'+encodeURIComponent(target.userID))}catch{}
   if(!same()||(op.kind==='block'&&!canWrite())){halt=true;finish(target,'deferred');continue}
   if(blockedOrPaused(remote?.status)){halt=true;finish(target,'deferred');continue}
   const user=remote?.body;
   if(remote?.status!==200||!isBlockUserID(user?.userID)||user.userID.toLowerCase()!==target.userID){
    finish(target,'unresolved');continue;
   }
   const handle=blockDisplayHandle(user?.username);
   if(user?.moderation?.restriction?.status==='SUSPENDED'){finish(target,'suspended',handle);continue}
   if(op.kind==='probe'){finish(target,'ready',handle);continue}
   if(wrote)await new Promise(r=>setTimeout(r,250));
   if(!same()||!canWrite()){halt=true;finish(target,'deferred');continue}
   let bodySent=false;
   try{
    const saved=await request('/user/block',{method:'POST',signal:AbortSignal.timeout(10000),skipAuthRefresh:true,getBody:async()=>{
     requireActor();
     if(!canWrite()||!revalidate(true))throw new NativeBlockFailure('writeUnavailable');
     bodySent=true;return {userID:target.userID};
    }});
    if(saved?.status===429||saved?.status===401||saved?.status===403){halt=true;finish(target,'failed',handle)}
    else if(saved?.status===200||saved?.status===204)finish(target,'unverified',handle);
    else if(blockedOrPaused(saved?.status)){halt=true;finish(target,bodySent?'unverified':'deferred',handle)}
    else finish(target,'failed',handle);
   }catch{
    halt=true;finish(target,bodySent?'unverified':'deferred',handle);
   }
   wrote||=bodySent;
   if(!same())halt=true;
  }
  const stillBound=revalidate(false);
  if(!stillBound&&!wrote)return failure('accountChanged');
  // A sent request stays unverified if the page changed during it. A fresh,
  // same-account snapshot may still settle it; never replay it blindly.
  return success({kind:'rows' as const,result,halt:halt||!stillBound,wrote});
 }catch(error){return failure(error instanceof NativeBlockFailure?error.reason:'unavailable')}
}
export async function executeNativeBlockList(raw:unknown){
 const op=parseNativeBlock(raw),section=findNativeBlockList(document);
 if(!op||window.top!==window||!section)return failure();
 const surface=resolveBlockSafetySurface(section);
 if(!surface)return failure();
 const originalURL=document.URL;
 const navigation=(window as Window&{navigation?:{currentEntry?:{id?:string}}}).navigation;
 const entry=navigation?.currentEntry?.id;
 const inContext=()=>document.URL===originalURL&&navigation?.currentEntry?.id===entry&&section.isConnected;
 const storeContext=()=>inContext()?readBlockSafetyAccount(surface):undefined;
 const getRuntime=runtimeReader();let cache:ReturnType<ReturnType<typeof runtimeReader>>|undefined;
 for(let tries=0;tries<10;tries++){
  cache=getRuntime();
  if(cache)break;
  await new Promise(r=>setTimeout(r,50));
 }
 const transport=discoverBlockTransport(cache?.c);
 if(!transport||!storeContext())return failure();
 const canWrite=()=>transport.writeTransport&&surface.writable&&inContext();
 const revalidate=(write:boolean)=>{
  if(!inContext()||findNativeBlockList(document)!==section)return false;
  const current=resolveBlockSafetySurface(section);
  return sameBlockSafetySurface(surface,current)&&(!write||current?.writable===true);
 };
 return runBlockListStage(op,storeContext,transport.request,canWrite,JSON.stringify([entry,originalURL]),revalidate);
}
export type NativeBlockResponse=Awaited<ReturnType<typeof executeNativeBlockList>>;
