import {ui,uiLabel,uiDate} from './locale/ui-language';
import {anchoredPopover} from './popover';
import {clientManagerCSS,clientActionCSS,clientPanelActionsCSS,clientPanelLayoutCSS,clientSidebarCSS,clientChatCSS} from './client-manager-style';
import type {Config} from './core';
import {el,button,mount,theme,rpc} from './ui';
import {setIcon,labelIcon} from './icons';
import {menuItem} from './chat-controls';
import {clientSizeEditor,type ClientManagerOptions} from './settings-client-preview';

import {clientHandle,retargetClient,withClientNote,currentClientIdentity,failedProfileRefresh,profileOutcome,shouldRefreshProfile,unverifyConflict,replacementObserved,resolvedClient,visibleClientNote,sameClientTarget} from './client-binding';
import {profileSlug,remoteImage} from './client-profile';
export {profileSlug,remoteImage,refreshProfile,PROFILE_CACHE_MS} from './client-profile';
export function reorder<T>(items:T[],from:number,to:number){if(from<0||to<0||from>=items.length||to>=items.length)return items;const next=[...items];next.splice(to,0,next.splice(from,1)[0]);return next}

function hasClient(clients:Config['clients'],username:string,userID?:string,except?:string){
 return clients.some(c=>c.id!==except&&((c.username||c.handle).toLowerCase()===username.toLowerCase()||
  !!userID&&c.userID===userID));
}
function newClient(username:string){
 return {id:crypto.randomUUID(),bindingRevision:crypto.randomUUID(),username,note:'',createdAt:new Date().toISOString()};
}
const access=(key:string)=>ui('clients.'+key);

const clientSettingsRosterCSS=`
.vgt-client-manager .vgt-dialog-body{padding:0;overflow:visible}
.vgt-client-manager .vgt-dialog-body>div:first-of-type{display:flex;gap:7px;margin:0 0 10px}
.vgt-client-manager .vgt-manage-row{grid-template-columns:22px 34px minmax(0,1fr) auto}
.vgt-client-manager .vgt-note-wrap{min-width:0}
.vgt-inline-note{position:relative}
.vgt-client-manager .vgt-inline-note .vgt-note-input{height:32px;box-sizing:border-box;padding-inline:8px 30px;border-style:dashed;background:transparent;box-shadow:none;font-size:12px}
.vgt-client-manager .vgt-inline-note[data-editing] .vgt-note-input{border-style:solid;border-color:var(--vgt-accent);background:var(--sf-field,var(--vgt-bg))}
.vgt-inline-note button{position:absolute;inset-inline-end:3px;inset-block-start:50%;translate:0 -50%;display:grid;place-items:center;min-width:24px;min-height:24px;padding:3px;border:0;background:transparent;color:var(--vgt-accent)}
.vgt-inline-note button[hidden]{display:none}
.vgt-inline-note button:hover{background:var(--sf-hover,var(--soft))}
.vgt-client-manager .vgt-original-id{display:block;font-size:11px}
`;


