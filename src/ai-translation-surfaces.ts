import {foreignTranslation,protectSurface} from './locale/isolation';
import {createActionIcon} from './icons';
import {ui} from './locale/ui-language';
import {canonicalAiLocale} from './active-ai-locale';

export type AiTranslationSurface='chat'|'scope'|'review'|'private'|'profile'|'service'|'delivery'|'background';
export type AiTranslationMode='off'|'immersive'|'ai';
type Config={translate:Partial<Record<AiTranslationSurface,AiTranslationMode>>;autoTranslateChat:boolean;autoTranslateSurfaces?:Partial<Record<AiTranslationSurface,boolean>>;translateOwnChat:boolean;ownAutoTranslateAuthorized?:boolean;targetLanguage?:string;ready?:boolean;providerLabel?:string};
export type AiTranslationDeps={config():Config;account():string;translate(input:{text:string;surface:AiTranslationSurface;account:string;region:string;language:string;refresh?:boolean;cacheOnly?:boolean;automatic?:boolean;own?:boolean},signal:AbortSignal):Promise<string|null>;openSettings?(surface:AiTranslationSurface):void};
type Candidate={body:HTMLElement;surface:AiTranslationSurface;region:string;conversation:string;own:boolean};
type Mount=Candidate&{source:string;key:string;autoKey:string;language:string;account:string;epoch:string;host:HTMLDivElement;button:HTMLButtonElement;refresh:HTMLButtonElement;result:HTMLDivElement;status:HTMLDivElement;translatePrior:string|null;classPrior:boolean;current:string;hidden:boolean;foreign:Set<Element>;autoAttempted:boolean;cacheAttempted:boolean;protected:boolean;job?:Job};
type Job={controller:AbortController;automatic:boolean;waiters:Set<Mount>};

const modal=':is([class*="CommissionModal__Container"],.vg__sc-4c2cde4-1)';
import {review,receivedNote} from './received-review';
const chatRoot='.str-chat__channel[data-nya-chat-cid]';
const rowSelector='.str-chat__message,.str-chat__message-simple,[data-nya-chat-own]';
const chatText=chatRoot+' .str-chat__message-text';
const persistedAnswer=modal+' .formResponses .questionFields [data-request-form-screen-item] .questionForDisplay > .questionContent';
const savedScope=modal+' .proposalContainer > .inputSection:first-child';
const profileBio='[class*="ProfileSidebar__ProfileSectionContent"] pre.bio';
const serviceDescription=':is([class*="ServiceListing__"],[class*="ServiceScreen__"]) .serviceDescription [data-slate-editor=true][contenteditable=false]';
const finalDelivery=':is([class*="FinalDeliveryScreen__Container"],.vg__sc-c5258dcf-0) > .sectionContainer > .finalDeliverySection > pre.finalDeliveryMessage';
const skipText='[data-nya-ai-translation],[data-nya],[data-nya-i18n],button,script,style,svg,[hidden],.bolded,.str-chat__quoted-message,.str-chat__message-mentions, .str-chat__message-timestamp,.str-chat__message-simple-timestamp,'+foreignTranslation;
const marker='data-nya-ai-original',adjacentMarker='data-nya-ai-foreign';
const owned='[data-nya-ai-translation]';
const foreignOutput=foreignTranslation.split(',').filter(selector=>!selector.startsWith('font')&&selector!=='.immersive-translate-target-inner').join(',');
const selector=
 [
  chatText,
  persistedAnswer+' pre.detailsText',
  persistedAnswer+' .choiceInputContainer p.customResponseText:not([data-nya-order-projection])',
  savedScope+' > pre',savedScope+' > .inputGroup > pre',
  modal+' .commissionSideColumn .notes > pre',
  review+' .finishedReviewBlock .reviewBlock > pre.reviewText',
  receivedNote,
  '[data-nya-client-review-popup] article > p[data-nya-ai-review-text]',
  profileBio,serviceDescription,finalDelivery,
 ].join(',');

