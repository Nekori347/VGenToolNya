import {detachExtensionListener} from './extension-lifecycle';
import {createHomeFeedSwitch} from './home-feed-switch';
import {createBrowseEnhancements} from './browse-enhancements';
import {shouldScanNativeWork,workCandidateSelector} from './work-scan-surface';
import {checkedTrustedWorkWrite,type TrustedWorkWrite} from './trusted-native-work';
import type {DisplayExchangeRateTable} from './display-exchange-rates';
import type {MoneyColumns} from './display-money';
import {createReviewAi} from './review-ai';
import {createCommissionTextPresets} from './commission-text-presets';
import {orderPresetRoute} from './order-text-presets';
import {createDeliveryDrop} from './delivery-drop';
import {installAttachmentDownloads} from './attachment-download-ui';
import {portfolioStatsSwitch} from './portfolio-stats-switch';
import {observeCreatorTitleBlock} from './portfolio-title';
import {observePortfolioFilterTranslation,observeCreatorCommissionFilterTranslation,observePublicCommissionFilterTranslation} from './portfolio-filter-translation';
import {mountHomepagePreviewCardFlow} from './home-card-layout';
import {createUserCopy} from './user-copy';
import {activePack} from './locale/packs';
import {activeUserLocale} from './active-ai-locale';
import {setUIPack,ui,uiLabel,nativeUI,uiTypography,uiDateSettings} from './locale/ui-language';
import {createLocaleInspector} from './locale/inspector';
import {createGlobalControls} from './global-controls';
import {deepQueryAll} from './upload-adapter';
import {fitUploadSidebar} from './upload-sidebar-layout';
import {resourceChanges} from './resource-changes';
import {installUIFonts} from './ui-appearance';

import {installCommunication} from './communication-runtime';
import {createSettingsWindow} from './settings-window';

import {needsBusinessScan} from './business-refresh';
import {notificationLabels} from './notification-labels';
import {createQuickPhrases} from './chat-quick-phrases';
import {createChatWorkspace} from './chat-workspace';
import {chatLauncher} from './chat-launcher';
import {chatCSS} from './chat-style';
import type {ContentScriptContext} from 'wxt/utils/content-script-context';
import {rpc,mount,button,el,theme} from './ui';
import {localize,bilingualCSS,configureLocale,disposeLocale} from './localize';
import {configWithDefaults,presetEnabled} from './core';
import {contentConfigImpact,sameConfigValue} from './content-config-impact';
import {ClientsPanel} from './clients';
import {mountWorkPresetField} from './work-preset-toolbar';
import {openWorkPresetEditor} from './work-preset-editor';
import {normalizeSchema,type DiscoveryOption,type WorkKind} from './work-presets';

