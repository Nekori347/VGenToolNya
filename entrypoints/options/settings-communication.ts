import {settingsError} from './settings-errors';
import {ui,uiLanguageName,uiNumber} from '../../src/locale/ui-language';

import {el,rpc} from '../../src/ui';
import {appendSettingCopy,appendSettingsSwitch} from './settings-switch';
import {setIcon} from '../../src/icons';
import {translationSurfaces,type TranslationSurface} from '../../src/communication-translation-cache';

type Surface=TranslationSurface;
type Mode='off'|'immersive'|'ai';
type Status={ready:boolean;providerLabel:string;target:string;enabled:boolean;autoBack:boolean;contextTurns:number;prompt:string;promptDefault:string;
 translationPrompt:string;translationPromptDefault:string;translate:Record<Surface,Mode>;autoTranslateChat:boolean;translateOwnChat:boolean;autoTranslateAuthorized:boolean;ownAutoTranslateAuthorized:boolean;requiresAutomaticConfirmation:boolean;translationReady?:boolean;autoTranslate?:Record<Surface,boolean>;automaticAuthorized?:Record<Surface,boolean>;automaticGranted?:Record<Surface,boolean>;ownAutomaticGranted?:boolean};
type Action='assistant'|'prompt';
let pendingStatus:Promise<Status>|undefined;
function readStatus(){return pendingStatus??=(rpc('chat-ai-status') as Promise<Status>).finally(()=>{pendingStatus=undefined})}
const modes=()=>[['off',ui('optTrans.off')],['immersive',ui('optTrans.immersive')],['ai',ui('optTrans.ai')]] as const;
function node<T extends HTMLElement>(parent:HTMLElement,tag:string,content='',cls=''):T {
 const n=el(tag,content,parent) as T;if(cls)n.className=cls;return n;
}
function link(parent:HTMLElement,name:string,route:string){
 const a=node<HTMLAnchorElement>(parent,'a','','sf-nav-row');a.href='#'+route;
 appendSettingCopy(a,name,'');const arrow=node<HTMLElement>(a,'span');setIcon(arrow,'external','');return a;
}
export function mountCommunicationSettings(parent:HTMLElement,kind:Action){
 const form=node<HTMLFormElement>(parent,'form','','sf-ai-form');form.dataset.nyaCommunicationSettings=kind;
 const box=node<HTMLElement>(form,'section','','sf-ai-card');
 const title=kind==='assistant'?ui('optTrans.chatTitle'):ui('optShared.contentPrompt');
 node(box,'h2',title);
 const caption=node<HTMLElement>(box,'p','','sf-ai-help');
 let enabled:HTMLInputElement|undefined,autoBack:HTMLInputElement|undefined,contextTurns:HTMLInputElement|undefined;
 let prompt:HTMLTextAreaElement|undefined,reset:HTMLButtonElement|undefined;
 if(kind==='assistant'){
  caption.textContent=ui('optTrans.chatHelp');
  node(box,'p',ui('optTrans.chatLanguageHelp',{language:uiLanguageName()}),'sf-ai-help');
  enabled=appendSettingsSwitch(box,ui('optTrans.chatEnable'),ui('optTrans.chatEnableHelp')).input;
  const context=node<HTMLLabelElement>(box,'label','','sf-ai-field');
  node(context,'span',ui('optTrans.chatContext'));
  contextTurns=node<HTMLInputElement>(context,'input');contextTurns.type='number';contextTurns.min='0';contextTurns.max='20';contextTurns.step='1';contextTurns.required=true;
  node(box,'p',ui('optTrans.chatContextHelp'),'sf-ai-help');
  autoBack=appendSettingsSwitch(box,ui('optShared.autoBack'),ui('optTrans.chatBackHelp')).input;
 }else caption.textContent=ui('optTrans.contentHelp');
 if(kind==='assistant'||kind==='prompt'){
  const label=node<HTMLLabelElement>(box,'label','','sf-ai-field');
  node(label,'span',kind==='assistant'?ui('optTrans.chatPrompt'):ui('optTrans.contentRules'));
  prompt=node<HTMLTextAreaElement>(label,'textarea');prompt.rows=6;prompt.maxLength=3500;
  reset=node<HTMLButtonElement>(box,'button',ui('optShared.restore'));reset.type='button';
 }
 const notice=node<HTMLElement>(box,'p','','sf-ai-help sf-ai-consent');notice.hidden=true;
 const row=node(box,'div','','sf-ai-actions'),save=node<HTMLButtonElement>(row,'button',ui('optShared.save'),'sf-primary');save.type='submit';save.disabled=true;
 if(reset)row.prepend(reset);
 const status=node<HTMLOutputElement>(box,'output','','sf-ai-output');status.setAttribute('aria-live','polite');
 if(kind==='assistant'){
  link(box,ui('optShared.publicAI'),'ai/models/chat');link(box,ui('optShared.corePrompt'),'ai/prompts/chat');
 }
 const defaultPrompt=()=>ui('optPrompt.default.'+(kind==='assistant'?'chat':'translation'));
 let current:Status|undefined,revision=0,dirty=false,busy=false;
 function sync(){
  const msg=enabled?.checked&&current&&!current.ready?ui('optTrans.connectFirst'):'';
  notice.textContent=msg;notice.hidden=!msg;save.disabled=!current||busy||!dirty;
 }
 function apply(v:Status){
  current=v;
  if(enabled)enabled.checked=v.enabled;if(autoBack)autoBack.checked=v.autoBack;
  if(contextTurns)contextTurns.value=String(v.contextTurns);
  if(prompt)prompt.value=kind==='assistant'?v.prompt||defaultPrompt():v.translationPrompt||defaultPrompt();
  dirty=false;sync();
 }
 const changed=()=>{dirty=true;status.textContent='';sync()};
 form.addEventListener('change',changed);contextTurns?.addEventListener('input',changed);prompt?.addEventListener('input',changed);
 reset?.addEventListener('click',()=>{if(current&&prompt){prompt.value=defaultPrompt();changed()}});
 form.onsubmit=async e=>{
  e.preventDefault();if(!current||busy||save.disabled)return;
  const settings:Record<string,unknown>={};
  if(kind==='assistant'){Object.assign(settings,{enabled:enabled?.checked,contextTurns:contextTurns?.valueAsNumber,autoBack:autoBack?.checked,prompt:prompt?.value===defaultPrompt()?'':prompt?.value})}
  else if(kind==='prompt'){settings.translationPrompt=prompt?.value===defaultPrompt()?'':prompt?.value}
  busy=true;sync();
  try{apply(await rpc('chat-ai-save',{settings}));status.textContent=ui('optShared.saved')}
  catch(err){status.textContent=settingsError(err)}
  finally{busy=false;sync()}
 };
 const refresh=()=>{
  const id=++revision;void readStatus().then(v=>{if(id===revision&&form.isConnected&&!busy&&!dirty)apply(v)},err=>{if(form.isConnected&&!current)status.textContent=settingsError(err)});
 };
 parent.addEventListener('nya-ai-show',refresh);
 parent.addEventListener('nya-ai-storage',refresh);
 refresh();
}