export function clientManager(parent:Node,cfg:Config,save:()=>Promise<void>,refresh?:(c:any)=>Promise<any>,currentProfile?:()=>Promise<string>,options:ClientManagerOptions={}){
 const root=el('section','',parent);root.className='vgt-client-manager';el('style',clientManagerCSS+clientActionCSS+clientSettingsRosterCSS,root);const body=el('div','',root);body.className='vgt-dialog-body';const dialog=el('dialog','',body) as HTMLDialogElement;const title=el('h3',uiLabel('添加用户'),dialog);title.id='vgt-client-dialog-heading';dialog.setAttribute('aria-labelledby',title.id);const form=el('form','',dialog);form.className='vgt-add-form';
 const handle=el('input','',form);handle.className='vgt-url-input';handle.placeholder=uiLabel('VGen 用户主页链接或 @ID');handle.setAttribute('aria-label',uiLabel('用户主页链接'));const note=el('input','',form);note.className='vgt-add-note';note.placeholder=uiLabel('备注（可选）');note.setAttribute('aria-label',uiLabel('客户备注'));note.maxLength=80;let editing='',initialHandle='',initialNote='',editingTarget:any;
 let inlineDraft:{dirty:()=>boolean;finish:(keep:boolean)=>Promise<void>}|undefined;
 const dirty=()=>dialog.open&&(handle.value!==initialHandle||note.value!==initialNote)||!!inlineDraft?.dirty();
 button(form,uiLabel('取消'),()=>dialog.close());
 const commit=async()=>{const old=cfg.clients.find(c=>c.id===editing);
 if(editing&&!sameClientTarget(old,editingTarget))throw Error('此用户已在其他窗口移除');
 const username=profileSlug(handle.value===initialHandle&&old?old.username||old.handle:handle.value);if(hasClient(cfg.clients,username,undefined,editing))throw Error('该用户已在常用访问中');const next=old?(clientHandle(old)===username.toLowerCase()?old:retargetClient(old,username)):newClient(username);const client=withClientNote(next,note.value===initialNote&&old?old.note:note.value);if(editing)cfg.clients=cfg.clients.map(c=>c.id===editing?client:c);else cfg.clients.push(client);await save();editing='';add.textContent=uiLabel('添加');handle.value='';note.value='';dialog.close();render()};const add=button(form,uiLabel('添加'),commit);add.className='vgt-primary';form.onsubmit=e=>{e.preventDefault();add.click()};
 const toolbar=el('div','',body);
 labelIcon(button(toolbar,'',()=>{editing='';initialHandle=handle.value='';initialNote=note.value='';add.textContent=uiLabel('添加');title.textContent=uiLabel('添加用户');dialog.showModal();handle.focus()}),'add',uiLabel('添加用户'));
 if(currentProfile||location.origin==='https://vgen.co')labelIcon(button(form,'',async()=>{handle.value=profileSlug(currentProfile?await currentProfile():location.href)}),'add',uiLabel('填入当前主页'));
 if(refresh)labelIcon(button(toolbar,'',async()=>{const targets=[...cfg.clients];const all=await Promise.allSettled(targets.map(c=>refresh(c)));const result=new Map(targets.map((c,i)=>[c.id,{before:c,item:all[i]}]));cfg.clients=cfg.clients.map(c=>{const entry=result.get(c.id);return !entry?c:entry.item.status==='fulfilled'?profileOutcome(c,entry.before,entry.item.value):failedProfileRefresh(c,entry.before,entry.item.reason)});await save();render()}),'refresh',uiLabel('刷新全部资料'));
 const list=el('div','',body);list.className='vgt-manage-list';
 const sizeEditor=clientSizeEditor(options.sizes||body,cfg,save,options);
 const render=()=>{sizeEditor();if(inlineDraft?.dirty())return;list.replaceChildren();if(!cfg.clients.length)el('div',uiLabel('还没有常用访问用户'),list).className='vgt-empty-manage';cfg.clients.forEach((client,index)=>{
  const row=el('div','',list);row.className='vgt-manage-row';row.draggable=false;const drag=button(row,'',()=>{});drag.className='vgt-drag';setIcon(drag,'drag',uiLabel('拖动排序'));drag.onpointerdown=()=>row.draggable=true;drag.onpointerup=()=>row.draggable=false;row.ondragend=()=>row.draggable=false;row.ondragstart=e=>e.dataTransfer.setData('text/plain',client.id);row.ondragover=e=>e.preventDefault();row.ondrop=async e=>{e.preventDefault();cfg.clients=reorder(cfg.clients,cfg.clients.findIndex(c=>c.id===e.dataTransfer.getData('text/plain')),index);await save();render()};
  const avatar=remoteImage(client.avatarURL);if(avatar){const image=el('img','',row);image.className='vgt-manage-avatar';image.src=avatar;image.alt=''}else{const symbol=el('span','',row);symbol.className='vgt-manage-avatar';setIcon(symbol,'chat',uiLabel('用户头像'))}
  const wrap=el('div','',row);wrap.className='vgt-note-wrap';
  const holder=el('div','',wrap);holder.className='vgt-inline-note';
  const inlineNote=el('input','',holder) as HTMLInputElement;
  inlineNote.className='vgt-note-input';inlineNote.value=client.note||'';inlineNote.placeholder=uiLabel('添加备注');inlineNote.maxLength=80;
  inlineNote.setAttribute('aria-label','@'+client.username+' '+uiLabel('客户备注'));inlineNote.readOnly=true;
  if(client.note&&!visibleClientNote(client)){const origin=el('small',ui('clients.noteOrigin',{handle:client.noteOriginHandle||client.username||client.handle}),wrap);origin.className='vgt-original-id'}
  const accept=button(holder,'',()=>finish(true));setIcon(accept,'copyConfirmed',uiLabel('保存修改'));accept.hidden=true;
  accept.onpointerdown=(e:PointerEvent)=>e.preventDefault();
  let initial=inlineNote.value,editingNote=false,saving=false;
  const draft={dirty:()=>editingNote&&inlineNote.value!==initial,finish};
  function begin(){
   if(editingNote||saving)return;
   if(inlineDraft&&inlineDraft!==draft){if(inlineDraft.dirty())return;void inlineDraft.finish(false)}
   const saved=cfg.clients.find(item=>item.id===client.id);if(!sameClientTarget(saved,client))return;
   inlineDraft=draft;initial=inlineNote.value=saved.note||'';editingNote=true;inlineNote.readOnly=false;accept.hidden=false;holder.dataset.editing='';
  }
  async function finish(keep:boolean){
   if(!editingNote||saving)return;
   const next=inlineNote.value,saved=cfg.clients.find(item=>item.id===client.id);
   if(keep&&next!==initial&&saved){
    if(!sameClientTarget(saved,client))throw Error(access('chat.identity'));
    saving=true;inlineNote.readOnly=true;
    cfg.clients=cfg.clients.map(item=>item.id===client.id?withClientNote(item,next):item);
    try{await save()}catch(error){
     inlineNote.readOnly=false;throw error;
    }finally{saving=false}
    initial=next;
   }
   inlineNote.value=initial;editingNote=false;inlineNote.readOnly=true;accept.hidden=true;delete holder.dataset.editing;
   if(inlineDraft===draft)inlineDraft=undefined;
  }
  inlineNote.onfocus=begin;inlineNote.onclick=begin;
  inlineNote.onblur=()=>{if(!draft.dirty()&&!saving)void finish(false)};
  inlineNote.onkeydown=(e:KeyboardEvent)=>{
   if(!editingNote||e.isComposing)return;
   if(e.key==='Enter'||e.key==='Escape'){
    e.preventDefault();e.stopPropagation();
    if(e.key==='Enter'){if(!saving)accept.click()}else void finish(false);
   }
  };
  const link=el('a',ui('clientVisits.originalId',{handle:'@'+(client.username||client.handle)}),wrap);link.className='vgt-original-id';link.href='https://vgen.co/'+encodeURIComponent(profileSlug(client.username||client.handle));link.target='_blank';link.rel='noreferrer';
  const userActions=uiLabel('用户操作');
  const trigger=el('button','',row);setIcon(trigger,'more',userActions);const menu=anchoredPopover(trigger,row,userActions);trigger.onclick=()=>menu.open();const actions=menu.panel;setIcon(button(actions,'',()=>{editing=client.id;editingTarget={...client};initialHandle=handle.value=client.username||client.handle;initialNote=note.value=client.note||'';add.textContent=uiLabel('保存修改');title.textContent=uiLabel('编辑用户');dialog.showModal();handle.focus()}),'edit',uiLabel('编辑用户'));
  for(const [icon,to]of [['up',index-1],['down',index+1]]as [string,number][])setIcon(button(actions,'',async()=>{cfg.clients=reorder(cfg.clients,index,to);await save();render()}),icon,icon==='up'?uiLabel('上移'):uiLabel('下移'));
  if(refresh)setIcon(button(actions,'',async()=>{const current=()=>cfg.clients.find(c=>c.id===client.id);
   const commit=async(row:any)=>{cfg.clients=cfg.clients.map(c=>c.id===client.id?row:c);await save();render()};
   let updated:any;try{updated=await refresh(client)}catch(error){const live=current();if(sameClientTarget(live,client)){const failed=failedProfileRefresh(live,client,error);if(failed!==live)await commit(failed)}throw error}
   const live=current();if(!sameClientTarget(live,client))throw Error(access('chat.identity'));
   const resolved=resolvedClient(live,client,updated);if(resolved){await commit(resolved);return}
   const revoked=unverifyConflict(live,client,updated);
   if(revoked)await commit(revoked); // Persist disbelief before asking; dismissing never resurrects the old proof.
   const candidate=revoked||live,now=current();
   if(!sameClientTarget(now,candidate)||!replacementObserved(now,updated))throw Error(access('chat.identity'));
   if(!confirm(ui('clients.rebind',{handle:now.username||now.handle})))return;
   const replacement=resolvedClient(current(),candidate,updated,true);if(!replacement)throw Error(access('chat.identity'));await commit(replacement)}),'refresh',uiLabel('刷新资料'));
  labelIcon(button(actions,'',async()=>{if(!confirm(uiLabel('从常用访问中移除此用户？')))return;cfg.clients=cfg.clients.filter(c=>c.id!==client.id);await save();render()}),'delete',uiLabel('删除'));
 })};
 render();return Object.assign(render,{dirty,commit:async()=>{if(inlineDraft?.dirty())await inlineDraft.finish(true);if(dialog.open&&(handle.value!==initialHandle||note.value!==initialNote))await commit()}});
}

