import {channelCid, messageFromElement, MESSAGE_SELECTOR, reactValue, streamClientFromDocument, streamSelfId, StreamChatAdapter} from './stream-chat-adapter';
import {isSystemPreview} from './conversation-preview';
import type {ChatBoundary,ChatMessage} from './chat-records';

export const chatPreview = '[class*="ChatChannelListPreview__Container"]';
const channelRoot = '.str-chat__channel';
const timestamp = (value:any) => new Date(value || 0).getTime() || 0;
export function newest(channel:any) {
 const latest=channel?.state?.latestMessages;
 const messages=latest?.length?latest:channel?.state?.messages||[];
 return messages.at(-1);
}
export function peer(channel:any,account:string) {
 const memberships=Object.values(channel?.state?.members||{});
 return memberships.map((entry:any)=>entry.user||{id:entry.user_id}).find(user=>user?.id&&user.id!==account);
}
export function record(channel:any, message:any, account:string):ChatMessage|null {
 const cid=channelCid(channel);
 const time=timestamp(message?.created_at||message?.createdAt);
 if(!account||!cid||!message?.id||!time||message.status==='sending'||message.status==='failed')return null;
 const contact=peer(channel,account);
 const senderId=message.user?.id||message.user_id||'';
 const revision=Math.max(time,timestamp(message.updated_at||message.updatedAt),timestamp(message.deleted_at||message.deletedAt));
 return {account,cid,id:message.id,time,revision,senderId,sender:message.user?.name||senderId,
  peerId:contact?.id||'',peerHandle:contact?.username||'',senderHandle:message.user?.username||'',conversation:contact?.name||contact?.id||channel.data?.name||cid,
  text:typeof message.text==='string'?message.text:'',language:message.i18n?.language||message.language||'',
  deleted:message.type==='deleted'||!!(message.deleted_at||message.deletedAt)};
}
export function boundary(message:any):ChatBoundary {
 return {id:message?.id||'',time:timestamp(message?.created_at)};
}
function mark(element:HTMLElement,key:string,value:string) {
 if(element.dataset[key]!==value)element.dataset[key]=value;
}
function currentChannels() {
 return [...document.querySelectorAll<HTMLElement>(channelRoot)].map(surface=>({surface,channel:new StreamChatAdapter(surface).findChannel()})).filter(item=>item.channel);
}
// Used when a user responds before the deferred native chat scan has run.
export function readChannelFromDocument(cid:string) {
 return currentChannels().find(({surface,channel})=>channelCid(channel)===cid&&surface.checkVisibility())?.channel;
}
// Native reactions are addressed to a message ID, not a channel. Resolve the
// exact source from native loaded messages even before the decoration scan.
export function reactionChannelFromDocument(messageId:string) {
 const matches=new Map<string,any>();
 for(const {surface,channel} of currentChannels()){
  const cid=channelCid(channel),state=channel.state;
  if(!cid||!surface.checkVisibility()||!state)continue;
  const known=(state.messages||[]).some((m:any)=>m.id===messageId)||(state.latestMessages||[]).some((m:any)=>m.id===messageId);
  if(known||[...surface.querySelectorAll(MESSAGE_SELECTOR)].some(row=>messageFromElement(row,channel)?.id===messageId))matches.set(cid,channel);
 }
 return matches.size===1?matches.values().next().value:undefined;
}
export function createNativeChatRecords(getClient:()=>any) {
 let client:any, account='', token=0, subscriptions:any[]=[];
 const queue=new Map<string,ChatMessage>(), boundaries=new Map<string,ChatBoundary>(), knownBoundaries=new Map<string,ChatBoundary>(), seen=new Map<string,string>();
 const opened=new Set<string>();
 let priorOpen=new Set<string>();
 function update(channel:any,message:any) {
  const item=record(channel,message,account);
  if(!item)return;
  const key=JSON.stringify([item.cid,item.id]);
  const signature=JSON.stringify([item.revision,item.deleted,item.text]);
  if(seen.get(key)!==signature){
   seen.set(key,signature);queue.set(key,item);
   if(seen.size>6000)seen.delete(seen.keys().next().value);
  }
 }
 function updateBoundary(cid:string,message:any,live=false) {
  if(!cid||!message?.id||message.silent||message.deleted_at||['deleted','system','ephemeral','error'].includes(message.type)||message.status==='sending'||message.status==='failed')return;
  const next={...boundary(message),live},previous=knownBoundaries.get(cid);
  if(next.time&&(!previous||next.id!==previous.id&&(next.time>previous.time||live&&next.time===previous.time))){
   knownBoundaries.set(cid,next);boundaries.set(cid,next);
  }
 }
 function connect(next:any) {
  if(next===client)return;
  subscriptions.forEach(subscription=>subscription?.unsubscribe?.());subscriptions=[];
  client=next;account=streamSelfId(client);token++;queue.clear();boundaries.clear();knownBoundaries.clear();seen.clear();opened.clear();priorOpen.clear();
  if(!account||typeof client.on!=='function')return;
  for(const eventName of ['message.new','message.updated','message.deleted','notification.message_new']){
   subscriptions.push(client.on(eventName,(event:any)=>{
    const cid=event.cid||channelCid(event.channel);
    const channel=client.activeChannels?.[cid]||event.channel;
    if(channel)update(channel,event.message);
    const sender=event.message?.user?.id||event.message?.user_id;
    if(sender&&sender!==account&&(eventName==='message.new'||eventName==='notification.message_new'))updateBoundary(cid,event.message,true);
    document.dispatchEvent(new Event('nya-chat-changed'));
   }));
  }
 }
 function collect({reset=false,enabled=true}={}) {
  const channels=currentChannels();
  const previews=document.querySelectorAll<HTMLElement>(chatPreview);
  // Trusted metadata from the actual native preview, not its translated text or newest client record.
  for(const preview of previews){
   const content=preview.querySelector<HTMLElement>('.contentGrid > .lastMsg');
   if(content)content.toggleAttribute('data-nya-system-preview',isSystemPreview(reactValue(content,'lastMessage')));
  }
  const previewChannel=reactValue(previews[0],'channel');
  const next=getClient()||channels[0]?.channel?.getClient?.()||previewChannel?.getClient?.()||streamClientFromDocument(document);
  connect(next);
  if(streamSelfId(client)!==account){const remote=client;connect(null);connect(remote)}
  if(reset)seen.clear();
  const active=new Set<string>();
  for(const {surface,channel} of channels){
   const cid=channelCid(channel);
   if(!cid||!account)continue;
   active.add(cid);
   if(!priorOpen.has(cid))opened.add(cid);
   mark(surface,'nyaChatCid',cid);
   const state=channel.state;
   if(enabled)for(const message of state?.messages||[])update(channel,message);
  }
  priorOpen=active;
  const changed=[...queue.values()];
  queue.clear();
  const openedNow=[...opened];opened.clear();
  const updates=[...boundaries].map(([cid,boundary])=>({cid,boundary}));
  boundaries.clear();
  return {account,token,changed,opened:openedNow,updates,active:[...active]};
 }
 return {collect};
}

