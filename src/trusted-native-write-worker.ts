import {parseNativeChatWrite,applyNativeChatWrite,type NativeChatWriteResult} from './native-chat-write';
import {checkedTrustedWorkWrite,type NativeWorkResult} from './trusted-native-work';
import {joinStoredClient,currentClientIdentity} from './client-binding';
import {parseNativeProfileOpen,isProfileChatResult} from './trusted-native-profile-runner';
import {createBlockListSessions,parseBlockListSessionRequest} from './block-list-session';
import {isNativeBlockListURL} from './block-list-data';
import {trustedNativeWork,trustedNativeProfile,trustedNativeBlockList} from './trusted-native-executors';

const nativeCommands=new Set(['native-chat-write','native-work-write','native-profile-chat-open','native-block-list']);
export const isTrustedNativeWrite=(value:unknown)=>typeof value==='string'&&nativeCommands.has(value);
export function trustedVGenDocument(sender:chrome.runtime.MessageSender){
 if(sender.id!==chrome.runtime.id||sender.frameId!==0||!Number.isSafeInteger(sender.tab?.id)||
  typeof sender.documentId!=='string'||!/^(?:[\da-f]{32}|[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12})$/i.test(sender.documentId))return null;
 try{if(new URL(sender.url??'').origin!=='https://vgen.co')return null}catch{return null}
 return {tabId:sender.tab!.id!,documentIds:[sender.documentId]};
}
const workFields=new Set(['title','description','tags','discovery','linkedService','characters','sensitive','visibility']);
function safeWorkResult(result:unknown,group:boolean):result is NativeWorkResult{
 if(!group)return typeof result==='string'&&result.length<=320000;
 if(!result||typeof result!=='object')return false;
 const value=result as {applied:string[];skipped:{field:string;reason:string}[]};
 return Array.isArray(value.applied)&&value.applied.length<=8&&value.applied.every(key=>workFields.has(key))&&
  Array.isArray(value.skipped)&&value.skipped.length<=24&&value.skipped.every(row=>workFields.has(row?.field)&&typeof row.reason==='string'&&row.reason.length<=160);
}
export function registerTrustedNativeWriteWorker(onMembership?:(result:NativeChatWriteResult)=>Promise<void>){
 const blockSessions=createBlockListSessions();
 const queue=new Map<string,Promise<unknown>>();
 chrome.runtime.onMessage.addListener((message,sender,reply)=>{
  if(!isTrustedNativeWrite(message?.type))return;
  const target=trustedVGenDocument(sender);
  const fail=()=>reply({ok:false,error:'Native action unavailable'});
  if(!chrome.scripting||!target){fail();return}
  // The function and target come only from this finite dispatcher, never from a message.
  async function run<A,R>(func:(arg:A)=>R|Promise<R>,arg:A){
   const [injected]=await chrome.scripting.executeScript({target,world:'MAIN',func,args:[arg]});
   if(injected?.documentId!==target.documentIds[0]||injected.frameId!==0)throw Error('Original document changed');
   return injected.result;
  }
  let key:string,operate:()=>Promise<unknown>;
  if(message.type==='native-chat-write'){
   const command=parseNativeChatWrite(message.payload);
   if(!command){fail();return}
   key=JSON.stringify(['chat',command.account,command.cid]);
   operate=async()=>{
    const result=await run(applyNativeChatWrite,command) as NativeChatWriteResult|null;
    if(!result||result.account!==command.account||result.cid!==command.cid||typeof result.archived!=='boolean'||
     !Number.isFinite(result.pinned)||result.pinned<0||
     (command.action==='pin'?!!result.pinned:result.archived)!==command.enabled)return null;
    const confirmed={account:result.account,cid:result.cid,archived:result.archived,pinned:result.pinned};
    // A local cache failure never replays an already committed native action.
    try{await onMembership?.(confirmed)}catch{return {...confirmed,cacheStale:true}}
    return confirmed;
   };
  }else if(message.type==='native-work-write'){
   const command=checkedTrustedWorkWrite(message.payload);
   if(!command){fail();return}
   key=JSON.stringify(['work',command.expected.account,target.documentIds[0],command.scopeId]);
   operate=async()=>{
    const result=await run(trustedNativeWork,command);
    if(!safeWorkResult(result,command.kind==='global'))throw Error('Invalid native result');
    return typeof result==='string'?result:{applied:[...result.applied],skipped:result.skipped.map(({field,reason})=>({field,reason}))};
   };
  }else if(message.type==='native-block-list'){
   const command=parseBlockListSessionRequest(message.payload),context=message.context;
   if(!command||typeof context!=='string'||!/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(context)||
    (command.kind!=='cancel'&&!isNativeBlockListURL(sender.url??''))){fail();return}
   const scope=JSON.stringify([target.documentIds[0],context]);
   void blockSessions.dispatch(scope,command,op=>run(trustedNativeBlockList,op)).then(value=>reply({ok:true,value}),fail);
   return true;
  }else{
   const command=parseNativeProfileOpen(message.payload);
   const proof=command?.contact;if(!proof){fail();return}
   key=JSON.stringify(['profile',target.documentIds[0]]);
   operate=async()=>{
    const stored=await chrome.storage.local.get(['userResources','clientProfileCache']);
     const record=(stored.userResources as {clients?:any[]})?.clients?.find((row:any)=>row.id===proof.row);
     const live=record&&joinStoredClient(record,stored.clientProfileCache?.[proof.row]);
     if(!live||!currentClientIdentity(live)||live.userID!==proof.userID||live.bindingProof.revision!==proof.revision||live.bindingProof.handle!==proof.handle)return 'identity';
    // Reparse at ingress stripped caller timestamps. Only this storage read supplies the native action deadline.
    const result=await run(trustedNativeProfile,{...command,identityCheckedAt:live.identityVerifiedAt});
    if(!isProfileChatResult(result))throw Error('Invalid profile result');
    return result;
   };
  }
  const previous=queue.get(key);
  const task=(previous??Promise.resolve()).catch(()=>{}).then(operate);
  queue.set(key,task);
  void task.then(value=>reply({ok:true,value}),fail).finally(()=>{if(queue.get(key)===task)queue.delete(key)});
  return true;
 });
}
