import {detachExtensionListener} from './extension-lifecycle';

import {supportsAutoGeneration} from './ai-business';
import type {Config} from './core';
import {el,mount,rpc,theme} from './ui';
import {setIcon} from './icons';
import {ui,applyUITypography} from './locale/ui-language';
import {activeUserLocale} from './active-ai-locale';
import {currentClientReviewForm,findClientReviewForms,readClientReview,type ClientReviewForm} from './native-review-form';
import {fillOrderText} from './commission-text-presets';
import type {ReviewAiKind,ReviewAiRequest} from './review-ai-service';
import {extensionAccentCSS} from './native-accent';
import {draftScopeKey,reviewDraftScope} from './review-ai-identity';
import {protectSurface} from './locale/isolation';
import {selectedWritingPoints,setWritingPointsVisible,createWritingPointsView,reviewAiTagsCSS} from './review-ai-tags';
import {deliveryTargets,readDeliveryFacts,finalDeliveryRootSelector,type DeliveryTarget} from './native-delivery-draft';
import {scopeTargets,scopeTarget,readScopeDraft} from './native-proposal-draft';

type BusinessFlags={enabled:boolean;autoGenerate:boolean;autoTranslate:boolean;translateGenerated:boolean};
type Availability={ready:boolean;business:Record<ReviewAiKind,BusinessFlags>;provider?:string};
const off:BusinessFlags={enabled:false,autoGenerate:false,autoTranslate:false,translateGenerated:false};
const kinds=['review','private','delivery','scope'] as const;
type Target={review:ClientReviewForm}|{delivery:DeliveryTarget}|{scope:NonNullable<ReturnType<typeof scopeTarget>>};
type Draft={text:string;translations?:Record<string,string>};
type Task={editor?:string;draft?:Draft;started?:boolean;edited?:boolean;suppressRestore?:boolean};
export const canReplaceReviewDraft=(start:string,current:string,alive:boolean)=>alive&&start===current;
const nativeRoot=finalDeliveryRootSelector+',[class*="ReviewScreen__Container"],[class*="ReviewScreen__BoundingContainer"],.vg__sc-95584d9d-0,.vg__sc-95584d9d-1,.proposalContainer';