export function waitFor<T>(get:()=>T|undefined,timeout=3500) {
 return new Promise<T|undefined>(resolve=>{
  const started=performance.now();
  const check=()=>{const item=get();if(item||performance.now()-started>=timeout)resolve(item);else setTimeout(check,80)};
  check();
 });
}
export function findOpenChannel(account:string,cid:string) {
 return currentChannels().find(item=>channelCid(item.channel)===cid&&streamSelfId(item.channel.getClient?.())===account&&item.surface.checkVisibility()&&!!item.surface.querySelector('.str-chat__list,.str-chat__message-list,[data-testid="message-list"],textarea,[contenteditable="true"]'));
}
const searchMarkers=new Map<string,()=>void>();
export function clearChatSearch(account:string,cid:string){
 searchMarkers.get(JSON.stringify([account,cid]))?.();
}
function markChatSearch(account:string,cid:string,result:HTMLElement,query:string){
 const key=JSON.stringify([account,cid]);
 clearChatSearch(account,cid);
 result.dataset.nyaChatHighlight='';
 const ranges:Range[]=[];
 const words=query.trim().split(/\s+/u).filter(Boolean).map(word=>word.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'));
 if(words.length&&typeof Highlight!=='undefined'){
  const pattern=new RegExp(words.join('|'),'giu');
  const content=result.querySelector('.str-chat__message-text');
  if(content){
   const walker=document.createTreeWalker(content,NodeFilter.SHOW_TEXT);
   for(let node=walker.nextNode();node;node=walker.nextNode()){
    for(const match of (node.textContent||'').matchAll(pattern)){
     const range=new Range();range.setStart(node,match.index);range.setEnd(node,match.index+match[0].length);
     ranges.push(range);
    }
   }
  }
 }
 const highlight=ranges.length?(CSS.highlights.get('nya-chat-match')||new Highlight()):undefined;
 if(ranges.length){ranges.forEach(range=>highlight.add(range));CSS.highlights.set('nya-chat-match',highlight)}
 function clear(){
  clearTimeout(timer);delete result.dataset.nyaChatHighlight;
  ranges.forEach(range=>highlight?.delete(range));searchMarkers.delete(key);
 }
 const timer=setTimeout(clear,2500);
 searchMarkers.set(key,clear);
}
export async function locateChatMessage({account,cid,id,query='',open:allowOpen=true}:Pick<ChatMessage,'account'|'cid'|'id'>&{query?:string;open?:boolean},open:(target:{account:string;cid:string})=>Promise<boolean>,signal?:AbortSignal) {
 const inChannel=()=>findOpenChannel(account,cid);
 let active=inChannel();
 if(!active&&allowOpen&&await open({account,cid}))active=inChannel();
 if(!active||signal?.aborted)return false;
 const find=()=>{
  const current=inChannel();
  return current&&[...current.surface.querySelectorAll<HTMLElement>(MESSAGE_SELECTOR)].find(element=>messageFromElement(element,current.channel)?.id===id);
 };
 if(!find()){
  const source=active.surface.querySelector('.str-chat__message-list,.str-chat__list,[data-testid="message-list"]')||active.surface;
  const jump=reactValue(source,'jumpToMessage')||active.channel.messagePaginator?.jumpToMessage?.bind(active.channel.messagePaginator);
  if(typeof jump!=='function')return false;
  await jump(id);
 }
 const result=await waitFor(()=>signal?.aborted||find());
 if(!result||result===true||signal?.aborted)return false;
 result.scrollIntoView({block:'center',behavior:'instant'});
 markChatSearch(account,cid,result,query);
 return true;
}