const regionLabel=(region:Surface)=>ui('optTrans.region.'+region);
function supportedRegion(region:string):region is Surface{return translationSurfaces.some(key=>key===region)}
export function translationSettingsLink(parent:HTMLElement,region:string){
 if(region==='prompt'){link(parent,ui('optShared.contentPrompt'),'translation/preferences');return}
 if(supportedRegion(region))link(parent,ui('optTrans.link', {name:regionLabel(region)}),'translation/regions/'+region);
}
type CacheMetric={count:number;bytes:number};
type CacheStatus=CacheMetric & {byBusiness:Partial<Record<Surface,CacheMetric>>;legacy:number;legacyBusiness:Partial<Record<Surface,number>>;account?:string};
function size(bytes:number){
 if(bytes<1024)return uiNumber(bytes,{notation:'standard',minimumFractionDigits:0,maximumFractionDigits:0})+' B';
 const decimals={notation:'standard',minimumFractionDigits:1,maximumFractionDigits:1} as const;
 return bytes<1024**2?uiNumber(bytes/1024,decimals)+' KB':uiNumber(bytes/1024**2,decimals)+' MB';
}
function mountTranslationCache(parent:HTMLElement){
 const box=node<HTMLElement>(parent,'section','','sf-ai-card');
 node(box,'h2',ui('optTrans.cache'));node(box,'p',ui('optTrans.cacheHelp'),'sf-ai-help');
 const scopeLabel=node(box,'label',ui('optTrans.cacheScope'),'sf-ai-actions');
 const picker=node<HTMLSelectElement>(scopeLabel,'select');
 for(const key of ['current','all'] as const){const item=node<HTMLOptionElement>(picker,'option',ui('optTrans.cacheScope.'+key));item.value=key}
 const scope=()=>picker.value==='all'?'all':'current';
 const total=node(box,'p',ui('optTrans.reading'),'sf-ai-output');total.setAttribute('aria-live','polite');total.dataset.nyaCacheTotal='';
 const host=node(box,'div');const legacy=node(box,'p','','sf-ai-help');legacy.hidden=true;
 const confirm=node(box,'div','','sf-ai-actions');confirm.hidden=true;
 const status=node(box,'p','','sf-ai-output');status.setAttribute('aria-live','polite');
 let pending:Surface|'all'|undefined,busy=false,revision=0,account:string|undefined;
 const ask=(key:Surface|'all',label:string)=>{
  if(busy)return;
  pending=key;const selected=scope(),expectedAccount=account;
  confirm.replaceChildren();confirm.hidden=false;node(confirm,'span',ui('optTrans.cacheConfirmScope',{name:label,scope:ui('optTrans.cacheScope.'+selected)}));
  const cancel=node<HTMLButtonElement>(confirm,'button',ui('optShared.cancel'));cancel.type='button';
  cancel.onclick=()=>{pending=undefined;confirm.hidden=true;host.querySelector<HTMLButtonElement>('[data-cache-key="'+key+'"]')?.focus()};
  const ok=node<HTMLButtonElement>(confirm,'button',ui('optTrans.clearConfirm'),'sf-primary');ok.type='button';
  ok.onclick=async()=>{
   if(pending!==key||busy||scope()!==selected)return;
   busy=picker.disabled=true;const token=++revision;ok.disabled=cancel.disabled=true;status.textContent='';
   try{const data=await rpc('chat-ai-cache-clear',{surface:key,scope:selected,account:expectedAccount}) as CacheStatus;if(token===revision){render(data);status.textContent=ui('optTrans.cleared');confirm.hidden=true;pending=undefined;host.querySelector<HTMLButtonElement>('[data-cache-key="'+key+'"]')?.focus()}}
   catch(e){status.textContent=settingsError(e);ok.disabled=cancel.disabled=false}
   finally{busy=picker.disabled=false}
  };
  cancel.focus();
 };
 function render(v:CacheStatus){
  total.textContent=ui('optTrans.total', {count:v.count,size:size(v.bytes)});host.replaceChildren();account=v.account;
  legacy.hidden=!v.legacy;
  legacy.textContent=legacy.hidden?'':scope()==='all'?ui('optTrans.cacheLegacy',{count:v.legacy}):ui('optTrans.cacheLegacyCurrent');
  for(const surface of [...translationSurfaces,'all'] as const){
   const label=surface==='all'?ui('optTrans.all'):regionLabel(surface);
   const metric=surface==='all'?v:v.byBusiness?.[surface]||{bytes:0,count:0};
   const row=node(host,'div','','sf-action-row');appendSettingCopy(row,label,ui('optTrans.metric', {count:metric.count,size:size(metric.bytes)}));
   const b=node<HTMLButtonElement>(row,'button',surface==='all'?ui('optTrans.clearAll'):ui('optTrans.clear'));b.type='button';b.disabled=!metric.count&&!(scope()==='current'&&v.account&&(surface==='all'?v.legacy:v.legacyBusiness?.[surface]));b.dataset.cacheKey=surface;
   b.setAttribute('aria-label',ui('optTrans.clearNamed', {name:label}));b.onclick=()=>ask(surface,label);
  }
 }
 function refresh(){
  if(busy)return;
  const token=++revision;
  account=undefined;host.replaceChildren();legacy.hidden=true;total.textContent=ui('optTrans.reading');
  void rpc('chat-ai-cache-stats',{scope:scope()}).then(v=>{if(token===revision&&box.isConnected)render(v as CacheStatus)},e=>{if(token===revision&&box.isConnected)total.textContent=settingsError(e)});
 }
 picker.onchange=()=>{pending=undefined;confirm.hidden=true;status.textContent='';refresh()};
 parent.addEventListener('nya-ai-show',refresh);refresh();
}