export async function installContent(ctx:ContentScriptContext,setChatEntry:(handler:(trigger:HTMLElement)=>boolean)=>void,nativeChatFallback:(trigger:HTMLElement)=>void){
 if(document.querySelector('[data-nya-main]'))return;
 let cfg:ReturnType<typeof configWithDefaults>|undefined;
 let stored:ReturnType<typeof configWithDefaults>;
 let newest:unknown, configRevision=0;
 let applyConfig:((forceNative?:boolean)=>Promise<unknown>)|undefined;
 const receiveConfig:Parameters<typeof chrome.runtime.onMessage.addListener>[0]=(msg,_sender,reply)=>{
  if(msg.type!=='config-updated')return;
  newest=msg.config;
  if(cfg){
   const next=configWithDefaults(newest);
   if(!sameConfigValue(stored,next)||!sameConfigValue(cfg,next)){configRevision++;Object.assign(cfg,next);stored=structuredClone(cfg)}
  }else configRevision++;
  if(!applyConfig){reply({ok:true});return}
  applyConfig().then(()=>reply({ok:true}),()=>reply({ok:false}));return true;
 };
 chrome.runtime.onMessage.addListener(receiveConfig);
 ctx.onInvalidated(()=>detachExtensionListener(()=>chrome.runtime?.onMessage?.removeListener(receiveConfig)));
 const loaded=await rpc('load');if(ctx.isInvalid)return;
 cfg=configWithDefaults(configRevision?newest:loaded);stored=structuredClone(cfg);
 installAttachmentDownloads(()=>!ctx.isInvalid&&cfg?.attachmentBatchDownloads!==false);
 setUIPack(activePack(cfg));configureLocale(activePack(cfg));localize(cfg.displayMode);
 ctx.onInvalidated(disposeLocale);
 ctx.onInvalidated(installUIFonts());
 const localeStyle=document.createElement('style');localeStyle.dataset.nya='';localeStyle.textContent=bilingualCSS;(document.head||document.documentElement).append(localeStyle);
 ctx.onInvalidated(()=>localeStyle.remove());
 const pending=new Map();
 ctx.addEventListener(document,'nya-result',(event:CustomEvent)=>{const p=pending.get(event.detail?.id);if(p){pending.delete(event.detail.id);event.detail.ok?p.resolve(event.detail.result):p.reject(Error(event.detail.error))}});
 const bridge=(op:string,extra:any={})=>new Promise<any>((resolve,reject)=>{if(ctx.isInvalid){reject(Error('扩展已重新加载'));return}const id=crypto.randomUUID();const timer=ctx.setTimeout(()=>{pending.delete(id);reject(Error('原生操作超时，请检查页面或重试'))},op==='profile'?60000:op==='chat-locate'?20000:10000);pending.set(id,{resolve:v=>{clearTimeout(timer);resolve(v)},reject:e=>{clearTimeout(timer);reject(e)}});document.dispatchEvent(new CustomEvent('nya-command',{detail:{id,op,...extra}}))});
 // Resolve the startup read gate as soon as storage returns, before DOM setup.
 const pushRead=()=>bridge('config',{value:{keepUnread:cfg.keepUnread}});
 // Handle either document_start script registering its listener first.
 ctx.addEventListener(document,'nya-native-ready',()=>{(applyConfig||pushRead)(true).catch(()=>{})});
 applyConfig=pushRead;
 void pushRead().catch(()=>{});
 if(!document.body)await new Promise<void>(resolve=>document.addEventListener('DOMContentLoaded',()=>resolve(),{once:true}));
 if(ctx.isInvalid)return;
 const {host}=mount(document.body);host.dataset.nyaMain='';host.style.display='contents';theme(host,cfg);
 const findNativeField=(id:string)=>document.querySelector<HTMLElement>(`[data-nya-field="${id}"]`)||[...document.querySelectorAll('.ReactModal__Content')].flatMap(root=>deepQueryAll(root,`[data-nya-field="${id}"]`))[0] as HTMLElement;
 const attached=new Map<string,ReturnType<typeof mountWorkPresetField>>();let scanning=false,queued=false,workQueued=false,workMicrotask=false;
 const saveClients=async()=>{
  const sizes=Object.fromEntries(Object.entries(cfg.clientsSettings).filter(([key,value])=>value!==stored.clientsSettings[key]));
  await rpc('save-patch',{config:{clientsSettings:sizes},clientChanges:resourceChanges(stored.clients,cfg.clients)});
 };
 const settingsWindow=createSettingsWindow(()=>cfg);
 const communication=installCommunication({bridge,locale:()=>activeUserLocale(cfg),openSettings:(route)=>settingsWindow.open(route||'chat/communication'),scopeChanged:()=>{void configureChat().catch(()=>{})}});
 let orderTextPresets:ReturnType<typeof createCommissionTextPresets>|undefined;
 const openSettings=()=>settingsWindow.open('clients');
 let workManager:ReturnType<typeof openWorkPresetEditor>|undefined;
 let workSchema:DiscoveryOption[]=[],schemaSignature='';
 const workScopes=new Map<string,string>(),warmWorkScopes=new Set<string>(),workWriteTargets=new Map<string, Omit<TrustedWorkWrite,'value'>>();
 void rpc('work-presets-schema').then(value=>{if(!schemaSignature)workSchema=normalizeSchema(value);workManager?.refresh()}).catch(()=>{});
 function shareSchema(raw:unknown){
  const schema=normalizeSchema(raw);if(!schema.length)return;
  const signature=JSON.stringify(schema);if(signature===schemaSignature)return;
  schemaSignature=signature;workSchema=schema;
  void rpc('work-presets-schema',{native:schema}).catch(()=>{});
 }
 const workResourceState=()=>JSON.stringify([cfg.presets,cfg.groupExpanded]);
 let lastWorkResources=workResourceState(),workRefresh:Promise<void>|undefined;
 function syncWorkFields(){
  const next=workResourceState();
  if(next===lastWorkResources)return false;
  lastWorkResources=next;
  workManager?.refresh();orderTextPresets?.sync();scheduleWorkValues();return true;
 }
 function refreshWorkResources(){
  if(workRefresh)return workRefresh;
  const initial=configRevision;
  workRefresh=rpc('load').then((latest:typeof cfg)=>{
   if(ctx.isInvalid||initial!==configRevision)return;
   cfg.presets=latest.presets;cfg.groupExpanded=latest.groupExpanded;
   stored.presets=structuredClone(latest.presets);stored.groupExpanded=structuredClone(latest.groupExpanded);
   syncWorkFields();
  }).finally(()=>{workRefresh=undefined});
  return workRefresh;
 }
 const resumeWorkResources=()=>{if(!document.hidden&&(workManager||attached.size||orderTextPresets?.active))void refreshWorkResources().catch(()=>{})};
 ctx.addEventListener(window,'pageshow',resumeWorkResources);
 ctx.addEventListener(document,'visibilitychange',resumeWorkResources);
 ctx.addEventListener(document,'resume',resumeWorkResources);
 function workDeps(globalField:string,workStamp?:string){
  return {
   config:()=>cfg,refreshResources:refreshWorkResources,
   change:async(changes:ReturnType<typeof resourceChanges>)=>{
    const version=configRevision;
    const next=await rpc('save-patch',{config:{},presetChanges:changes});
    if(version===configRevision){cfg.presets=next.presets;stored.presets=structuredClone(next.presets)}
    if(!syncWorkFields())workManager?.refresh();
   },
   async context(refresh?:boolean,catalog=true){
    const native=await bridge('work-presets-context',{field:globalField,value:catalog?refresh===true:'schema'});
    shareSchema(native?.discoverySchema);
    return {...native,discoverySchema:workSchema};
   },
   cachedSchema:()=>workSchema,
   changed:scheduleWorkValues,
   importBackup:async(text:string)=>{
    const next=await rpc('work-presets-import',{text});
    cfg=next.config;stored=structuredClone(next.config);
    if(!schemaSignature)workSchema=normalizeSchema(await rpc('work-presets-schema'));if(!syncWorkFields())workManager?.refresh();
    return next;
   },
   read:(field:string)=>bridge('read',{field}),
   write:(field:string,value:string,_sources?:unknown,before?:string)=>{
    const metadata=workWriteTargets.get(field);
    if(metadata?.expected.bulk&&metadata.kind!=='tags'&&before!==undefined&&metadata.expected.bulk.before!==before){scheduleWorkValues();return Promise.reject(Error('fieldChanged'))}
    const payload=metadata&&metadata.scopeId===globalField&&metadata.expected.stamp===workStamp
      &&presetEnabled(cfg,metadata.kind)?checkedTrustedWorkWrite({...metadata,value,...(metadata.kind==='tags'&&typeof before==='string'?{tagBefore:before}:{})}):null;
    if(!payload)return Promise.reject(Error('unavailable'));
    return rpc('native-work-write',{payload}).then(result=>{
     if(result==='fieldChanged'&&(payload.expected.bulk||payload.tagBefore!==undefined)){scheduleWorkValues();throw Error('fieldChanged')}
     if(payload.expected.bulk&&result==='limitTags')throw Error('limitTags');
     return result;
    });
   },
   expand:async(key:string,value:boolean)=>{
    const version=configRevision;
    const next=await rpc('save-patch',{config:{groupExpanded:{[key]:value}}});
    if(version===configRevision){cfg.groupExpanded=next.groupExpanded;stored.groupExpanded=structuredClone(next.groupExpanded)}
    schedule();
   },
   workspace:(kind:WorkKind,trigger:HTMLElement,seed:Parameters<typeof openWorkPresetEditor>[1]['seed'],entry:Parameters<typeof openWorkPresetEditor>[1]['entry'])=>{
    workManager?.close();
    workManager=openWorkPresetEditor(workDeps(globalField),{kind,seed,entry,opener:trigger,after:()=>{workManager=undefined;schedule()}});
   },
  };
 }
 const browse=createBrowseEnhancements(()=>cfg);
 const homeFeed=createHomeFeedSwitch(()=>cfg);
 homeFeed.schedule();
 ctx.onInvalidated(browse.dispose);
 const controls=createGlobalControls(()=>cfg,(trigger,route)=>settingsWindow.open(route,trigger));
 ctx.addEventListener(document,'nya-native-display-currency',(event:CustomEvent)=>controls.syncNativeCurrency(event.detail));
 document.dispatchEvent(new Event('nya-request-native-display-currency'));
 let rates:DisplayExchangeRateTable|null=null,rateLoading=false,ratePreference='';
 function applyDisplayCurrency(){
  controls.syncRate(rates);
  const columns:MoneyColumns={},selected=[cfg.currencyMain,cfg.currencySecondary].filter(Boolean);
  if(rates&&selected.length)for(const [from,row] of Object.entries(rates.rates)){
   const kept=Object.fromEntries(selected.filter(to=>Object.hasOwn(row,to)).map(to=>[to,row[to]]));if(Object.keys(kept).length)columns[from]=kept;
  }
  const marker='__NyaPriceSlot__',format=nativeUI('service.price.fromAmount',{amount:marker});
  const [before,after]=format.split(marker);
  const priceTemplates=after!==undefined?[{before,after}]:[];
  const value={main:cfg.currencyMain,secondary:cfg.currencySecondary,locale:activePack(cfg).manifest.locale,columns,priceTemplates};
  browse.money(value);
  return bridge('display-currency',{value}).catch(()=>{});
 }
 async function refreshDisplayRates(){
  if(rateLoading||(!cfg.currencyMain&&!cfg.currencySecondary))return;
  rateLoading=true;
  try{rates=await rpc('display-exchange-rates');if(!ctx.isInvalid)await applyDisplayCurrency()}catch{}finally{rateLoading=false}
 }
 ctx.setInterval(()=>void refreshDisplayRates(),10*60_000);
 ctx.addEventListener(window,'online',()=>void refreshDisplayRates());
 let holdChanging=false;
 const chat=createChatWorkspace(()=>cfg,bridge,{active:()=>cfg.keepUnread,toggle:toggleKeepUnread},nativeChatFallback);
 setChatEntry(chat.openDrawer);
 async function toggleKeepUnread(){
  if(holdChanging)return;
  holdChanging=true;syncReadControls();
  try{await rpc('save-patch',{config:{keepUnread:!cfg.keepUnread},featureChoice:'keepUnread'});}
  finally{holdChanging=false;syncReadControls()}
 }

 const readControls=new Map<HTMLElement,{host:HTMLElement,input:HTMLButtonElement,observed:HTMLElement|null}>();
 const readLayout=new ResizeObserver(entries=>{
  for(const {target,contentRect} of entries){
   const widget=target.querySelector('[data-nya-read-shortcut][data-chat-header]');
   widget?.toggleAttribute('data-compact',contentRect.width<580);
  }
 });
 function syncReadControls(){for(const {host,input} of readControls.values()){
  theme(host,cfg);
  const name=ui('chat.keepUnread');
  input.setAttribute('aria-checked',String(cfg.keepUnread));input.disabled=holdChanging;
  input.setAttribute('aria-label',ui('chat.keepUnreadGlobal'));input.title=ui('chat.keepUnreadGlobal');input.querySelector('span').textContent=name;
 }}
 let nativeConfigKey='',nativeConfigPending:{key:string;request:Promise<unknown>}|undefined,nativeConfigRetry=false;
 function configureChat(force=false){
  const value={homeFeedStats:cfg.homeFeedStats?{views:ui('portfolio.views'),likes:ui('portfolio.likes'),locale:activePack(cfg).manifest.locale,number:activePack(cfg).formats.number}:null,uploadStatus:{enabled:cfg.uploadStatus,labels:Object.fromEntries(['busy','done','failed','partial','count'].map(key=>[key,ui('uploadStatus.'+key)]))},clientReviews:{enabled:cfg.clientReviewSignals,labels:{heading:ui('clientReview.heading'),summary:ui('clientReview.summary',{percent:'{percent}',count:'{count}'}),loading:ui('clientReview.loading'),error:ui('clientReview.error'),empty:ui('clientReview.empty'),noText:ui('clientReview.noText')}},notificationUI:{enabled:cfg.notificationDrawer,likes:cfg.foldNotificationLikes,follows:cfg.foldNotificationFollows,labels:notificationLabels(ui),typography:uiTypography()},orderTranslation:{profileImmersive:communication.profileImmersive(),reviewImmersive:communication.reviewImmersive(),privateImmersive:communication.privateImmersive(),auto:cfg.orderAutoTranslateAnswers&&communication.scopeMode()==='immersive',immersive:communication.scopeMode()!=='off',labels:{profileTranslate:ui('language.translation'),translate:ui('order.translateAnswer'),inactive:ui('order.translationInactive'),empty:ui('order.translationEmpty'),present:ui('order.translationPresent'),copyOriginal:ui('order.copyOriginal'),copyTranslation:ui('order.copyTranslation'),copyUnavailable:ui('order.copyUnavailable'),copySucceeded:ui('order.copySucceeded'),copyFailed:ui('order.copyFailed')}},chatLanguage:{enabled:cfg.chatLanguageReminder,mode:cfg.chatLanguageMode,scripts:cfg.chatLanguageMode==='block'?cfg.chatBlockedScripts:cfg.chatAllowedScripts,labels:{notice:ui('chat.languageNotice'),hint:ui('chat.languageHint')}},portfolio:{enabled:cfg.portfolioReorder,stats:cfg.portfolioStats,blockTitleTranslation:cfg.blockPortfolioTitleTranslation,labels:{retry:ui('aiSurface.retry'),abandon:activePack(cfg).messages['editor.unsaved.discard'],clear:activePack(cfg).messages['portfolio.bulk.none'],...Object.fromEntries(['reorder','finish','list','drag','partial','saved','saving','saveFailed','unconfirmed','failed','outdated','views','likes'].map(key=>[key,ui('portfolio.'+key)])),locale:activePack(cfg).manifest.locale,number:activePack(cfg).formats.number}},modules:cfg.modules,keepUnread:cfg.keepUnread,showSeen:cfg.showSeen,showTimestamps:cfg.showTimestamps,showReadBadge:cfg.showReadBadge,autoCollapseDiscovery:cfg.autoCollapseDiscovery,dateFormats:uiDateSettings(),labels:{
   recording:uiLabel('诊断正在记录'),stopExport:uiLabel('停止并导出'),confirming:uiLabel('正在等待已读确认'),
   unread:uiLabel('未读 · 点击标记为已读'),readFailed:ui('chat.readFailed'),readByMe:uiLabel('我已读'),readByOther:uiLabel('对方已读'),seen:cfg.displayMode==='original'?'[seen]':ui('chat.seen'),
  }};
  const key=JSON.stringify(value);
  if(!force){if(nativeConfigPending?.key===key)return nativeConfigPending.request;if(!nativeConfigRetry&&!nativeConfigPending&&nativeConfigKey===key)return Promise.resolve()}
  const request=bridge('config',{value});const pending={key,request};nativeConfigPending=pending;
  request.then(()=>{if(nativeConfigPending===pending){nativeConfigPending=undefined;nativeConfigKey=key;nativeConfigRetry=false}},()=>{if(nativeConfigPending===pending){nativeConfigPending=undefined;nativeConfigRetry=true}});return request;
 }
 function placeReadControls(){
  for(const [parent,item] of readControls)if(!parent.isConnected){
   if(item.observed)readLayout.unobserve(item.observed);
   item.host.remove();readControls.delete(parent);
  }
  const anchors=document.querySelectorAll<HTMLElement>('.menuContainer:has([class*="ChatChannelList__Container"]) .upper,[class*="ChatModalHeader__Container"] > .contentGroup:last-child');
  for(const anchor of anchors){
   if(readControls.has(anchor))continue;
   const widget=mount(anchor);widget.host.dataset.nyaReadShortcut='';
   const header=anchor.matches('.contentGroup');
   widget.host.toggleAttribute('data-chat-header',header);
   if(header){
    anchor.prepend(widget.host);
    if(anchor.parentElement)readLayout.observe(anchor.parentElement);
   }else widget.host.style.marginInlineStart='auto';
   theme(widget.host,cfg);
   el('style',`
   :host{display:inline-flex;flex:none;align-items:center;container-type:normal}
   button{display:flex;align-items:center;gap:5px;white-space:nowrap;border:0;background:transparent;color:inherit;border-radius:7px;padding:4px;cursor:pointer}
   button:hover{background:var(--soft)}
   :host([data-compact]) button span{display:none}
   `,widget.root);
   const sw=button(widget.root,'',toggleKeepUnread);
   sw.setAttribute('role','switch');sw.setAttribute('aria-label',uiLabel('保持未读'));sw.title=uiLabel('保持未读');
   el('span',uiLabel('保持未读'),sw);el('i','',sw).setAttribute('aria-hidden','true');
   readControls.set(anchor,{host:widget.host,input:sw,observed:header?anchor.parentElement:null});
  }
  syncReadControls();
 }
 const chatStyle=el('style',chatCSS,document.head);chatStyle.dataset.nya='';
 const nativeChatNodes='.str-chat__message-textarea-emoji-picker,.str-chat__emoji-picker-button,'+chatLauncher+',.menuContainer,[class*="ChatChannelList__Container"],[class*="ChatChannelListPreview__Container"],[class*="ChatChannelPreviewOptionsMenu__StyledExpandedUserOptionsMenu"],.str-chat__channel,.str-chat__message-bubble';
 const quickPhrases=createQuickPhrases({context:()=>bridge('communication-context',{value:{markOwn:false}}),enabled:()=>cfg.chatQuickPhrases,items:()=>cfg.presets,save:async changes=>{
  const revision=configRevision,next=await rpc('save-patch',{config:{},presetChanges:changes});
  if(revision===configRevision){cfg.presets=next.presets;stored.presets=structuredClone(next.presets)}
 }});
 function prepareChat(records=true){
  quickPhrases.sync();communication.schedule();
  chat.prepare();placeReadControls();
  if(records)chat.schedule();
 }
 const clients=new ClientsPanel(cfg,saveClients,bridge,openSettings);
 const deliveryDrop=createDeliveryDrop(()=>cfg);
 orderTextPresets=createCommissionTextPresets({config:()=>cfg,refreshResources:refreshWorkResources,save:async changes=>{
  const version=configRevision,next=await rpc('save-patch',{config:{},presetChanges:changes});
  if(version===configRevision){cfg.presets=next.presets;stored.presets=structuredClone(next.presets)}
  syncWorkFields();
 },manage:(kind,opener)=>settingsWindow.open(orderPresetRoute(kind),opener,'order')});
 orderTextPresets.sync();
 const reviewAi=createReviewAi(()=>cfg,(button,kind)=>settingsWindow.open('ai/models/'+kind,button,'order'));
 const userCopy=createUserCopy(()=>!ctx.isInvalid&&cfg.userInfoCopy,()=>cfg.displayMode);
 const creatorPortfolio=()=>/^\/creator\/portfolio\/?$/.test(location.pathname);
 const creatorServices=()=>/^\/creator\/commissions\/services\/?$/.test(location.pathname);
 const commissionScope=()=>creatorPortfolio()?'[class*="portfolio__Container"]':creatorServices()?'[class*="ServicesScreen__Container"]':'[class*="ProfileScreen__Container"]';
 let profileRoot:HTMLElement|null,disposeCommissionFilters:(()=>void)|undefined;

 const statsSwitch=portfolioStatsSwitch(()=>cfg);
 let stopTitleBlock:(()=>void)|undefined;
 function syncTitleBlock(){if(creatorPortfolio()&&profileRoot&&cfg.blockPortfolioTitleTranslation!==false)stopTitleBlock??=observeCreatorTitleBlock(profileRoot);
  else {stopTitleBlock?.();stopTitleBlock=undefined}}
 function syncCommissionProfile(found=document.querySelector<HTMLElement>(commissionScope())){
  statsSwitch.sync(creatorPortfolio()?found:null);
  if(profileRoot===found)return;
  disposeCommissionFilters?.();stopTitleBlock?.();stopTitleBlock=undefined;profileRoot=found;syncTitleBlock();
  const observe=creatorPortfolio()?observePortfolioFilterTranslation:creatorServices()?observeCreatorCommissionFilterTranslation:observePublicCommissionFilterTranslation;
  disposeCommissionFilters=found?observe(found):undefined;
 }
 function discoverCommissionProfile(records:MutationRecord[]){
  statsSwitch.schedule();
  const selector=commissionScope();
  if(profileRoot?.isConnected&&profileRoot.matches(selector)){
   if(creatorPortfolio())statsSwitch.sync(profileRoot);
   return;
  }
  if(profileRoot)syncCommissionProfile(null);
  if(!creatorPortfolio()&&!creatorServices()&&!/^\/[A-Za-z0-9_-]+(?:\/(?:commissions|services))?\/?$/.test(location.pathname))return;
  for(const record of records)if(record.type==='childList')for(const node of record.addedNodes){
   if(!(node instanceof HTMLElement)||node.closest('[data-nya]'))continue;
   const found=node.matches(selector)?node:node.querySelector<HTMLElement>(selector);
   if(found){syncCommissionProfile(found);return}
  }
 }
 syncCommissionProfile();
 let disposeHomepagePreviews:(()=>void)|undefined;
 function syncHomepagePreviews(){
  if(location.pathname==='/'){disposeHomepagePreviews??=mountHomepagePreviewCardFlow(document);return}
  disposeHomepagePreviews?.();disposeHomepagePreviews=undefined;
 }
 syncHomepagePreviews();
 let lastFieldConfig='',appliedConfig:typeof cfg|undefined;
 const apply=(forceNative=false)=>{
  const impact=contentConfigImpact(appliedConfig,cfg);
  if(!appliedConfig||!sameConfigValue(appliedConfig,cfg))appliedConfig=structuredClone(cfg);
  if(impact.locale){setUIPack(activePack(cfg));configureLocale(activePack(cfg));localize(cfg.displayMode);communication.localeChanged();controls.syncLanguage()}
  if(impact.theme){theme(host,cfg);settingsWindow.syncTheme();for(const item of readControls.values())theme(item.host,cfg);for(const item of attached.values())theme(item.host,cfg);reviewAi.sync();deliveryDrop.sync();controls.syncTheme()}
  if(impact.home)homeFeed.paint();
  if(impact.browse)browse.sync();
  if(impact.portfolio)statsSwitch.refresh();
  if(impact.titleBlock)syncTitleBlock();
  // Native config is an authoritative full projection; never send a partial
  // command (native consumers can interpret absence as disabled).
  const configuring=impact.native||forceNative||nativeConfigRetry?configureChat(forceNative):Promise.resolve();
  configuring.catch(()=>{});
  if(impact.chatControls){prepareChat(false);syncReadControls();if(!impact.chatRecords)chat.presentation()}
  if(impact.chatRecords)chat.invalidate('config');
  if(impact.userCopy)userCopy.sync();
  if(impact.money||forceNative)void applyDisplayCurrency();
  const nextRatePreference=cfg.currencyMain+'|'+cfg.currencySecondary;
  if(nextRatePreference!==ratePreference){ratePreference=nextRatePreference;void refreshDisplayRates()}
  if(impact.work){
   const fieldConfig=JSON.stringify([cfg.activeLocalePack,activePack(cfg).manifest.version,cfg.modules,cfg.presetModules]);
   if(fieldConfig!==lastFieldConfig){for(const h of attached.values())h.dispose();attached.clear();lastFieldConfig=fieldConfig}
   const updatedResources=syncWorkFields();if(!updatedResources){workManager?.refresh();schedule()}orderTextPresets?.sync();
  }
  if(impact.clients){clients.cfg=cfg;clients.signature='';clients.sync()}
  return configuring;
 };
 const inspector=createLocaleInspector();
 const onMessage:Parameters<typeof chrome.runtime.onMessage.addListener>[0]=(msg,_sender,reply)=>{
  if(msg.type==='chat-cache-changed'){chat.invalidate(msg.action);reply({ok:true});return}
  if(msg.type==='translation-cache-account'){
   bridge('communication-context',{value:{identityOnly:true}}).then(v=>reply({account:v?.account??''}),()=>reply({account:''}));return true;
  }
  if(msg.type==='chat-maintenance'){chat.maintenance(msg.action).then(value=>reply({ok:true,value}),e=>reply({ok:false,error:e.message}));return true}
  if(msg.type==='locale-inspect'){reply(inspector.enable(msg.enabled));return}
  if(msg.type==='work-presets-context'){bridge('work-presets-context',{value:msg.catalog===false?'schema':msg.refresh===true}).then(value=>reply({ok:true,value}),()=>reply({ok:false}));return true}
  if(msg.type==='native-request'){bridge(msg.op).then(value=>reply({ok:true,value}),e=>reply({ok:false,error:e.message}));return true}
 };
 chrome.runtime.onMessage.addListener(onMessage);
 // Chrome clears the old page's runtime API when the extension is reloaded.
 ctx.onInvalidated(()=>detachExtensionListener(()=>chrome.runtime?.onMessage?.removeListener(onMessage)));
 const sidebarLayouts=new Map<HTMLElement,()=>void>();
 const activeToolbarHosts=new WeakSet<HTMLElement>();
 let workScannedActive=false;
 async function scan(){
  if(ctx.isInvalid)return;
  if(scanning){queued=true;return}scanning=true;try{
   for(const orphan of document.querySelectorAll<HTMLElement>('[data-nya-toolbar]'))if(!activeToolbarHosts.has(orphan))orphan.remove();
   clients.sync();
   const hasCandidate=!!cfg.modules.showcase&&!!document.querySelector(workCandidateSelector);
   if(!shouldScanNativeWork(hasCandidate,workScannedActive))return;
   const fields=await bridge('scan');if(ctx.isInvalid)return;
   workScannedActive=hasCandidate;
   for(const [host,dispose]of sidebarLayouts)if(!host.isConnected){dispose();sidebarLayouts.delete(host)}
   const valid=new Set(fields.filter(f=>presetEnabled(cfg,f.kind)).map(f=>f.id));
   workWriteTargets.clear();
   for(const f of fields){
    if(!valid.has(f.id)||!f.writeIdentity||!f.scope)continue;
    const checked=checkedTrustedWorkWrite({fieldId:f.id,scopeId:f.scope,kind:f.kind,expected:f.writeIdentity,value:''});
    if(checked){const {value,...metadata}=checked;workWriteTargets.set(f.id,metadata)}
   }
   for(const [id,mount] of attached)if(!valid.has(id)||!mount.host.isConnected||!findNativeField(id)){mount.dispose();attached.delete(id);workScopes.delete(id)}
   const scopes=new Set<string>(fields.map(f=>[f.scope,f.epoch,f.writeIdentity?.stamp].join(':')));
   for(const key of warmWorkScopes)if(!scopes.has(key))warmWorkScopes.delete(key);
   for(const f of fields){
    const scopeKey=[f.scope,f.epoch,f.writeIdentity?.stamp].join(':');
    if(f.bulk&&f.kind==='discovery'&&f.schema?.length)shareSchema(f.schema);
    if(f.kind==='global'&&f.scope&&!warmWorkScopes.has(scopeKey)){
     warmWorkScopes.add(scopeKey);void refreshWorkResources().catch(()=>{});
     void bridge('work-presets-context',{field:f.scope,value:'schema'}).then(data=>{
      shareSchema(data?.discoverySchema?.length?data.discoverySchema:JSON.parse(f.value).discoverySchema);workManager?.refresh();
     }).catch(()=>shareSchema(JSON.parse(f.value).discoverySchema));
    }
    if(!valid.has(f.id))continue;
    if(attached.has(f.id)&&workScopes.get(f.id)===scopeKey){attached.get(f.id).update(f);continue}
    if(attached.has(f.id)){attached.get(f.id).dispose();attached.delete(f.id)}
    const element=findNativeField(f.id);if(!element||!f.scope)continue;
    workScopes.set(f.id,scopeKey);
    const mounted=mountWorkPresetField(element,f,workDeps(f.scope,f.writeIdentity?.stamp));
    if(!mounted)continue;activeToolbarHosts.add(mounted.host);attached.set(f.id,mounted);
    if(f.kind==='global'){
     const sidebar=element.querySelector<HTMLElement>('.serviceSideColumn');
     if(sidebar)sidebarLayouts.set(mounted.host,fitUploadSidebar(sidebar,mounted.host));
    }
   }


  }catch(e){host.dataset.nyaBridgeError=e.message}finally{scanning=false;if(workQueued){workQueued=false;queued=false;scheduleWorkValues()}else if(queued){queued=false;schedule()}}
 }
 let timer:any;function schedule(){if(!timer)timer=ctx.setTimeout(()=>{timer=null;void scan()},120)}
 const observer=new MutationObserver(records=>{
  homeFeed.changes(records);browse.changes(records);userCopy.changes(records);deliveryDrop.changes(records);reviewAi.changes(records);orderTextPresets?.changes(records);discoverCommissionProfile(records);
  if(records.some(r=>r.target===document.documentElement)){
   theme(host,cfg);statsSwitch.refresh();settingsWindow.syncTheme();controls.syncTheme();orderTextPresets?.sync();
   for(const {host} of readControls.values())theme(host,cfg);
   for(const item of attached.values())theme(item.host,cfg);
  }
  if(records.some(record=>[...record.addedNodes,...record.removedNodes].some(node=>node instanceof HTMLElement&&!node.closest('[data-nya]')&&(readControls.has(node)||node.matches(nativeChatNodes)||node.querySelector(nativeChatNodes)||node.querySelector('[data-nya-read-shortcut]')))))prepareChat();
  if(needsBusinessScan(records)){controls.schedule();schedule();communication.schedule()}
 });observer.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['disabled','readonly','contenteditable','aria-disabled','hidden','inert','aria-hidden','data-slate-readonly','name','type']});
 ctx.addEventListener(document,'input',event=>{if((event.composedPath()[0] as Element).hasAttribute?.('data-nya-field'))schedule()},{capture:true});
 ctx.addEventListener(document,'nya-native-field-bound',schedule);
 // Native commits refresh observed values immediately, independently from
 // the bounded DOM topology scan. Keep one follow-up if a scan is in flight.
 function scheduleWorkValues(){
  if(workMicrotask||ctx.isInvalid)return;
  workMicrotask=true;
  queueMicrotask(()=>{workMicrotask=false;if(scanning){workQueued=true;return}void scan()});
 }
 ctx.addEventListener(document,'nya-work-value-change',scheduleWorkValues);
 for(const event of ['input','change'])ctx.addEventListener(document,event,(e:Event)=>{
  if(e.composedPath().some(node=>node instanceof HTMLElement&&node.dataset.nyaKind==='global'))schedule();
 });
 ctx.addEventListener(document,'nya-chat-changed',()=>{chat.schedule();communication.schedule()});
 ctx.addEventListener(window,'resize',()=>{controls.schedule();schedule()});
 observer.observe(document.documentElement,{attributes:true,attributeFilter:['class','style','data-theme']});
 const routeChanged=()=>{reviewAi.route();syncCommissionProfile();syncHomepagePreviews();chat.prepare();chat.reconcile();localize(cfg.displayMode);browse.sync();homeFeed.schedule();controls.schedule();schedule()};ctx.addEventListener(window,'popstate',routeChanged);ctx.addEventListener(window,'hashchange',routeChanged);ctx.addEventListener(window,'nya-route',routeChanged);
 ctx.onInvalidated(()=>{
  observer.disconnect();homeFeed.dispose();statsSwitch.dispose();communication.dispose();reviewAi.dispose();workManager?.close();for(const item of attached.values())item.dispose();attached.clear();stopTitleBlock?.();disposeCommissionFilters?.();disposeHomepagePreviews?.();quickPhrases.dispose();userCopy.dispose();deliveryDrop.dispose();orderTextPresets?.dispose();chat.dispose();inspector.dispose();readLayout.disconnect();for(const dispose of sidebarLayouts.values())dispose();sidebarLayouts.clear();
  clients.dispose();controls.dispose();settingsWindow.dispose();for(const item of readControls.values())item.host.remove();chatStyle.remove();host.remove();
  for(const p of pending.values())p.reject(Error('扩展已重新加载'));pending.clear();
 });
 applyConfig=apply;
 apply();
 // Native chat events and explicit actions still run in the background. This
 // fallback only reconciles an enabled, visible chat workflow.
 const resumeChat=()=>{if(!document.hidden&&(cfg.chatListEnhanced||cfg.chatMessageCache||cfg.chatMessageSearch))chat.schedule()};
 ctx.addEventListener(document,'visibilitychange',resumeChat);
 ctx.addEventListener(window,'pageshow',resumeChat);
 ctx.setInterval(chat.reconcile,1500);

}
