import {mountAiSettings} from './settings-ai';
import {configWithDefaults,presetKinds,type Config} from '../../src/core';
import {mount,button,el,rpc} from '../../src/ui';
import {clientManager} from '../../src/clients';
import {openWorkPresetEditor} from '../../src/work-preset-editor';
import {normalizeSchema,workEntries} from '../../src/work-presets';
import {userKeys} from '../../src/user-data';
import {activePack,installedLocalePacks} from '../../src/locale/packs';
import {setUIPack,ui,uiLabel,applyUITypography} from '../../src/locale/ui-language';
import {languagePackManager} from './locale-packs';
import {buildLabel} from '../../src/build-info';
import {resourceChanges} from '../../src/resource-changes';
import {installUIFonts} from '../../src/ui-appearance';
import {labelIcon,setIcon} from '../../src/icons';
import {scriptLanguages,type ScriptLanguage,type ScriptMemberIntent} from '../../src/chat-language';
import {anchoredPopover} from '../../src/popover';
import {nativeSettingsPaletteCSS} from '../../src/native-controls';
import {appendNoticeGroupIcon} from '../../src/notification-group-icon';
import {orderBusinessRoute,orderManagerFor,settingsRoutes,type OrderBusinessTab,type OrderBusinessView} from './settings-routing';
import {displayExchangeRateStorageKey} from '../../src/display-exchange-rates';
import {renderCurrencySettings} from './settings-currency';
import {renderDataSettings} from './settings-data';
import {blockText} from '../../src/block-list-ui';
import {blockListURL} from '../../src/block-list-data';
import {mountAboutSettings} from './settings-about';
import {appendSettingCopy,appendSettingsSwitch} from './settings-switch';
import {mountDialoguePreview} from '../../src/settings-dialogue-preview';
import {mountOrderPresetManager} from '../../src/order-preset-manager';
import {mountClientReviewPreview} from '../../src/settings-rating-preview';
import {isAiBusiness} from '../../src/ai-business';
import {aiStorageKeys} from '../../src/ai-settings-store';
import {mountCommunicationSettings,mountContentTranslationSettings,translationSettingsLink} from './settings-communication';
import shellCSS from './settings.css?inline';