const orderedRegions:Surface[]=['chat','scope','delivery','review','private','background','profile','service'];
type Choice={patch:Record<string,unknown>;profile:string;surface:Surface};
function mountTranslationRanges(parent:HTMLElement,renderOrderLegacy:(host:HTMLElement)=>void){
 node(parent,'p',ui('optTrans.targetHelp',{language:uiLanguageName()}),'sf-ai-help');
 const list=node(parent,'section','','sf-translation-list');
 const views=new Map<Surface,{
  modes:HTMLButtonElement[];extra:HTMLElement;auto:HTMLInputElement;own?:HTMLInputElement;legacy?:HTMLElement;
  hint:HTMLElement;permission:HTMLElement;message:HTMLElement;ok:HTMLButtonElement;
 }>();
 const output=node(parent,'output',ui('optTrans.loading'),'sf-ai-output');output.setAttribute('aria-live','polite');
 let current:Status|undefined,pending:Choice|undefined,busy=false,revision=0;
 const ready=()=>!!(current?.translationReady??current?.ready);
 const isAuto=(key:Surface)=>!!current?.automaticAuthorized?.[key];
 const rememberedAuto=(key:Surface)=>current?.autoTranslate?.[key]??(key==='chat'&&current?.autoTranslateChat);
 const isOwn=()=>!!current?.translateOwnChat;
 const inAi=(key:Surface)=>current?.translate[key]==='ai';
 function draw(){
  for(const [key,view] of views){
   const auto=inAi(key),working=busy||!current;
   view.modes.forEach(button=>{
    const selected=button.dataset.mode===(current?.translate[key]??'immersive');
    button.setAttribute('aria-checked',String(selected));button.tabIndex=selected?0:-1;button.disabled=!current;button.setAttribute('aria-disabled',String(working));
   });
   if(view.legacy)view.legacy.hidden=current?.translate[key]!=='immersive';
   view.extra.hidden=!auto;view.auto.checked=isAuto(key);
   view.auto.disabled=working||!ready();if(view.own){view.own.checked=isOwn();view.own.disabled=working}
   view.hint.textContent=auto&&!ready()?ui('optTrans.requiresService'):
    auto&&rememberedAuto(key)&&!isAuto(key)?ui('optTrans.requiresConsent'):'';
   view.hint.hidden=!view.hint.textContent;
   view.permission.hidden=pending?.surface!==key;view.ok.disabled=working||!ready();
  }
 }
 function stopChoice(){const view=pending&&views.get(pending.surface);pending=undefined;draw();view?.auto.focus()}
 async function apply(key:Surface,patch:Record<string,unknown>,grant?:Choice){
  if(!current||busy)return;
  if(grant&&(grant.profile!==current.target||!ready()||!inAi(grant.surface))){stopChoice();return}
  busy=true;revision++;draw();output.textContent='';output.classList.remove('sf-visually-hidden');
  try{
   current=await rpc('chat-ai-save',{settings:patch,...(grant?{target:grant.profile,allowAutomaticSurfaces:[grant.surface]}:{})}) as Status;
   pending=undefined;output.textContent=ui('optShared.saved');output.classList.add('sf-visually-hidden');
  }catch(e){output.textContent=settingsError(e);views.get(key)?.hint.before(output)}
  finally{busy=false;draw();refresh()}
 }
 function confirm(key:Surface,patch:Record<string,unknown>,who:string){
  if(!current||busy||!ready())return;
  pending={patch,profile:current.target,surface:key};
  const view=views.get(key)!;
  view.message.textContent=ui('optTrans.consent', {content:who,provider:current.target.startsWith('qwen|')?ui('optAi.providerQwen'):current.providerLabel});
  draw();view.ok.focus();
 }
 for(const key of orderedRegions){
  if(!supportedRegion(key))continue;
  const region=node(list,'section','','sf-translation-region');
  region.dataset.nyaTranslationRegion=key;region.tabIndex=-1;
  node(region,'h2',regionLabel(key));
  node(region,'p',ui('optTrans.desc.'+key),'sf-translation-description');
  const group=node(region,'div','','sf-segmented sf-translation-modes');group.setAttribute('role','radiogroup');group.setAttribute('aria-label',ui('optTrans.modeFor', {name:regionLabel(key)}));
  const buttons=modes().map(([mode,label])=>{
   const b=node<HTMLButtonElement>(group,'button',label);b.type='button';b.setAttribute('role','radio');b.dataset.mode=mode;
   b.onclick=()=>{if(!busy&&current?.translate[key]!==mode){pending=undefined;void apply(key,{translate:{[key]:mode}})}};
   return b;
  });
  group.onkeydown=e=>{
   const index=buttons.indexOf(e.target as HTMLButtonElement);
   if(index<0||busy||!current||!['ArrowLeft','ArrowUp','ArrowRight','ArrowDown','Home','End'].includes(e.key))return;
   const next=e.key==='Home'?0:e.key==='End'?buttons.length-1:(index+(['ArrowLeft','ArrowUp'].includes(e.key)?2:1))%buttons.length;
   e.preventDefault();buttons[next].focus();buttons[next].click();
  };
  const extra=node(region,'div','','sf-translation-extra');extra.hidden=true;
  const auto=appendSettingsSwitch(extra,ui('optTrans.auto'),'').input;
  auto.onchange=()=>{
   const setting=auto.checked;draw();
   if(setting&&(!current?.automaticGranted?.[key]||key==='chat'&&isOwn()&&!current?.ownAutomaticGranted)){confirm(key,{autoTranslate:{[key]:true}},key==='chat'?(isOwn()?ui('optTrans.inOut'):ui('optTrans.in')):ui('optTrans.visible'));return}
   pending=undefined;void apply(key,{autoTranslate:{[key]:setting}});
  };
  let own:HTMLInputElement|undefined;
  if(key==='chat'){
   own=appendSettingsSwitch(extra,ui('optTrans.own'),'').input;
   own.onchange=()=>{
    const setting=own!.checked;draw();
    if(setting&&isAuto(key)&&!current?.ownAutomaticGranted){confirm(key,{translateOwnChat:true},ui('optTrans.inOut'));return}
    pending=undefined;void apply(key,{translateOwnChat:setting});
   };
  }
  let legacy:HTMLElement|undefined;
  if(key==='scope'){legacy=node(region,'div','','sf-translation-extra');legacy.hidden=true;renderOrderLegacy(legacy)}
  const hint=node(region,'p','','sf-translation-description');
  const permission=node(region,'div','','sf-translation-confirm');permission.hidden=true;
  const message=node(permission,'span');
  const controls=node(permission,'div','','sf-ai-actions');
  const cancel=node<HTMLButtonElement>(controls,'button',ui('optShared.cancel'));cancel.type='button';cancel.onclick=stopChoice;
  const ok=node<HTMLButtonElement>(controls,'button',ui('optTrans.allow'),'sf-primary');ok.type='button';
  ok.onclick=()=>{if(pending?.surface===key)void apply(key,pending.patch,pending)};
  views.set(key,{modes:buttons,extra,auto,own,legacy,hint,permission,message,ok});
 }
 link(parent,ui('optTrans.service'),'ai/models/scope/translation').classList.add('sf-translation-service');
 function refresh(){
  const token=++revision;
  void readStatus().then(v=>{
   if(token!==revision||busy||!parent.isConnected)return;
   if(!current&&output.textContent===ui('optTrans.loading'))output.textContent='';
   current=v;if(pending&&(pending.profile!==v.target||!inAi(pending.surface)||!ready()))pending=undefined;draw();
  },e=>{if(token===revision&&!busy&&parent.isConnected)output.textContent=settingsError(e)});
 }
 parent.addEventListener('nya-ai-show',refresh);
 parent.addEventListener('nya-ai-storage',refresh);
 draw();refresh();
}
export function mountContentTranslationSettings(parent:HTMLElement,tab:string,renderOrderLegacy:(host:HTMLElement)=>void){
 if(tab==='cache'){mountTranslationCache(parent);return}
 if(tab==='preferences'){
  mountCommunicationSettings(parent,'prompt');
  link(parent,ui('optTrans.service'),'ai/models/scope/translation-settings');
  return;
 }
 mountTranslationRanges(parent,renderOrderLegacy);
}