export class ClientsPanel{
 host:HTMLElement;root:ShadowRoot;signature='';refreshing=false;
 private chatPending=new Set<string>();
 private layoutObserver?:ResizeObserver;
 private sidebarStyle?:HTMLStyleElement;
 private layout(){
  const sidebar=this.host?.parentElement;
  if(!sidebar)return;
  const nav=sidebar.querySelector<HTMLElement>(':scope > .sidebarLinks');
  if(!nav)return;
  const outer=getComputedStyle(sidebar);
  let undeliverable=parseFloat(outer.paddingTop)+parseFloat(outer.paddingBottom);
  for(const sibling of Array.from(sidebar.children)){
   if(sibling===this.host||sibling===nav||!(sibling instanceof HTMLElement))continue;
   const style=getComputedStyle(sibling);
   if(style.display==='none'||style.position==='absolute'||style.position==='fixed')continue;
   undeliverable+=sibling.offsetHeight+parseFloat(style.marginTop)+parseFloat(style.marginBottom);
  }
  const reserve=parseFloat(getComputedStyle(nav).minHeight)||0;
  const row=Math.max(46,this.cfg.clientsSettings.rowHeight);
  const listBudget=Math.max(row,sidebar.clientHeight-undeliverable-reserve-24);
  const value=listBudget+'px';
  if(this.host.style.getPropertyValue('--nya-sidebar-list-space')!==value)this.host.style.setProperty('--nya-sidebar-list-space',value);
 }
 private disconnectLayout(){
  this.layoutObserver?.disconnect();this.sidebarStyle?.remove();this.sidebarStyle=undefined;
 }
 dispose(){
  this.disconnectLayout();this.host?.remove();
 }