const {sections,normalize}=settingsRoutes;
const t=(key:string)=>ui('options57.'+key);
const name=(key:string)=>t('item.'+key),description=(key:string)=>t('desc.'+key);
const embedded=new URLSearchParams(location.search).get('embedded')==='1'&&window.parent!==window;
installUIFonts();
const {host,root}=mount(document.body);
host.dataset.settingsShell='';
host.toggleAttribute('data-embedded',embedded);
el('style',nativeSettingsPaletteCSS+shellCSS,root);
const config:Config=await rpc('load');
let localeIdentity=JSON.stringify(activePack(config));
function applySettingsLanguage(){
 applyUITypography(host);
 document.documentElement.lang=host.lang;
 document.documentElement.dir=host.dir;
}
setUIPack(activePack(config));applySettingsLanguage();
let stored=structuredClone(config);
let hostDark:boolean|undefined;
const systemTheme=matchMedia('(prefers-color-scheme:dark)');
function syncTheme(){
 const dark=config.theme==='dark'||config.theme==='auto'&&(embedded?hostDark??systemTheme.matches:systemTheme.matches);
 host.toggleAttribute('data-dark',dark);
 document.documentElement.style.colorScheme=dark?'dark':'light';
 document.documentElement.style.backgroundColor=getComputedStyle(host).getPropertyValue('--sf-workspace').trim();
}
systemTheme.addEventListener('change',syncTheme);
const shell=el('div','',root);shell.className='sf-settings';
const sidebar=el('aside','',shell);sidebar.className='sf-sidebar';
const navigation=el('button','',sidebar);navigation.className='sf-nav-toggle';navigation.type='button';navigation.setAttribute('aria-expanded','false');
const product=el('header','',sidebar);product.className='sf-product';
const productName=el('strong','',product);
const productLogo=el('img','',productName);productLogo.src=chrome.runtime.getURL('icons/icon-32.png');productLogo.alt='';productLogo.width=21;productLogo.height=21;
el('span','VGenToolNya',productName);el('small',buildLabel,product);
const nav=el('nav','',sidebar);nav.id='sf-categories';navigation.setAttribute('aria-controls',nav.id);
navigation.onclick=()=>navigation.setAttribute('aria-expanded',String(navigation.getAttribute('aria-expanded')!=='true'));
const workspace=el('main','',shell);workspace.className='sf-workspace';
const header=el('header','',workspace);header.className='sf-workspace-header';
const headerLinks=el('div','',header);headerLinks.className='sf-business-header-links';headerLinks.hidden=true;
const heading=el('h1','',header);heading.tabIndex=-1;
const pageIntro=el('p','',header);pageIntro.className='sf-page-intro';
const tabs=el('div','',header) as HTMLElement;tabs.className='sf-attached-tabs';tabs.setAttribute('role','tablist');
const scroll=el('div','',workspace);scroll.className='sf-content-scroll';
const pane=el('div','',scroll);pane.className='sf-content';pane.setAttribute('role','tabpanel');pane.id='sf-content-pane';
const status=el('output','',workspace);status.className='sf-status';status.setAttribute('aria-live','polite');
const resourceView=el('div','',shell) as HTMLDivElement;resourceView.className='sf-resource-view';resourceView.hidden=true;
const workPages=new Map<string,HTMLElement>(),positions=new Map<string,number>();
const orderPages=new Map<string,ReturnType<typeof mountOrderPresetManager>>();
let settingsReturn='portfolio/publish',settingsOpener:HTMLElement|undefined;
let returnToOrder=embedded&&new URLSearchParams(location.search).get('returnToOrder')==='1';
let leaveOrderEditor:(()=>void)|undefined;
const pages=new Map<string,HTMLElement>(),lastTab=new Map<string,string>(),sectionButtons=new Map<string,HTMLAnchorElement>();
let syncPreferences=new EventTarget();
const drafts=new Set<{dirty:()=>boolean;save:()=>Promise<void>}>();
let hasReleaseUpdate=false;
let preferenceRevision=0,statusTimer=0,currentPage='',workFrame=false;
let resizeFrame:((open:boolean)=>void)|undefined;
function showStatus(text:string,error=false){
 status.textContent=text;status.toggleAttribute('data-error',error);
 clearTimeout(statusTimer);statusTimer=window.setTimeout(()=>{status.textContent=''},error?7000:2100);
}
const report=(error:unknown)=>showStatus(error instanceof Error?error.message:String(error),true);
function adopt(next:Config){
 stored=structuredClone(next);Object.assign(config,next);syncTheme();
 const locale=activePack(config),identity=JSON.stringify(locale);
 if(identity!==localeIdentity){
  localeIdentity=identity;setUIPack(locale);applySettingsLanguage();
  if(![...drafts].some(item=>item.dirty()))rebuildLanguageUI();else refreshNav();
 }
 syncPreferences.dispatchEvent(new Event('change'));
}
async function refreshPreferences(){
 const revision=++preferenceRevision;
 const next=configWithDefaults(await rpc('load'));
 if(revision===preferenceRevision)adopt(next);
}
let workRead:Promise<void>|undefined;
function refreshWorkResources(){
 if(workRead)return workRead;
 workRead=refreshPreferences().finally(()=>{workRead=undefined});
 return workRead;
}
const wakeCurrency=()=>{if(!document.hidden&&!workFrame&&currentPage.startsWith('currency/'))pages.get(currentPage)?.dispatchEvent(new Event('nya-currency-show'))};
window.addEventListener('online',wakeCurrency);
const resumeResources=()=>{if(!document.hidden){void refreshWorkResources().catch(()=>{});wakeCurrency()}};
window.addEventListener('pageshow',resumeResources);
document.addEventListener('visibilitychange',resumeResources);
document.addEventListener('resume',resumeResources);
const aiPreferenceKeys=['chatAiLocalV1',...aiStorageKeys];
chrome.storage.onChanged.addListener((changes,area)=>{
 if(area!=='local')return;
 if(Object.hasOwn(changes,displayExchangeRateStorageKey)&&!workFrame&&currentPage.startsWith('currency/'))pages.get(currentPage)?.dispatchEvent(new CustomEvent('nya-currency-cache',{detail:changes[displayExchangeRateStorageKey].newValue}));
 if(userKeys.some(key=>Object.hasOwn(changes,key)))void refreshPreferences().catch(()=>{});
 // Current page only. Cached pages refresh on activation; replaced language trees leave no global listeners.
 if(!workFrame&&aiPreferenceKeys.some(key=>Object.hasOwn(changes,key)))pages.get(currentPage)?.dispatchEvent(new Event('nya-ai-storage'));
});
async function save(patch:Record<string,unknown>,featureChoice?:string,scriptMember?:ScriptMemberIntent){
 try{
  if(patch.clients===config.clients&&patch.clientsSettings===config.clientsSettings){
   const sizes=Object.fromEntries(Object.entries(config.clientsSettings).filter(([key,val])=>val!==stored.clientsSettings[key]));
   await rpc('save-patch',{config:{clientsSettings:sizes},clientChanges:resourceChanges(stored.clients,config.clients)});
  }else await rpc('save-patch',{config:patch,featureChoice,scriptMember});
 }catch(error){await refreshPreferences().catch(()=>adopt(structuredClone(stored)));throw error}
 await refreshPreferences();showStatus(uiLabel('已保存'));
}
function section(parent:HTMLElement,title:string){
 const region=el('section','',parent) as HTMLElement;region.className='sf-section';
 el('h2',title,region);return region;
}
const group=(parent:HTMLElement,key:string)=>section(parent,t('group.'+key));
function grid(parent:HTMLElement){const region=el('div','',parent);region.className='sf-settings-grid';return region}
function route(path:string){if(location.hash==='#'+path)activate();else location.hash=path}
function explain(parent:HTMLElement,text:string){const note=el('p',text,parent);note.className='sf-note';return note}
function copy(parent:HTMLElement,key:string){
 return appendSettingCopy(parent,name(key),description(key));
}
function navRow(parent:HTMLElement,key:string,path:string,icon='external'){
 const a=el('a','',parent);a.href='#'+path;a.className='sf-nav-row';
 copy(a,key);const arrow=el('span','',a);setIcon(arrow,icon,'');arrow.setAttribute('aria-hidden','true');
 return a;
}
function toggle(parent:HTMLElement,key:string,scope?:'modules'|'presetModules',enabled?:()=>boolean,notice?:'likes'|'follows'){
 const {row,input,title}=appendSettingsSwitch(parent,name(key),description(key));
 if(notice){const icon=el('span','',row);appendNoticeGroupIcon(icon,notice);row.prepend(icon)}
 if(parent.querySelector(':scope > h2')?.textContent===title.textContent)title.classList.add('sf-visually-hidden');
 const read=()=>scope?config[scope][key]:config[key];let pending=false;
 const sync=()=>{input.checked=!!read();input.disabled=pending||enabled?.()===false;row.toggleAttribute('data-disabled',enabled?.()===false)};
 sync();syncPreferences.addEventListener('change',sync);
 input.addEventListener('change',async()=>{
  if(pending)return;
  const value=input.checked;pending=true;input.disabled=true;
  if(key==='keepUnread')input.checked=!!read();
  try{await save(scope?{[scope]:{[key]:value}}:{[key]:value},scope?scope+'.'+key:key)}
  catch(error){report(error)}finally{pending=false;syncPreferences.dispatchEvent(new Event('change'))}
 });return input;
}
function dependent(parent:HTMLElement,enabled:()=>boolean){
 const box=el('div','',parent);box.className='sf-dependencies';
 const sync=()=>box.toggleAttribute('data-disabled',!enabled());
 sync();syncPreferences.addEventListener('change',sync);return box;
}
type SegmentKey='displayMode'|'theme'|'chatLanguageMode'|'browseCardInfo'|'browseServiceOpen'|'browseProductOpen'|'browseSensitiveWork'|'browseSensitiveService'|'browseSensitiveProduct'|'browseSensitiveNotice';
function segmented(parent:HTMLElement,key:SegmentKey,choices:[string,string][],enabled:()=>boolean=()=>true,preview=false){
 const bar=el('div','',parent);bar.className=preview?'sf-theme-choices':'sf-segmented';
 bar.setAttribute('role','radiogroup');bar.setAttribute('aria-label',name(key==='chatLanguageMode'?'languageMode':key));
 const options:HTMLButtonElement[]=[];
 const sync=()=>{
  const active=options.find(b=>b.dataset.value===config[key])??options[0];
  options.forEach(b=>{b.disabled=!enabled();b.setAttribute('aria-checked',String(b===active));b.tabIndex=b===active?0:-1});
 };
 for(const [value,label] of choices){
  const b=el('button','',bar) as HTMLButtonElement;b.type='button';b.dataset.value=value;b.setAttribute('role','radio');
  if(preview){
   const sample=el('span','',b);sample.className='sf-theme-example';sample.dataset.sample=value;sample.setAttribute('aria-hidden','true');
   for(let i=0;i<4;i++)el('i','',sample);
  }
  el('span',label,b);options.push(b);
  b.onclick=async()=>{try{await save({[key]:value})}catch(error){report(error)}};
 }
 bar.addEventListener('keydown',event=>{
  const key=event.key,pos=options.indexOf(event.target as HTMLButtonElement);
  if(pos<0||!['ArrowLeft','ArrowUp','ArrowRight','ArrowDown','Home','End'].includes(key))return;
  const next=key==='Home'?0:key==='End'?options.length-1:(pos+(['ArrowLeft','ArrowUp'].includes(key)?-1:1)+options.length)%options.length;
  event.preventDefault();options[next].focus();options[next].click();
 });
 syncPreferences.addEventListener('change',sync);sync();return bar;
}
function numberSetting(parent:HTMLElement){
 const row=el('div','',parent);row.className='sf-number-row';const {title,desc}=copy(row,'chatCacheLimit');
 title.id='sf-message-limit-title';desc.id='sf-message-limit-desc';
 const controls=el('div','',row);controls.className='sf-number-controls';
 const slider=el('input','',controls) as HTMLInputElement,numeric=el('input','',controls) as HTMLInputElement;
 for(const [type,input] of [['range',slider],['number',numeric]] as const){
  input.type=type;input.min='500';input.max='20000';input.step=type==='range'?'100':'1';
  input.setAttribute('aria-labelledby',title.id);input.setAttribute('aria-describedby',desc.id);
 }
 function sync(){slider.value=numeric.value=String(config.chatCacheLimit)}
 slider.oninput=()=>{numeric.value=slider.value};
 const commit=async(value:number)=>{try{await save({chatCacheLimit:value})}catch(error){report(error)}finally{sync()}};
 slider.onchange=()=>void commit(slider.valueAsNumber);
 numeric.onchange=()=>{if(numeric.reportValidity()&&numeric.value.trim())void commit(numeric.valueAsNumber);else sync()};
 syncPreferences.addEventListener('change',sync);sync();
}
function languagePicker(region:HTMLElement){
 const row=el('div','',region);row.className='sf-setting-inline';copy(row,'uiLanguage');
 const trigger=el('button','',row) as HTMLButtonElement;trigger.type='button';trigger.className='sf-select-trigger';
 const caption=el('span','',trigger);const down=el('span','',trigger);setIcon(down,'collapse','');down.setAttribute('aria-hidden','true');
 const menu=anchoredPopover(trigger,row,name('uiLanguage'));menu.panel.classList.add('sf-settings-popover');
 trigger.onclick=()=>{menu.panel.matches(':popover-open')?menu.close():menu.open()};
 const sync=()=>{
  caption.textContent=activePack(config).manifest.name;trigger.setAttribute('aria-label',ui('language.selectedLabel',{label:name('uiLanguage'),value:caption.textContent}));
  menu.panel.replaceChildren();
  for(const [id,pack] of Object.entries(installedLocalePacks(config.localePacks))){
   const item=button(menu.panel,pack.manifest.name,async()=>{menu.close();trigger.focus();await save({activeLocalePack:id})});
   item.setAttribute('role','menuitemradio');item.setAttribute('aria-checked',String(config.activeLocalePack===id));
  }
 };
 sync();syncPreferences.addEventListener('change',sync);
}
function chatLanguageSettings(region:HTMLElement){
 toggle(region,'chatLanguageReminder');
 const enables=()=>config.chatLanguageReminder,settings=dependent(region,enables);
 copy(settings,'languageMode');
 segmented(settings,'chatLanguageMode',[['allow',t('allow')],['block',t('block')]],enables);
 const list=el('div','',settings);list.className='sf-language-list';
 const caption=el('p','',list);caption.className='sf-setting-name';caption.id='sf-check-language-list';
 const chips=el('div','',list);chips.className='vtq-editor-chips';
 const add=el('button','',list) as HTMLButtonElement;add.type='button';add.className='sf-action';
 labelIcon(add,'add',t('addLanguage'));
 const menu=anchoredPopover(add,list,t('addLanguage'));menu.panel.classList.add('sf-settings-popover');
 const nameOf=(key:ScriptLanguage)=>ui('chat.language'+key[0].toUpperCase()+key.slice(1));
 const key=()=>config.chatLanguageMode==='block'?'chatBlockedScripts':'chatAllowedScripts';
 const update=async(op:ScriptMemberIntent['op'],member:ScriptLanguage)=>{try{await save({},undefined,{field:key(),op,member})}catch(error){report(error);sync()}};
 const sync=()=>{
  const selected=config[key()];caption.textContent=t(config.chatLanguageMode==='block'?'blockList':'allowList');
  const unused=(Object.keys(scriptLanguages) as ScriptLanguage[]).filter(value=>!selected.includes(value));
  add.disabled=!enables()||unused.length===0;
  if(add.disabled&&menu.panel.matches(':popover-open'))menu.close();
  chips.replaceChildren();menu.panel.replaceChildren();
  for(const value of selected){
   const text=nameOf(value),chip=el('span',text,chips);chip.className='vtq-editor-chip';
   const remove=button(chip,'',()=>update('remove',value));
   setIcon(remove,'close',ui('chat.languageRemove',{language:text}));remove.disabled=!enables();
  }
  for(const value of unused){
   const option=button(menu.panel,nameOf(value),async()=>{menu.close();add.focus();await update('add',value)});
   option.setAttribute('role','menuitem');option.disabled=!enables();
  }
 };
 add.onclick=()=>menu.open();syncPreferences.addEventListener('change',sync);sync();
 explain(settings,t('languageNote'));
}
function download(name:string,value:unknown){
 const url=URL.createObjectURL(new Blob([JSON.stringify(value,null,2)],{type:'application/json'}));
 const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function resources(parent:HTMLElement,kind:(typeof presetKinds)[number],selected=''){
 let schema:ReturnType<typeof normalizeSchema>=[];
 const editor=openWorkPresetEditor({
  config:()=>config,refreshResources:refreshWorkResources,
  context:async(refresh,catalog=true)=>{
   schema=normalizeSchema(await rpc('work-presets-schema').catch(()=>[]));
   const ctx=await rpc('work-presets-context',{refresh:refresh===true,catalog}).catch(()=>({}));
   return {...ctx,discoverySchema:ctx?.discoverySchema?.length?ctx.discoverySchema:schema};
  },
  cachedSchema:()=>schema,
  change:async presetChanges=>adopt(await rpc('save-patch',{config:{},presetChanges})),
  expand:async(key,value)=>adopt(await rpc('save-patch',{config:{groupExpanded:{[key]:value}}})),
  importBackup:async text=>{
   const result=await rpc('work-presets-import',{text});adopt(result.config);return result;
  },
 },{kind,container:parent,settingsView:{back:()=>route(settingsReturn),label:t('backToSettings')},
  entry:workEntries(config.presets,kind).find(row=>row.id===selected)});
 syncPreferences.addEventListener('change',editor.refresh);
}
function renderPage(parent:HTMLElement,domain:string,tab:string,detail:string,selected:string){
 const key=domain+'/'+tab;
 if(domain==='general'){
  if(detail==='packs'){
   navRow(parent,'uiLanguage','general','back');
   languagePackManager(group(parent,'packInstalled'),config,syncPreferences,download,group(parent,'packMaking'));
   return;
  }
  const lane=grid(parent),lang=group(lane,'language');
  languagePicker(lang);const modes=el('div','',lang);modes.className='sf-stacked-setting';copy(modes,'displayMode');
  segmented(modes,'displayMode',[['original',ui('language.original')],['localized',ui('language.localized')],['bilingual',ui('language.bilingual')]]);
  navRow(lang,'packManager','general/packs');
  const appearance=group(lane,'appearance');explain(appearance,description('theme'));
  segmented(appearance,'theme',[['auto',t('follow')],['light',t('light')],['dark',t('dark')]],undefined,true);
  const safety=el('a','',parent);safety.className='sf-nav-row';safety.href=blockListURL;safety.target='_blank';safety.rel='noopener noreferrer';
  el('span',blockText('safety'),safety);const icon=el('span','',safety);setIcon(icon,'external','');icon.setAttribute('aria-hidden','true');
 }else if(key==='chat/list'){
  const list=group(parent,'messageDrawer');toggle(list,'chatListEnhanced');
  const records=group(parent,'records');toggle(records,'chatMessageCache');toggle(records,'chatMessageSearch');
  numberSetting(records);navRow(records,'manageRecords','data/manage/records','archive');
 }else if(key==='chat/conversation'){
  mountDialoguePreview(group(parent,'dialoguePreview'),config,syncPreferences);
  const behavior=group(parent,'readBehavior'),display=group(parent,'readDisplay'),actions=group(parent,'dialogueActions');
  toggle(behavior,'keepUnread');
  toggle(display,'chatRead','modules');
  const read=()=>config.modules.chatRead,children=dependent(display,read);
  toggle(children,'showReadBadge',undefined,read);toggle(children,'showSeen',undefined,read);
  toggle(display,'showTimestamps');toggle(actions,'chatJump','modules');
 }else if(key==='chat/input'){
  const lane=grid(parent);toggle(group(lane,'quick'),'chatQuickPhrases');chatLanguageSettings(group(lane,'languageCheck'));
 }else if(key==='chat/communication'){
  mountCommunicationSettings(parent,'assistant');
  translationSettingsLink(parent,'chat');
 }else if(domain==='translation'){
  mountContentTranslationSettings(parent,tab,host=>{toggle(host,'orderAutoTranslateAnswers')});
 }else if(domain==='notices'){
  toggle(group(parent,'drawer'),'notificationDrawer');
  const folds=group(parent,'fold'),enables=()=>config.notificationDrawer;
  const children=dependent(folds,enables);
  toggle(children,'foldNotificationLikes',undefined,enables,'likes');
  toggle(children,'foldNotificationFollows',undefined,enables,'follows');
  explain(folds,ui('notices.badgeHelp'));
 }else if(domain==='browse'){
  const choices=(values:string[]):[string,string][]=>values.map(value=>[value,t('browse.'+value)]);
  const card=group(parent,'browseCards');copy(card,'browseCardInfo');segmented(card,'browseCardInfo',choices(['off','hover','always']));
  const open=grid(group(parent,'browseOpen'));open.classList.add('sf-browse-options');
  for(const key of ['browseServiceOpen','browseProductOpen'] as const){const lane=el('div','',open);copy(lane,key);segmented(lane,key,choices(['native','foreground','background']));}
  const sensitive=group(parent,'browseSensitive');explain(sensitive,t('browseSensitiveHelp'));const scopes=grid(sensitive);scopes.classList.add('sf-browse-options');
  for(const key of ['browseSensitiveWork','browseSensitiveService','browseSensitiveProduct','browseSensitiveNotice'] as const){const lane=el('div','',scopes);appendSettingCopy(lane,name(key),'');segmented(lane,key,choices(['native','hover','auto']));}
 }else if(domain==='currency'){
  renderCurrencySettings(parent,{config,changes:syncPreferences,save,report});
 }else if(domain==='ai'){
  mountAiSettings(parent,tab==='prompts'?'prompts':'service',report);
  if(tab==='prompts')translationSettingsLink(parent,'prompt');
 }else if(domain==='orders'){
  if(tab==='customers'){
   const clients=group(parent,'clientInfo');mountClientReviewPreview(clients,config,syncPreferences);
   toggle(clients,'clientReviewSignals');toggle(clients,'userInfoCopy');
   translationSettingsLink(parent,'background');
   return;
  }
  if(tab!=='scope'&&!isAiBusiness(tab))return;
  const business=el('nav','',parent);business.className='sf-business-nav';business.setAttribute('aria-label',ui('optNav.related', {name:t('tabs.'+tab)}));
  const subViews:Array<readonly [OrderBusinessView,string]>=[['',ui('optNav.workSettings')],['presets',ui('optNav.presets')]];
  if(isAiBusiness(tab))subViews.push(['points',ui('optNav.points')],['prompt',ui('optNav.modulePrompt')]);
  for(const [view,caption] of subViews){
   const a=el('a',caption,business);a.href='#'+orderBusinessRoute(tab,view);
   if(detail===view)a.setAttribute('aria-current','page');
  }
  if(isAiBusiness(tab)){
   const a=el('a',ui('optShared.publicAI'),business);a.className='sf-business-service';a.href='#ai/models/'+tab+(detail?'/'+detail:'');
  }
  const orderKind=orderManagerFor(tab,detail);
  if(orderKind){
   const section=el('section','',parent);section.className='sf-business-resource';section.dataset.businessResource=orderKind;
   const manager=mountOrderPresetManager(section,{kind:orderKind,config:()=>config,changes:syncPreferences,inline:true,
    save:async presetChanges=>adopt(await rpc('save-patch',{config:{},presetChanges})),back:()=>route(orderBusinessRoute(tab)),backText:t('backToSettings')});
   drafts.add(manager);orderPages.set([tab,detail].join('/'),manager);
   return;
  }
  if(isAiBusiness(tab)&&detail==='prompt'){mountAiSettings(parent,'prompt',report,tab);return}
  const setting=tab==='scope'?'orderScopePresets':tab==='review'?'orderReviewPresets':tab==='private'?'orderPrivateNotePresets':'orderDeliveryPresets';
  const options=section(parent,t('tabs.'+tab));toggle(options,setting);
  if(tab==='scope'){toggle(options,'attachmentBatchDownloads');toggle(options,'uploadStatus')}
  mountAiSettings(parent,'business',report,tab);
  translationSettingsLink(parent,tab);
 }else if(key==='portfolio/browse'){
  const area=group(parent,'portfolioBrowse');
  toggle(area,'portfolioReorder');toggle(area,'portfolioStats');toggle(area,'blockPortfolioTitleTranslation');
  translationSettingsLink(parent,'portfolio');translationSettingsLink(parent,'service');translationSettingsLink(parent,'profile');
 }else if(key==='portfolio/publish'){
  const publish=group(parent,'publish');
  toggle(publish,'showcase','modules');
  const enabled=()=>config.modules.showcase,children=dependent(publish,enabled);
  for(const kind of presetKinds){
   toggle(children,kind,'presetModules',enabled);
   if(kind==='discovery')toggle(children,'autoCollapseDiscovery',undefined,enabled);
  }
  const library=group(parent,'resources');
  library.classList.add('sf-resource-block');
  navRow(library,'workManager','portfolio/publish/global','external');
  const shortcuts=el('div','',library);shortcuts.className='sf-resource-shortcuts';
  for(const kind of presetKinds.filter(k=>k!=='global')){
   const link=el('a',name(kind),shortcuts);link.href='#portfolio/publish/'+kind;
  }
 }else if(domain==='clients'){
  toggle(group(parent,'visits'),'clients','modules');
  const lane=grid(parent),records=group(lane,'visitList'),sizes=group(lane,'visitSize');
  const manager=clientManager(records,config,()=>save({clients:config.clients,clientsSettings:config.clientsSettings}),
   c=>rpc('native',{op:'profile',value:{username:c.username||c.handle}}),()=>rpc('native',{op:'current-profile'}),
   {sizes,enabled:()=>config.modules.clients,label:t});
  drafts.add({dirty:manager.dirty,save:manager.commit});
  syncPreferences.addEventListener('change',manager);
 }else if(domain==='about'){
  mountAboutSettings(parent);
 }else if(domain==='data'){
  renderDataSettings(parent,tab==='diagnostics'?'diagnostics':'manage',
   {config,changes:syncPreferences,download,apply:next=>{adopt(next);showStatus(uiLabel('已保存'))},report,section});
 }
}
function activate(){
 const {domain,tab,detail,selected}=normalize(location.hash.slice(1),lastTab);
 const visible=sections[domain],key=[domain,tab,domain==='ai'||domain==='translation'?'':detail,domain==='ai'?'':selected].join('/');
 const inWork=domain==='portfolio'&&tab==='publish'&&!!detail,wasWork=workFrame;
 if(!wasWork&&currentPage&&currentPage!==key)positions.set(currentPage,scroll.scrollTop);
 if(inWork&&!wasWork){
  settingsReturn=currentPage.startsWith('portfolio/publish/')?'portfolio/publish':(currentPage.replace(/\/+$/,'')||'portfolio/publish');
  settingsOpener=root.activeElement instanceof HTMLElement?root.activeElement:undefined;
 }
 if(workFrame!==inWork){workFrame=inWork;resizeFrame?.(inWork)}
 shell.toggleAttribute('data-resources',inWork);sidebar.hidden=workspace.hidden=inWork;resourceView.hidden=!inWork;
 if(inWork){
  if(!workPages.has(key)){
   const edge=el('div','',resourceView) as HTMLDivElement;edge.className='sf-resource-page';workPages.set(key,edge);
   resources(edge,presetKinds.find(kind=>kind===detail)||'global',selected);
  }
  for(const [id,element] of workPages)element.hidden=id!==key;
  return;
 }
 headerLinks.replaceChildren();
 if(domain==='ai'&&detail==='chat'){
  const a=el('a','',headerLinks);labelIcon(a,'back',selected==='translation'?ui('optNav.backChatTranslation'):ui('optNav.backChatAI'));a.href='#chat/'+(selected==='translation'?'translation':'communication');
 }else if(domain==='ai'&&detail==='scope'&&(selected==='translation'||selected==='translation-settings')){
  const a=el('a','',headerLinks);labelIcon(a,'back',ui('optNav.backTranslation'));a.href='#translation/'+(selected==='translation-settings'?'preferences':'regions');
 }else if(domain==='ai'&&(isAiBusiness(detail)||detail==='scope')){
  const from=selected==='presets'||selected==='points'||selected==='prompt'?selected:'';
  const a=el('a','',headerLinks);labelIcon(a,'back',ui('optNav.backNamed', {name:t('tabs.'+detail)}));a.href='#'+orderBusinessRoute(detail as OrderBusinessTab,from);
 }
 if(returnToOrder){
  const close=button(headerLinks,'',()=>leaveOrderEditor?.());labelIcon(close,'close',ui('optNav.closeOrder'));close.classList.add('sf-business-close');
 }
 headerLinks.hidden=!headerLinks.childElementCount;
 heading.textContent=t('nav.'+domain);
 pageIntro.textContent=t('intro.'+domain);
 if(tab)lastTab.set(domain,tab);
 for(const [id,a] of sectionButtons)a.setAttribute('aria-current',id===domain?'page':'false');
 const focusTab=tabs.contains(root.activeElement);tabs.replaceChildren();tabs.hidden=!visible.tabs.length;tabs.dataset.domain=domain;
 tabs.setAttribute('aria-label',heading.textContent);
 for(const id of visible.tabs){
  const a=el('a',t('tabs.'+id),tabs);a.href='#'+domain+'/'+id+(domain==='ai'&&detail?'/'+detail+(selected?'/'+selected:''):'');a.setAttribute('role','tab');
  a.setAttribute('aria-selected',String(id===tab));a.setAttribute('aria-controls',pane.id);a.tabIndex=id===tab?0:-1;if(id===tab&&focusTab)a.focus({preventScroll:true});
 }
 const mountedPage=!pages.has(key);
 if(mountedPage){
  const page=el('div','',pane);page.className='sf-page';page.dataset.route=key;pages.set(key,page);renderPage(page,domain,tab,detail,selected);
 }
 for(const [id,element] of pages)element.hidden=id!==key;
 if(!mountedPage&&domain==='currency'&&(key!==currentPage||wasWork))pages.get(key)?.dispatchEvent(new Event('nya-currency-show'));
 if((mountedPage||key!==currentPage)&&domain==='about')pages.get(key)?.dispatchEvent(new Event('nya-release-update-show'));
 if(key!==currentPage&&(domain==='ai'||domain==='orders'||domain==='chat'||domain==='translation'))pages.get(key)?.dispatchEvent(new Event('nya-ai-show'));
 if(key!==currentPage||wasWork){
  const top=positions.get(key)??0;
  scroll.scrollTop=top;currentPage=key;
 }
 if(wasWork){
  if(settingsOpener?.isConnected&&settingsOpener.getClientRects().length)settingsOpener.focus({preventScroll:true});
  else heading.focus({preventScroll:true});
  settingsOpener=undefined;
 }
 if(domain==='translation'&&tab==='regions'&&detail){
  const target=pages.get(key)?.querySelector<HTMLElement>('[data-nya-translation-region="'+detail+'"]');
  target?.scrollIntoView({block:'start'});
  target?.querySelector<HTMLElement>('[role=radio][aria-checked=true]:enabled')?.focus({preventScroll:true});
 }
 if(domain==='about'&&location.hash==='#about/update'){
  pages.get(key)?.querySelector('.sf-release-update')?.dispatchEvent(new Event('nya-release-update-reveal'));
 }
 if(domain==='data'&&/\/records$/.test(location.hash)){
  const target=pages.get(key)?.querySelector<HTMLElement>('#message-records');target?.scrollIntoView({block:'start'});target?.focus({preventScroll:true});
 }
}
tabs.addEventListener('keydown',event=>{
 if(!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;
 const links=[...tabs.querySelectorAll<HTMLAnchorElement>('a')],pos=links.indexOf(event.target as HTMLAnchorElement);
 if(pos<0||!links.length)return;
 const next=event.key==='Home'?0:event.key==='End'?links.length-1:(pos+(event.key==='ArrowLeft'?-1:1)+links.length)%links.length;
 event.preventDefault();links[next].focus();links[next].click();
});
function refreshNav(){
 nav.replaceChildren();sectionButtons.clear();
 nav.setAttribute('aria-label',ui('settings.categories'));setIcon(navigation,'menu',ui('settings.categories'));
 for(const [id,section] of Object.entries(sections)){
  const a=el('a','',nav);a.href='#'+id;labelIcon(a,section.icon,t('nav.'+id));
  if(id==='about')updateBadge(a);
  a.onclick=()=>navigation.setAttribute('aria-expanded','false');sectionButtons.set(id,a);
 }
 activate();
}
function rebuildLanguageUI(){for(const page of orderPages.values())page.dispose();pane.replaceChildren();pages.clear();resourceView.replaceChildren();workPages.clear();orderPages.clear();drafts.clear();syncPreferences=new EventTarget();refreshNav()}
function updateBadge(link=sectionButtons.get('about')){
 if(!link)return;
 link.toggleAttribute('data-available-update',hasReleaseUpdate);
 link.setAttribute('aria-label',hasReleaseUpdate?t('nav.about')+' · '+ui('releaseUpdate.notice'):t('nav.about'));
}
const readReleaseBadge=()=>void rpc('release-update-badge').then(value=>{hasReleaseUpdate=value?.available===true;updateBadge()}).catch(()=>{});
function syncOpenReleaseAbout(){
 const shown=Array.from(pages.values()).find(p=>!p.hidden&&p.dataset.route?.startsWith('about/'));
 shown?.dispatchEvent(new Event('nya-release-update-show'));
}
chrome.runtime.onMessage.addListener((message,sender)=>{
 if(sender.id!==chrome.runtime.id||sender.tab)return;
 if(message?.type==='release-update-state'){readReleaseBadge();syncOpenReleaseAbout()}
 else if(message?.type==='release-update-prepared-state')syncOpenReleaseAbout();
});
if(!embedded)chrome.permissions?.onRemoved?.addListener(syncOpenReleaseAbout);
refreshNav();readReleaseBadge();syncTheme();window.addEventListener('hashchange',activate);
void refreshPreferences().catch(()=>{});

if(embedded){
 const {port1,port2}=new MessageChannel();
 resizeFrame=open=>port1.postMessage({type:'nya-settings-preset-view',open});
 const decision=el('dialog','',shell) as HTMLDialogElement;decision.className='sf-settings-dialog';
 const finish=async(detach:boolean)=>{
  if(detach)await rpc('options',{route:location.hash.slice(1)||'general'});
  port1.postMessage({type:'nya-settings-close'});
 };
 const request=async(detach:boolean)=>{
  const pending=[...drafts].filter(item=>item.dirty());
  if(!pending.length){await finish(detach);return}
  decision.replaceChildren();el('h2',uiLabel('有未保存的修改'),decision);
  const actions=el('div','',decision);actions.className='sf-decision';
  button(actions,uiLabel('取消'),()=>decision.close());
  button(actions,detach?uiLabel('放弃并打开'):uiLabel('放弃并关闭'),()=>finish(detach));
  button(actions,detach?uiLabel('保存并打开'):uiLabel('保存并关闭'),async()=>{for(const item of pending)await item.save();await finish(detach)}).className='sf-primary';
  if(!decision.open)decision.showModal();
 };
 const ask=(detach:boolean)=>void request(detach).catch(report);
 leaveOrderEditor=()=>ask(false);
 port1.onmessage=event=>{
  if(event.data?.type==='nya-settings-theme'&&typeof event.data.dark==='boolean'){hostDark=event.data.dark;syncTheme()}
  if(event.data?.type==='nya-settings-route'&&typeof event.data.route==='string'){returnToOrder=event.data.returnToOrder===true;route(event.data.route)}
  if(event.data?.type==='nya-settings-detach')ask(true);
  if(event.data?.type==='nya-settings-dismiss')ask(false);
 };
 window.addEventListener('keydown',event=>{
  if(event.key!=='Escape'||event.isComposing||event.defaultPrevented||decision.open||root.querySelector('dialog[open],:popover-open'))return;
  // Handle the order frame before Chromium's native Escape default. Otherwise
  // it immediately dismisses the unsaved-changes dialog opened by this event.
  if(returnToOrder)event.preventDefault();
  if(!event.repeat)ask(false);
 });
 window.parent.postMessage({type:'nya-settings-ready'},'https://vgen.co',[port2]);
 if(workFrame)resizeFrame(true);
}