const pageCss='['+marker+'] :is('+foreignOutput+'),['+marker+'] + :is('+foreignOutput+'),['+adjacentMarker+']{display:none!important}';
const uiCss=
 ':host{display:block;box-sizing:border-box;max-width:100%;min-width:0;margin:.18rem 0 .3rem;color:inherit;font:inherit;line-height:1.42;text-align:start}'+
 '.line{display:flex;align-items:center;flex-wrap:wrap;gap:.34rem;min-width:0}'+
 'button{appearance:none;box-sizing:border-box;border:0;border-radius:999px;color:inherit;background:transparent;font:inherit;font-size:.75em;line-height:1.32;padding:.24em .55em;opacity:.76;cursor:pointer}'+
 'button:is(:hover,:focus-visible){opacity:1;background:color-mix(in srgb,currentColor 10%,transparent)}'+
 'button.icon{display:inline-grid;place-items:center;inline-size:1.68em;block-size:1.68em;padding:0}button.icon svg{inline-size:1.25em;block-size:1.25em}'+
 'button:focus-visible{outline:1px solid currentColor;outline-offset:-1px}button:disabled{cursor:default;opacity:.64}'+
 '.result{border-inline-start:1px solid color-mix(in srgb,currentColor 24%,transparent);padding:.18rem 0 .18rem .48rem;margin-block-start:.12rem;white-space:pre-wrap;overflow-wrap:anywhere;font-size:.92em;opacity:.9}'+
 '.status{font:inherit;font-size:.72em;opacity:.68;overflow-wrap:anywhere}:host([hidden]),[hidden]{display:none!important}';

export function ownMarker(row:Element|null):boolean|null{
 if(!row)return null;
 const value=row.getAttribute('data-nya-chat-own')??row.getAttribute('data-nya-comm-own');
 if(value==='true'||value==='false')return value==='true';
 if(row.matches('.str-chat__message--me,.str-chat__message-simple--me,.str-chat__li--me'))return true;
 if(row.matches('.str-chat__message--other,.str-chat__message-simple--other,.str-chat__li--other'))return false;
 return null;
}
const label=(name:string)=>ui('aiSurface.'+name);
function candidate(body:HTMLElement):Candidate|null{
 if(body.closest('[contenteditable=true],[contenteditable=plaintext-only],[data-nya-order-projection],'+owned))return null;
 const c=body.closest(chatRoot);
 if(c){
  const row=body.closest(rowSelector)||body.closest('.str-chat__li');
  const own=ownMarker(row)??ownMarker(row?.closest('[data-nya-chat-own],.str-chat__li')??null);
  if(!row||own===null||!c.contains(row)||row.matches('.str-chat__message--deleted,[data-message-type=system]')||body.closest('.str-chat__quoted-message'))return null;
  return {body,surface:'chat',region:'chat-message',conversation:c.getAttribute('data-nya-chat-cid')||'',own};
 }
 const base={body,conversation:'',own:false};
 if(body.matches('pre.privateNoteText'))return body.matches(receivedNote)?{...base,surface:'private',region:'private-note'}:null;
 if(body.matches('[data-nya-ai-review-text]'))return {...base,surface:'background',region:'review-backstory'};
 if(body.matches('pre.reviewText'))return {...base,surface:'review',region:'review-submitted'};
 if(body.matches(profileBio))return {...base,surface:'profile',region:'profile-bio'};
 if(body.matches(serviceDescription))return {...base,surface:'service',region:'service-description'};
 if(body.matches(finalDelivery))return {...base,surface:'delivery',region:'final-delivery'};
 return {...base,surface:'scope',region:body.closest('.notes')?'order-note':body.closest('.proposalContainer')?'order-scope':'order-answer'};
}

export function readAiTranslationText(source:HTMLElement):string {
 if(source instanceof HTMLInputElement||source instanceof HTMLTextAreaElement)return source.value.trim();
 const chunks:string[]=[];
 const walk=(node:Node)=>{
  if(node.nodeType===Node.TEXT_NODE){chunks.push(node.textContent??'');return}
  if(!(node instanceof Element)||node!==source&&node.matches(skipText))return;
  if(node.matches('br')){chunks.push('\n');return}
  for(const child of node.childNodes)walk(child);
  if(node!==source&&node.matches('p,li,pre,blockquote,div'))chunks.push('\n');
 };
 walk(source);
 return chunks.join('').replace(/\r\n?/g,'\n').replace(/[ \t]+\n/g,'\n').replace(/\n{3,}/g,'\n\n').trim();
}

export function shouldTranslateText(text:string,language='zh-CN',declaredLanguage?:string):boolean{
 if(!text||text.length>6000)return false;
 const content=text.replace(/(?:https?:\/\/|www\.)\S+|<@[\w.-]+>|(?<!\p{L})@[\p{L}\p{N}_.-]+/giu,'').trim();
 if(!/\p{L}/u.test(content))return false;
 // A script cannot identify a specific language, and the page's UI language is not the author's.
 const source=canonicalAiLocale(declaredLanguage),target=canonicalAiLocale(language);
 return !source||source!==target;
}

