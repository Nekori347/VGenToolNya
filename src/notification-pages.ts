import {chunkFactoryCode,chunkImportBinding,findUniqueChunkModule,replaceChunkModuleFactory,type ChunkModuleSlot} from './site-chunk-modules';
import {notificationStoreOf} from './notification-badge';

type Note={notificationID:string;created:string;isUnread:boolean;[key:string]:any};
type Store={getState:()=>any;subscribe:(fn:()=>void)=>()=>void;dispatch:(a:any)=>any};
type Snapshot={rows:Note[];cursor:string|null;end:boolean};
type Slot='head'|'tail';
type Failure={slot:Slot;cursor:string|null;attempt:number;retryAt:number};
type View={current:Snapshot;older?:Snapshot;at:number;revision?:number;head?:Promise<void>;tail?:Promise<void>;failure?:Failure;recover?:boolean};
export type NoticeViewState={stage:'head'|'tail'|'retrying'|'failed'|'empty'|'end'|'ready';cursor:string|null;rows:number};
const retryDelays=[700,1700];
const cats:Record<string,string>={All:'ALL',Commissions:'ARTIST',Shop:'SHOP','My Requests':'MY_REQUESTS','My Orders':'MY_ORDERS',Updates:'UPDATES',Characters:'CHARACTERS',Challenges:'CHALLENGES'};
const life=60000;
const empty=():Snapshot=>({rows:[],cursor:null,end:false});
const readKey=(n:Note)=>n.notificationID+'|'+n.created;
const action=(type:string,values={})=>({type:'NOTIFICATIONS/'+type,...values});
const validRows=(rows:unknown):rows is Note[]=>Array.isArray(rows)&&rows.every(n=>typeof n?.notificationID==='string'&&typeof n.created==='string'&&Number.isFinite(Date.parse(n.created))&&typeof n.isUnread==='boolean');
const sameIDs=(a:Note[],b:Note[])=>a.length===b.length&&a.every((r,i)=>r.notificationID===b[i].notificationID);
const overlap=(a:Note[],b:Note[])=>{const ids=new Set(b.map(n=>n.notificationID));return a.some(n=>ids.has(n.notificationID))};
const merge=(preferred:Note[],retained:Note[])=>{
 const ids=new Set<string>();
 return [...preferred,...retained].filter(n=>{if(ids.has(n.notificationID))return false;ids.add(n.notificationID);return true})
  .sort((a,b)=>Date.parse(b.created)-Date.parse(a.created));
};
const presented=(v:View)=>v.older?merge(v.current.rows,v.older.rows):v.current.rows;

