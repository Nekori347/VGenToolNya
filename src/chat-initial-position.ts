
import {chatLauncher} from './chat-launcher';
import {channelCid,MESSAGE_SELECTOR,reactValue,StreamChatAdapter,streamSelfId} from './stream-chat-adapter';

const modal='[class*="ChatModal__Container"]';
const messageList='.str-chat__list,[data-testid="virtuoso-scroller"],[data-testid="message-list"],.str-chat__message-list';
const topology=[modal,'.str-chat__channel',messageList,MESSAGE_SELECTOR].join(',');
const navigationKeys=new Set(['PageUp','PageDown','Home','End','ArrowUp','ArrowDown',' ','Enter']);
const initialWindowMs=2000;
type Scope={account:string;cid:string;open:boolean;minimized:boolean};
type Store={getState:()=>any;subscribe:(fn:()=>void)=>()=>void};
type Ticket=Pick<Scope,'account'|'cid'>&{list?:HTMLElement};
function findStore(document:Document):Store|undefined{
 for(const selector of [chatLauncher,'.str-chat__channel']){
  const store=reactValue(document.querySelector(selector),'store');
  if(typeof store?.getState==='function'&&typeof store.subscribe==='function')return store;
 }
}
function openState(store:Store|undefined):Scope|undefined{
 const state=store?.getState(),chat=state?.chat,account=state?.session?.userID;
 if(typeof account!=='string'||!account||typeof chat?.isModalOpen!=='boolean')return;
 return {account,cid:channelCid(chat.selectedChannel)||'',open:chat.isModalOpen,minimized:chat.isMinimized===true};
}
function nativeList(document:Document,opening:Ticket){
 for(const surface of document.querySelectorAll<HTMLElement>('.str-chat__channel')){
  const dialog=surface.closest<HTMLElement>(modal);
  if(!dialog||dialog.closest('[hidden],[inert]')||!surface.checkVisibility({visibilityProperty:true}))continue;
  const adapter=new StreamChatAdapter(surface),channel=adapter.findChannel();
  if(channelCid(channel)!==opening.cid||streamSelfId(channel?.getClient?.())!==opening.account)continue;
  const lists=[...surface.querySelectorAll<HTMLElement>(messageList)];
  // Stream's virtual and non-virtual layouts can both contain a nested
  // list. Find the real scroll viewport, not the height of a message row.
  const list=lists.find(node=>node.clientHeight>0&&node.querySelector(MESSAGE_SELECTOR)&&
   /^(auto|scroll|overlay)$/.test(getComputedStyle(node).overflowY));
  if(list&&!list.closest('[aria-busy=true]'))return {list,channel};
 }
}
function atLatest(list:HTMLElement){
 const distance=getComputedStyle(list).flexDirection==='column-reverse'?
  Math.abs(list.scrollTop):list.scrollHeight-list.clientHeight-list.scrollTop;
 return distance<=2;
}

function positionOnOpen(list:HTMLElement,channel:any){
 const state=channel.state;
 const last=state?.messages?.at(-1)?.id,latest=state?.latestMessages?.at(-1)?.id;
 if(!last||!latest)return;
 if(last===latest){
  if(!atLatest(list))list.scrollTo({top:getComputedStyle(list).flexDirection==='column-reverse'?0:list.scrollHeight,behavior:'instant'});
  return;
 }
 // Stream v13's latest-set action is local if the SDK already holds the
 // nonempty latest set. Avoid an automatic network jump with an uncancellable
 // completion while the user is reading. The native list handles that action's
 // ensuing scroll when its loaded message set changes.
 const cached=Array.isArray(state.messageSets)&&state.messageSets.some((set:any)=>set.isLatest===true&&set.messages?.at(-1)?.id===latest);
 if(!cached)return;
 const jump=reactValue(list,'jumpToLatestMessage')||reactValue(list.querySelector(MESSAGE_SELECTOR),'jumpToLatestMessage');
 if(typeof jump==='function')try{void Promise.resolve(jump()).catch(()=>{})}catch{/* Native manual navigation remains available. */}
}

