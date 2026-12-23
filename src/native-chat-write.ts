export type NativeChatWrite={action:'pin'|'archive';account:string;cid:string;enabled:boolean};
export type NativeChatWriteResult={account:string;cid:string;pinned:number;archived:boolean};

export function parseNativeChatWrite(input:unknown):NativeChatWrite|null{
 if(typeof input!=='object'||input===null)return null;
 const {action,account,cid,enabled}=input as Record<string,unknown>;
 if((action!=='pin'&&action!=='archive')||typeof enabled!=='boolean'||
  typeof account!=='string'||!/^[-\w]{1,160}$/.test(account)||
  typeof cid!=='string'||cid.length>255||!/^[-\w]+:[-\w!]+$/.test(cid))return null;
 return {action,account,cid,enabled};
}

/** Serialized by chrome.scripting. This function must not reference module globals.
 * It does not install a message listener or accept orders from webpage code. */
export async function applyNativeChatWrite(request:NativeChatWrite):Promise<NativeChatWriteResult|null>{
 if(location.origin!=='https://vgen.co'||window.top!==window)return null;
 const {account,cid,action,enabled}=request;
 if(!/^[-\w]{1,160}$/.test(account)||cid.length>255||!/^[-\w]+:[-\w!]+$/.test(cid)||
  (action!=='pin'&&action!=='archive')||typeof enabled!=='boolean')return null;
 // Match the chat bridge: a channel portal can precede the launcher in the
 // document, even though only the launcher carries the current Redux store.
 const launcher='[class*="ChatLauncher__OuterContainer"] button:has(svg.chatIcon)';
 const currentStore=()=>reactStore(document.querySelector(launcher)??document.querySelector('.str-chat__channel'));
 function reactStore(element:Element|null){
  for(let steps=0;element&&steps<8;steps++,element=element.parentElement){
   const keys=Object.getOwnPropertyNames(element);
   const props=keys.find(k=>k.startsWith('__reactProps$'));
   const direct=props&&(element as any)[props]?.store;if(direct)return direct;
   const key=keys.find(k=>k.startsWith('__reactFiber$')||k.startsWith('__reactInternalInstance$'));
   let fiber=key&&(element as any)[key];
   for(let depth=0;fiber&&depth<45;depth++,fiber=fiber.return){
    for(const current of [fiber,fiber.alternate]){
     const store=current?.memoizedProps?.store??current?.pendingProps?.store??current?.memoizedProps?.value?.store;
     if(store)return store;
    }
    for(let context=fiber.dependencies?.firstContext;context;context=context.next){
     const store=context.memoizedValue?.store;
     if(store)return store;
    }
   }
  }
 }
 type Runtime={c:Map<number,{namespaceObject?:any;exports?:any;error?:unknown}>;i:(id:number)=>any};
 let runtime:Runtime|undefined;
 async function loadRuntime(){
  if(runtime)return runtime;
  const loader=(window as any).TURBOPACK;
  if(Array.isArray(loader)||typeof loader?.push!=='function')return;
  const id='vgentoolnya/native-action/'+crypto.randomUUID(),path='/_next/static/chunks/'+id+'.js';
  let expire:ReturnType<typeof setTimeout>|undefined;
  try{
   await Promise.race([new Promise<void>(resolve=>{
    const register=loader.push([path,id,(candidate:Runtime)=>{
     if(candidate?.c instanceof Map&&typeof candidate.i==='function')runtime=candidate;
     resolve();
    }]);
    void Promise.resolve(register).catch(resolve);
    const activate=loader.push([path,{otherChunks:[],runtimeModuleIds:[id]}]);
    void Promise.resolve(activate).catch(resolve);
   }),new Promise<void>(resolve=>{expire=setTimeout(resolve,250)})]);
   return runtime;
  }catch{return}finally{clearTimeout(expire)}
 }
 function nativeModule(id:number){
  const cached=runtime?.c?.get(id);
  if(cached&&!cached.error)return cached.namespaceObject||cached.exports;
  try{return runtime?.i(id)}catch{return undefined}
 }
 const store=currentStore();
 if(typeof store?.getState!=='function'||typeof store.dispatch!=='function'||store.getState()?.session?.userID!==account)return null;
 const getClient=()=>store.getState()?.chat?.client||nativeModule(144887)?.v?._instance;
 if(!getClient()||action==='archive'||action==='pin'&&enabled)await loadRuntime();
 const client=getClient();
 const current=()=>{
  return !!client&&currentStore()===store&&store.getState()?.session?.userID===account&&getClient()===client&&
   String(client.userID||client.user?.id||'').trim()===account&&!client.anonymous&&client._hasConnectionID?.()===true;
 };
 if(!current()||typeof client.queryChannels!=='function')return null;
 const cidOf=(ch:any)=>ch?.cid||(ch?.type&&ch?.id?ch.type+':'+ch.id:'');
 const ownMember=(member:any)=>[member?.user_id,member?.user?.id].every(id=>id==null||id===account);
 const belongs=(ch:any)=>{
  if(cidOf(ch)!==cid||ch?.getClient?.()!==client||!ownMember(ch.state?.membership))return false;
  const members=Object.values(ch.state?.members??{}).map((m:any)=>m?.user?.id||m?.user_id);
  return members.includes(account)&&members.some(id=>id&&id!==account);
 };
 const find=async()=>{
  const result=await client.queryChannels({cid:{$in:[cid]},members:{$in:[account]}},[],{limit:1,state:true,watch:false,message_limit:1});
  const entries=Array.isArray(result)?result:result?.channels;
  return Array.isArray(entries)?entries.find(belongs):undefined;
 };
 const read=(ch:any):NativeChatWriteResult=>{
  const {pinned_at,archived_at}=ch.state?.membership??{};
  return {account,cid,pinned:new Date(pinned_at||0).getTime()||0,archived:!!archived_at};
 };
 try{
  let channel=client.activeChannels?.[cid];
  if(!belongs(channel))channel=await find();
  if(!current()||!belongs(channel))return null;
  const same=(value:NativeChatWriteResult)=>(action==='pin'?!!value.pinned:value.archived)===enabled;
  if(same(read(channel)))return read(channel);
  const limit=nativeModule(812542)?.e??5;
  if(action==='pin'&&enabled){
   if(!Number.isInteger(limit)||limit<1||limit>50)return null;
   const matches=await client.queryChannels({pinned:true,members:{$in:[account]}},undefined,{limit,state:false,watch:false});
   const size=Array.isArray(matches)?matches.length:matches?.channels?.length;
   if(!Number.isInteger(size)||size>=limit||!current()||!belongs(channel))return null;
  }
  const deduction=action==='archive'?nativeModule(595203)?.p:undefined;
  if(action==='archive'&&typeof deduction!=='function')return null;
  const method=action==='pin'?(enabled?'pin':'unpin'):(enabled?'archive':'unarchive');
  if(!current()||!belongs(channel)||typeof channel[method]!=='function')return null;
  const field=action==='pin'?'pinned_at':'archived_at';
  const before=channel.state.membership?.[field];
  const result=await channel[method]({user_id:account});
  if(!current()||!belongs(channel))return null;
  const member=result?.channel_member??result;
  // The deployed SDK returns the member directly and does not mutate local
  // state in the HTTP path. A concurrent member event may change other fields.
  // Adopt only the confirmed field, and never overwrite a newer target value.
  const unchanged=Object.is(channel.state.membership?.[field],before);
  const confirmedField=member?.[field];
  const confirmedEnabled=action==='pin'?!!(new Date(confirmedField||0).getTime()||0):!!confirmedField;
  if(unchanged&&member&&typeof member==='object'&&(member.user_id||member.user?.id)===account&&
    ownMember(member)&&Object.hasOwn(member,field)&&confirmedEnabled===enabled){
   channel.state.membership={...channel.state.membership,[field]:confirmedField};
  }
  if(!same(read(channel)))channel=await find();
  if(!current()||!belongs(channel))return null;
  const confirmed=read(channel);
  if(!same(confirmed))return null;
  if(deduction)store.dispatch(deduction({totalDeduction:{[cid]:enabled?Math.max(0,Number(channel.state.unreadCount)||0):0}}));
  return confirmed;
 }catch{return null}
}