// A visible row can belong to an already-loaded older range. Only a completed native page
// advances its own cursor; live notifications alone do not prove there is no gap.
function extend(range:Snapshot,batch:Note[],requestCursor:string|null):Snapshot{
 if(!batch.length)return {...range,end:true};
 const cursor=batch.at(-1).created;
 return {rows:merge(range.rows,batch),cursor:Date.parse(cursor)<Date.parse(requestCursor)?cursor:range.cursor,end:false};
}
function join(v:View,batch:Note[],requestCursor:string|null){
 const {current,older}=v;
 if(requestCursor){
  if(requestCursor!==current.cursor){
   if(older?.cursor===requestCursor)v.older=extend(older,batch,requestCursor);
   return;
  }
  v.current=extend(current,batch,requestCursor);
 }else if(!batch.length){
  if(!current.rows.length)v.current={...empty(),end:true};
  return;
 }else if(overlap(batch,current.rows)){
  const next=batch.at(-1).created;
  const extendsPast=Date.parse(next)<Date.parse(current.cursor);
  v.current={rows:merge(batch,current.rows),cursor:extendsPast?next:current.cursor,end:extendsPast?false:current.end};
 }else if(current.rows.length&&Date.parse(batch[0].created)<Date.parse(current.rows[0].created)){
  // An older head response can land after a live prepend while the request was in flight.
  const cursor=batch.at(-1).created,keepOlder=older&&Date.parse(older.cursor)<=Date.parse(cursor);
  v.older={rows:merge(batch,older?.rows??[]),cursor:keepOlder?older.cursor:cursor,end:keepOlder?older.end:false};
 }else{
  if(current.rows.length)v.older={rows:presented(v),cursor:(older??current).cursor,end:(older??current).end};
  v.current={rows:merge(batch,[]),cursor:batch.at(-1).created,end:false};
 }
 const cached=v.older;
 if(cached&&overlap(v.current.rows,cached.rows)){
  const recent=v.current,keepCached=Date.parse(cached.cursor)<=Date.parse(recent.cursor);
  v.current={rows:merge(recent.rows,cached.rows),cursor:keepCached?cached.cursor:recent.cursor,end:keepCached?cached.end:recent.end};
  v.older=undefined;
 }
}
export function createNotificationPages(getStore:(dispatch?:Function)=>Store|undefined,now=Date.now){
 let enabled=false,bypass=false,store:Store,visible:Store,account='',sub:()=>void,generation=0,shown='',last:Note[],painting=false;
 type Reader={original:Function;transport:Function;dispatch:Function};
 let preserveFirstNative=false,lastHead:Reader, retryTimer:ReturnType<typeof setTimeout>,repairQueued=false;
 const listeners=new Set<()=>void>();
 const changed=()=>{for(const fn of listeners)fn()};
 const stopRetry=()=>{clearTimeout(retryTimer);retryTimer=undefined};
 function status(s:Store):NoticeViewState|undefined{
  if(!enabled||!s||s!==store||!lastHead||bypass)return;
  const v=views.get(s.getState().notifications?.activeCategory);
  if(!v)return;
  const rows=presented(v).length;
  const stage=v.failure?(v.failure.attempt<=retryDelays.length?'retrying':'failed'):
   v.tail?'tail':v.head&&!rows?'head':!v.at?'head':!rows?'empty':v.current.end?'end':'ready';
  return {stage,cursor:v.current.cursor,rows};
 }
 function ask(s:Store,append=false,forceHead=false,again=false){
  const reader=lastHead;
  if(!reader||s!==store||!s.getState()?.session?.userID)return;
  return invoke(reader.original,reader.transport,[{dispatch:reader.dispatch,notificationsState:s.getState().notifications,shouldAppend:append,keepBadge:append,forceHead,again}]);
 }
 function arm(){
  stopRetry();
  const s=visible;
  if(!s||s!==store||!enabled)return;
  const cat=s.getState().notifications?.activeCategory,v=views.get(cat),failure=v?.failure;
  if(!failure||failure.attempt>retryDelays.length||v.head||v.tail)return;
  retryTimer=setTimeout(()=>{
   retryTimer=undefined;
   if(visible===s&&s===store&&s.getState()?.notifications?.activeCategory===cat&&v.failure===failure)ask(s,failure.slot==='tail',false,true);
  },Math.max(0,failure.retryAt-now()));
 }
 function retry(s:Store){
  if(!s||s!==store||!lastHead||s!==visible)return;
  const v=views.get(s.getState().notifications?.activeCategory);
  if(!v?.failure||v.head||v.tail)return;
  const append=v.failure.slot==='tail';
  v.failure=undefined;stopRetry();return ask(s,append,!append);
 }
 function online(){
  if(!enabled||!visible||visible!==store||!lastHead)return;
  const v=views.get(store.getState().notifications?.activeCategory);
  if(v?.head||v?.tail){v.recover=true;return}
  if(v?.failure)retry(store);else ask(store,false,true);
 }
 type ObservedHead={account?:string;category:string;ready:boolean;rows?:Note[]};
 const readers=new WeakMap<Function,Reader>(),bootstrap=new WeakMap<Function,Map<string,ObservedHead>>();
 const views=new Map<string,View>(),read=new Set<string>();
 function clear(){stopRetry();lastHead=undefined;preserveFirstNative=false;bypass=false;generation++;views.clear();read.clear();shown='';last=null;account='';changed()}
 function paint(s:Store,v:View,preserveBadge=false,before?:Note[]){
  const dispatch=s.dispatch,state=()=>s.getState().notifications;
  const current=state(),badge=current.hasUnread;
  const items=presented(v).map(n=>n.isUnread&&read.has(readKey(n))?{...n,isUnread:false}:n);
  const indexes=before&&new Map(items.map((n,i)=>[n.notificationID,i]));
  const reindex=(i:number)=>i>0&&before[i]?(indexes.get(before[i].notificationID)??0):i;
  painting=true;
  try{
   if(current.notifications.length!==items.length||items.some((n,i)=>n!==current.notifications[i]))dispatch(action('POPULATE',{notifications:items}));
   if(preserveBadge&&state().hasUnread!==badge)dispatch(action('HAS-UNREAD',{hasUnread:badge}));
   if(current.creationCutoffDate!==v.current.cursor)dispatch(action('UPDATE-CUT-OFF-DATE',{creationCutoffDate:v.current.cursor}));
   if(current.noMoreNotifications!==v.current.end)dispatch(action('NO-MORE-NOTIFICATIONS',{noMoreNotifications:v.current.end}));
   if(indexes){
    const readIndex=reindex(current.lastReadNotification),visibleIndex=reindex(current.lastVisibleNotification);
    if(readIndex!==current.lastReadNotification)dispatch(action('LAST-READ-NOTIFICATION',{lastReadNotification:readIndex}));
    if(visibleIndex!==current.lastVisibleNotification)dispatch(action('LAST-VISIBLE-NOTIFICATION',{lastVisibleNotification:visibleIndex}));
   }
  }finally{painting=false}
 }
 function nativeInvoke(reader:Reader,input:any,s:Store,args:any[]){
  const category=input.notificationsState.activeCategory,who=s?.getState()?.session?.userID;
  let entries=bootstrap.get(reader.dispatch);if(!entries){entries=new Map();bootstrap.set(reader.dispatch,entries)}
  const entry={account:typeof who==='string'?who:undefined,category,ready:false,rows:undefined as Note[]|undefined};
  if(!input.shouldAppend)entries.set(category,entry);
  const obsolete=()=>{
   const matched=store?.dispatch===reader.dispatch?store:getStore(reader.dispatch),root=matched?.dispatch===reader.dispatch&&matched.getState();
   if(!enabled||!root)return false;
   if(root.notifications?.activeCategory!==category||entry.account&&root.session?.userID!==entry.account||!input.shouldAppend&&entries.get(category)!==entry)return true;
   // An unobserved native head may finish after the visible controller has its
   // own verified request. Don't let the old result replace that loaded range.
   const controlled=shown===category&&store===matched?views.get(category):undefined;
   return !input.shouldAppend&&!entry.ready&&!!(controlled?.at||controlled?.head);
  };
  const emit=(a:any)=>{
   const type=a?.type;
   // These actions populate a single shared native Redux list, not separate category lists.
   if(/^NOTIFICATIONS\/(?:POPULATE|APPEND|UPDATE-CUT-OFF-DATE|NO-MORE-NOTIFICATIONS|REQUEST-MORE-NOTIFICATIONS)$/.test(type)&&obsolete())return a;
   if(!input.shouldAppend&&type==='NOTIFICATIONS/POPULATE'){
    entry.rows=a.notifications;entry.ready=true;
   }
   return reader.dispatch(a);
  };
  const scrollToTop=typeof input.scrollToTop==='function'?()=>{if(!obsolete())input.scrollToTop()}:undefined;
  return reader.original({...input,dispatch:emit,scrollToTop},...args.slice(1));
 }
 function adoptBootstrap(s:Store){
  const root=s.getState(),state=root?.notifications,entries=bootstrap.get(s.dispatch),entry=entries?.get(state?.activeCategory);
  if(!enabled||!entry||!entry.account||root?.session?.userID!==entry.account||shown&&shown!==entry.category)return;
  const rows=state.notifications;
  // The real reducer stores the exact array delivered by this observed request.
  // Wait for its paired native cursor action before adopting that page.
  if(!entry.ready||rows!==entry.rows||!validRows(rows)||!rows.length||state.creationCutoffDate!==rows.at(-1).created)return;
  entries.delete(entry.category);if(views.get(entry.category)?.at)return;
  views.set(entry.category,{current:{rows:merge(rows,[]),cursor:state.creationCutoffDate,end:!!state.noMoreNotifications},at:now()});
  shown=entry.category;lastHead=readers.get(s.dispatch);preserveFirstNative=false;changed();
 }
 function attachBootstrap(s:Store){
  if(!s?.getState()?.session?.userID||!readers.has(s.dispatch))return;
  if(s!==store)bind(s);
  lastHead??=readers.get(s.dispatch);
  adoptBootstrap(s);
 }
 function track(){
  const root=store?.getState(),user=root?.session?.userID;
  if(user!==account){
   const prior=account,hadView=views.has(shown);
   clear();account=typeof user==='string'?user:'';
   if(prior&&hadView&&root?.notifications?.notifications?.length&&store)paint(store,{current:empty(),at:0},true);
  }
  if(account&&!painting)adoptBootstrap(store);
  const state=root?.notifications,rows=state?.notifications,category=state?.activeCategory;
  if(!enabled||!account||!Array.isArray(rows)||!Object.hasOwn(cats,category))return;
  const s=store,present=visible===s&&!bypass;
  if(present&&lastHead&&shown!==category){
   const epoch=generation;
   queueMicrotask(()=>{if(enabled&&visible===s&&generation===epoch&&shown!==category&&s.getState().notifications.activeCategory===category)ask(s)});
   return;
  }
  const isNew=rows!==last;last=rows;
  if(isNew)for(const n of rows)if(n?.isUnread===false&&n.notificationID)read.add(readKey(n));
  const v=views.get(category);
  if(painting||bypass||shown!==category||!v?.at||repairQueued)return;
  const before=presented(v),known=new Set(before.map(n=>n.notificationID));
  // Native prefetch, CLEAR and category effects share one Redux slice; treat it
  // as rendering transport, not the authority for a loaded query's history.
  const latest=isNew&&validRows(rows)&&rows.some(n=>!known.has(n.notificationID)&&(!before.length||Date.parse(n.created)>=Date.parse(before[0].created)));
  const needs=latest||present&&(!sameIDs(rows,before)||state.creationCutoffDate!==v.current.cursor||state.noMoreNotifications!==v.current.end);
  if(!needs)return;
  repairQueued=true;const epoch=generation;
  queueMicrotask(()=>{
   repairQueued=false;
   const current=s.getState().notifications;
   if(!enabled||bypass||generation!==epoch||s!==store||shown!==category||current.activeCategory!==category)return;
   if(latest&&current.notifications===rows){
    join(v,rows,null);v.revision=(v.revision??0)+1;v.at=now();
   }
   if((visible===s||latest)&&(!sameIDs(current.notifications,presented(v))||current.creationCutoffDate!==v.current.cursor||current.noMoreNotifications!==v.current.end))paint(s,v,true,before);
   changed();
  });
 }
 function bind(s:Store){
  if(s===store)return;
  const who=s.getState()?.session?.userID,same=who&&who===account;
  const first=!store;sub?.();
  if(same){
   stopRetry();generation++;shown='';last=null;lastHead=undefined;preserveFirstNative=false;
   for(const v of views.values()){v.head=undefined;v.tail=undefined;v.recover=undefined}
  }else clear();
  store=s;track();preserveFirstNative=first&&!!account&&!shown;
  sub=s.subscribe(track);
 }
 function configure(value:boolean){enabled=value;if(!value){sub?.();sub=undefined;store=undefined;visible=undefined;clear()}}
 function invalidateAfterMarkAll(dispatch:Function){
  if(!enabled||store?.dispatch!==dispatch||store?.getState()?.session?.userID!==account)return;
  generation++;stopRetry();
  // Native mark-all owns the write. Keep loaded history/cursors, including
  // other categories, but do not show pre-mark snapshots as unread again.
  for(const v of views.values()){
   for(const row of presented(v))read.add(readKey(row));
   v.head=undefined;v.tail=undefined;v.failure=undefined;v.recover=undefined;
  }
  changed();
 }
 function invoke(original:Function,transport:Function,args:any[]){
  const input=args[0],category=input?.notificationsState?.activeCategory;
  if(!Object.hasOwn(cats,category)||typeof input?.dispatch!=='function')return original(...args);
  const reader={original,transport,dispatch:input.dispatch};readers.set(input.dispatch,reader);
  const found=getStore(input.dispatch),s=found?.dispatch===input.dispatch?found:undefined,root=s?.getState();
  if(!enabled||!root?.session?.userID)return nativeInvoke(reader,input,s,args);
  bind(s);track();
  if(!account||bypass)return nativeInvoke(reader,input,s,args);
  const state=()=>s.getState().notifications,dispatch=input.dispatch;
  const emit=(type:string,fields={})=>dispatch(action(type,fields));
  // An effect rendered for an earlier selection must not reset or query the active category.
  if(state().activeCategory!==category)return;
  const append=!!input.shouldAppend;
  // This tab can already have a native page (including its pagination cursor) before
  // preferences/React auth become available. Never reinterpret it as an empty cache.
  if(!shown&&append&&preserveFirstNative){const result=nativeInvoke(reader,input,s,args);if(!state().creationCutoffDate||state().noMoreNotifications)clearBusy();return result}
  if(!append)lastHead={original,transport,dispatch:input.dispatch};
  let v=views.get(category);if(!v){v={current:empty(),at:0};views.set(category,v)}
  const epoch=generation,who=account;
  const valid=()=>enabled&&store===s&&generation===epoch&&s.getState()?.session?.userID===who;
  const active=()=>valid()&&state().activeCategory===category;
  const resetVisibility=()=>{if(state().lastReadNotification)emit('LAST-READ-NOTIFICATION',{lastReadNotification:0});if(state().lastVisibleNotification)emit('LAST-VISIBLE-NOTIFICATION',{lastVisibleNotification:0})};
  function clearBusy(){if(state().requestMoreNotifications)emit('REQUEST-MORE-NOTIFICATIONS',{requestMoreNotifications:false})}
  const switched=shown!==category;
  if(switched){
   const keepNative=!shown&&preserveFirstNative&&state()===input.notificationsState&&state().notifications?.length;
   shown=category;preserveFirstNative=false;stopRetry();
   // On first acquisition the real native store owns its displayed rows. Leave them
   // in place during a request/failure, without adopting them as a category snapshot.
   if(!keepNative){resetVisibility();paint(s,v,true)}clearBusy();changed();arm();
   // Offset requests from the category we just left never apply to the new list.
   if(append)return;
  }
  if(append&&(!v.at||!v.current.cursor||v.current.end||v.head)){clearBusy();return}
  if(!append&&!input.forceHead&&!input.again&&v.at&&v.current.rows.length>0&&now()-v.at<life){
   // Native close/reopen resets its cursor even when the category name stays "All".
   if(!switched&&(state().creationCutoffDate!==v.current.cursor||state().noMoreNotifications!==v.current.end||!state().notifications?.length)){resetVisibility();paint(s,v,true)}
   return;
  }
  if(v.head||v.tail)return;
  const slot:Slot=append?'tail':'head',cursor=append?v.current.cursor:null;
  if(append&&v.failure&&!input.again){if(v.failure.slot!=='tail'||v.failure.attempt>retryDelays.length||now()<v.failure.retryAt){clearBusy();return}}
  const previous=v.failure?.slot===slot&&v.failure.cursor===cursor?v.failure:undefined;
  const revision=v.revision;
  const path='/user/notifications/latest?'+(append?'offsetDate='+encodeURIComponent(cursor)+'&':'')+'notificationCategory='+cats[category];
  const stale=!!v.at;
  const job=Promise.resolve().then(async()=>{
   if(!valid())return;
   const res=await transport(path),rows=res?.body;
   if(!valid())return;
   if(res?.status!==200||!Array.isArray(rows))throw Error('Notification request failed');
   if(!validRows(rows)){
    // Unknown row contract: render the genuine response through the then-current native
    // actions and stop caching this account rather than dropping or reshaping its data.
    if(active()){emit(append?'APPEND':'POPULATE',{notifications:rows});if(rows.length)emit('UPDATE-CUT-OFF-DATE',{creationCutoffDate:rows.at(-1).created});else emit('NO-MORE-NOTIFICATIONS',{noMoreNotifications:true});if(!append)input.scrollToTop?.();clearBusy()}
    bypass=true;return;
   }
   if(append&&rows.length&&!(Date.parse(rows.at(-1).created)<Date.parse(cursor)))throw Error('Notification cursor did not advance');
   const before=presented(v);
   // Only an overlapping, uncontended head proves the absence of a row
   // within the interval the server actually returned. Empty/older heads
   // and history outside that interval are never evidence of deletion.
   if(!append&&rows.length&&revision===v.revision&&overlap(rows,v.current.rows)){
    const newest=Date.parse(rows[0].created),oldest=Date.parse(rows.at(-1).created),ids=new Set(rows.map(row=>row.notificationID));
    const missing=new Set(v.current.rows.filter(row=>Date.parse(row.created)<=newest&&Date.parse(row.created)>oldest&&!ids.has(row.notificationID)).map(row=>row.notificationID));
    if(missing.size)for(const [key,entry]of views)if(key===category||category==='All')for(const range of [entry.current,entry.older])if(range)range.rows=range.rows.filter(row=>!missing.has(row.notificationID));
   }
   join(v,rows,cursor);if(!append)v.at=now();v.failure=undefined;
   if(!active())return;
   paint(s,v,!!input.keepBadge,before);if(!append&&!stale)input.scrollToTop?.();
  }).catch(()=>{
   if(!valid())return;
   const attempt=(previous?.attempt??0)+1;
   v.failure={slot,cursor,attempt,retryAt:now()+(retryDelays[attempt-1]??0)};
  }).finally(()=>{
   if(v[slot]!==job)return;
   v[slot]=undefined;if(!valid())return;
   if(active())clearBusy();
   changed();arm();
   if(v.recover&&visible===s&&active()){v.recover=false;online()}
  });
  v[slot]=job;changed();
 }
 function opened(s:Store){
  if(!enabled||!s)return;
  attachBootstrap(s);visible=s;
  if(s!==store||!lastHead||!account||s.getState()?.session?.userID!==account||bypass)return;
  const state=s.getState().notifications,v=views.get(state?.activeCategory);
  if(v?.at&&shown===state.activeCategory){
   if(!sameIDs(state.notifications,presented(v))||state.creationCutoffDate!==v.current.cursor||state.noMoreNotifications!==v.current.end)paint(s,v,true);
   if(now()-v.at<life||v.failure){changed();arm();return}
  }
  ask(s);arm();
 }
 function closed(s:Store){if(visible===s){visible=undefined;stopRetry()}}
 function fill(s:Store,frontier:string){
  if(!enabled||!s)return false;
  attachBootstrap(s);
  if(s!==store||!lastHead||bypass||s.getState()?.session?.userID!==account)return false;
  const state=s.getState().notifications,category=state?.activeCategory,v=views.get(category);
  if(shown!==category||!v?.at||v.head||v.tail||state.requestMoreNotifications||state.noMoreNotifications||
    !frontier||state.creationCutoffDate!==frontier||v.current.cursor!==frontier||
    v.failure&&(v.failure.slot!=='tail'||v.failure.attempt>retryDelays.length||v.failure.retryAt>now()))return false;
  ask(s,true);
  return !!v.tail;
 }
 return {configure,invoke,invalidateAfterMarkAll,opened,closed,fill,status,retry,online,watch(fn:()=>void){listeners.add(fn);return()=>listeners.delete(fn)}};

}
let previousStore:Store;
function resolve(dispatch?:Function){
 for(const e of document.querySelectorAll('[class*="NotificationList__Container"],.vg__sc-603deb59-0,[class*="NotificationNavMenu__Container"],.vg__sc-6c541724-1,.notificationButtonContainer,.notificationIconContainer,[aria-label="Notifications"],header a')){const found=notificationStoreOf(e) as Store;if(found&&(!dispatch||found.dispatch===dispatch))return found}
 return !dispatch||previousStore?.dispatch===dispatch?previousStore:undefined;
}
const pages=createNotificationPages(dispatch=>{const found=resolve(dispatch);if(found)previousStore=found;return found});
export const configureNoticePages=(enabled:boolean)=>{pages.configure(enabled);if(!enabled)previousStore=undefined};
export const noticeStoreFor=(element:HTMLElement)=>notificationStoreOf(element) as Store;
export const noticePanelOpened=(element:HTMLElement)=>pages.opened(noticeStoreFor(element));
export const noticePanelClosed=(element:HTMLElement)=>pages.closed(noticeStoreFor(element));
export const fillNoticePanel=(element:HTMLElement,cursor:string)=>pages.fill(noticeStoreFor(element),cursor);
export const noticePanelState=(element:HTMLElement)=>pages.status(noticeStoreFor(element));
export const retryNoticePanel=(element:HTMLElement)=>pages.retry(noticeStoreFor(element));
export const watchNoticePages=pages.watch;
export const reconnectNoticePages=pages.online;
const wrapped=new WeakMap<Function,Map<string,Function>>();
const nativeMatches=(ids:readonly number[],id?:number)=>id===undefined||ids.includes(id);
const fExport=(ex:any)=>Array.isArray(ex)&&ex.length===3&&ex[0]==='f'&&ex[1]===0&&typeof ex[2]==='function';
function wrapFactory(entry:unknown[],slot:ChunkModuleSlot,kind:string,make:()=>Function){
 let hooks=wrapped.get(slot.factory);
 if(!hooks){hooks=new Map();wrapped.set(slot.factory,hooks)}
 const identity=kind+':'+slot.ids.join(',');
 let hook=hooks.get(identity);
 if(!hook){hook=make();hooks.set(identity,hook)}
 return replaceChunkModuleFactory(entry,slot,hook);
}
// Only observe VGen's own committed mark-all request. Never send a write here.
function observeMarkAll(entry:unknown[]){
 const slot=findUniqueChunkModule(entry,({factory})=>{
  const src=chunkFactoryCode(factory);
  return ['/user/notifications/unread','shouldMarkAllAsRead','notificationsToMarkAsRead','PATCH'].every(s=>src.includes(s));
 });
 if(!slot)return entry;
 const {factory,ids}=slot;
 return wrapFactory(entry,slot,'mark-all',()=>function(this:any,context:any,...rest:any[]){
  return factory.call(this,new Proxy(context,{get(base,key){
   if(key==='s')return(ex:any[],id?:number)=>{
    if(!nativeMatches(ids,id)||!fExport(ex))return base.s(ex,id);
    const orig=ex[2];
    return base.s(['f',0,function(this:any,...args:any[]){
     const request=args[0],store=previousStore,account=store?.getState()?.session?.userID;
     const res=orig.apply(this,args);
     if(account&&request?.shouldMarkAllAsRead===true&&request.dispatch===store?.dispatch)res?.then?.(()=>{
      if(previousStore===store&&store.getState()?.session?.userID===account)pages.invalidateAfterMarkAll(request.dispatch);
     },()=>{});
     return res;
    }],id);
   };
   const value=Reflect.get(base,key);return typeof value==='function'?value.bind(base):value;
  }}),...rest);
 });
}
function noticeReadImport(factory:Function){
 const src=chunkFactoryCode(factory);
 if(!['offsetDate=','notificationCategory=','creationCutoffDate','shouldAppend'].every(k=>src.includes(k))||
  !Object.entries(cats).every(([k,v])=>src.includes(k)&&(src.includes('"'+v+'"')||src.includes("'"+v+"'"))))return;
 const input=/\b(let|const|var)\s+([\w$]+)\s*=\s*["']\/user\/notifications\/latest["']/.exec(src)?.[2];
 if(!input)return;
 const call=new RegExp('\\(\\s*0\\s*,\\s*([\\w$]+)\\.f\\s*\\)\\s*\\(\\s*'+input.replace(/\$/g,'\\$')+'\\s*\\)').exec(src);
 return call?chunkImportBinding(src,call[1]):undefined;
}
export function interceptNoticeChunk(entry:unknown[],_release?:string){
 const slot=findUniqueChunkModule(entry,({factory})=>noticeReadImport(factory)!==undefined);
 entry=observeMarkAll(entry);
 if(!slot)return entry;
 const {factory,ids}=slot,readImport=noticeReadImport(factory);
 return wrapFactory(entry,slot,'read',()=>function(this:any,context:any,...rest:any[]){
  let get:Function|undefined;
  return factory.call(this,new Proxy(context,{get(base,key){
   if(key==='i')return(id:number,...args:any[])=>{
    const module=base.i(id,...args);
    // Observe the already-requested import; don't try alternate module IDs.
    if(id===readImport&&typeof module?.f==='function')get=module.f;
    return module;
   };
   if(key==='s')return(ex:any[],id?:number)=>{
    if(!get||!nativeMatches(ids,id)||!fExport(ex))return base.s(ex,id);
    const orig=ex[2],transport=get;
    return base.s(['f',0,(...args:any[])=>pages.invoke(orig,transport,args)],id);
   };
   const value=Reflect.get(base,key);return typeof value==='function'?value.bind(base):value;
  }}),...rest);
 });
}