/** VGen Redux owns the open/switch lifecycle. A transient React/Stream render
 * or a JumpToPresent button's existence never starts a new request. */
export function installChatInitialPosition(document:Document,isSearching:(account:string,cid:string)=>boolean){
 let enabled=false,configured=false,store:Store|undefined,previous:Scope|undefined,unsubscribe:(()=>void)|undefined;
 let ticket:Ticket|undefined,frame=0,timer:ReturnType<typeof setTimeout>|undefined;
 const observer=new MutationObserver(records=>{
  if(records.some(record=>record.target instanceof Element&&!!record.target.closest(modal)||
     [...record.addedNodes,...record.removedNodes].some(node=>node instanceof Element&&(node.matches(topology)||node.querySelector(modal)))))
   schedule();
 });
 function cancel(){
  ticket=undefined;
  observer.disconnect();
  if(frame){cancelAnimationFrame(frame);frame=0}
  if(timer!==undefined){clearTimeout(timer);timer=undefined}
 }
 function schedule(){
  if(!ticket||frame)return;
  frame=requestAnimationFrame(()=>{
   frame=0;
   const opening=ticket,active=openState(store);
   if(!opening)return;
   if(!enabled||document.visibilityState==='hidden'||!active?.open||active.minimized||
      active.account!==opening.account||active.cid!==opening.cid||isSearching(opening.account,opening.cid)){
    cancel();return;
   }
   const native=nativeList(document,opening);
   if(!native)return;
   if(opening.list!==native.list){
    // Let the site's initial layout/scroll run before the single snapshot.
    opening.list=native.list;schedule();return;
   }
   cancel(); // Final before invoking the native action; remounts cannot rearm it.
   positionOnOpen(native.list,native.channel);
  });
 }
 function inspect(){
  const next=openState(store),before=previous;
  if(next?.open&&!next.cid&&before?.open&&before.account===next.account){
   // An intermediate selection reset is not a close/reopen of the window.
   cancel();return;
  }
  previous=next;
  if(ticket&&(!next?.open||next.minimized||next.account!==ticket.account||next.cid!==ticket.cid))cancel();
  if(!enabled||!next?.open||next.minimized||!next.cid||!before||before.account!==next.account||
     before.open&&before.cid===next.cid||isSearching(next.account,next.cid))return;
  cancel();ticket={account:next.account,cid:next.cid};
  const body=document.body;
  if(body)observer.observe(body,{subtree:true,childList:true,attributes:true,attributeFilter:['hidden','inert','style','aria-busy']});
  timer=setTimeout(cancel,initialWindowMs);
  schedule();
 }
 function refresh(){
  if(!configured)return;
  const native=findStore(document);
  if(store!==native){
   unsubscribe?.();cancel();store=native;previous=openState(store);
   // Already open when we first discover an existing store is not proof of a
   // fresh opening (e.g. enabling settings or reloading in a reading window).
   unsubscribe=store?.subscribe(inspect);
  }else inspect();
  schedule();
 }
 function navigation(event:Event){
  if(!ticket||!event.isTrusted||!(event.target instanceof Element))return;
  const target=event.target;
  if(!target.closest(modal))return;
  if(event instanceof KeyboardEvent){
   if(!navigationKeys.has(event.key)||target.closest('input,textarea,[contenteditable=true]'))return;
  }else if(!target.closest(messageList+',[class*="JumpToPresent"]')&&event.type==='pointerdown')return;
  cancel();
 }
 for(const name of ['wheel','touchmove','pointerdown','keydown'])
  document.addEventListener(name,navigation,{capture:true,passive:true});
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')cancel()});
 return {
  refresh,
  configure(value:boolean){configured=true;enabled=value;if(!enabled)cancel();refresh()},
  cancelFor(account:string,cid:string){if(ticket?.account===account&&ticket.cid===cid)cancel()},
  reset(){cancel();unsubscribe?.();unsubscribe=undefined;store=undefined;previous=undefined},
 };
}
