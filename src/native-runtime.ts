import {installHomeFeedStats} from './home-feed-stats';
import {installBrowseReader} from './browse-reader';
import {bulkDraft,bulkSelector} from './bulk-work-tags';
import {trustedWorkIdentity} from './trusted-native-work';
import {installReviewDraftScope} from './review-ai-identity';
import {installDeliveryDraftFacts} from './native-delivery-draft';
import {installScopeDraftFacts} from './native-proposal-draft';
import {createNotificationDrawer} from './notification-drawer';
import {createNotificationBadge} from './notification-badge';
import {installClientReviewSignals} from './client-review-signals';
import {installNativeAttachmentReader} from './native-attachment-field';
import {installUploadStatus} from './upload-status';
import {installPortfolioAdapter} from './portfolio-adapter';
import {buildInfo} from './build-info';
import {installLocaleSourceReader} from './locale/native-source';
import {WorkUploadAdapter as VGenUploadAdapter} from './work-upload-adapter';
import {observeNativeWorkValues} from './upload-adapter';
import {workPresetResources} from './work-preset-resources';
import {ReadGate} from './read-gate';
import {ChatNetworkHooks} from './network-hooks';
import {StreamChatAdapter,reactValue,channelCid,streamSelfId,messageFromElement,MESSAGE_SELECTOR} from './stream-chat-adapter';
import {installChatLanguageGuard} from './chat-language-guard';
import {installNativeDisplayCurrency} from './native-display-currency';
import {installDisplayMoney} from './display-money';
import {installOrderAnswerTranslation} from './order-answer-translation';

import {profileSlug,refreshProfile} from './client-profile';
import {clearChatSearch,createNativeChatRecords,locateChatMessage,reactionChannelFromDocument,readChannelFromDocument} from './chat-native';
import {createChatBridge} from './chat-bridge';
import {installChatInitialPosition} from './chat-initial-position';