 constructor(public cfg:Config,public save:()=>Promise<void>,public bridge:(op:string,data?:any)=>Promise<any>,public manage:()=>void){}
 sync(){
  const footer=document.querySelector('[class*="CreatorSidebar__SidebarFooter"]');const sidebar=document.querySelector('[class*="CreatorSidebar__Container"],[class*="DesktopSidebar__Sidebar"],aside[data-nya-sidebar]');
  if(!this.cfg.modules.clients||!sidebar){this.disconnectLayout();this.host?.remove();this.host=null;return}
  const parent=footer?.parentElement||sidebar;
  if(!this.host?.isConnected||this.host.parentElement!==parent){
   this.disconnectLayout();this.host?.remove();
   const m=mount(parent);this.host=m.host;this.root=m.root;this.host.dataset.nyaClients='';
   el('style',clientPanelLayoutCSS+clientPanelActionsCSS+clientChatCSS,this.root);
   if(footer?.parentElement===parent)footer.before(this.host);
   if(parent.querySelector(':scope > .sidebarLinks')){
    this.sidebarStyle=el('style',clientSidebarCSS,document.head);
    this.layoutObserver=new ResizeObserver(()=>this.layout());
    for(const target of [parent,...Array.from(parent.children).filter(e=>e!==this.host&&!e.matches('.sidebarLinks'))])this.layoutObserver.observe(target);
   }
   this.signature='';
  }
  this.layout();
  theme(this.host,{...this.cfg,theme:'auto'});
  const panel=this.root.querySelector<HTMLElement>('.vgt-panel');
  if(panel)panel.dataset.theme=this.host.hasAttribute('data-dark')?'dark':'light';
  if(this.root.querySelector('.vgt-quick-add:popover-open,.vgt-access-menu:popover-open'))return;
  const signature=JSON.stringify([this.cfg.clients,this.cfg.clientsSettings,uiLabel('常用访问'),innerHeight]);if(signature===this.signature)return;this.signature=signature;this.render();
  if(this.cfg.clients.some(c=>shouldRefreshProfile(c)))void this.refresh(false);
 }
 private async actor(){try{return String((await this.bridge('communication-context',{value:{identityOnly:true}}))?.account||'')}catch{return ''}}
 async refresh(force:boolean){
  if(this.refreshing)return;this.refreshing=true;this.refreshButton();
  try{
   const actor=await this.actor();if(!actor)return;
   const results=new Map<string,{before:any;value?:any;error?:string}>();
   for(const c of [...this.cfg.clients]){
    if(!force&&!shouldRefreshProfile(c))continue;
    if(!this.host?.isConnected||!this.cfg.modules.clients||await this.actor()!==actor)return;
    try{results.set(c.id,{before:c,value:await this.bridge('profile',{value:{username:c.username||c.handle}})})}
    catch(e){results.set(c.id,{before:c,error:String(e.message||e)})}
   }
   if(!results.size||!this.host?.isConnected||!this.cfg.modules.clients||await this.actor()!==actor)return;
   const original=this.cfg.clients,next=original.map(c=>{
    const r=results.get(c.id);if(!r||!sameClientTarget(c,r.before))return c;
    if(r.error)return failedProfileRefresh(c,r.before,r.error);
    return profileOutcome(c,r.before,r.value);
   });
   if(!next.some((v,i)=>v!==original[i]))return;
   this.cfg.clients=next;
   try{await this.save()}catch(e){if(this.cfg.clients===next)this.cfg.clients=original;throw e}
   this.signature='';this.sync();
  }finally{this.refreshing=false;this.refreshButton()}
 }
 refreshButton(){
  const button=this.root?.querySelector<HTMLButtonElement>('.vgt-refresh');
  if(button){button.disabled=this.refreshing;button.setAttribute('aria-busy',String(this.refreshing))}
 }
 quickAdd(anchor:HTMLButtonElement,panel:HTMLElement){
  const label=access('addLink'), popup=anchoredPopover(anchor,panel,label,'dialog');
  popup.panel.classList.add('vgt-quick-add');
  el('h3',label,popup.panel);
  const form=el('form','',popup.panel);
  const input=el('input','',form);
  input.type='text';input.required=true;input.autocomplete='off';input.autofocus=true;
  input.placeholder=uiLabel('VGen 用户主页链接或 @ID');input.setAttribute('aria-label',input.placeholder);
  const feedback=el('p','',form);feedback.id='nya-quick-add-feedback';feedback.hidden=true;feedback.setAttribute('role','status');
  input.setAttribute('aria-describedby',feedback.id);
  const actions=el('div','',form);actions.className='vgt-quick-actions';
  button(actions,uiLabel('取消'),()=>{popup.close();anchor.focus()});
  const add=el('button',uiLabel('添加'),actions);add.type='submit';
  const showError=(key:string)=>{
   feedback.textContent=access(key);feedback.hidden=false;input.setAttribute('aria-invalid','true');input.focus();
  };
  input.oninput=()=>{feedback.hidden=true;input.removeAttribute('aria-invalid')};
  form.onsubmit=async event=>{
   event.preventDefault();
   if(add.disabled)return;
   let username:string;
   try{username=profileSlug(input.value)}catch{showError('invalidLink');return}
   if(hasClient(this.cfg.clients,username)){showError('duplicate');return}
   add.disabled=true;input.readOnly=true;form.setAttribute('aria-busy','true');
   try{
    const actor=await this.actor();let profile;
    try{profile=await this.bridge('profile',{value:{username}})}
    catch(error){
     if(popup.panel.matches(':popover-open'))showError(/HTTP 404/.test(String(error))?'notFound':'lookupFailed');
     return;
    }
    if(!popup.panel.matches(':popover-open'))return;
    if(await this.actor()!==actor){showError('lookupFailed');return}
    if(hasClient(this.cfg.clients,profile.username||username,profile.userID)){showError('duplicate');return}
    const fresh=newClient(username),client=resolvedClient(fresh,fresh,profile);if(!client){showError('lookupFailed');return}
    this.cfg.clients=[...this.cfg.clients,client];
    try{await this.save()}catch{
     this.cfg.clients=this.cfg.clients.filter(c=>c.id!==client.id);
     if(popup.panel.matches(':popover-open'))showError('saveFailed');
     return;
    }
    popup.close();anchor.focus();
   }finally{add.disabled=false;input.readOnly=false;form.removeAttribute('aria-busy')}
  };
  popup.panel.addEventListener('toggle',()=>{
   if(popup.panel.matches(':popover-open'))return;
   popup.panel.remove();anchor.setAttribute('aria-haspopup','menu');this.sync();
  });
  popup.open();input.focus();
 }
 private chatFeedback(message:string){
  const previous=this.root?.querySelector('.vgt-chat-feedback');previous?.remove();
  if(!this.host?.isConnected)return;
  const notice=el('p',message,this.root);notice.className='vgt-chat-feedback';notice.setAttribute('role','status');
  setTimeout(()=>notice.remove(),4500);
 }
 render(){
  this.root.querySelector('section')?.remove();
  const panel=el('section','',this.root);panel.className='vgt-panel';panel.dataset.theme=this.host.hasAttribute('data-dark')?'dark':'light';panel.dataset.collapsed=String(this.cfg.clientsSettings.collapsed);panel.dataset.empty=String(!this.cfg.clients.length);panel.setAttribute('aria-label',uiLabel('常用访问'));
  panel.style.setProperty('--vgt-row-height',this.cfg.clientsSettings.rowHeight+'px');
  panel.style.setProperty('--nya-clients-list-max',this.cfg.clientsSettings.minHeight+'px');
  const shell=el('div','',panel);shell.className='vgt-shell';
  const header=el('header','',shell);header.className='vgt-header';const title=el('h2','',header);title.className='vgt-title';el('span','',title).className='vgt-title-dot';el('span',uiLabel('常用访问'),title);
  const actions=el('div','',header);actions.className='vgt-header-actions';
  const refresh=button(actions,'',()=>this.refresh(true));refresh.className='vgt-icon-button vgt-refresh';
  setIcon(refresh,'refresh-cw',uiLabel('刷新资料'));this.refreshButton();
  const manage=el('button','',actions);manage.type='button';manage.className='vgt-icon-button';
  setIcon(manage,'more',uiLabel('常用访问操作'));
  const popup=anchoredPopover(manage,panel,uiLabel('常用访问操作'));popup.panel.classList.add('vgt-access-menu');
  popup.panel.addEventListener('toggle',()=>{if(!popup.panel.matches(':popover-open'))this.sync()});
  manage.onclick=()=>popup.panel.matches(':popover-open')?popup.close():popup.open();
  menuItem(popup.panel,'link',access('addLink'),()=>{popup.close();this.quickAdd(manage,panel)});
  menuItem(popup.panel,'settings',uiLabel('管理常用访问'),()=>{popup.close();this.manage()});
  const collapse=button(actions,'',async()=>{this.cfg.clientsSettings.collapsed=!this.cfg.clientsSettings.collapsed;await this.save();this.signature='';this.sync()});collapse.className='vgt-icon-button vgt-collapse';collapse.setAttribute('aria-expanded',String(!this.cfg.clientsSettings.collapsed));setIcon(collapse,'collapse',this.cfg.clientsSettings.collapsed?uiLabel('展开常用访问'):uiLabel('折叠常用访问'));
  if(this.cfg.clientsSettings.collapsed)return;
  const list=el('ul','',shell);list.className='vgt-list';if(!this.cfg.clients.length)el('li',uiLabel('在管理中添加常用访问'),list).className='vgt-empty';
  this.cfg.clients.forEach((c,index)=>{const row=el('li','',list);row.className='vgt-row';row.draggable=true;row.ondragstart=e=>e.dataTransfer.setData('text/plain',c.id);row.ondragover=e=>e.preventDefault();row.ondrop=async e=>{e.preventDefault();this.cfg.clients=reorder(this.cfg.clients,this.cfg.clients.findIndex(c=>c.id===e.dataTransfer.getData('text/plain')),index);await this.save();this.signature='';this.sync()};
   const cover=remoteImage(c.bannerURL);
   if(cover){row.dataset.cover='';row.style.setProperty('--vgt-cover-image',`url("${cover}")`)}

   const username=c.username||c.handle,chatKey=c.id+':'+(c.bindingRevision||username.toLowerCase());
   const talkLabel=ui('clients.chat');
   const chat=el('button','',row) as HTMLButtonElement;chat.type='button';
   chat.onclick=async event=>{
    if(!event.isTrusted||this.chatPending.has(chatKey))return;
    chat.disabled=true;
    this.chatPending.add(chatKey);chat.setAttribute('aria-busy','true');
    try{
     const getAccount=()=>this.actor();
     const actor=await getAccount();if(!actor){this.chatFeedback(access('chat.signIn'));return}
     let live=this.cfg.clients.find(row=>row.id===c.id);if(!sameClientTarget(live,c)){this.chatFeedback(access('chat.identity'));return}
     if(!currentClientIdentity(live)){
      const publicProfile=await rpc('native',{op:'profile',value:{username}});
      if(await getAccount()!==actor){this.chatFeedback(access('chat.identity'));return}
      const current=this.cfg.clients.find(row=>row.id===c.id),rebound=resolvedClient(current,c,publicProfile);
      if(!rebound){
       const now=this.cfg.clients.find(row=>row.id===c.id),conflict=now&&unverifyConflict(now,c,publicProfile);
       if(conflict){const prior=this.cfg.clients,next=prior.map(row=>row.id===c.id?conflict:row);this.cfg.clients=next;try{await this.save()}catch{if(this.cfg.clients===next)this.cfg.clients=prior}}
       this.chatFeedback(access('chat.identity'));return;
      }
      if(!sameClientTarget(this.cfg.clients.find(row=>row.id===c.id),c)){this.chatFeedback(access('chat.identity'));return}
      this.cfg.clients=this.cfg.clients.map(row=>row.id===c.id?rebound:row);await this.save();live=rebound;
     }
     if(!currentClientIdentity(live)||!this.host?.isConnected||!this.cfg.modules.clients||!sameClientTarget(this.cfg.clients.find(row=>row.id===c.id),c)||await getAccount()!==actor){this.chatFeedback(access('chat.identity'));return}
     const result=await rpc('native-profile-chat-open',{payload:{userID:live.userID,expectedAccount:actor,contact:live.bindingProof}}).catch(()=>'failed');
     if(result!=='opened')this.chatFeedback(access('chat.'+result));
    }catch{this.chatFeedback(access('chat.failed'))}finally{
     this.chatPending.delete(chatKey);
     for(const trigger of this.root?.querySelectorAll<HTMLButtonElement>('.vgt-avatar-chat')||[]){
      if(trigger.dataset.chatKey===chatKey){trigger.disabled=false;trigger.removeAttribute('aria-busy')}
     }
    }
   };
   chat.className='vgt-avatar-chat';chat.dataset.chatKey=chatKey;
   chat.disabled=this.chatPending.has(chatKey);if(chat.disabled)chat.setAttribute('aria-busy','true');
   chat.setAttribute('aria-label',talkLabel+' @'+username);chat.title=talkLabel+' @'+username;
   const avatar=remoteImage(c.avatarURL);
   const placeholder=()=>{
    const symbol=el('span','',chat);symbol.className='vgt-avatar-placeholder';symbol.setAttribute('aria-hidden','true');setIcon(symbol,'chat','');
   };
   if(avatar){
    const image=el('img','',chat) as HTMLImageElement;image.alt='';
    image.addEventListener('error',()=>{image.remove();placeholder()},{once:true});image.src=avatar;
   }else placeholder();
   const marker=el('span','',chat);marker.className='vgt-avatar-chat-marker';marker.setAttribute('aria-hidden','true');setIcon(marker,'chat','');
   const link=el('a','',row);link.className='vgt-client-link';link.href='https://vgen.co/'+encodeURIComponent(c.username||c.handle);link.target='_blank';link.rel='noreferrer';
   const handle='@'+username;
   const meta=el('span','',link);meta.className='vgt-client-text';
   const identity=el('span','',meta);identity.className='vgt-client-identity';
   el('span',c.displayName||handle,identity).className='vgt-client-name';
   el('span',handle,identity).className='vgt-client-handle';
   const summary=visibleClientNote(c)||c.announcementMessage;
   el('span',summary||'',meta).className='vgt-client-hint';
   const date=(v:any)=>v?uiDate(new Date(v),'date')||'—':'—';el('span',ui('clientVisits.updates',{service:date(c.lastServiceUpdate),portfolio:date(c.lastPortfolioUpdate)}),meta).className='vgt-client-updates';row.title=[c.displayName,handle,visibleClientNote(c),c.announcementMessage,c.userID?ui('clientVisits.userId',{id:c.userID}):'',c.refreshError].filter(Boolean).join('\n');
  });
 }
}