const css=extensionAccentCSS+[
 ':host{display:block;color:inherit;min-width:0;font:inherit;--ai-field-bg:var(--theme-BLACK-LIGHTEST-0,#ececf1)}',
 ':host([data-dark]){--ai-field-bg:var(--theme-BLACK-LIGHTEST-0,#3b3c48)}',
 '.foot{display:grid;gap:10px;margin:8px 0 16px;min-width:0}.back,.status{white-space:pre-wrap;overflow-wrap:anywhere;margin:0;line-height:1.5}.back{display:grid;gap:3px;padding-inline:2px;color:color-mix(in srgb,currentColor 77%,transparent);font-size:.88em;font-weight:400}.backLabel,.status{font-size:.82em}.backLabel{line-height:1.2;opacity:.82}.backText{margin:0;color:inherit;font:inherit}.status{padding-inline:2px;opacity:.88}',
 '.reviewAiActions{display:flex;gap:8px;align-items:center;justify-content:flex-end;min-width:0;color:var(--ai-field-ink,inherit)}',
 '.history{display:flex;align-items:center;gap:3px}.reviewAiActions button.act{display:inline-flex;align-items:center;justify-content:center;gap:7px;min-height:32px;min-width:32px;padding:0 6px;border:0;border-radius:999px;background:transparent;color:inherit;cursor:pointer;font:inherit}',
 '.reviewAiActions button.act.main{padding:5px 13px;background:var(--nya-accent-fill,#d3f887);color:var(--nya-accent-ink,#181b1a);font-size:.875em;font-weight:600;white-space:nowrap}',
 '.reviewAiActions button.act:not(.main):hover:not(:disabled){background:color-mix(in srgb,currentColor 12%,transparent)}.reviewAiActions button.act.main:hover:not(:disabled){background:var(--nya-accent-strong,#a6f00f)}.reviewAiActions button.act:focus-visible{outline:2px solid var(--nya-accent-text);outline-offset:2px}.reviewAiActions button.act:disabled{opacity:.4;cursor:default}',
 '.reviewAiActions button svg{width:18px;height:18px;display:block;flex:none}.reviewAiActions button.main svg{width:16px;height:16px}',
 'textarea.note{appearance:none;display:block;width:100%;min-width:0;min-height:36px;field-sizing:content;resize:none;overflow:hidden;margin:0;box-sizing:border-box;background:var(--ai-field-bg);color:var(--ai-field-ink,inherit);padding:var(--ai-field-pad,8px 12px);border:var(--ai-field-border,1px solid transparent);border-radius:var(--ai-field-radius,12px);font:var(--ai-field-font,inherit);line-height:var(--ai-field-leading,1.5);outline:none}',
 'textarea.note::placeholder{color:var(--ai-placeholder,currentColor);opacity:var(--ai-placeholder-opacity,.7)}',
 'textarea.note:focus{outline:2px solid var(--nya-accent-fill,#d3f887);outline-offset:-1px}',
 ':host([hidden]),[hidden]{display:none!important}'
].join('');
const message=(key:string)=>ui('reviewWriting.'+key);
const visiblePaint=(value:string)=>value&&value!=='transparent'&&!/^rgba\([^)]*,\s*0(?:\.0+)?\s*\)$/.test(value);
function inheritReviewField(host:HTMLElement,input:HTMLTextAreaElement,wrapper:HTMLElement){
 const box=getComputedStyle(input),outer=getComputedStyle(wrapper),placeholder=getComputedStyle(input,'::placeholder');
 const radius=box.borderRadius!=='0px'?box.borderRadius:outer.borderRadius==='0px'?'12px':outer.borderRadius;
 const bg=[box.backgroundColor,outer.backgroundColor].find(visiblePaint);
 const values:Record<string,string>={'--ai-field-bg':bg||'','--ai-field-radius':radius,'--ai-field-ink':box.color,'--ai-field-pad':box.padding,
  '--ai-field-border':[box.borderTopWidth,box.borderTopStyle,box.borderTopColor].join(' '),
  '--ai-field-font':[box.fontStyle,box.fontWeight,box.fontSize,box.fontFamily].join(' '),'--ai-field-leading':box.lineHeight,
  '--ai-placeholder':placeholder.color,'--ai-placeholder-opacity':placeholder.opacity};
 for(const [prop,value] of Object.entries(values))if(host.style.getPropertyValue(prop)!==value)host.style.setProperty(prop,value);
}
function field(target:Target,kind:ReviewAiKind,config:()=>Config,available:()=>Availability,getTask:(scope:string)=>Task,openSettings:(button:HTMLElement,kind:ReviewAiKind)=>void,keyboardEntry:()=>boolean){
 const delivery='delivery' in target?target.delivery:undefined,proposal='scope' in target?target.scope:undefined,form='review' in target?target.review:undefined;
 const panelTarget=delivery??proposal;
 const input=panelTarget?.input??(kind==='review'?form!.reviewText:form!.privateText);
 const wrapper=panelTarget?.wrapper??input.closest<HTMLElement>(kind==='review'?'.clientReview':'.privateNote')??input;
 const nativeLabelSelector=kind==='review'?'.sectionHeader':'.separateSectionSubtitle';
 const candidate=wrapper.previousElementSibling;
 const nativeLabel=candidate instanceof HTMLElement&&candidate.matches(nativeLabelSelector)?candidate:null;
 const toolbarHost=el('span') as HTMLElement;
 toolbarHost.dataset.nya='';toolbarHost.dataset.nyaReviewAiHeader=kind;
 const toolbar=protectSurface(toolbarHost);
 if(!panelTarget){if(nativeLabel){nativeLabel.dataset.nyaReviewAiRow='';nativeLabel.append(toolbarHost)}else wrapper.before(toolbarHost)}
 el('style',css,toolbar);
 const bottom=mount(wrapper.parentElement!,'private');bottom.host.dataset.nyaReviewAiBody=kind;wrapper.after(bottom.host);
 el('style',css,bottom.root);
 const translation=el('div','',bottom.root);translation.className='foot';
 const panel=panelTarget?mount(document.createDocumentFragment(),'private'):null;
 if(panel&&panelTarget){
  if(delivery){panel.host.dataset.nyaDeliveryAi='';bottom.host.dataset.nyaDeliveryBack=''}
  else{panel.host.dataset.nyaScopeAi='';bottom.host.dataset.nyaScopeBack=''}
  el('style',css+reviewAiTagsCSS+':host{padding-block-start:10px;margin-block-start:8px;border-top:1px solid color-mix(in srgb,currentColor 15%,transparent)}.foot{margin-block-end:0}.nya-ai-tags{border-top:0;padding-top:0}',panel.root);
  panelTarget.uploader.after(panel.host);
 }
 const foot=panel?el('div','',panel.root):translation;foot.className='foot';
 const points=panel?createWritingPointsView(proposal?'scope':'delivery',input,foot,toolbarHost):undefined;
 const back=el('div','',translation);back.className='back';back.hidden=true;
 const backLabel=el('span',message('back'),back);backLabel.className='backLabel';const backText=el('p','',back);backText.className='backText';
 const bar=el('span','',toolbar) as HTMLElement;bar.className='reviewAiActions';
 const history=el('span','',bar);history.className='history';
 const note=el('textarea','',foot) as HTMLTextAreaElement;note.className='note';note.rows=1;note.maxLength=2000;
 const hint=kind+'Hint';
 const status=el('p','',foot);status.className='status';status.setAttribute('role','status');status.hidden=true;
 const say=(s='')=>{status.textContent=s;status.hidden=!s};
 const drawBack=(s='')=>{backText.textContent=s;back.hidden=!s;if(panelTarget)bottom.host.hidden=!s};
 if(panelTarget)bottom.host.hidden=true;
 let scope=reviewDraftScope(input),task=getTask(scope);
 let live=true,writing=false,touched=false,edited=false,variation=0,translateSeq=0,generateSeq=0,genId:string|undefined,backId:string|undefined,generatingAutomatically=false,translatingEdit=false,backTimer:number|undefined;
 let past:Draft[]=[],future:Draft[]=[],matched:Draft={text:input.value};
 const currentLocale=()=>activeUserLocale(config());
 let lastLocale=currentLocale();
 const showBack=()=>{backText.lang=currentLocale();drawBack(matched.text===input.value?matched.translations?.[currentLocale()]||'':'')};
 const canWrite=()=>!!scope&&live&&(form?!!currentClientReviewForm(form):proposal?!!scope&&scopeTarget(input)?.uploader===proposal.uploader:deliveryTargets(input.ownerDocument).some(t=>t.input===input&&t.uploader===delivery?.uploader))&&scope===reviewDraftScope(input);
 const cancel=(id?:string)=>{if(id)void rpc('review-ai-cancel',{id}).catch(()=>{})};
 const clearBack=()=>{clearTimeout(backTimer);++translateSeq;cancel(backId);backId=undefined};
 const stopGeneration=()=>{if(genId){++generateSeq;cancel(genId);genId=undefined;generatingAutomatically=false;say()}};
 const snapshot=():Draft=>matched.text===input.value?matched:{text:input.value};
 function write(next:Draft){
  if(!canWrite())return false;
  writing=true;try{
   if(input.value!==next.text&&!fillOrderText(input,next.text))return false;
   matched=next;showBack();task.draft=next;task.suppressRestore=false;return true;
  }finally{writing=false}
 }
 function icon(name:string,title:string,action:()=>void){const b=el('button','',history) as HTMLButtonElement;b.type='button';b.className='act';setIcon(b,name,title);b.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();action()});return b}
 const undo=icon('undo',message('undo'),()=>restore(past,future));
 const redo=icon('redo',message('redo'),()=>restore(future,past));
 const generateButton=el('button','',bar) as HTMLButtonElement;generateButton.className='act main';generateButton.type='button';
 setIcon(generateButton,'refresh',message('generate'));const generateLabel=el('span',message('generate'),generateButton);
 generateButton.onclick=e=>{e.preventDefault();e.stopPropagation();if(proposal&&!e.isTrusted)return;if(!available().ready){openSettings(generateButton,kind);return}void generate(false)};
 function state(){
  const a=available();const working=!!genId;
  foot.hidden=!a.business[kind].enabled;toolbarHost.hidden=!a.business[kind].enabled;undo.disabled=!past.length||working;redo.disabled=!future.length||working;generateButton.disabled=working;note.disabled=!a.business[kind].enabled;
  const label=message(working?'generating':input.value.trim()?(note.value.trim()?'revise':'regenerate'):'generate');
  const placeholder=message(hint);if(note.placeholder!==placeholder){note.placeholder=placeholder;note.setAttribute('aria-label',placeholder)}
  backLabel.textContent=message('back');for(const [button,key] of [[undo,'undo'],[redo,'redo']] as const){button.title=message(key);button.setAttribute('aria-label',button.title)}
  if(generateLabel.textContent!==label){generateLabel.textContent=label;generateButton.setAttribute('aria-label',label)}
  generateButton.title=a.ready?label:message('connect');
  theme(bottom.host,config());theme(toolbarHost,config());
  if(panel){theme(panel.host,config());inheritReviewField(panel.host,input,wrapper)}
  inheritReviewField(bottom.host,input,wrapper);inheritReviewField(toolbarHost,input,wrapper);
  if(!CSS.supports('field-sizing','content')){note.style.blockSize='auto';note.style.blockSize=note.scrollHeight+'px'}
 }
 function restore(from:Draft[],to:Draft[]){
  if(!from.length||genId)return;
  clearBack();const old=snapshot(),next=from.at(-1)!;
  if(write(next)){from.pop();to.push(old);say();state()}
 }
 async function translate(text:string,automatic?:'editBack'){
  const a=available();
  if(!canWrite()||!text.trim()||!a.ready||!a.business[kind].enabled||!(automatic?a.business[kind].autoTranslate:a.business[kind].translateGenerated))return;
  clearBack();const seq=translateSeq,id=backId=crypto.randomUUID(),locale=currentLocale();translatingEdit=!!automatic;
  try{
   const result=await rpc('review-ai-run',{id,locale,automatic,chainedBack:automatic===undefined,request:{kind,action:'back',draft:text}});
   if(locale!==currentLocale()||!canWrite()||!available().business[kind].enabled||!(automatic?available().business[kind].autoTranslate:available().business[kind].translateGenerated)||seq!==translateSeq||input.value!==text)return;
   const translations={...snapshot().translations,[locale]:String(result)};
   if(Object.keys(translations).length>4)delete translations[Object.keys(translations)[0]];
   matched={text,translations};task.draft=matched;showBack();say();
  }catch{if(live&&seq===translateSeq&&locale===currentLocale())say(message('backFailed'))}
  finally{if(backId===id)backId=undefined}
 }
 async function generate(auto:boolean){
  const a=available();
  if(auto&&proposal)return;
  if(!canWrite()){if(!auto)say(message('scopeLoading'));return}
  if(genId||!canWrite()||!a.ready||!a.business[kind].enabled||auto&&(!supportsAutoGeneration(kind)||!a.business[kind].autoGenerate||!scope||task.started||task.edited||touched||!!input.value.trim()))return;
  const native=form?readClientReview(form):undefined;
  if(form&&typeof native?.wouldRecommend!=='boolean'&&(auto||kind==='review')){if(!auto)say(message('needOpinion'));return}
  const prior=snapshot(),instruction=note.value.trim(),revise=!!prior.text.trim()&&(!!proposal||!!instruction);
  const scopeContext=proposal?readScopeDraft(input):undefined;
  if(proposal&&scopeContext?.identity!==scope){say(message('scopeLoading'));return}
  const deliveryContext=delivery?readDeliveryFacts(input):undefined;
  if(delivery&&(!deliveryContext?.scope||deliveryContext.scope!==scope)){if(!auto)say(message('scopeLoading'));return}
  const localTags=selectedWritingPoints(kind,input);
  const facts=()=>{const f=form?readClientReview(form):undefined;return JSON.stringify([f?.wouldRecommend,f?.notables,f?.difficulties,delivery?readDeliveryFacts(input):undefined,proposal?readScopeDraft(input)?.facts:undefined,selectedWritingPoints(kind,input),note.value.trim()])};
  const startingFacts=facts();
  const request:ReviewAiRequest={kind,action:revise?'revise':'generate',draft:revise?prior.text:'',note:instruction,
   opinion:native?.wouldRecommend??undefined,positive:native?.notables,negative:native?.difficulties,delivery:deliveryContext?{files:deliveryContext.files,links:deliveryContext.links,context:deliveryContext.context}:undefined,scope:scopeContext?.facts,localTags,variation:auto?undefined:variation++};
  if(auto)task.started=true;
  clearBack();const seq=++generateSeq,id=genId=crypto.randomUUID(),locale=currentLocale();generatingAutomatically=auto;state();say();
  try{
   const result=await rpc('review-ai-run',{id,locale,automatic:auto?'prefill':undefined,request});
   if(seq!==generateSeq||!live||locale!==currentLocale())return;
   if(!available().business[kind].enabled||!canReplaceReviewDraft(prior.text,input.value,canWrite())||facts()!==startingFacts||auto&&(!available().business[kind].autoGenerate||task.edited))return;
   const next={text:String(result)};
   if(!write(next)){say(message('draftFailed'));return}
   past.push(prior);if(past.length>20)past.shift();future=[];task.started=true;say();
   void translate(next.text);
  }catch{if(live&&seq===generateSeq&&locale===currentLocale())say(message('requestFailed'))}
  finally{if(genId===id){genId=undefined;generatingAutomatically=false;state()}}
 }
 // Merely changing tags, opening the order, or moving focus from code costs no request.
 const onClick=(e:MouseEvent)=>{if(e.isTrusted&&e.button===0)void generate(true)};
 const onFocus=(e:FocusEvent)=>{if(e.isTrusted&&keyboardEntry())void generate(true)};
 const onInput=(e:Event)=>{
  if(writing)return;if(!canWrite()){clearBack();stopGeneration();return}
  clearBack();stopGeneration();touched=true;task.edited=true;task.suppressRestore=false;edited=e.isTrusted;matched=snapshot();
  task.draft=matched;showBack();state();
 };
 const onBlur=()=>{
  if(!edited)return;edited=false;
  const text=input.value;if(text.trim()&&!snapshot().translations?.[currentLocale()])backTimer=window.setTimeout(()=>void translate(text,'editBack'),180);
 };
 input.addEventListener('input',onInput);input.addEventListener('blur',onBlur);
 if(supportsAutoGeneration(kind)){input.addEventListener('click',onClick);input.addEventListener('focus',onFocus)}
 const noteInput=()=>{stopGeneration();state()};note.addEventListener('input',noteInput);
 if(supportsAutoGeneration(kind))note.onkeydown=e=>{if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();generateButton.click()}};
 function restoreTask(){
  if(task.draft&&scope&&canWrite()&&!task.suppressRestore){
   if(!input.value&&task.draft.text)write(task.draft);
   else if(task.draft.text===input.value){matched=task.draft;showBack()}
  }
 }
 restoreTask();state();
 return {kind,scope,intact:()=>toolbarHost.isConnected&&bottom.host.isConnected&&(!panelTarget||panel?.host.parentElement===panelTarget.section&&panel.host.previousElementSibling===panelTarget.uploader),sync(preferencesChanged=false){
  const locale=currentLocale();
  if(lastLocale!==locale){lastLocale=locale;stopGeneration();clearBack();edited=false;say();showBack();points?.refresh();for(const host of [toolbarHost,bottom.host,panel?.host])if(host)applyUITypography(host);}
  if(preferencesChanged){const b=available().business[kind];if(!b.autoGenerate&&generatingAutomatically)stopGeneration();if(translatingEdit?!b.autoTranslate:!b.translateGenerated)clearBack();points?.refresh()}
  state();
 },dispose(disabled=false){
  if(disabled)task.suppressRestore=true;
  note.removeEventListener('input',noteInput);live=false;stopGeneration();clearBack();input.removeEventListener('input',onInput);input.removeEventListener('blur',onBlur);
  input.removeEventListener('click',onClick);input.removeEventListener('focus',onFocus);
  points?.dispose();panel?.host.remove();toolbarHost.remove();if(!panelTarget)nativeLabel?.removeAttribute('data-nya-review-ai-row');bottom.host.remove();
 }};
}
export function createReviewAi(config:()=>Config,openSettings:(button:HTMLElement,kind:ReviewAiKind)=>void=()=>{void rpc('review-ai-open')}){
 const layout=el('style',`
 [data-nya-review-ai-row]:has(>[data-nya-review-ai-header]:not([hidden])) {
   display:flex; align-items:center; flex-wrap:wrap; gap:4px 12px;
 }
 [data-nya-review-ai-header]:not([hidden]) {
   display:inline-flex; flex:0 0 auto; margin-inline-start:auto;
 }
 [data-nya-review-ai-header]:not([hidden]):not([data-nya-review-ai-row] > *) {
   display:flex; justify-content:flex-end; margin-block-end:5px;
 }
 `,document.head);
 let available:Availability={ready:false,business:{review:off,private:off,delivery:off,scope:off}},disposed=false,paused=false,queued=false,statusSeq=0;
 const mounted=new Map<HTMLTextAreaElement,NonNullable<ReturnType<typeof field>>>(),tasks=new Map<string,Task>();
 function getTask(key:string,kind:ReviewAiKind){
  const partition=draftScopeKey(key,true);if(!partition)return {};
  const k=partition+':'+kind,prior=tasks.get(k);if(prior?.editor===key)return prior;
  // Same active order and proposal, new native textarea: keep accepted edits, not an old pending job.
  const value:Task=prior?.draft?{editor:key,draft:prior.draft,edited:prior.edited,suppressRestore:prior.suppressRestore}:{editor:key};tasks.set(k,value);if(tasks.size>100)tasks.delete(tasks.keys().next().value!);return value;
 }
 let tabAt=-Infinity;
 const tabNavigation=(e:KeyboardEvent)=>{tabAt=e.isTrusted&&e.key==='Tab'?performance.now():-Infinity};
 const pointerNavigation=()=>{tabAt=-Infinity};
 const keyboardEntry=()=>{const isTab=performance.now()-tabAt<650;tabAt=-Infinity;return isTab};
 document.addEventListener('keydown',tabNavigation,true);document.addEventListener('pointerdown',pointerNavigation,true);
 const clean=()=>{for(const m of mounted.values())m.dispose();mounted.clear()};
 function sync(preferencesChanged=false){
  if(disposed||paused)return;
  const targets=new Map<HTMLTextAreaElement,{target:Target;kind:ReviewAiKind}>();
  for(const form of findClientReviewForms(document)){
   if(available.business.review.enabled)targets.set(form.reviewText,{target:{review:form},kind:'review'});
   if(available.business.private.enabled)targets.set(form.privateText,{target:{review:form},kind:'private'});
  }
  if(available.business.delivery.enabled)for(const delivery of deliveryTargets(document))targets.set(delivery.input,{target:{delivery},kind:'delivery'});
  if(available.business.scope.enabled)for(const scope of scopeTargets(document)){
   if(reviewDraftScope(scope.input))targets.set(scope.input,{target:{scope},kind:'scope'});
  }
  for(const [input,m] of mounted)if(!targets.has(input)||!m.intact()||m.scope!==reviewDraftScope(input)){m.dispose(!available.business[m.kind].enabled);mounted.delete(input)}
  for(const [input,{target,kind}] of targets){const m=mounted.get(input);if(m)m.sync(preferencesChanged);else{const added=field(target,kind,config,()=>available,scope=>getTask(scope,kind),openSettings,keyboardEntry);mounted.set(input,added)}}
 }
 function schedule(){if(queued||disposed)return;queued=true;queueMicrotask(()=>{queued=false;sync()})}
 const refresh=()=>{if(disposed||paused)return;const seq=++statusSeq;void rpc('review-ai-status').then(v=>{if(disposed||paused||seq!==statusSeq)return;available={...v,business:{review:off,private:off,delivery:off,scope:off,...v.business}};for(const kind of kinds)setWritingPointsVisible(kind,available.business[kind].enabled);sync(true)},()=>{})};
 const wake=()=>{if(!document.hidden)refresh()};
 const pageHidden=()=>{paused=true;statusSeq++;clean()};
 const pageRestored=(event:PageTransitionEvent)=>{if(event.persisted){paused=false;refresh();schedule()}};
 const changed=(message:{type?:string})=>{if(message?.type==='review-ai-settings-changed')refresh()};
 const osTheme=matchMedia('(prefers-color-scheme: dark)');osTheme.addEventListener('change',schedule);
 window.addEventListener('focus',wake);document.addEventListener('visibilitychange',wake);chrome.runtime.onMessage.addListener(changed);
 window.addEventListener('pagehide',pageHidden);window.addEventListener('pageshow',pageRestored);
 refresh();sync();
 return {sync,changes(records:MutationRecord[]){
  if(records.some(r=>r.target instanceof Element&&!r.target.closest('[data-nya]')&&(r.target===document.documentElement||r.target===document.body&&r.type==='attributes'||r.target.closest(nativeRoot)||[...r.addedNodes,...r.removedNodes].some(n=>n instanceof Element&&(n.matches(nativeRoot)||n.querySelector(nativeRoot))))))schedule()
 },route(){clean();schedule()},dispose(){disposed=true;for(const kind of kinds)setWritingPointsVisible(kind,false);document.removeEventListener('keydown',tabNavigation,true);document.removeEventListener('pointerdown',pointerNavigation,true);clean();layout.remove();osTheme.removeEventListener('change',schedule);window.removeEventListener('focus',wake);document.removeEventListener('visibilitychange',wake);window.removeEventListener('pagehide',pageHidden);window.removeEventListener('pageshow',pageRestored);detachExtensionListener(()=>chrome.runtime.onMessage.removeListener(changed))}};
}