export function installNative(){
 if((window as any).__nyaNative)return;(window as any).__nyaNative=true;installLocaleSourceReader();
 installNativeAttachmentReader(document);installReviewDraftScope(document);installDeliveryDraftFacts(document);installScopeDraftFacts(document);
 const clientReviewSignals=installClientReviewSignals(document);
 const configurePortfolio=installPortfolioAdapter();
 const configureHomeFeed=installHomeFeedStats();
 const uploads=installUploadStatus();
 const notificationDrawer=createNotificationDrawer(),notificationBadge=createNotificationBadge(document);
 const languageGuard=installChatLanguageGuard(document,root=>{
  const channel=new StreamChatAdapter(root).findChannel(),cid=channelCid(channel);
  return cid?JSON.stringify([streamSelfId(channel.getClient?.()),cid]):'';
 },!/Android|iPhone|iPad|iPod|BlackBerry|Windows Phone|Opera Mini|Mobile/i.test(navigator.userAgent));
 const orderTranslation=installOrderAnswerTranslation(document,field=>reactValue(field,'commissionID'),field=>
  !!(reactValue(field,'store')??reactValue(document.querySelector('[class*="Navbar__"],[class*="NavBar__"],[class*="Header__"]'),'store'))?.getState?.()?.session?.userID);
 const displayMoney=installDisplayMoney(document);
 installBrowseReader(document);
 installNativeDisplayCurrency(document);
 for(const event of ['nya-route','popstate','pagehide'])window.addEventListener(event,()=>{languageGuard.reset();orderTranslation.reset();if(event!=='pagehide'){orderTranslation.schedule();displayMoney.schedule()}});
 let cfg={
  modules:{chatRead:true,chatJump:true,showcase:true},keepUnread:false,
  showSeen:true,showTimestamps:true,showReadBadge:true,autoCollapseDiscovery:true,dateFormats:undefined as {locale:string,time:Intl.DateTimeFormatOptions,dateTime:Intl.DateTimeFormatOptions}|undefined,
  labels:{recording:'诊断正在记录',stopExport:'停止并导出',confirming:'正在等待已读确认',unread:'未读 · 点击标记为已读',readByMe:'我已读',readByOther:'对方已读',seen:'[已读]'},
 };
 const gate=new ReadGate({enabled:true});
 let initialReadConfig=true;
 const readFailures=new Set<string>();
 const confirmedResponses=new Map<string,{channel:any;reason:string;id:string;account:string}>();
 const events:any[]=[];let recording=false,startedAt='';
 try{const prior=JSON.parse(sessionStorage.getItem('nya-diagnostic-session')||'null');if(prior){recording=prior.recording===true;startedAt=prior.startedAt||'';if(Array.isArray(prior.events))events.push(...prior.events.slice(-500))}}catch{}
 const persist=()=>{try{sessionStorage.setItem('nya-diagnostic-session',JSON.stringify({recording,startedAt,events}))}catch{}};
 const record=(event:any)=>{if(!recording)return;events.push({type:event.type,at:event.at||new Date().toISOString(),kind:event.kind,status:event.status,reason:event.reason});if(events.length>500)events.shift();persist()};
 const openRead=(cid:string,channel:any,reason='manual-click')=>{
  if(!gate.enabled||typeof channel?.markRead!=='function')return;
  const user=streamSelfId(channel.getClient?.()),target=gate.latest.get(cid)?.id;
  if(user&&!gate.account)gate.setAccount(user);
  if(!target||user&&user!==gate.account)return;
  if(gate.confirmations.has(cid)){
   if(reason!=='manual-click'&&gate.confirmations.get(cid)?.targetId!==target)confirmedResponses.set(cid,{channel,reason,id:target,account:gate.account});
   return;
  }
  confirmedResponses.delete(cid);
  readFailures.delete(cid);
  const result=gate.manualRelease(cid,(data:any)=>channel.markRead(data),reason);
  if(result.operation)void result.operation.catch(()=>{
   if(reason==='manual-click'){readFailures.add(cid);document.dispatchEvent(new Event('nya-chat-changed'))}
  }).finally(()=>{
   // Keep only the latest successfully sent response, never an unrelated new arrival.
   if(gate.confirmations.has(cid))return;
   const queued=confirmedResponses.get(cid);confirmedResponses.delete(cid);
   if(queued&&gate.account===queued.account&&gate.latest.get(cid)?.id===queued.id)openRead(cid,queued.channel,queued.reason);
  });
 };
 const releaseRead=(cid:string,reason:string)=>{
  const channel=chatBridge.channel(cid)||readChannelFromDocument(cid)||[...adapters.values()].find(adapter=>adapter.conversationId()===cid)?.findChannel();
  openRead(cid,channel,reason);
 };
 const hooks=new (ChatNetworkHooks as any)({windowObject:window,onNativeUpload:uploads.observe,readGate:gate,onDiagnosticEvent:record,
  resolveReplyChannel:(cid:string)=>chatBridge.channel(cid)||readChannelFromDocument(cid),
  resolveReactionChannel:(id:string,cid?:string)=>(cid&&chatBridge.channel(cid))||reactionChannelFromDocument(id),
  refreshNativeBoundary:(cid:string,channel:any)=>{
   const user=streamSelfId(channel.getClient?.());
   if(!user||gate.account&&gate.account!==user)return false;
   if(!gate.account)gate.setAccount(user);
   const latest=channel.state?.latestMessages;
   for(const message of latest?.length?latest:channel.state?.messages||[])gate.observeLatest(cid,message,true);
   return true;
  },
  onConfirmedReaction:(cid:string,channel:any)=>channel?openRead(cid,channel,'confirmed-reaction'):releaseRead(cid,'confirmed-reaction'),
  onConfirmedReply:(cid:string,channel:any)=>channel?openRead(cid,channel,'confirmed-reply-boundary'):releaseRead(cid,'confirmed-reply-boundary'),
 });hooks.configureRead(true);hooks.configureDiagnostics(recording);
 for(const event of ['pointerdown','input','change','scroll'])document.addEventListener(event,()=>record({type:'ui.'+event}),{capture:true,passive:true});
 for(const method of ['pushState','replaceState'] as const){const original=history[method];history[method]=function(...args:any[]){const result=original.apply(this,args as any);window.dispatchEvent(new Event('nya-route'));record({type:'route.change'});return result}}
 const fields=new Map<string,any>();let sequence=0;
 const presetResources=workPresetResources();
 const observedWorkStores=new Map<any,()=>void>();
 const observedWorkSurfaces=new Map<Element,{discovery:Element|null;dispose:()=>void}>();
 const workValueChanged=()=>document.dispatchEvent(new Event('nya-work-value-change'));
 const workIdentity=new WeakMap<Element,{key:string;epoch:number;stamp:string}>();
 let workEpoch=0;
 const writable=(element:HTMLElement)=>!element.matches(':disabled,[readonly],[aria-disabled=true],[data-slate-readonly=true]')&&!element.closest('fieldset[disabled]');
 const bind=(element:HTMLElement,kind:string,target:any,extra:any={})=>{
  if(!element||!target||!writable(element))return;let id=element.dataset.nyaField;
  if(id&&fields.has(id)){Object.assign(fields.get(id),{...extra,target});return}
  id=String(++sequence);element.dataset.nyaField=id;element.dataset.nyaKind=kind;element.dispatchEvent(new CustomEvent('nya-native-field-bound',{bubbles:true,composed:true}));fields.set(id,{element,kind,target,...extra});
 };
 const adapters=new Map<Element,StreamChatAdapter>();
 const chatBridge=createChatBridge(gate);
 const changedReads=new Set<string>();
 gate.onChange=(cid:string)=>{
  if(!changedReads.size)queueMicrotask(()=>{
   for(const cid of changedReads)chatBridge.readChanged(cid);
   changedReads.clear();
   document.dispatchEvent(new Event('nya-chat-changed'));
  });
  changedReads.add(cid);
 };
 const chatRecords=createNativeChatRecords(chatBridge.client);
 chatBridge.onConnection((account:string)=>{
  if(gate.account!==account){readFailures.clear();confirmedResponses.clear()}
  gate.setAccount(account);
  document.dispatchEvent(new Event('nya-chat-changed'));
 });
 window.addEventListener('pagehide',()=>chatBridge.disconnect());
 const searchRequests=new Map<string,AbortController>();
 const initialChatPosition=installChatInitialPosition(document,(account,cid)=>searchRequests.has(JSON.stringify([account,cid])));
 window.addEventListener('pagehide',initialChatPosition.reset);
 const diagnostics=()=>({version:buildInfo.version,build:buildInfo.commit,channel:buildInfo.channel,recording,startedAt,eventCount:events.length,events:[...events],fields:[...fields.values()].map(f=>({kind:f.kind,connected:f.element.isConnected})),chat:{enabled:cfg.modules.chatRead,keepUnread:gate.enabled,pendingChannels:gate.pending.size,latestChannels:gate.latest.size},route:/creator/.test(location.pathname)?'creator':/commission|my-orders|my-requests/.test(location.pathname)?'orders':'public'});
 let monitor:HTMLDivElement|null=null;
 const syncMonitor=()=>{
  if(!recording){monitor?.remove();monitor=null;return}
  if(monitor?.isConnected){
   (monitor.firstChild as Text).data=cfg.labels.recording;
   monitor.querySelector('button').textContent=cfg.labels.stopExport;return;
  }
  if(!document.body)return;
  monitor=document.createElement('div');
  monitor.dataset.nya='';monitor.setAttribute('translate','no');
  Object.assign(monitor.style,{position:'fixed',top:'12px',left:'50%',transform:'translateX(-50%)',zIndex:'2147483647',display:'flex',alignItems:'center',gap:'12px',padding:'8px 12px',borderRadius:'8px',background:'#242b2c',color:'#fff',font:'13px system-ui'});
  monitor.append(cfg.labels.recording);
  const stop=document.createElement('button');stop.type='button';stop.textContent=cfg.labels.stopExport;
  stop.onclick=()=>{
   record({type:'session.stop'});recording=false;persist();hooks.configureDiagnostics(false);
   const url=URL.createObjectURL(new Blob([JSON.stringify(diagnostics(),null,2)],{type:'application/json'}));
   const a=document.createElement('a');a.href=url;a.download='VGenToolNya-diagnostic.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);syncMonitor();
  };
  monitor.append(stop);document.body.append(monitor);
 };
 if(document.body)syncMonitor();else document.addEventListener('DOMContentLoaded',syncMonitor,{once:true});
 const scan=()=>{
  for(const [id,f]of fields)if(!cfg.modules.showcase||!f.element.isConnected||!writable(f.element)){delete f.element.dataset.nyaField;delete f.element.dataset.nyaKind;fields.delete(id)}
  const workStores=new Set<any>(),workSurfaces=new Set<Element>();
  const snapshots=new Map<string,ReturnType<VGenUploadAdapter['read']>>();
  if(cfg.modules.showcase)for(const surface of document.querySelectorAll(VGenUploadAdapter.modalSelector)){
   const a=new VGenUploadAdapter(surface);if(!a.bridge()||!a.isOpen())continue;
   workSurfaces.add(surface);
   const discovery=a.findDiscoverySection(),observed=observedWorkSurfaces.get(surface);
   if(!observed||observed.discovery!==discovery){
    observed?.dispose();
    observedWorkSurfaces.set(surface,{discovery,dispose:observeNativeWorkValues(surface,discovery,workValueChanged)});
   }
   const store=a.store();if(store){
    workStores.add(store);
    if(!observedWorkStores.has(store)&&typeof store.subscribe==='function'){
     const signature=()=>{
      const state=store.getState(),showcase=state?.showcase,b=showcase?.body;
      return [state?.session?.userID,showcase?.isModalOpen,b?.showcaseID,b?.userID,b?.isFromVerifiedCommission,b?.commissionID,
       state?.commission?.body?.commissionID,state?.commission?.body?.userID,state?.commission?.body?.finalDelivery?.verifiedShowcaseID,b?.title,b?.description,b?.tags,b?.searchCategoryVariantKeys,
       b?.isAvailableAsService,b?.linkedServiceID,b?.hasTaggedCharacterProfiles,b?.taggedCharacterProfiles,b?.containsMatureContent,b?.contentWarnings,b?.isDraft];
     };
     let previous=signature();
     observedWorkStores.set(store,store.subscribe(()=>{
      const next=signature();if(next.every((value,index)=>value===previous[index]))return;previous=next;
      workValueChanged();
     }));
    }
   }
   const nativeIdentity=trustedWorkIdentity(a,store);
   const original=store?.getState?.(),key=JSON.stringify([original?.session?.userID,original?.showcase?.body?.showcaseID,nativeIdentity?.commissionId,!!nativeIdentity]);
   let identity=workIdentity.get(surface);
   if(!identity||identity.key!==key){identity={key,epoch:++workEpoch,stamp:crypto.randomUUID()};workIdentity.set(surface,identity)}
   const epoch=()=>identity.epoch;
   if(nativeIdentity)(surface as HTMLElement).dataset.nyaWorkStamp=identity.stamp;
   else delete (surface as HTMLElement).dataset.nyaWorkStamp;
   const globalMeta={work:()=>({store:a.store(),metadata:a.metadata()}),epoch,scope:()=> (surface as HTMLElement).dataset.nyaField,
    writeIdentity:()=>nativeIdentity&&{...nativeIdentity,stamp:identity.stamp}};
   bind(surface as HTMLElement,'global',{read:()=>JSON.stringify(a.read({includeDiscovery:true,includeDiscoverySchema:true,includeProperties:true}))},globalMeta);
   bind(a.findTitleInput(),'title',{read:()=>a.read().title},globalMeta);
   bind(a.findDescriptionEditor(),'description',{read:()=>a.read().description},globalMeta);
   bind(a.findTagInput(),'tags',{read:()=>JSON.stringify(a.read().tags)},{...globalMeta,limit:()=>a.bridge()?.tagLimit});
   bind(discovery,'discovery',{read:()=>JSON.stringify(a.read({includeDiscovery:true}).discoveryValues)},{...globalMeta,schema:()=>a.read({includeDiscoverySchema:true}).discoverySchema});
   if(cfg.modules.showcase&&cfg.autoCollapseDiscovery)a.collapseDiscovery();
   snapshots.set((surface as HTMLElement).dataset.nyaField,a.read({includeDiscovery:true,includeDiscoverySchema:true,includeProperties:true}));
  }
  if(cfg.modules.showcase)for(const body of document.querySelectorAll<HTMLElement>(bulkSelector)){
   const draft=bulkDraft(body);if(!draft)continue;
   workSurfaces.add(body);
   const {account,ids,kind}=draft,key=JSON.stringify([account,ids,kind]);
   let identity=workIdentity.get(body);
   if(!identity||identity.key!==key){
    if(body.dataset.nyaField){fields.delete(body.dataset.nyaField);delete body.dataset.nyaField}
    identity={key,epoch:++workEpoch,stamp:crypto.randomUUID()};workIdentity.set(body,identity);
   }
   const {epoch,stamp}=identity;
   body.dataset.nyaWorkStamp=stamp;
   if(!observedWorkSurfaces.has(body)){
    const observer=new MutationObserver(records=>{
     if(records.some(r=>[...r.addedNodes,...r.removedNodes].some(n=>n instanceof Element&&!n.matches('[data-nya]'))))workValueChanged();
    });
    observer.observe(body,{childList:true,subtree:true});
    const stop=observeNativeWorkValues(body,body,workValueChanged);
    observedWorkSurfaces.set(body,{discovery:body,dispose:()=>{observer.disconnect();stop()}});
   }
   bind(body,kind,{read:()=>bulkDraft(body)?.value??draft.value},{bulk:true,scope:()=>body.dataset.nyaField,epoch:()=>epoch,
    writeIdentity:()=>({account,showcaseId:'',stamp,bulk:{ids,before:draft.value}}),
    limit:()=>draft.kind==='tags'?draft.limit:undefined,schema:()=>draft.kind==='discovery'?draft.schema:[]});
  }
  for(const [id,f] of fields)if(f.bulk&&!workSurfaces.has(f.element)){
   delete f.element.dataset.nyaField;delete f.element.dataset.nyaKind;delete f.element.dataset.nyaWorkStamp;fields.delete(id);
  }
  for(const [surface,{dispose}] of observedWorkSurfaces)if(!workSurfaces.has(surface)){dispose();observedWorkSurfaces.delete(surface)}
  for(const [store,dispose] of observedWorkStores)if(!workStores.has(store)){dispose();observedWorkStores.delete(store)}
  return cfg.modules.showcase?[...fields].map(([id,f])=>{
   const scope=f.scope?.(),snapshot=snapshots.get(scope);
   let value;
   if(!snapshot)value=f.target.read();
   else if(f.kind==='global')value=JSON.stringify(snapshot);
   else if(f.kind==='discovery')value=JSON.stringify(snapshot.discoveryValues);
   else if(f.kind==='tags')value=JSON.stringify(snapshot.tags);
   else value=f.kind==='title'?snapshot.title:snapshot.description;
   return {id,bulk:f.bulk,kind:f.kind,value,schema:f.kind==='discovery'?(snapshot?.discoverySchema??f.schema?.()??[]):[],limit:f.kind==='tags'?snapshot?.tagLimit??f.limit?.():undefined,scope,epoch:f.epoch?.(),writeIdentity:f.writeIdentity?.()};
  }):[];
 };
 const refreshChat=()=>{
  initialChatPosition.refresh();
  languageGuard.refresh();
  const active=gate.enabled||cfg.modules.chatRead||cfg.showTimestamps||cfg.modules.chatJump;
  for(const [surface,a]of adapters)if(!surface.isConnected||!active){a.cleanup();adapters.delete(surface)}
  if(active)for(const surface of document.querySelectorAll('.str-chat__channel')){
   let a=adapters.get(surface);if(!a){a=new StreamChatAdapter(surface);adapters.set(surface,a)}
   a.refresh({settings:{keepUnread:gate.enabled,read:cfg.modules.chatRead,showSeen:cfg.modules.chatRead&&cfg.showSeen,showTimestamps:cfg.showTimestamps,showReadBadge:cfg.modules.chatRead&&cfg.showReadBadge,dateFormats:cfg.dateFormats,labels:cfg.labels,readFailed:readFailures.has(a.conversationId())},readGate:gate,onManualRead:openRead} as any);
  }
 };
 function communicationChannel(markOwn?:boolean){
  const surfaces=[...document.querySelectorAll<HTMLElement>('.str-chat__channel')];
  let current:{surface:HTMLElement;channel:any;account:string;cid:string}|undefined;
  for(const surface of surfaces){
   if(!surface.checkVisibility()||surface.closest('[inert],[hidden],[aria-hidden=true]'))continue;
   if(!surface.querySelector('.str-chat__list,.str-chat__message-list,textarea[data-testid=message-input]'))continue;
   const channel=new StreamChatAdapter(surface).findChannel(),cid=channelCid(channel),account=streamSelfId(channel?.getClient?.());
   if(!cid||!account)continue;
   if(current&&current.cid!==cid){current=undefined;break}
   current={surface,channel,account,cid};
  }
  if(markOwn!==undefined){
   for(const s of surfaces)s.toggleAttribute('data-nya-comm-active',s===current?.surface);
   if(current){
    const {surface,account,cid,channel}=current;
    if(surface.dataset.nyaChatCid!==cid)surface.dataset.nyaChatCid=cid;
    if(markOwn)for(const row of surface.querySelectorAll<HTMLElement>(MESSAGE_SELECTOR)){
     const m=messageFromElement(row,channel),user=m?.user?.id||m?.user_id;
     if(user){const own=String(user===account);if(row.dataset.nyaChatOwn!==own)row.dataset.nyaChatOwn=own}
     else row.removeAttribute('data-nya-chat-own');
    }
   }
  }
  return current;
 }
 document.addEventListener('nya-command',async(event:CustomEvent)=>{
  const {id,op,field,value}=event.detail||{};try{let result:any;
   switch(op){
    case 'scan':result=scan();break;
    case 'refresh-chat':refreshChat();result=true;break;
    case 'communication-context':{
     const current=value?.identityOnly===true?null:communicationChannel(value?.markOwn===true);
     const surface=document.querySelector('[class*="Navbar__"],[class*="NavBar__"],[class*="Header__"]');
     const session=reactValue(surface,'store')?.getState?.()?.session?.userID;
     result={account:current?.account||streamSelfId(chatBridge.client())||session||gate.account||'',cid:current?.cid||''};break;
    }
    case 'communication-quote':{
     result='';const current=communicationChannel();
     if(!current||value?.account!==current.account||value.cid!==current.cid||typeof value?.token!=='string'||!/^[a-f0-9-]{36}$/.test(value.token))break;
     const row=current.surface.querySelector('[data-nya-comm-quote="'+value.token+'"]');
     if(!row||!row.matches(MESSAGE_SELECTOR))break;
     const message=messageFromElement(row,current.channel);
     if(typeof message?.text==='string'&&!['system','deleted','error','ephemeral'].includes(message.type))result=message.text.slice(0,4000);
     break;
    }
    case 'chat-records':refreshChat();result={...chatRecords.collect(value),connection:chatBridge.connection()};break;
    case 'chat-drawer-prepare':result=chatBridge.prepareDrawer(value);break;
    case 'chat-drawer-release':if(typeof value==='string')chatBridge.stopDrawerWatch(value);result=true;break;
    case 'chat-page':result=await chatBridge.page(value);break;
    case 'chat-open':result=await chatBridge.open(value);break;
    case 'chat-profile-nav':result=chatBridge.navigateProfile(value);break;
    case 'chat-shelved':result=await chatBridge.shelved(value);break;
    case 'chat-unhighlight':{
     if(typeof value?.account!=='string'||typeof value?.cid!=='string'){result=false;break}
     const key=JSON.stringify([value.account,value.cid]);
     searchRequests.get(key)?.abort();
     clearChatSearch(value.account,value.cid);
     result=true;break;
    }
    case 'chat-locate':{
     if(!value||typeof value.account!=='string'||typeof value.cid!=='string'||typeof value.id!=='string'||value.id.length>255||
      value.query!==undefined&&(typeof value.query!=='string'||value.query.length>300)){result=false;break}
     const key=JSON.stringify([value.account,value.cid]), request=new AbortController();
     searchRequests.get(key)?.abort();searchRequests.set(key,request);
     initialChatPosition.cancelFor(value.account,value.cid);
     try{result=await locateChatMessage(value,chatBridge.open,request.signal)}finally{
      if(searchRequests.get(key)===request)searchRequests.delete(key);
     }
     break;
    }
    case 'display-currency':displayMoney.configure(value);result=true;break;
    case 'config':configureHomeFeed(value?.homeFeedStats??undefined);if(value?.uploadStatus){uploads.configure(value.uploadStatus);hooks.configureUpload(value.uploadStatus.enabled)}if(value?.clientReviews)clientReviewSignals.configure(value.clientReviews);if(value?.notificationUI){notificationDrawer.configure(value.notificationUI);notificationBadge.configure(value.notificationUI)}if(value?.portfolio)configurePortfolio(value.portfolio);if(value?.orderTranslation)orderTranslation.configure(value.orderTranslation);if(value?.chatLanguage)languageGuard.configure(value.chatLanguage);if(value?.keepUnread===false)confirmedResponses.clear();cfg={...cfg,...value,modules:{...cfg.modules,...value.modules},labels:{...cfg.labels,...value.labels}};gate.configure({enabled:cfg.keepUnread,resumeStartup:initialReadConfig});initialReadConfig=false;if(typeof value?.modules?.chatJump==='boolean')initialChatPosition.configure(cfg.modules.chatJump);syncMonitor();result=gate.enabled;break;
    case 'work-presets-context':{
     const f=field!==undefined?fields.get(field):Array.from(fields.values()).find(value=>value.kind==='global'&&value.element.isConnected&&value.element.getClientRects().length);
     if(f?.bulk&&f.element.isConnected){result={discoverySchema:f.schema(),tagLimit:f.limit()};break}
     if(field!==undefined&&(!f?.element.isConnected||f.kind!=='global'))throw Error('unavailable');
     const native=f?.work?.(), read=native&&native.store;
     result=await presetResources(read,native?.metadata??{},value===true,value!=='schema');break;
    }
    case 'read':{const f=fields.get(field);if(!cfg.modules.showcase||!f?.element.isConnected)throw Error('组件已卸载');result=f.target.read();break}
    case 'profile':result=await refreshProfile({username:profileSlug(value.username)},fetch,true);break;
    case 'diagnostic-start':recording=true;startedAt=new Date().toISOString();events.length=0;hooks.configureDiagnostics(true);record({type:'session.start'});syncMonitor();result=diagnostics();break;
    case 'diagnostic-stop':record({type:'session.stop'});recording=false;persist();hooks.configureDiagnostics(false);syncMonitor();result=diagnostics();break;
    case 'diagnostic':result=diagnostics();break;
    default:throw Error('未知原生操作');
   }
   document.dispatchEvent(new CustomEvent('nya-result',{detail:{id,ok:true,result}}));
  }catch(e){document.dispatchEvent(new CustomEvent('nya-result',{detail:{id,ok:false,error:e.message}}))}
 });
 document.dispatchEvent(new Event('nya-native-ready'));
}

