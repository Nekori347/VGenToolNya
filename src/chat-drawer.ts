import {chatLabel as t,chatMenu,iconButton,menuItem,part} from './chat-controls';
import {setIcon} from './icons';
import type {HiddenChat} from './chat-records';
import {shelfFallback} from './conversation-preview';
import type {ChatConnection,ChatFilter,Conversation,Preview} from './conversation-preview';
import {presentedRows,type ConversationList,type createConversationLists} from './conversation-lists';
import {protectOwnUI} from './locale/isolation';
import {nativeUI,ui,uiDate,uiPackSignature} from './locale/ui-language';
import {createDrawerListState,drawerStateCSS,drawerStateLabels,type DrawerStatus} from './drawer-list-state';
import {mount} from './ui';
import {drawerCSS} from './chat-drawer-style';

type SearchScope='all'|'contacts'|'messages';
const scopes:[SearchScope,string,string][]=[['all','search','scopeAll'],['contacts','person','scopeContacts'],['messages','chat','scopeMessages']];
const filterLabels={all:'filterAll',unread:'filterUnread',clients:'filterClients',requests:'filterRequests'};
type Handlers={
 lists:ReturnType<typeof createConversationLists>;
 selected:(cid:string)=>boolean;
 open:(row:Conversation)=>Promise<boolean>;
 profile:(handle:string)=>Promise<void>;
 archive:(row:Conversation)=>Promise<boolean>;
 pin:(row:Conversation)=>Promise<boolean>;
 hide:(row:Conversation)=>Promise<void>;
 restore:(cid:string)=>Promise<void>;
 close:(focus?:boolean)=>void;
 search:(parent:HTMLElement,text:string)=>void;
 searchEnabled:()=>boolean;
 keepUnread:()=>boolean;
 toggleUnread:()=>Promise<void>;
};
export function createDrawer(trigger:HTMLElement,handlers:Handlers){
 const {host,root}=mount(document.body,'private');
 host.dataset.nyaMessagesDrawer='';
 host.hidden=true;
 // Only the plain user preview lives in light DOM. Third-party translators can
 // discover and update it without touching extension controls inside the shadow.
 host.removeAttribute('translate');host.classList.remove('notranslate');
 part('style',root).textContent=drawerCSS+drawerStateCSS;
 const shell=protectOwnUI(part('aside',root,'drawer'));
 shell.setAttribute('aria-labelledby','drawer-title');
 const header=part('header',shell,'drawer-header');
 const back=iconButton(header,'back',t('backToMessages'),()=>switchView('main'));
 const title=part('h2',header);title.id='drawer-title';
 const hold=part('button',header,'drawer-hold');hold.type='button';hold.setAttribute('role','switch');
 hold.title=t('keepUnreadGlobal');hold.setAttribute('aria-label',hold.title);
 part('span',hold).textContent=t('keepUnread');part('i',hold).setAttribute('aria-hidden','true');
 hold.onclick=async()=>{hold.disabled=true;try{await handlers.toggleUnread()}catch{feedback(t('operationFailed'))}finally{hold.disabled=false;sync()}};
 const close=iconButton(header,'close',t('closeDrawer'),()=>handlers.close(true));close.classList.add('drawer-close');
 const search=part('div',shell,'drawer-search');
 setIcon(part('span',search,'drawer-search-icon'),'search','');search.firstElementChild.setAttribute('aria-hidden','true');
 const find=part('input',search);find.type='search';find.autocomplete='off';find.maxLength=100;
 find.placeholder=t('searchDrawer');find.setAttribute('aria-label',find.placeholder);
 const scopeButton=iconButton(search,'filter',t('searchScope'),()=>{
  scopeMenu.panel.replaceChildren();
  for(const [id,icon,label] of scopes)if(handlers.searchEnabled()||id==='contacts'){
   menuItem(scopeMenu.panel,icon,t(label),()=>{scope=id;scopeMenu.close();changeSearch();find.focus()},scope===id);
  }
  scopeMenu.open();
 });
 const scopeMenu=chatMenu(scopeButton,shell,t('searchScope'));
 scopeMenu.panel.popover='manual';
 const filters=part('nav',shell,'drawer-filters');filters.setAttribute('aria-label',t('conversationFilters'));
 const filterItems=part('div',filters,'drawer-filter-items');
 const manageButton=iconButton(filters,'inbox',t('manageConversations'),()=>manage.open());
 const manage=chatMenu(manageButton,shell,t('manageConversations'));
 manage.panel.popover='manual';
 menuItem(manage.panel,'inbox',t('shelfTitle'),()=>{manage.close();switchView('shelf')});
 menuItem(manage.panel,'archive',t('vgenArchive'),()=>{manage.close();switchView('archive')});
 const shelfHelp=part('p',shell,'drawer-help');shelfHelp.textContent=t('shelfHelp');
 const notice=part('div',shell,'drawer-notice');notice.setAttribute('role','status');notice.hidden=true;
 const list=part('div',shell,'drawer-scroll');
 const results=part('section',list,'drawer-local');
 const rows=part('ul',list,'drawer-rows');
 const state=createDrawerListState(list),stateLabels=drawerStateLabels(ui,'chats');
 const sentinel=part('div',list,'drawer-sentinel');sentinel.setAttribute('aria-hidden','true');
 const confirm=part('dialog',shell,'drawer-confirm');
 const confirmTitle=part('h3',confirm);confirmTitle.id='drawer-confirm-title';confirmTitle.textContent=t('archiveTitle');
 const confirmBody=part('p',confirm);confirmBody.id='drawer-confirm-body';
 confirm.setAttribute('aria-labelledby',confirmTitle.id);confirm.setAttribute('aria-describedby',confirmBody.id);
 const confirmActions=part('div',confirm,'drawer-confirm-actions');
 const cancel=part('button',confirmActions);cancel.type='button';cancel.autofocus=true;cancel.textContent=nativeUI('actions.cancel');
 cancel.onclick=()=>confirm.close();
 const archiveButton=part('button',confirmActions);archiveButton.type='button';archiveButton.textContent=nativeUI('chat.menu.archive');
 let archiveTarget:Conversation|undefined;
 let archiveTrigger:HTMLButtonElement|undefined;
 confirm.addEventListener('close',()=>{
  if(!confirm.open&&!host.hidden&&archiveTrigger?.isConnected)archiveTrigger.focus();
  if(!confirm.open){archiveTarget=undefined;archiveTrigger=undefined}
 });
 confirm.addEventListener('click',event=>{
  if(event.target!==confirm)return;
  const bounds=confirm.getBoundingClientRect();
  if(event.clientX<bounds.left||event.clientX>bounds.right||event.clientY<bounds.top||event.clientY>bounds.bottom)confirm.close();
 });
 archiveButton.onclick=event=>{
  if(!event.isTrusted)return;
  const row=archiveTarget;
  confirm.close();
  if(row)void archive(row);
 };
 let scope:SearchScope='all', filter:ChatFilter='all', view:'main'|'archive'|'shelf'='main', connection:ChatConnection;
 let current:ConversationList, opening=false, timer=0, shelfScroll=0, actionCid='';
 let hidden=new Map<string,HiddenChat>();
 const rowNodes=new Map<string,{node:HTMLLIElement;signature:string}>();
 const messageNodes=new Map<string,{slot:string;node:HTMLElement;key:string}>();
 let slotSerial=0;
 function messageSlot(parent:HTMLElement,row:Conversation,text:string){
  let entry=messageNodes.get(row.cid);
  if(!entry){
   const slot='drawer-message-'+(++slotSerial);
   const node=document.createElement('div');
   node.slot=slot;node.dataset.nyaDrawerMessage='';node.setAttribute('translate','yes');host.append(node);
   entry={slot,node,key:''};messageNodes.set(row.cid,entry);
  }
  const key=JSON.stringify([row.preview.id,text]);
  if(entry.key!==key){
   entry.key=key;
   const source=document.createElement('p');source.style.margin='0';source.textContent=text;
   // A translation can be injected inside the source paragraph or as its sibling;
   // both project through the same slot and follow the original in normal flow.
   entry.node.replaceChildren(source);
  }
  const slot=document.createElement('slot');slot.name=entry.slot;parent.append(slot);
 }
 function discardMessage(cid:string){messageNodes.get(cid)?.node.remove();messageNodes.delete(cid)}
 let actionMenu:ReturnType<typeof chatMenu>;
 let currentTrigger=trigger;
 function activeMenu(){
  return [actionMenu,scopeMenu,manage].find(menu=>menu?.panel.matches(':popover-open'));
 }
 function dismissMenu(){
  const menu=activeMenu();
  if(!menu)return false;
  if(menu===actionMenu){
   rowNodes.get(actionCid)?.node.querySelector<HTMLButtonElement>('.nya-chat-icon')?.focus();
   dismissRowMenu();
  }else{
   menu.close();
   (menu===scopeMenu?scopeButton:manageButton).focus();
  }
  return true;
 }
 function dismissRowMenu(){
  actionMenu?.close();actionMenu?.panel.remove();actionMenu=undefined;actionCid='';
 }
 function sync(){
  if(host.hidden)return;
  const nav=currentTrigger.closest('header,[class*="NavigationBar"],[class*="NavBar"],[class*="Navbar"]');
  const box=currentTrigger.getBoundingClientRect(), navBox=nav?.getBoundingClientRect();
  const navBottom=navBox?.height>0&&navBox.height<130?navBox.bottom:box.bottom;
  host.style.setProperty('--drawer-top',Math.max(8,Math.min(innerHeight-72,navBottom+8))+'px');
  const style=getComputedStyle(currentTrigger),site=getComputedStyle(document.body);
  const color=(key:string)=>style.getPropertyValue(key).trim()||site.getPropertyValue(key).trim();
  const text=color('--theme-BLACK');
  const sample=text||site.color;
  const parsed=sample.startsWith('#')?(sample.length===4?Array.from(sample.slice(1),v=>parseInt(v+v,16)):[1,3,5].map(start=>parseInt(sample.slice(start,start+2),16))):sample.match(/\d+(?:\.\d+)?/g)?.map(Number);
  const dark=site.colorScheme==='dark'||site.colorScheme!=='light'&&(parsed?.length>=3?(parsed[0]*.299+parsed[1]*.587+parsed[2]*.114)>145:scheme.matches);
  host.toggleAttribute('data-dark',dark);
  const surface=color('--theme-WHITE');
  for(const [key,value] of Object.entries({
   surface:surface&&text?surface:'',text:surface&&text?text:'',muted:surface&&text?color('--theme-BLACK-LIGHTER'):'',
   nativeShadow:color('--theme-ELEVATION-2')||color('--theme-SHADOW-ELEVATION-2'),
  })){
   if(value)host.style.setProperty('--drawer-'+key,value);
   else host.style.removeProperty('--drawer-'+key);
  }
  hold.setAttribute('aria-checked',String(handlers.keepUnread()));
 }
 function feedback(message:string){
  notice.textContent=message;notice.hidden=false;
 }
 async function restore(cid:string){
  try{await handlers.restore(cid)}catch{feedback(t('storageFailed'))}
 }
 async function archive(row:Conversation){
  try{if(!await handlers.archive(row))throw Error()}catch{feedback(t('operationFailed'))}
 }
 function openMenu(row:Conversation,button:HTMLButtonElement){
  dismissRowMenu();actionCid=row.cid;
  const menu=chatMenu(button,shell,t('conversationMenu'));
  menu.panel.popover='manual';
  actionMenu=menu;
  menu.panel.addEventListener('toggle',()=>{if(actionMenu===menu&&!menu.panel.matches(':popover-open'))dismissRowMenu()});
  if(row.handle&&/^[A-Za-z0-9_-]+$/.test(row.handle))menuItem(menu.panel,'person',nativeUI('chat.menu.profile'),()=>{
   dismissRowMenu();void handlers.profile(row.handle);
  });
  if(connection&&!row.archived)menuItem(menu.panel,row.pinned?'pin-off':'pin',t(row.pinned?'unpinConversation':'pinConversation'),async event=>{
   if(!event.isTrusted)return;
   dismissRowMenu();
   try{if(!await handlers.pin(row))throw Error()}catch{feedback(t('operationFailed'))}
  });
  menuItem(menu.panel,'inbox',t(hidden.has(row.cid)?'restoreToList':'shelveChat'),async()=>{
   dismissRowMenu();
   try{if(hidden.has(row.cid))await restore(row.cid);else await handlers.hide(row)}catch{feedback(t('storageFailed'))}
  });
  if(connection?.canArchive)menuItem(menu.panel,'archive',row.archived?t('unarchiveChat'):nativeUI('chat.menu.archive'),event=>{
   if(!event.isTrusted)return;
   dismissRowMenu();
   if(row.archived){void archive(row);return}
   archiveTarget=row;archiveTrigger=button;
   confirmBody.textContent=t('archiveBody',{name:row.name});confirm.showModal();
  });
  menu.open();
 }
 async function openRow(row:Conversation){
  if(opening)return;
  opening=true;shell.setAttribute('aria-busy','true');
  try{
   if(await handlers.open(row)){
    if(hidden.has(row.cid))await handlers.restore(row.cid).catch(()=>{});
    return;
   }
   feedback(t('openFailed'));
  }catch{feedback(t('openFailed'))}
  finally{opening=false;shell.removeAttribute('aria-busy')}
 }
 function previewText(preview:Preview){
  if(!preview||preview.status!=='ready')return t(preview?.status==='unavailable'?'previewUnavailable':'previewLoading');
  if(preview.kind==='system'&&preview.label){
   const values={...preview.values};
   if(values.name==='')values.name=nativeUI('feedback.chat.you');
   if(values.recipient==='')values.recipient=nativeUI('feedback.chat.you');
   if(preview.label==='request')return nativeUI('chat.preview.request',values);
   if(preview.label==='reviewDays')return nativeUI('feedback.chat.reviewDays',values);
   if(preview.label==='reviewEnded')return nativeUI('feedback.chat.reviewEnded');
   if(preview.label==='deliveryDate'&&!values.date)return t('activity.deliveryDateNoDate');
   if(preview.label==='paid'&&values.index===1)return t('activity.queued');
   if(values.stage&&['paid','payment'].includes(preview.label))return t('activity.'+preview.label+'Named',values);
   return t('activity.'+preview.label,values);
  }
  if(preview.kind==='empty')return t('previewEmpty');
  const content=preview.text||t('previewType.'+preview.kind);
  return preview.own&&preview.kind==='text'?t('previewOwn',{content}):content;
 }
 function makeRow(row:Conversation){
  const item=document.createElement('li');item.className='conversation';item.dataset.cid=row.cid;
  item.toggleAttribute('data-unread',row.unread);
  item.toggleAttribute('data-pinned',!!row.pinned);
  const primary=part('button',item,'conversation-open');primary.type='button';
  primary.addEventListener('click',()=>void openRow(row));
  const avatar=part('span',primary,'avatar');avatar.setAttribute('aria-hidden','true');avatar.textContent=Array.from(row.name.trim())[0]?.toLocaleUpperCase(host.lang)||'';
  if(row.avatar){const img=part('img',avatar);img.src=row.avatar;img.alt='';img.loading='lazy';img.onerror=()=>img.remove()}
  const info=part('span',primary,'conversation-info');
  const line=part('span',info,'name-time');
  const identity=part('span',line,'identity');
  const name=part('span',identity,'name');name.textContent=row.name;
  const handle=row.handle?'@'+row.handle:'';
  if(handle)part('span',identity,'handle').textContent=handle;
  identity.title=[row.name,handle].filter(Boolean).join(' ');
  primary.title=identity.title;
  const timing=part('span',line,'conversation-timing');
  if(row.pinned){
   const marker=part('span',timing,'conversation-pin');setIcon(marker,'pin',t('pinnedConversation'));
   marker.setAttribute('role','img');
  }
  const time=part('time',timing);
  if(row.time){
   const date=new Date(row.time);time.dateTime=date.toISOString();time.title=uiDate(date);
   time.textContent=uiDate(date,date.toDateString()===new Date().toDateString()?'time':'shortDate');
  }
  const summary=part('span',info,'preview');
  if(row.preview?.status==='ready'&&['image','file','video','audio','attachment'].includes(row.preview.kind)){
   const icon=part('span',summary,'preview-icon');setIcon(icon,row.preview.kind==='image'?'image':'file','');icon.setAttribute('aria-hidden','true');
  }
  const text=previewText(row.preview);
  const preview=row.preview;
  summary.toggleAttribute('data-nya-system-preview',preview?.status==='ready'&&preview.kind==='system');
  if(preview?.status==='ready'&&(preview.kind==='text'||preview.kind==='system'&&!preview.label))messageSlot(summary,row,text);
  else{discardMessage(row.cid);protectOwnUI(summary);summary.append(text)}
  if(view==='shelf')iconButton(item,'undo',t('restoreToList'),()=>restore(row.cid));
  else{
   const more=iconButton(item,'more',t('conversationMenu'),()=>openMenu(current?.rows.find(entry=>entry.cid===row.cid)||row,more));
   more.classList.add('conversation-more');
  }
  return item;
 }
 function shelfRows(){
  return [...hidden.values()].reverse().map(item=>item.row||shelfFallback(item));
 }
 function render(){
  if(host.hidden)return;
  const contacts=view!=='main'||scope!=='messages'||!find.value.trim();
  results.hidden=view!=='main'||!find.value.trim()||scope==='contacts';
  rows.hidden=!contacts;
  const first=contacts&&view!=='shelf'&&!current?.at&&!current?.failed;
  shell.setAttribute('aria-busy',String(first||opening||current?.pendingKind==='next'));
  const candidates=view==='shelf'?shelfRows().sort((a,b)=>Number(!!b.pinned)-Number(!!a.pinned)):presentedRows(current);
  const ordered:HTMLLIElement[]=[];
  const shown=new Set<string>();
  if(contacts)for(const row of candidates){
   if(view==='main'&&hidden.has(row.cid)&&!find.value.trim())continue;
   shown.add(row.cid);
   const signature=JSON.stringify([uiPackSignature(),view,row.cid,row.name,row.handle,row.time,row.avatar,row.unread,row.archived,row.preview,row.pinned]);
   let entry=rowNodes.get(row.cid);
   if(!entry||entry.signature!==signature&&actionCid!==row.cid){
    const focused=entry?.node.contains(root.activeElement);
    const menuFocused=root.activeElement?.classList.contains('nya-chat-icon');
    const node=makeRow(row);
    entry?.node.replaceWith(node);
    if(focused)node.querySelector<HTMLElement>(menuFocused?'.nya-chat-icon':'.conversation-open')?.focus();
    entry={node,signature};rowNodes.set(row.cid,entry);
   }
   entry.node.toggleAttribute('data-selected',handlers.selected(row.cid));
   ordered.push(entry.node);
  }
  for(const [cid,entry] of rowNodes)if(!shown.has(cid)){if(actionCid===cid)dismissRowMenu();entry.node.remove();rowNodes.delete(cid);discardMessage(cid)}
  ordered.forEach((node,index)=>{if(rows.children[index]!==node)rows.insertBefore(node,rows.children[index]||null)});
  let stage:DrawerStatus='idle',shelfEmpty:string|undefined;
  if(contacts){
   if(view==='shelf'){if(!shown.size){stage='empty';shelfEmpty=t('shelfEmpty')}}
   else if(current?.failed)stage='failed';
   else if(current?.pendingKind==='next')stage='next';
   else if(first&&!shown.size)stage='loading';
   else if(current?.at&&!current.pending&&current.next===null)stage=shown.size?'end':current.query?'no-match':'empty';
  }
  state.render(stage,!!shown.size,stateLabels,stage==='failed'?()=>current&&handlers.lists.retry(current):undefined,shelfEmpty);
  sentinel.hidden=!contacts||view==='shelf'||!current?.at||!!current.pending||!!current.failed||current.next===null;
 }
 function rememberScroll(){
  if(view==='shelf')shelfScroll=list.scrollTop;
  else if(current)current.scroll=list.scrollTop;
 }
 function selectList(){
  current=view==='shelf'||!connection?undefined:handlers.lists.get(view==='archive'?'archived':filter,view==='archive'?'':find.value.trim());
  render();
  list.scrollTop=view==='shelf'?shelfScroll:current?.scroll||0;
  if(current&&(scope!=='messages'||!find.value.trim()||view==='archive'))void handlers.lists.ensure(current);
 }
 function renderChrome(){
  title.textContent=t(view==='archive'?'vgenArchive':view==='shelf'?'shelfTitle':'drawerTitle');
  shelfHelp.hidden=view!=='shelf';
  back.hidden=view==='main';
  search.hidden=filters.hidden=view!=='main';
  filterItems.replaceChildren();
  manageButton.disabled=!connection;
  for(const id of connection?.filters||[]){
   if(!Object.hasOwn(filterLabels,id))continue;
   const button=part('button',filterItems);button.type='button';button.setAttribute('aria-pressed',String(filter===id));
   button.textContent=t(filterLabels[id]);
   button.onclick=()=>{if(filter===id)return;rememberScroll();filter=id;renderChrome();selectList()};
  }
 }
 function switchView(next:typeof view){
  rememberScroll();dismissRowMenu();notice.hidden=true;view=next;renderChrome();selectList();
  if(view==='main')manageButton.focus();else back.focus();
 }
 function changeSearch(){
  clearTimeout(timer);notice.hidden=true;
  scopeButton.title=t('scopeSelected',{scope:t(scopes.find(([id])=>id===scope)[2])});scopeButton.setAttribute('aria-label',scopeButton.title);
  handlers.search(results,scope==='contacts'?'':find.value.trim());
  timer=window.setTimeout(()=>{rememberScroll();dismissRowMenu();selectList()},250);
 }
 find.addEventListener('input',changeSearch);
 const intersection=new IntersectionObserver(entries=>{
  if(entries.some(entry=>entry.isIntersecting)&&!sentinel.hidden&&!host.hidden)void handlers.lists.next(current);
 },{root:list,rootMargin:'0px 0px 160px'});
 intersection.observe(sentinel);
 const themeObserver=new MutationObserver(sync);
 const themeAttributes={attributes:true,attributeFilter:['class','style','data-theme','data-color-scheme']};
 themeObserver.observe(document.documentElement,themeAttributes);themeObserver.observe(document.body,themeAttributes);
 const scheme=matchMedia('(prefers-color-scheme:dark)');
 scheme.addEventListener('change',sync);window.addEventListener('resize',sync);window.addEventListener('scroll',sync,{passive:true});
 let menuPointer:number|undefined;
 function outsideActiveMenu(event:PointerEvent,path:EventTarget[]){
  const menu=activeMenu();
  if(!menu||path.includes(menu.panel))return false;
  // Consume the matching click so the row beneath the menu cannot open.
  menuPointer=event.pointerId;
  event.preventDefault();event.stopImmediatePropagation();
  return true;
 }
 const within=(event:Event)=>{
  if(!host.hidden&&!confirm.open)outsideActiveMenu(event as PointerEvent,event.composedPath());
 };
 const outside=(event:PointerEvent)=>{
  menuPointer=undefined;
  if(host.hidden||confirm.open)return;
  const path=event.composedPath();
  // Document capture sees only the closed shadow host, never its menu.
  if(path.includes(host)||outsideActiveMenu(event,path))return;
  if(!path.includes(currentTrigger)&&
   !path.some(item=>item instanceof Element&&item.matches('[class*="ChatModalHeader__Container"]')))handlers.close();
 };
 const suppressMenuClick=(event:MouseEvent)=>{
  if(menuPointer===undefined||event.detail===0||event instanceof PointerEvent&&event.pointerId!==menuPointer)return;
  menuPointer=undefined;
  dismissMenu();event.preventDefault();event.stopImmediatePropagation();
 };
 const key=(event:KeyboardEvent)=>{
  if(host.hidden||confirm.open||event.defaultPrevented)return;
  const path=event.composedPath(), fromLauncher=path.includes(currentTrigger);
  if(event.key==='Tab'&&!event.shiftKey&&fromLauncher&&!activeMenu()){
   event.preventDefault();(back.hidden?hold:back).focus();
  }
  if(event.key==='Escape'&&(fromLauncher||path.includes(host))){
   event.preventDefault();event.stopPropagation();
   if(!dismissMenu())handlers.close(true);
  }
 };
 document.addEventListener('pointerdown',outside,true);
 root.addEventListener('pointerdown',within,true);
 window.addEventListener('click',suppressMenuClick,true);
 document.addEventListener('keydown',key);
 return {host,sync,render,dismissMenu,activeList:()=>!host.hidden&&view!=='shelf'?current:undefined,
  show(anchor:HTMLElement){currentTrigger=anchor;host.hidden=false;sync();renderChrome();selectList()},
  close(){rememberScroll();clearTimeout(timer);menuPointer=undefined;dismissRowMenu();scopeMenu.close();manage.close();host.hidden=true;confirm.close()},
  connected(value:ChatConnection){
   if(connection?.account===value.account)return;
   connection=value;filter=value.filters[0];renderChrome();selectList();
  },
  changed(entry:ConversationList){if(entry===current)render()},
  updateHidden(value:Map<string,HiddenChat>){if(hidden!==value){hidden=value;render()}},
  dispose(){
   clearTimeout(timer);document.removeEventListener('pointerdown',outside,true);root.removeEventListener('pointerdown',within,true);themeObserver.disconnect();intersection.disconnect();dismissRowMenu();scopeMenu.close();manage.close();
   window.removeEventListener('click',suppressMenuClick,true);document.removeEventListener('keydown',key);
   window.removeEventListener('resize',sync);window.removeEventListener('scroll',sync);scheme.removeEventListener('change',sync);host.remove();
  },
 };
}
