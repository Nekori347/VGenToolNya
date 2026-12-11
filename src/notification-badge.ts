import {hostFiber} from './locale/react-source';
type Snapshot={activeCategory:string;hasUnread:boolean;notifications:unknown[];requestMoreNotifications?:boolean};
type Store={getState():{notifications?:Snapshot};subscribe(listener:()=>void):()=>void};
type Filters={enabled:boolean;likes:boolean;follows:boolean};
const launcher='.notificationButtonContainer,.notificationIconContainer,[aria-label="Notifications"]';
const badge='.notificationButtonContainer > .notificationDot,[aria-label="Notifications"] .notificationDot,[aria-label="Notifications"] .largeNotificationDot';
const marker='data-nya-folded-notice-badge';
const folded=(activity:unknown,c:Filters)=>activity===76&&c.likes||activity===107&&c.follows;
/** The native bell derives the boolean from its notification store, not from rendered rows. */
export function shouldSuppressNotificationBadge(s:Snapshot|undefined,c:Filters){
 if(!c.enabled||!(c.likes||c.follows)||s?.activeCategory!=='All'||s.hasUnread!==true||s.requestMoreNotifications===true||!Array.isArray(s.notifications))return false;
 let unread=0;
 for(const item of s.notifications){
  const n=item as {isUnread?:unknown;activityCode?:unknown;batchedNotifications?:unknown[]};
  if(n?.isUnread!==true&&n?.isUnread!==false)return false;
  if(!n.isUnread)continue;
  if(!folded(n.activityCode,c))return false;
  if(Array.isArray(n.batchedNotifications)&&n.batchedNotifications.some(x=>x&&typeof x==='object'&&('activityCode' in x&&!folded(x.activityCode,c))))return false;
  unread++;
 }
 return unread>0;
}
export function notificationStoreOf(element:Element):Store|undefined{
 const found=(candidate: any):candidate is Store=>{
  if(!candidate||typeof candidate.getState!=='function'||typeof candidate.subscribe!=='function')return false;
  try{const s=candidate.getState()?.notifications;return typeof s?.hasUnread==='boolean'&&Array.isArray(s.notifications)&&typeof s.activeCategory==='string'}catch{return false}
 };
 for(let f=hostFiber(element),i=0;f&&i<80;f=f.return,i++){
  const props=f.memoizedProps;
  for(const store of [props?.store,props?.value?.store])if(found(store))return store;
  for(let c=f.dependencies?.firstContext,j=0;c&&j<60;c=c.next,j++)if(found(c.memoizedValue?.store))return c.memoizedValue.store;
 }
}
export function createNotificationBadge(document:Document){
 let filters:Filters,store:Store|undefined,unsubscribe:(()=>void)|undefined;
 let observer:MutationObserver|undefined,style:HTMLStyleElement|undefined,queued=false;
 let filtered:unknown[]|undefined;
 function mark(hide:boolean){
  for(const old of document.querySelectorAll('['+marker+']'))if(!hide||!old.matches(badge))old.removeAttribute(marker);
  if(hide)for(const e of document.querySelectorAll(badge))e.toggleAttribute(marker,true);
 }
 function scan(){
  queued=false;
  if(!filters?.enabled||!(filters.likes||filters.follows))return;
  let candidate:Store|undefined;
  for(const e of document.querySelectorAll(launcher)){candidate=notificationStoreOf(e);if(candidate)break}
  if(candidate!==store){
   unsubscribe?.();store=candidate;filtered=undefined;unsubscribe=store?.subscribe(update);
  }
  update();
 }
 function update(){
  try{
   const snapshot=store?.getState().notifications;
   if(snapshot?.activeCategory!=='All')filtered=snapshot?.notifications;
   // Resetting All on drawer close happens before a new list arrives.
   mark(snapshot?.notifications!==filtered&&shouldSuppressNotificationBadge(snapshot,filters));
  }catch{mark(false)}
 }
 function schedule(){if(!queued){queued=true;queueMicrotask(scan)}}
 function configure(next:Filters){
  filters=next;
  if(!next.enabled||!(next.likes||next.follows)){observer?.disconnect();observer=undefined;unsubscribe?.();unsubscribe=undefined;store=undefined;filtered=undefined;style?.remove();style=undefined;mark(false);return}
  if(!style){style=document.createElement('style');style.dataset.nya='';style.textContent='['+marker+']{display:none!important}';(document.head??document.documentElement)?.append(style)}
  if(!observer){observer=new MutationObserver(rs=>{
   if(rs.some(r=>[...r.addedNodes,...r.removedNodes].some(n=>n instanceof Element&&(n.matches(launcher+','+badge)||n.querySelector(launcher+','+badge)))))schedule();
  });observer.observe(document,{childList:true,subtree:true})}
  scan();
 }
 return {configure};
}
