import {notificationStoreOf} from '../notification-badge';
import {notificationOf,notificationsOf} from '../notification-activity';

export const noticeLocaleChanged='nya-notice-locale-changed';
export const noticeLocalePrune='nya-notice-locale-prune';
export const noticeLocaleReset='nya-notice-locale-reset';
type Store=NonNullable<ReturnType<typeof notificationStoreOf>>;
type Card={element:Element;group:Group;model:object;blocked:boolean;readQueued:boolean};
type Group={
 cards:Set<Card>;pending:Set<Card>;rows:unknown[]|undefined;members:WeakSet<object>;
 settleFrame:number;settleTimer:number;unsubscribe:()=>void;
};
const nativeCard='[class*="Notification__Container"]';
const settleDelays=[48,100,180,300] as const;
const object=(value:unknown):value is object=>value!==null&&typeof value==='object';
function membersOf(rows:unknown[]|undefined){
 const members=new WeakSet<object>();
 for(const row of rows??[])if(object(row))members.add(row);
 return members;
}

/** Advance a native caption only when the exact committed notification is in
 * the latest Redux array. DOM text can remain identical across model commits.
 * Watch only mounted, store-owned cards; never patch React or poll idle pages. */
export function notificationLocaleWatch(){
 const groups=new Map<Store,Group>(),owners=new WeakMap<Element,Card>();
 const live=(element:Element)=>element.isConnected&&element.matches(nativeCard);
 let lifecycle:AbortController|undefined;
 function announce(card:Card){if(live(card.element))card.element.dispatchEvent(new Event(noticeLocaleChanged,{bubbles:true,composed:true}))}
 function cancel(group:Group){
  if(group.settleFrame)cancelAnimationFrame(group.settleFrame);
  if(group.settleTimer)clearTimeout(group.settleTimer);
  group.settleFrame=group.settleTimer=0;
 }
 function drop(store:Store,group:Group){
  group.unsubscribe();cancel(group);
  for(const card of group.cards)owners.delete(card.element);
  group.cards.clear();group.pending.clear();groups.delete(store);
  if(!groups.size){lifecycle?.abort();lifecycle=undefined}
 }
 function prune(){
  for(const [store,group] of groups){
   for(const card of group.cards)if(!live(card.element)){group.cards.delete(card);group.pending.delete(card);owners.delete(card.element)}
   if(!group.cards.size)drop(store,group);
   else if(!group.pending.size)cancel(group);
  }
 }
 function settle(card:Card,model:unknown){
  const {group}=card;
  if(!object(model)||!group.pending.has(card)||!group.members.has(model))return;
  const changed=card.blocked||card.model!==model;
  card.model=model;card.blocked=false;group.pending.delete(card);
  if(changed)announce(card);
  if(!group.pending.size)cancel(group);
 }
 function block(card:Card){if(!card.blocked){card.blocked=true;announce(card)}}
 function readPending(group:Group,failClosed=false){
  const cards=[...group.pending].filter(card=>live(card.element)),models=notificationsOf(cards.map(card=>card.element));
  for(const [index,card] of cards.entries()){
   settle(card,models[index]);
   if(failClosed&&group.pending.has(card))block(card);
  }
 }
 function schedule(group:Group){
  if(!group.pending.size||group.settleFrame||group.settleTimer)return;
  if(document.visibilityState==='hidden'){for(const card of group.pending)block(card);return}
  group.settleFrame=requestAnimationFrame(()=>{group.settleFrame=0;readPending(group)});
  // The first retry releases now-ambiguous managed subtitles. Remaining
  // retries are deliberately bounded; later commits can use native wake/UI.
  const retry=(step:number)=>{
   if(!group.pending.size||step>=settleDelays.length)return;
   group.settleTimer=window.setTimeout(()=>{
    group.settleTimer=0;readPending(group,true);retry(step+1);
   },settleDelays[step]);
  };
  retry(0);
 }
 function getCard(element:Element){const root=element.closest(nativeCard);return root?owners.get(root):undefined}
 function bind(){
  if(lifecycle)return;
  lifecycle=new AbortController();
  const options={capture:true,signal:lifecycle.signal};
  const wake=()=>{
   for(const group of groups.values())if(group.pending.size){
    cancel(group);
    if(document.visibilityState==='hidden'){for(const card of group.pending)block(card)}
    else{readPending(group,true);schedule(group)}
   }
  };
  const interact=(event:Event)=>{
   const element=event.composedPath()[0],card=element instanceof Element?getCard(element):undefined;
   if(!card||!card.group.pending.has(card))return;
   const previous=(event as PointerEvent|FocusEvent).relatedTarget;
   if(previous instanceof Node&&card.element.contains(previous))return;
   settle(card,notificationOf(card.element));
  };
  document.addEventListener('visibilitychange',wake,options);
  window.addEventListener('pageshow',event=>{if(event.persisted)wake()},options);
  document.addEventListener('pointerover',interact,options);
  document.addEventListener('focusin',interact,options);
 }
 function watch(element:Element){
  if(owners.has(element))return true;
  if(!live(element))return false;
  const model=notificationOf(element),store=model&&notificationStoreOf(element);
  if(!store||!object(model))return false;
  const current=store.getState().notifications?.notifications,existing=groups.get(store);
  const members=existing?.members??membersOf(current);
  // A card not backed by this array has no proven future model in this store.
  if(!members.has(model))return false;
  let group=existing;
  if(!group){
   const observed:Group={cards:new Set(),pending:new Set(),rows:current,members,settleFrame:0,settleTimer:0,unsubscribe:()=>{}};
   observed.unsubscribe=store.subscribe(()=>{
    const rows=store.getState().notifications?.notifications;
    if(rows===observed.rows)return;
    observed.rows=rows;observed.members=membersOf(rows);
    for(const card of observed.cards)if(!observed.members.has(card.model))observed.pending.add(card);
    schedule(observed);
   });
   groups.set(store,group=observed);bind();
  }
  const card:Card={element,group,model,blocked:false,readQueued:false};
  group.cards.add(card);owners.set(element,card);
  return true;
 }
 function canTranslate(element:Element){
  if(element.closest('.notificationDate'))return true;
  const card=getCard(element);
  if(!card?.blocked)return true;
  // Existing DOM-driven locale passes can offer new committed evidence even
  // after the retry budget; coalesce per component, not per text fragment.
  if(!card.readQueued){
   card.readQueued=true;
   queueMicrotask(()=>{
    card.readQueued=false;
    if(owners.get(card.element)===card&&live(card.element))settle(card,notificationOf(card.element));
   });
  }
  return false;
 }
 function reset(){for(const [store,group] of groups)drop(store,group)}
 return {watch,prune,reset,canTranslate};
}