export function createAiTranslationSurfaces(deps:AiTranslationDeps,doc:Document=document){
 const states=new Map<HTMLElement,Mount>(),jobs=new Map<string,Job>();
 let observer:MutationObserver|undefined,intersection:IntersectionObserver|undefined,style:HTMLStyleElement|undefined,pending=0,disposed=false,active=true,account='',epoch='';
 const visible=new Set<HTMLElement>(),skipOnLocaleChange=new Set<string>();
 let currentLanguage=deps.config().targetLanguage||'zh-CN',pauseOwnMutations=false,scanSignature='',knownPending=0;
 const view=doc.defaultView!;
 function isMounted(body:HTMLElement){
  return body.isConnected&&!body.closest('[hidden],[aria-hidden=true]')&&body.checkVisibility({checkVisibilityCSS:true});
 }
 function isVisible(body:HTMLElement){
  if(!isMounted(body)||intersection&&!visible.has(body))return false;
  const b=body.getBoundingClientRect();return b.width>0&&b.height>0&&b.bottom>0&&b.right>0&&b.top<view.innerHeight&&b.left<view.innerWidth;
 }
 const isCurrent=(m:Mount)=>{
  const cfg=deps.config(),current=candidate(m.body);
  return !disposed&&active&&states.get(m.body)===m&&m.account===account&&m.epoch===epoch&&
   deps.account()===m.account&&doc.location.href===m.epoch&&cfg.ready===true&&cfg.translate[m.surface]==='ai'&&
   (cfg.targetLanguage||'zh-CN')===m.language&&(!m.own||cfg.translateOwnChat)&&
   isMounted(m.body)&&readAiTranslationText(m.body)===m.source&&current?.conversation===m.conversation&&current?.own===m.own&&current.region===m.region;
 };
 function paint(m:Mount){
  m.button.disabled=!!m.job;
  m.button.textContent=label(m.job?'working':m.current&&!m.hidden?'hide':m.current?'show':'translate');
  m.button.setAttribute('aria-expanded',String(!!m.current&&!m.hidden));
  if(m.surface==='chat'&&!m.job&&!m.current){
   const caption=m.button.textContent||label('translate');
   m.button.title=caption;m.button.setAttribute('aria-label',caption);m.button.classList.add('icon');
   m.button.replaceChildren(createActionIcon(doc,'content-translation'));
  }else{
   m.button.classList.remove('icon');m.button.removeAttribute('title');m.button.removeAttribute('aria-label');
  }
  m.refresh.hidden=!m.current;
  m.refresh.disabled=!!m.job;
  m.result.hidden=!m.current||m.hidden;
  if(m.result.textContent!==m.current)m.result.textContent=m.current;
 }
 function protect(m:Mount){
  if(!m.protected){m.translatePrior=m.body.getAttribute('translate');m.classPrior=m.body.classList.contains('notranslate');m.protected=true}
  if(m.body.getAttribute(marker)!=='')m.body.setAttribute(marker,'');
  if(m.body.getAttribute('translate')!=='no')m.body.setAttribute('translate','no');
  if(!m.body.classList.contains('notranslate'))m.body.classList.add('notranslate');
 }
 function stop(m:Mount){
  if(!m.job)return;
  const job=m.job;delete m.job;job.waiters.delete(m);
  if(!job.waiters.size)job.controller.abort();
 }
 function remove(m:Mount){
  stop(m);intersection?.unobserve(m.body);visible.delete(m.body);
  release(m);states.delete(m.body);m.host.remove();
 }
 function release(m:Mount){
  if(!m.protected)return;
  m.protected=false;
  m.body.removeAttribute(marker);for(const node of m.foreign)node.removeAttribute(adjacentMarker);m.foreign.clear();
  if(m.body.getAttribute('translate')==='no'){
   if(m.translatePrior===null)m.body.removeAttribute('translate');else m.body.setAttribute('translate',m.translatePrior);
  }
  if(!m.classPrior)m.body.classList.remove('notranslate');
 }
 function automaticAllowed(m:Mount){
  const cfg=deps.config();
  const granted=cfg.autoTranslateSurfaces?.[m.surface]??(m.surface==='chat'&&cfg.autoTranslateChat);
  return !!m.account&&cfg.ready===true&&granted&&(!m.own||cfg.translateOwnChat&&cfg.ownAutoTranslateAuthorized===true);
 }
 function run(m:Mount,automatic=false,refresh=false,cacheOnly=false){
  if(!isCurrent(m)||m.job||automatic&&(!automaticAllowed(m)||!isVisible(m.body)))return;
  if((automatic||cacheOnly)&&jobs.size>=5)return;
  if(automatic)m.autoAttempted=true;
  if(cacheOnly)m.cacheAttempted=true;
  // Leave existing third-party text visible until an AI result can replace it.
  if(m.status.textContent)m.status.textContent='';
  const flightKey=cacheOnly?m.key+'#cache':m.key;
  let job=m.account?jobs.get(flightKey):undefined;
  if(job){job.waiters.add(m);m.job=job;paint(m);return}
  job={controller:new AbortController(),automatic,waiters:new Set([m])};
  m.job=job;paint(m);
  if(m.account)jobs.set(flightKey,job);
  const req=job;
  Promise.resolve().then(()=>{
   if(req.controller.signal.aborted||!isCurrent(m)||automatic&&(!automaticAllowed(m)||!isVisible(m.body)))throw new DOMException('Cancelled','AbortError');
   return deps.translate({text:m.source,surface:m.surface,automatic,own:m.own,account:m.account,region:m.region,language:m.language,...(refresh?{refresh:true}:{}),...(cacheOnly?{cacheOnly:true}:{})},req.controller.signal);
  }).then(value=>{
   const text=typeof value==='string'?value.trim().slice(0,12000):'';
   if(req.controller.signal.aborted)return;
   if(!text){if(cacheOnly)return;throw new Error('Empty translation')}
   const current=[...req.waiters].filter(w=>isCurrent(w)&&(!automatic||automaticAllowed(w)));
   for(const out of current){out.current=text;out.hidden=false;protect(out);place(out)}
  }).catch(err=>{
   if(cacheOnly||req.controller.signal.aborted||err?.name==='AbortError')return;
   for(const out of req.waiters)if(isCurrent(out)){
    out.status.textContent=label('failed');
    if(!out.current)release(out);
   }
  }).finally(()=>{
   if(jobs.get(flightKey)===req)jobs.delete(flightKey);
   for(const out of req.waiters){if(out.job===req)delete out.job;if(states.get(out.body)===out)paint(out)}
   req.waiters.clear();
   scheduleKnown();
  });
 }
 function place(m:Mount){
  let previous:Element=m.body;
  const found=new Set<Element>();
  while(previous.nextElementSibling&&previous.nextElementSibling.matches(foreignOutput)){
   previous=previous.nextElementSibling;found.add(previous);
   if(m.protected&&!previous.hasAttribute(adjacentMarker))previous.setAttribute(adjacentMarker,'');
  }
  for(const node of m.foreign)if(!found.has(node))node.removeAttribute(adjacentMarker);
  if(m.protected)m.foreign=found;
  if(previous.nextElementSibling!==m.host)previous.after(m.host);
 }
 function mount(c:Candidate,source:string,key:string,autoKey:string,language:string){
  const host=doc.createElement('div');host.dataset.nyaAiTranslation=c.surface;host.dataset.nya='';
  const root=protectSurface(host),css=doc.createElement('style');css.textContent=uiCss;root.append(css);
  const line=doc.createElement('div');line.className='line';root.append(line);
  const button=doc.createElement('button');button.type='button';line.append(button);
  const refresh=doc.createElement('button');refresh.type='button';refresh.textContent=label('retry');line.append(refresh);
  const status=doc.createElement('div');status.className='status';status.setAttribute('role','status');line.append(status);
  const result=doc.createElement('div');result.className='result';result.setAttribute('role','note');result.setAttribute('aria-label',label('output'));result.lang=language;root.append(result);
  const m:Mount={...c,source,key,autoKey,language,account,epoch,host,button,refresh,result,status,translatePrior:c.body.getAttribute('translate'),classPrior:c.body.classList.contains('notranslate'),current:'',hidden:false,foreign:new Set(),autoAttempted:false,cacheAttempted:false,protected:false};
  states.set(c.body,m);place(m);paint(m);
  button.addEventListener('click',e=>{
   if(!e.isTrusted||!isCurrent(m))return;
   e.stopPropagation();
   if(m.current){m.hidden=!m.hidden;paint(m)}else run(m);
  });
  refresh.addEventListener('click',e=>{if(e.isTrusted&&isCurrent(m)){e.stopPropagation();run(m,false,true)}});
  intersection?.observe(c.body);
  return m;
 }
 function reconcile(only?:HTMLElement[]){
  if(!only)pending=0;if(disposed)return;
  const cfg=deps.config(),next=deps.account(),href=doc.location.href;
  if(next!==account||href!==epoch){
   for(const m of states.values())remove(m);
   account=next;epoch=href;skipOnLocaleChange.clear();
  }
  if(!active||cfg.ready!==true||!Object.values(cfg.translate).includes('ai')){
   for(const m of states.values())remove(m);
   return;
  }
  const wanted=new Map<HTMLElement,{c:Candidate;source:string;key:string;autoKey:string}>();
  const lang=cfg.targetLanguage||'zh-CN';
  for(const body of only??doc.querySelectorAll<HTMLElement>(selector)){
   if(!isMounted(body))continue;
   const c=candidate(body);
   if(!c||c.surface==='private'&&!account||cfg.translate[c.surface]!=='ai'||c.surface==='chat'&&(!account||!c.conversation||c.own&&!cfg.translateOwnChat))continue;
   const source=readAiTranslationText(body);if(!shouldTranslateText(source,lang,body.getAttribute('lang')||undefined))continue;
   const autoKey=JSON.stringify([account,c.surface,c.region,c.conversation,source]),key=JSON.stringify([autoKey,lang]);
   wanted.set(body,{c,source,key,autoKey});
  }
  for(const m of states.values()){
   const entry=wanted.get(m.body);
   if(!entry||entry.key!==m.key||entry.c.own!==m.own)remove(m);
  }
  for(const{c,source,key,autoKey}of wanted.values()){
   let m=states.get(c.body);
   if(!m)m=mount(c,source,key,autoKey,lang);
   else {if(m.current)protect(m);place(m)}
   if(m.job?.automatic&&!automaticAllowed(m)){stop(m);m.autoAttempted=false;paint(m)}
   if(!m.current&&!m.job&&isVisible(m.body)){
    if(automaticAllowed(m)&&!skipOnLocaleChange.has(m.autoKey)){if(!m.autoAttempted)run(m,true)}
    else if(m.account&&!m.cacheAttempted)run(m,false,false,true);
   }
  }
 }
 function schedule(){if(!pending&&!disposed)pending=view.setTimeout(reconcile,75)}
 function scheduleKnown(){if(!knownPending&&!disposed)knownPending=view.setTimeout(()=>{knownPending=0;reconcile([...states.keys()])},75)}
 function install(){
  if(style||disposed||!Object.values(deps.config().translate).includes('ai'))return;
  style=doc.createElement('style');style.textContent=pageCss;
  (doc.head||doc.documentElement).append(style);
  if(typeof view.IntersectionObserver==='function'){
   intersection=new view.IntersectionObserver(entries=>{for(const e of entries){const body=e.target as HTMLElement;if(e.isIntersecting)visible.add(body);else visible.delete(body)}scheduleKnown()},{threshold:0});
  }
  observer=new MutationObserver(entries=>{
   if(entries.some(e=>!(e.target instanceof Element&&e.target.closest(owned))&&(
    e.type==='childList'?![...e.addedNodes,...e.removedNodes].every(node=>node instanceof Element&&node.matches(owned)):
    e.type!=='attributes'||!pauseOwnMutations
   )))schedule();
  });
  observer.observe(doc.documentElement,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['class','style','hidden','aria-hidden','translate',marker,'data-nya-chat-cid','data-nya-chat-own','data-nya-comm-own']});
  view.addEventListener('scroll',scheduleKnown,true);
  view.addEventListener('resize',scheduleKnown);
 }
 function uninstall(){
  observer?.disconnect();observer=undefined;intersection?.disconnect();intersection=undefined;visible.clear();
  view.removeEventListener('scroll',scheduleKnown,true);view.removeEventListener('resize',scheduleKnown);
  for(const m of states.values())remove(m);style?.remove();style=undefined;
 }
 return {
  sync(){
   const cfg=deps.config();
   const signature=JSON.stringify([doc.location.href,deps.account(),cfg.ready,cfg.translate,cfg.translateOwnChat]);
   active=Object.values(cfg.translate).includes('ai');if(active)install();else uninstall();
   if(signature!==scanSignature){scanSignature=signature;schedule()}else scheduleKnown();
  },
  localeChanged(){
   const lang=deps.config().targetLanguage||'zh-CN';if(currentLanguage===lang||disposed)return;
   currentLanguage=lang;
   // Only touch known mounts; cache reads are allowed, but a locale switch is not a new automatic translation grant.
   const prior=[...states.values()];for(const m of prior)skipOnLocaleChange.add(m.autoKey);
   pauseOwnMutations=true;
   reconcile(prior.map(m=>m.body));
   queueMicrotask(()=>{pauseOwnMutations=false});
  },
  clear(){for(const m of states.values()){stop(m);m.current='';m.hidden=false;m.autoAttempted=true;paint(m)}},
  dispose(){disposed=true;view.clearTimeout(pending);view.clearTimeout(knownPending);uninstall()},
 };
}
