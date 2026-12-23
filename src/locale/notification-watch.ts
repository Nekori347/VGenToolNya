import {notificationStoreOf} from '../notification-badge';
import {notificationOf,notificationsOf} from '../notification-activity';

export const noticeLocaleChanged='nya-notice-locale-changed';
export const noticeLocalePrune='nya-notice-locale-prune';
export const noticeLocaleReset='nya-notice-locale-reset';
type Store=NonNullable<ReturnType<typeof notificationStoreOf>>;
type Group={cards:Map<Element,unknown>;rows:unknown[]|undefined;frames:number;frame:number;unsubscribe:()=>void};
const nativeCard='[class*="Notification__Container"]';

/** Revalidate only mounted native notice cards after their Redux rows change.
 * React can commit different notification props without mutating any host node
 * (e.g. missing service vs. a service literally named "[Deleted Service]").
 * No user payload crosses worlds. No polling/observer is created here. */
export function notificationLocaleWatch(){
 const groups=new Map<Store,Group>(), owners=new WeakMap<Element,Group>();
 const live=(card:Element)=>card.isConnected&&card.matches(nativeCard);
 function drop(store:Store,group:Group){
  group.unsubscribe();
  if(group.frame)cancelAnimationFrame(group.frame);
  for(const card of group.cards.keys())owners.delete(card);
  groups.delete(store);
 }
 function prune(){
  for(const [store,group] of groups){
   for(const card of group.cards.keys())if(!live(card)){group.cards.delete(card);owners.delete(card)}
   if(!group.cards.size)drop(store,group);
  }
 }
 function schedule(group:Group){
  if(group.frame)return;
  group.frame=requestAnimationFrame(()=>{
   group.frame=0;
   const cards=[...group.cards.keys()].filter(live),models=notificationsOf(cards);
   for(const [index,card] of cards.entries()){
    const model=models[index];
    if(group.cards.get(card)===model)continue;
    group.cards.set(card,model);
    card.dispatchEvent(new Event(noticeLocaleChanged,{bubbles:true,composed:true}));
   }
   // Store subscribers may run before React's scheduled commit.
   if(--group.frames>0)schedule(group);
  });
 }
 function watch(card:Element){
  if(owners.has(card))return true;
  if(!live(card))return false;
  const model=notificationOf(card),store=model&&notificationStoreOf(card);
  if(!store)return false;
  let group=groups.get(store);
  if(!group){
   const observed:Group={cards:new Map(),rows:store.getState().notifications?.notifications,frames:0,frame:0,unsubscribe:()=>{}};
   observed.unsubscribe=store.subscribe(()=>{
    const rows=store.getState().notifications?.notifications;
    if(rows===observed.rows)return;
    observed.rows=rows;
    observed.frames=2;
    schedule(observed);
   });
   groups.set(store,group=observed);
  }
  group.cards.set(card,model);owners.set(card,group);
  return true;
 }
 function reset(){for(const [store,group] of groups)drop(store,group)}
 return {watch,prune,reset};
}
