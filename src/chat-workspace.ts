import type {Config} from './core';
import type {ChatBoundary,ChatMessage,HiddenChat} from './chat-records';
import type {ChatConnection,Conversation,ConversationSnapshot} from './conversation-preview';
import {shelfFallback,snapshotRow} from './conversation-preview';
import {createConversationLists} from './conversation-lists';
import {createDrawer} from './chat-drawer';
import {iconButton} from './chat-controls';
import {setIcon} from './icons';
import {protectOwnUI} from './locale/isolation';
import {applyUITypography,ui,uiDate} from './locale/ui-language';
import {activePack,type LocalePack} from './locale/packs';
import {rpc} from './ui';
import {chatLauncher} from './chat-launcher';
import type {NativeChatWrite,NativeChatWriteResult} from './native-chat-write';

type Snapshot={connection:ChatConnection|null;account:string;token:number;changed:ChatMessage[];opened:string[];active:string[];updates:{cid:string;boundary:ChatBoundary}[]};
type SearchHit=Omit<ChatMessage,'text'> & {snippet:string};
const t=(key:string,params={})=>ui('chat.'+key,params);
function node<K extends keyof HTMLElementTagNameMap>(tag:K,parent:ParentNode,classname='') {
 const item=document.createElement(tag);
 item.className=classname;parent.append(item);
 return item;
}
function uiRoot<T extends HTMLElement>(item:T):T {item.dataset.nya='';applyUITypography(item);return protectOwnUI(item)}
function action(parent:ParentNode,label:string,run:()=>unknown) {
 const button=node('button',parent);button.type='button';button.textContent=label;
 button.onclick=event=>{event.stopPropagation();void run()};return button;
}
export function createChatWorkspace(config:()=>Config,bridge:(op:string,args?:any)=>Promise<any>,read:{active:()=>boolean;toggle:()=>Promise<void>},fallback:(trigger:HTMLElement)=>void) {
 let account='',session=-1,disposed=false,scheduled=0,refreshing=false,rerun=false,dirty=true;
 let hidden=new Map<string,HiddenChat>();
 let activeChats=new Set<string>();
 let drawerView:ReturnType<typeof createDrawer>;
 let drawerSearch:ReturnType<typeof createSearch>;
 let drawerTrigger:HTMLElement, drawerAccount='';
 let drawerPack:LocalePack;
 const drawerRows=new Map<string,Conversation>();
 // One receipt per conversation’s current preview. Durable history lives in chat storage.
 const drawerCached=new Map<string,Pick<ChatMessage,'id'|'revision'|'text'>>();
 let retry:Snapshot;let refreshWait:Promise<void>|undefined;

 const panels=new Map<HTMLElement,ReturnType<typeof createSessionSearch>>();
 const call=(action:string,data:object={})=>rpc('chat-storage',{account,action,...data});
 function invalidate(action:string) {
  if(action==='membership'){if(connection&&config().chatListEnhanced)lists.invalidateMembership(drawerView?.activeList());return}
  if(action==='messages')retry=undefined;
  dirty=true;schedule();
  for(const panel of panels.values())panel.update();
  drawerSearch?.update();
 }
 function createSearch(parent:HTMLElement){
  const root=uiRoot(node('section',parent,'nya-drawer-results'));root.hidden=true;
  const status=node('div',root,'nya-chat-search-status');status.setAttribute('role','status');
  const results=node('div',root,'nya-chat-search-results');
  let value='',serial=0,timer=0;
  async function locate(hit:SearchHit){
   status.textContent=t('locating');
   try{
    if(!await bridge('chat-locate',{value:hit}))throw Error();
   }catch{status.textContent=t('locateFailed')}
  }
  async function search(){
   const request=++serial,owner=account;
   root.hidden=!config().chatMessageSearch||!value.trim();
   if(root.hidden||!account){results.replaceChildren();status.textContent=t('localScope');return}
   try{
    const found:SearchHit[]=await call('search',{query:value});
    if(request!==serial||owner!==account||!root.isConnected||root.hidden)return;
    results.replaceChildren();
    status.textContent=t(found.length?'localScope':'noResults');
    for(const hit of found){
     const control=action(results,hit.snippet,()=>locate(hit));
     const label=node('small',control);
     label.textContent=[hit.conversation,hit.sender,uiDate(hit.time)].filter(Boolean).join(' · ');
     control.prepend(label);
    }
   }catch{if(request===serial&&owner===account)status.textContent=t('storageFailed')}
  }
  function input(text:string){value=text;serial++;clearTimeout(timer);timer=window.setTimeout(search,120)}
  return {root,input,update:()=>void search(),dispose(){clearTimeout(timer);serial++;root.remove()}};
 }
 function createSessionSearch(header:HTMLElement,cid:string,commands:HTMLElement){
  const field=uiRoot(node('div',header,'nya-session-search'));
  header.insertBefore(field,commands);
  const glyph=node('span',field,'nya-session-search-icon');
  setIcon(glyph,'search','');glyph.setAttribute('aria-hidden','true');
  const input=node('input',field);input.type='search';input.autocomplete='off';input.maxLength=300;
  const status=node('span',field,'nya-session-search-count');status.setAttribute('role','status');status.hidden=true;
  const ownerAtMount=account;
  let hits:string[]=[],index=-1,timer=0,revision=0,location=0,disposed=false,resolved='';
  let pending=Promise.resolve();
  const display=(text:string)=>{status.textContent=text;status.hidden=!text};
  const labels=()=>{
   input.placeholder=t('searchConversation');input.setAttribute('aria-label',input.placeholder);
   for(const [button,label] of [[previous,'previousMatch'],[next,'nextMatch'],[clearButton,'clearSearch']] as const){
    button.title=t(label);button.setAttribute('aria-label',button.title);
   }
  };
  function resetMarker(){
   location++;
   if(ownerAtMount)void bridge('chat-unhighlight',{value:{account:ownerAtMount,cid}}).catch(()=>{});
  }
  function locate(target:number){
   if(!hits.length)return;
   index=(target+hits.length)%hits.length;
   status.removeAttribute('title');
   display(t('matchCount',{current:index+1,total:hits.length}));
   const token=++location, owner=account, id=hits[index], query=resolved;
   pending=pending.then(async()=>{
    if(disposed||token!==location||owner!==account)return;
    try{
     const ok=await bridge('chat-locate',{value:{account:owner,cid,id,query,open:false}});
     if(!ok&&token===location){status.title=t('locateFailed');display(t('locateFailed'))}
    }catch{if(token===location)display(t('locateFailed'))}
   });
  }
  const previous=iconButton(field,'chevron-up','',()=>locate(index-1));
  const next=iconButton(field,'collapse','',()=>locate(index+1));
  const clearButton=iconButton(field,'close','',()=>{input.value='';changed();input.focus()});
  labels();
  function controls(){
   previous.hidden=next.hidden=!hits.length;
   clearButton.hidden=!input.value;
  }
  controls();
  async function search(){
   const value=input.value.trim(), owner=account, turn=++revision;
   if(!value||!owner||disposed)return;
   try{
    const found:string[]=await call('search',{cid,query:value,session:true});
    if(disposed||turn!==revision||owner!==account||!field.isConnected)return;
    const active=resolved===value?hits[index]:undefined;
    const oldIndex=active?found.indexOf(active):-1;
    hits=found;resolved=value;index=oldIndex;controls();
    if(!hits.length){display(t('noMatch'));return}
    if(index<0)locate(0);
    else display(t('matchCount',{current:index+1,total:hits.length}));
   }catch{if(turn===revision)display(t('storageFailed'))}
  }
  function changed(){
   clearTimeout(timer);revision++;resetMarker();
   hits=[];index=-1;resolved='';status.removeAttribute('title');display('');controls();
   if(input.value.trim())timer=window.setTimeout(search,200);
  }
  input.addEventListener('input',changed);
  field.addEventListener('keydown',event=>{
   event.stopPropagation();
   if(event.isComposing)return;
   if(event.key==='Escape'){event.preventDefault();input.value='';changed()}
   if(event.key==='Enter'&&event.target===input){event.preventDefault();locate(index+(event.shiftKey?-1:1))}
  });
  field.addEventListener('keyup',event=>{
   event.stopPropagation();
   if(event.key==='Escape'&&!event.isComposing){event.preventDefault();(event.target as HTMLElement).blur()}
  });
  field.addEventListener('keypress',event=>event.stopPropagation());
  return {cid,field,header,update(){applyUITypography(field);labels();if(input.value.trim()){clearTimeout(timer);timer=window.setTimeout(search,200)}},
   dispose(){disposed=true;revision++;clearTimeout(timer);resetMarker();field.remove()}};
 }
 let connection:ChatConnection, boot:Promise<void>;
 let reconnectTimer=0;
 let drawerWatch='';
 let cacheResolved=false;
 let prefetchIdle=0;
 const prefetchLifecycle=new AbortController();
 const lists=createConversationLists({
  async page(query,offset,present){
   const owner=connection?.account;
   const load=(part:'regular'|'pinned')=>bridge('chat-page',{value:{account:owner,filter:query.filter,query:query.query,offset,part}});
   if(offset)return load('regular');
   const first=async(part:'regular'|'pinned')=>{
    const page=await load(part);
    if(owner===connection?.account&&page?.account===owner)present(part,page.rows);
    return page;
   };
   const [pins,regular]=await Promise.all([first('pinned'),first('regular')]);
   if(!pins||!regular||owner!==connection?.account||owner!==pins.account||owner!==regular.account)return null;
   return {...regular,rows:[...pins.rows,...regular.rows]};
  },
  changed:list=>drawerView?.changed(list),
  checkpoint:async()=>{const owner=connection?.account;if(!owner)throw Error('No active chat');return rpc('chat-storage',{account:owner,action:'drawer-checkpoint'})},
  save:snapshot=>{if(connection)void rpc('chat-storage',{account:connection.account,action:'drawer-save',snapshot}).catch(()=>{})},
  records(rows){for(const row of rows){drawerRows.set(row.cid,row);if(!row.latest)drawerCached.delete(row.cid)}schedule()},
  unavailable:()=>{},
 });
 function connect(value:ChatConnection){
  if(connection?.account===value.account)return boot;
  connection=value;
  drawerAccount=value.account;
  cacheResolved=false;lists.reset(value.filters[0]);
  boot=rpc('chat-storage',{account:value.account,action:'drawer'}).then((data:{snapshot?:ConversationSnapshot;hidden:HiddenChat[]})=>{
   if(disposed||connection!==value||!config().chatListEnhanced)return;
   hidden=new Map(data.hidden.map(item=>[item.cid,item]));
   drawerView?.updateHidden(hidden);
   lists.hydrate(data.snapshot);
   const legacy=data.hidden.filter(item=>!item.row).map(item=>item.cid);
   if(legacy.length)void hydrateShelf(value.account,legacy);
  }).catch(()=>{}).then(()=>{
   if(!disposed&&connection===value&&config().chatListEnhanced){
    cacheResolved=true;
    drawerView?.connected(value);
    const queuePrefetch=()=>{
     if(disposed||connection!==value||!config().chatListEnhanced)return;
     prefetchIdle=requestIdleCallback(()=>{
      if(!disposed&&connection===value&&config().chatListEnhanced)void lists.refresh(lists.primary());
     });
    };
    if(document.readyState==='complete')queuePrefetch();
    else window.addEventListener('load',queuePrefetch,{once:true,signal:prefetchLifecycle.signal});
   }
  });
  return boot;
 }
 async function hydrateShelf(owner:string,cids:string[]){
  for(let from=0;from<cids.length;from+=15){
   const batch=cids.slice(from,from+15);
   const rows:Conversation[]=await bridge('chat-shelved',{value:{account:owner,cids:batch}}).catch(()=>[]);
   if(connection?.account!==owner)return;
   const modified=new Map(hidden);
   for(const cid of batch){
    const item=modified.get(cid), row=rows.find(value=>value.cid===cid);
    if(item&&!item.row)modified.set(cid,{...item,row:row?snapshotRow(row):shelfFallback(item,'unavailable')});
   }
   hidden=modified;drawerView?.updateHidden(hidden);
  }
 }
 function closeDrawer(focus=false){
  const trigger=drawerTrigger;
  const watch=drawerWatch;drawerWatch='';
  if(watch)void bridge('chat-drawer-release',{value:watch}).catch(()=>{});
  drawerView?.close();
  if(focus&&desktopLauncher(trigger))trigger.focus();
 }
 function desktopLauncher(trigger:HTMLElement|undefined){
  return !!trigger?.isConnected&&trigger.matches(chatLauncher)&&!trigger.closest('[class*="MobileFooter"],[class*="ChatMobileNavModal"]')&&
   trigger.checkVisibility({visibilityProperty:true})&&trigger.getClientRects().length>0;
 }
 function releaseDrawer(){
  closeDrawer();drawerView?.dispose();drawerView=undefined;drawerSearch?.dispose();drawerSearch=undefined;drawerTrigger=undefined;
 }
 function disconnect(){
  cancelIdleCallback(prefetchIdle);clearTimeout(reconnectTimer);releaseDrawer();connection=undefined;boot=undefined;cacheResolved=false;drawerAccount='';lists.reset();drawerRows.clear();drawerCached.clear();
 }
 function openDrawer(trigger:HTMLElement){
  if((trigger as HTMLButtonElement).disabled||disposed||!config().chatListEnhanced||!desktopLauncher(trigger)||document.querySelector('[class*="ChatChannelList__Container"]')?.checkVisibility())return false;
  if(drawerView?.dismissMenu())return true;
  if(drawerWatch){closeDrawer(true);return true}
  drawerTrigger=trigger;
  const watch=drawerWatch=crypto.randomUUID();
  void bridge('chat-drawer-prepare',{value:watch}).then((value:ChatConnection|null)=>{
   if(drawerWatch!==watch)return;
   if(!value||!desktopLauncher(trigger)){
    releaseDrawer();
    if(desktopLauncher(trigger))fallback(trigger);
    return;
   }
   void connect(value);
   showDrawer(trigger);
  }).catch(()=>{
   if(drawerWatch===watch){
    releaseDrawer();
    if(desktopLauncher(trigger))fallback(trigger);
   }
  });
  return true;
 }
 async function directMembership(action:NativeChatWrite['action'],row:Conversation,enabled:boolean){
  const author=drawerAccount;
  if(!author)return false;
  const updated:NativeChatWriteResult|null=await rpc('native-chat-write',{payload:{action,account:author,cid:row.cid,enabled}});
  if(!updated||drawerAccount!==author||updated.account!==author||updated.cid!==row.cid)return false;
  lists.membership(row,updated);return true;
 }
 function showDrawer(trigger:HTMLElement){
  drawerPack=activePack(config());
  if(!drawerView)drawerView=createDrawer(trigger,{
   lists,
   selected:cid=>activeChats.has(cid),
   open:row=>bridge('chat-open',{value:{account:drawerAccount,cid:row.cid,fromList:true,watchId:drawerWatch}}),
   async profile(handle){
    const routed=await bridge('chat-profile-nav',{value:handle}).catch(()=>false);
    if(!routed)location.assign('/'+encodeURIComponent(handle));
   },
   pin:row=>directMembership('pin',row,!row.pinned),
   archive:row=>directMembership('archive',row,!row.archived),
   async hide(row){
    const owner=drawerAccount;
    if(!owner)throw Error(t('accountUnavailable'));
    const item:HiddenChat={account:owner,cid:row.cid,conversation:row.name,boundary:row.boundary,row:snapshotRow(row)};
    await rpc('chat-storage',{account:owner,action:'hide',...item});
    if(drawerAccount!==owner)return;
    hidden=new Map(hidden).set(item.cid,item);
    drawerView?.updateHidden(hidden);
   },
   async restore(cid){
    const owner=drawerAccount;
    if(!owner)throw Error(t('accountUnavailable'));
    await rpc('chat-storage',{account:owner,action:'restore',cid});
    if(drawerAccount!==owner)return;
    hidden=new Map(hidden);hidden.delete(cid);drawerView?.updateHidden(hidden);
   },
   search(parent,text){
    if(!drawerSearch)drawerSearch=createSearch(parent);
    drawerSearch.input(text);
   },
   searchEnabled:()=>config().chatMessageSearch,
   keepUnread:read.active,toggleUnread:read.toggle,
   close:closeDrawer,
  });
  const view=drawerView;
  view.updateHidden(hidden);
  if(connection&&cacheResolved)view.connected(connection);
  view.show(trigger);
 }
 function prepare(){
  if(!config().chatListEnhanced){if(drawerTrigger||connection)disconnect();return}
  if(drawerTrigger&&!desktopLauncher(drawerTrigger))releaseDrawer();
  const pack=activePack(config());
  if(drawerView&&drawerPack!==pack){
   const trigger=drawerView.host.hidden?undefined:drawerTrigger;
   releaseDrawer();
   if(trigger)openDrawer(trigger);
  }
  drawerPack=pack;
  drawerView?.sync();
 }
 function paint(){
  prepare();
  if(drawerAccount&&drawerAccount===account)drawerView?.updateHidden(hidden);
  drawerView?.render();
  const hosts=new Map<HTMLElement,{cid:string;header:HTMLElement;commands:HTMLElement}>();
  if(config().chatMessageSearch)for(const surface of document.querySelectorAll<HTMLElement>('[data-nya-chat-cid]')){
   const header=surface.querySelector<HTMLElement>('[class*="ChatModalHeader__Container"]')||
    surface.closest('[class*="ChatModal__Container"]')?.querySelector<HTMLElement>('[class*="ChatModalHeader__Container"]');
   const groups=header?.querySelectorAll<HTMLElement>(':scope > .contentGroup');
   if(groups?.length===2)hosts.set(surface,{cid:surface.dataset.nyaChatCid,header,commands:groups[1]});
  }
  for(const [host,panel] of panels){
   const target=hosts.get(host);
   if(!target||panel.cid!==target.cid||panel.header!==target.header||panel.field.nextElementSibling!==target.commands){
    panel.dispose();panels.delete(host);
   }
  }
  for(const [host,{cid,header,commands}] of hosts)if(!panels.has(host))panels.set(host,createSessionSearch(header,cid,commands));
 }
 async function refresh() {
  if(disposed)return;
  if(refreshing){rerun=true;return refreshWait}
  refreshing=true;let releaseWait:()=>void;refreshWait=new Promise<void>(resolve=>{releaseWait=resolve});
  try{
   const cfg=config();
   const incoming:Snapshot=await bridge('chat-records',{value:{enabled:cfg.chatMessageCache}});
   if(disposed)return;
   activeChats=new Set(incoming.active);
   if(account!==incoming.account||session!==incoming.token){
    account=incoming.account;session=incoming.token;drawerCached.clear();hidden=new Map();if(connection&&connection.account!==account)disconnect();
    for(const panel of panels.values())panel.dispose();panels.clear();
    dirty=true;retry=undefined;
   }
   if(incoming.connection&&cfg.chatListEnhanced&&!connection)void connect(incoming.connection);
   if(account){
    const pending=incoming;
    if(drawerAccount===account&&cfg.chatMessageCache){
     const records=[...drawerRows.values()].flatMap(row=>row.latest?[row.latest]:[]);
     for(const item of records){
      const last=drawerCached.get(item.cid);
      if(last&&last.id===item.id&&last.revision===item.revision&&last.text===item.text)continue;
      pending.changed.push(item);
      drawerCached.set(item.cid,{id:item.id,revision:item.revision,text:item.text});
     }
    }
    if(retry){pending.changed=[...retry.changed,...pending.changed];pending.opened=[...retry.opened,...pending.opened];pending.updates=[...retry.updates,...pending.updates]}
    if(dirty||pending.changed.length||pending.opened.length||pending.updates.length&&hidden.size){
     dirty=false;retry=pending;
     const list:HiddenChat[]=await call('update',{items:pending.changed,opened:pending.opened,boundaries:pending.updates});
     retry=undefined;
     const previous=JSON.stringify([...hidden.keys()]);
     hidden=new Map(list.map(item=>[item.cid,hidden.get(item.cid)?.row&&!item.row?{...item,row:hidden.get(item.cid).row}:item]));
     for(const panel of panels.values())if(pending.changed.some(item=>item.cid===panel.cid))panel.update();
     if(previous!==JSON.stringify([...hidden.keys()])||pending.changed.length)drawerSearch?.update();
    }
   }
   if(disposed)return;
   paint();
  }catch{dirty=true}
  finally{refreshing=false;refreshWait=undefined;releaseWait();if(rerun){rerun=false;schedule()}}
 }
 function schedule(){
  if(!scheduled&&!disposed)scheduled=window.setTimeout(()=>{scheduled=0;void refresh()},100);
 }
 // A connection or launcher alone is not an active consumer. Retain explicit
 // native events, visibility resumes and one-time startup, with a watchdog
 // only while a chat surface/drawer is actually open.
 function reconcile(){
  if(disposed||document.hidden)return;const cfg=config();
  if(!cfg.chatListEnhanced&&!cfg.chatMessageCache&&!cfg.chatMessageSearch)return;
  const visible=(e:HTMLElement)=>e.isConnected&&e.checkVisibility({visibilityProperty:true})&&e.getClientRects().length>0;
  if(drawerWatch||drawerView&&visible(drawerView.host)||[...document.querySelectorAll<HTMLElement>('[data-nya-chat-cid],.str-chat__channel,[class*="ChatChannelList__Container"]')].some(visible))schedule();
 }
 function presentation(){if(disposed)return;paint();for(const panel of panels.values())panel.update();drawerSearch?.update()}

 const listChanged=(event:CustomEvent<{account:string;row?:Conversation;cid:string;removed?:boolean;previewOnly?:boolean;reconnect?:boolean}>)=>{
  const detail=event.detail;
  if(!connection||detail.account!==connection.account)return;
  if(detail.reconnect){
   const owner=connection;
   clearTimeout(reconnectTimer);
   reconnectTimer=window.setTimeout(()=>{
    if(disposed||connection!==owner||!config().chatListEnhanced)return;
    // Revalidate at most the default list and the one actually visible.
    void boot?.then(()=>{if(!disposed&&connection===owner)lists.recover(drawerView?.activeList())});
   },250);
   return;
  }
  const {row,cid,removed,previewOnly}=detail;
  if(row?.latest)drawerRows.set(row.cid,row);
  if(removed){drawerRows.delete(cid);drawerCached.delete(cid)}
  if(row&&hidden.has(row.cid)){
   hidden=new Map(hidden).set(row.cid,{...hidden.get(row.cid),row:snapshotRow(row)});
   drawerView?.updateHidden(hidden);
  }
  lists.event(row,cid,removed,previewOnly);
  schedule();
 };
 const windowChanged=(event:CustomEvent<{id:string;valid:boolean;isModalOpen?:boolean;isMinimized?:boolean}>)=>{
  const state=event.detail;
  if(!drawerWatch||state?.id!==drawerWatch)return;
  if(!state.valid)disconnect();
  else if(state.isModalOpen===true&&state.isMinimized===false)closeDrawer();
 };
 window.addEventListener('resize',prepare);
 document.addEventListener('nya-chat-window',windowChanged);
 document.addEventListener('nya-chat-list-changed',listChanged);
 return {schedule,prepare,reconcile,presentation,openDrawer,closeDrawer,invalidate,async maintenance(action:string){
  if(!account&&!disposed)await refresh();
  if(!account)throw Error(t('accountUnavailable'));
  if(action==='clear'){await call('clear');return 0}
  return call('count');
 },dispose(){
  disposed=true;prefetchLifecycle.abort();clearTimeout(scheduled);panels.forEach(panel=>panel.dispose());disconnect();
  window.removeEventListener('resize',prepare);
  document.removeEventListener('nya-chat-window',windowChanged);
  document.removeEventListener('nya-chat-list-changed',listChanged);
 }};
}
