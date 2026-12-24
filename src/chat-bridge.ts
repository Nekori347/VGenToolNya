import {runtimeReader} from './native-chat-runtime-reader';
import {ReadGate} from './read-gate';
import {channelCid,reactValue,streamSelfId} from './stream-chat-adapter';
import {findOpenChannel,peer,newest,record,boundary,waitFor} from './chat-native';
import {conversationPreview,previewMessage} from './conversation-preview';
import type {ChatConnection,ChatFilter,ChatPage,Conversation} from './conversation-preview';
import {chatLauncher} from './chat-launcher';
export type {ChatConnection,ChatFilter,ChatPage,Conversation} from './conversation-preview';
const pageSize=15;
const listEvents=new Set(['message.new','message.updated','message.deleted','message.read','channel.updated','channel.deleted','channel.hidden','channel.visible','member.updated','notification.message_new','notification.mark_read','notification.mark_unread','notification.channel_deleted','notification.added_to_channel','notification.removed_from_channel','connection.recovered','connection.changed']);

export function createChatBridge(read:ReadGate){
 const readRuntime=runtimeReader();
 let connected:any, owner='', generation=0, subscription:{unsubscribe?:()=>void}|undefined;
 const channels=new Map<string,any>();
 const previewJobs=new Set<string>();
 const supplemental=new Map<string,{edge:string;message?:any}>();
 // Stream's notification.message_new can identify a channel that is not
 // watched yet. Resolve that one scope through the same read-only SDK.
 const missed=new Map<string,{message:any}>();
 let missedTimer:ReturnType<typeof setTimeout>,finding=false;
 function queueMissed(){
  if(missedTimer||finding||!missed.size||!connected?._hasConnectionID?.())return;
  missedTimer=setTimeout(async()=>{
   missedTimer=undefined;
   const client=connected,account=owner,batch=[...missed].slice(0,15);
   if(!client||!account||!batch.length)return;
   finding=true;
   try{
    const matches=await client.queryChannels({cid:{$in:batch.map(([cid])=>cid)},members:{$in:[account]}},[],
     {state:true,watch:false,limit:batch.length,message_limit:1});
    if(connected!==client||owner!==account)return;
    for(const [cid,event] of batch){
     if(missed.get(cid)!==event)continue;
     const channel=matches.find((item:any)=>channelCid(item)===cid);
     const row=channel&&view(channel,account,!!channel.state?.membership?.archived_at,event.message);
     if(row)document.dispatchEvent(new CustomEvent('nya-chat-list-changed',{detail:{account,row,cid}}));
    }
   }catch{ /* The normal next list refresh can still discover the channel. */ }
   finally{
    for(const [cid,event] of batch)if(missed.get(cid)===event)missed.delete(cid);
    finding=false;queueMissed();
   }
  },100);
 }
 let onConnection=(_account:string)=>{};
 let drawerWatch:{id:string;unsubscribe:()=>void}|undefined;
 function module(id:number,load=false){
  const runtime=readRuntime(), cached=runtime?.c.get(id);
  if(cached&&!cached.error)return cached.namespaceObject||cached.exports;
  if(load)try{return runtime?.i(id)}catch{ /* The deployed module graph may change. */ }
 }
 function sync(){
  const source=document.querySelector(chatLauncher)||document.querySelector('.str-chat__channel');
  const redux=reactValue(source,'store');
  const state=redux?.getState?.(), account=state?.session?.userID;
  const client=state?.chat?.client||module(144887)?.v?._instance;
  const candidate=account&&streamSelfId(client)===account&&!client.anonymous&&typeof client.queryChannels==='function'?client:null;
  if(candidate!==connected||account!==owner){
   subscription?.unsubscribe?.();subscription=undefined;channels.clear();previewJobs.clear();supplemental.clear();missed.clear();clearTimeout(missedTimer);missedTimer=undefined;
   connected=candidate;owner=account;generation++;
   if(connected)subscription=connected.on((event:any)=>{
    if(!listEvents.has(event.type))return;
    generation++;
    const cid=event.cid||channelCid(event.channel)||(event.channel_type&&event.channel_id?event.channel_type+':'+event.channel_id:undefined);
    const channel=connected.activeChannels?.[cid]||channels.get(cid);
    const fresh=['message.new','notification.message_new'].includes(event.type);
    const message=fresh?event.message:undefined;
    if(cid&&message&&message.user?.id!==owner&&!message.silent)read.observeLatest(cid,message,true);
    if(cid)read.observeReadEvent(channel,event,cid);
    if(message?.silent&&(message.type!=='system'||Number(message.activityCode)===165))return;
    const member=event.type==='member.updated'&&(event.member?.user?.id||event.member?.user_id)===owner?event.member:undefined;
    const row=channel&&view(channel,owner,!!(member||channel.state?.membership)?.archived_at,message,false,member);
    const removed=['channel.deleted','channel.hidden','notification.channel_deleted','notification.removed_from_channel'].includes(event.type);
    if(cid){
     if(removed||row)missed.delete(cid);
     else if(fresh&&message){missed.set(cid,{message});if(missed.size>60)missed.delete(missed.keys().next().value);queueMissed()}
    }
    if(event.type==='connection.recovered')queueMissed();
    document.dispatchEvent(new CustomEvent('nya-chat-list-changed',{detail:{account:owner,row,cid,removed,reconnect:event.type==='connection.recovered'}}));
    if(row?.preview.status==='loading')void supplement([row],owner,connected);

   });
   onConnection(account||'');
  }
  return {state,redux,client:candidate?._hasConnectionID?.()?candidate:null,account,source};
 }
 function capabilities(){
  const context=sync();
  if(!context.client||typeof context.redux?.dispatch!=='function')return null;
  const base=module(490641,true)?.f;
  const alternate=module(880683)?.U?.DISABLE_DEFAULT_CHAT_FILTERING_FOR_USERS;
  if(typeof base!=='function'||!Array.isArray(alternate))return null;
  const {account,state}=context;
  const profile=state.session.moderation||state.session.user?.moderation||state.session;
  const hasRole=module(111406,true)?.f;
  const isAlternate=alternate.includes(account);
  const available:ChatFilter[]=[];
  if(profile.restriction?.status!=='SUSPENDED')available.push('all');
  if(isAlternate)available.push('unread');
  if(profile.role&&typeof hasRole==='function'&&hasRole(profile.role,'BASIC'))available.push('clients');
  available.push('requests','archived');
  return {...context,base,isAlternate,available};
 }
 function view(channel:any,account:string,archived:boolean,eventMessage?:any,failed=false,membership=channel.state?.membership):Conversation|null{
  const cid=channelCid(channel), contact=peer(channel,account);
  if(!cid||!contact||channel.getClient?.()!==connected)return null;
  channels.set(cid,channel);
  const last=newest(channel), lastAt=new Date(channel.data?.last_message_at||0).getTime()||0;
  const edge=boundary(eventMessage||last);
  const candidates=channel.state?.latestMessages?.length?channel.state.latestMessages:channel.state?.messages||[];
  const source=eventMessage&&boundary(eventMessage).time>=boundary(last).time?[...candidates,eventMessage]:candidates;
  const stored=supplemental.get(cid);
  const match=stored?.edge===edge.id;
  const message=previewMessage(source)||match&&stored.message;
  const waiting=!!(lastAt||edge.id)&&(!message||boundary(last).time<lastAt&&boundary(message).time<lastAt);
  const status=waiting?(failed||match?'unavailable':'loading'):'ready';
  const name=contact.name||contact.username||contact.id;
  const alternate=module(880683)?.U?.DISABLE_DEFAULT_CHAT_FILTERING_FOR_USERS?.includes(account);
  const changed=channel.data?.vgenLastUpdated, update=new Date(changed||0).getTime()||0;
  return {cid,name,handle:contact.username||'',avatar:/^https:\/\//i.test(contact.image||'')?contact.image:'',
   time:boundary(message).time||edge.time||lastAt,unread:read.unread(channel,eventMessage),archived,boundary:edge,
   pinned:new Date(membership?.pinned_at||0).getTime()||0,
   orderTime:!alternate&&update||edge.time||lastAt,clients:!!channel.data?.vgenActiveArtists?.[account],requests:!!channel.data?.vgenActiveClients?.[account],
   latest:record(channel,message,account),preview:conversationPreview(cid,account,message,name,status)};
 }
 async function supplement(rows:Conversation[],account:string,client:any){
  if(connected!==client||owner!==account)return;
  const missing=rows.filter(row=>row.preview.status==='loading'&&!previewJobs.has(row.cid));
  if(!missing.length)return;
  for(const row of missing)previewJobs.add(row.cid);
  try{
   const matches=await client.queryChannels({cid:{$in:missing.map(row=>row.cid)},members:{$in:[account]}},[],
    {state:true,watch:false,limit:missing.length,message_limit:5});
   if(connected!==client||owner!==account)return;
   for(const row of missing){
    const channel=matches.find(item=>channelCid(item)===row.cid);
    if(channel)supplemental.set(row.cid,{edge:boundary(newest(channel)).id,message:previewMessage(channel.state?.latestMessages?.length?channel.state.latestMessages:channel.state?.messages||[])});
   }
  }catch{ /* Keep the conversation usable when supplemental preview data fails. */ }
  finally{
   if(connected===client&&owner===account)for(const row of missing){
    previewJobs.delete(row.cid);
    if(!supplemental.has(row.cid))supplemental.set(row.cid,{edge:row.boundary.id});
    const channel=channels.get(row.cid);
    const value=channel&&view(channel,account,row.archived,undefined,true);
    if(value)document.dispatchEvent(new CustomEvent('nya-chat-list-changed',{detail:{account,row:value,previewOnly:true}}));
   }
  }
 }
 function info(ctx:ReturnType<typeof capabilities>):ChatConnection|null{
  return ctx?{account:ctx.account,filters:ctx.available,canArchive:typeof module(595203,true)?.p==='function'}:null;
 }
 function stopDrawerWatch(id?:string){
  if(!drawerWatch||(id!==undefined&&drawerWatch.id!==id))return;
  drawerWatch.unsubscribe();drawerWatch=undefined;
 }
 function drawerState(state:any){
  const {isModalOpen,isMinimized,selectedChannel}=state.chat||{};
  return {isModalOpen,isMinimized,cid:channelCid(selectedChannel)};
 }
 return {
  // Native record identity survives a transport interruption; operations
  // requesting remote data still require capabilities().client.
  client:()=>{sync();return connected},
  channel:(cid:string)=>connected?.activeChannels?.[cid]||channels.get(cid),
  readChanged(cid:string){
   const channel=connected?.activeChannels?.[cid]||channels.get(cid);
   const row=channel&&view(channel,owner,!!channel.state?.membership?.archived_at);
   if(row)document.dispatchEvent(new CustomEvent('nya-chat-list-changed',{detail:{account:owner,row,cid}}));
  },
  prepareDrawer(id:unknown){
   const ctx=capabilities(), minimize=module(595203,true)?.j;
   if(typeof id!=='string'||!ctx||typeof ctx.redux.subscribe!=='function'||typeof minimize!=='function')return null;
   stopDrawerWatch();
   if(ctx.state.chat?.isMinimized!==true)ctx.redux.dispatch(minimize({isMinimized:true}));
   let previous=drawerState(ctx.redux.getState());
   if(previous.isMinimized!==true)return null;
   const unsubscribe=ctx.redux.subscribe(()=>{
    const state=ctx.redux.getState(), next=drawerState(state);
    const valid=state.session?.userID===ctx.account;
    if(valid&&previous.isModalOpen===next.isModalOpen&&previous.isMinimized===next.isMinimized&&previous.cid===next.cid)return;
    previous=next;
    if(!valid)stopDrawerWatch(id);
    document.dispatchEvent(new CustomEvent('nya-chat-window',{detail:{id,valid,...next}}));
   });
   drawerWatch={id,unsubscribe};
   return info(ctx);
  },
  stopDrawerWatch,
  navigateProfile(handle:unknown){
   if(typeof handle!=='string'||!/^[A-Za-z0-9_-]+$/.test(handle))return false;
   const launcher=document.querySelector(chatLauncher);
   const push=reactValue(launcher,'push');
   if(typeof push!=='function'||typeof reactValue(launcher,'prefetch')!=='function')return false;
   push('/'+encodeURIComponent(handle));
   return true;
  },
  connection:()=>info(capabilities()),
  onConnection(callback:(account:string)=>void){onConnection=callback},
  async page(value:any):Promise<ChatPage|null>{
   const ctx=capabilities();
   if(!ctx||value?.account!==ctx.account||!ctx.available.includes(value.filter)||
    !Number.isSafeInteger(value.offset)||value.offset<0||value.offset>10000||typeof value.query!=='string'||value.query.length>100)return null;
   const {client,account}=ctx;
   const query=ctx.base(account);
   if(!query?.members?.$in?.includes(account))return null;
   if(value.query.trim())query['member.user.name']={$autocomplete:value.query.trim()};
   if(value.filter==='unread')query.has_unread=true;
   if(value.filter==='archived')query.archived=true;
   if(value.filter==='clients')query.vgenActiveArtists={$in:[{[account]:1}]};
   if(value.filter==='requests')query.vgenActiveClients={$in:[{[account]:1}]};
   const pinSort=[{has_unread:-1},{pinned_at:-1}];
   const sort=ctx.isAlternate?(value.filter==='unread'?[{has_unread:-1}]:[{has_unread:-1},{last_message_at:-1}]):[{has_unread:-1},{vgenLastUpdated:-1}];
   const options={state:true,watch:true,message_limit:1};
   const stamp=generation;
   const [pinned,regular]=await Promise.all([
    value.offset===0&&value.part!=='regular'?client.queryChannels({...query,pinned:true},pinSort,{...options,limit:5}):[],
    value.part==='pinned'?[]:client.queryChannels({...query,pinned:false},sort,{...options,limit:pageSize,offset:value.offset}),
   ]);
   if(sync().client!==client||owner!==account)return null;
   const rows=[...pinned,...regular].map(channel=>view(channel,account,value.filter==='archived')).filter(Boolean);
   setTimeout(()=>void supplement(rows,account,client),0);
   return {account,rows,next:regular.length===pageSize?value.offset+regular.length:null,generation:stamp};
  },
  async shelved(value:any){
   const ctx=capabilities();
   if(!ctx||value?.account!==ctx.account||!Array.isArray(value.cids)||!value.cids.length||value.cids.length>15||
    !value.cids.every(cid=>typeof cid==='string'&&/^[-\w]+:[-\w!]+$/.test(cid)&&cid.length<=255))return [];
   const query=ctx.base(ctx.account);
   delete query.archived;
   const rows=await ctx.client.queryChannels({...query,cid:{$in:value.cids}},[],{limit:value.cids.length,state:true,watch:false,message_limit:1});
   if(sync().client!==ctx.client)return [];
   const views=rows.map(channel=>view(channel,ctx.account,!!channel.state?.membership?.archived_at)).filter(Boolean);
   setTimeout(()=>void supplement(views,ctx.account,ctx.client),0);
   return views;
  },
  async open(value:any){
   const ctx=capabilities();
   if(!ctx||value?.account!==ctx.account||typeof value.cid!=='string'||!/^[-\w]+:[-\w!]+$/.test(value.cid)||value.cid.length>255)return false;
   // Listing and searching only need the native query capability. Opening a
   // conversation still requires the established native opener in this build.
   const open=module(274426,true)?.f;
   if(typeof open!=='function')return false;
   let channel=channels.get(value.cid);
   if(!channel){
    const query=ctx.base(ctx.account);
    delete query.archived;
    const result=await ctx.client.queryChannels({...query,cid:{$in:[value.cid]}},[],{limit:1,state:true,watch:true});
    channel=result.find((item:any)=>item.cid===value.cid);
   }
   if(!channel||channel.getClient?.()!==ctx.client||sync().client!==ctx.client||!peer(channel,ctx.account))return false;
   const current=ctx.redux.getState()?.chat;
   const contact=peer(channel,ctx.account);
   if(value.fromList===true&&(!drawerWatch||drawerWatch.id!==value.watchId))return false;
   channel.data.isArchived=!!channel.state.membership?.archived_at;
   // The native command updates Redux before its independent chat-data requests finish.
   const command=open({userID:ctx.account,channel,dispatch:ctx.redux.dispatch,isMinimized:false,isChatDataPreloaded:current?.chatData?.user?.userID===contact.id});
   if(value.fromList===true){
    const state=drawerState(ctx.redux.getState());
    return state.isModalOpen===true&&state.isMinimized===false&&state.cid===value.cid;
   }
   await command;
   return !!await waitFor(()=>findOpenChannel(ctx.account,value.cid),4500);
  },
  disconnect(){stopDrawerWatch();subscription?.unsubscribe?.();subscription=undefined;connected=null;owner='';channels.clear();generation++},
 };
}
