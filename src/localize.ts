import {resolveChallenge} from './locale/challenge-adapters';
import {challengeTypographyCSS,syncChallengeBrand} from './locale/challenge-brand';
import {homeSoldCountCSS,resolvePublicCatalogue} from './locale/public-catalogue-adapters';
import {commissionCaption} from './locale/commission-editor-adapters';
import {chinesePack,fontStack,type LocalePack} from './locale/packs';
import {componentCatalog,componentId,type DisplayMode} from './locale/contracts';
import {packStyles,packLayoutTarget,structureAt} from './locale/pack-layout';
import {adapters,emojiPickerAdapter,type Adapter,type Slot} from './locale/adapters';
import {resolveVsonaMessage,vsonaAdapters} from './locale/vsona-adapters';
import {serviceAlert} from './locale/account-restriction-adapters';
import {resolveCreatorServiceMessage} from './locale/creator-service-adapters';
import {vsonaGalleryCSS} from './locale/vsona-gallery-adapters';
import {renderMessage,matchesExpected,type MessageDescriptor} from './locale/resources';
import {readUI} from './locale/native-reader';
import {noticeLocaleChanged,noticeLocalePrune,noticeLocaleReset} from './locale/notification-watch';
import {protectNativeText,releaseNativeText,protectOwnUI,foreignText,foreignTranslation,protectNativeAttribute,releaseNativeAttribute,cleanNativeForeignUI} from './locale/isolation';
import {registerPair,releasePair,refreshPairs,pairCSS,bindPairLifecycle,disposePairs} from './locale/layout';
import {nativeSelectHint,pruneSelects,syncSelects,selectCSS,disposeSelects} from './locale/select';
import {nativeLayoutCSS,discoverNativeCurrencySizing,pruneNativeCurrencySizing} from './locale/native-layout';
import {styleSecondary} from './locale/appearance';
import {deepQueryAll} from './upload-adapter';
type Instance={root:Element;adapter:Adapter;nodes:Set<Text>;attributes:Set<Element>};
type LayoutState={componentId?:string;releaseLayout?:()=>void;typography?:'text'|'placeholder'};
type TextState=LayoutState&{domSource?:boolean;descriptor?:MessageDescriptor;original:string;rendered:string;instance:Instance;hint?:HTMLElement;rich?:HTMLElement};
type AttrState=LayoutState&{original:string;rendered:string;instance:Instance;hint?:HTMLElement;absent?:boolean;descriptor?:MessageDescriptor};
const noticeWatches=new Set<Element>();
function resetNoticeWatches(){if(noticeWatches.size){noticeWatches.clear();document.dispatchEvent(new Event(noticeLocaleReset))}}
const instances=new Map<Element,Instance[]>(),texts=new Map<Text,TextState>(),attributes=new Map<Element,Map<string,AttrState>>();
const standaloneVsona=typeof location!=='undefined'&&location.hostname==='vsona.vgen.co';
const activeAdapters=standaloneVsona?vsonaAdapters:adapters;
const relationalAdapters=activeAdapters.filter(a=>a.roots.includes(':has(')),relationalRoots=relationalAdapters.map(a=>a.roots).join(',');
const pending=new Set<Instance>(),roots=activeAdapters.map(a=>a.roots).join(','),own='[data-nya],[data-vgen-nya-ui],[data-nya-i18n]';
// The public Hall owns a closed card vocabulary; its native artworks have no
// commission/chat/editor adapters. Keep its category metadata and filter UI,
// but do not rescan the rest of the entire site or alter its user media.
const overviewHall='[class*="challenge__Container"] [class*="challenge__HallofFameContainer"]';
const hallMedia=overviewHall+' [class*="ContestSubmissionListItem__SubmissionCover"] > .submissionContainer';
const hallAdapters=activeAdapters.filter(a=>a.id.startsWith('public-challenge-hall'));
const hallRoots=hallAdapters.map(a=>a.roots).join(',');
const inOverviewHall=(e:Element)=>location.pathname==='/challenge'&&!!e.closest(overviewHall);
const inHallMedia=(e:Element)=>location.pathname==='/challenge'&&!!e.closest(hallMedia);
function mountHall(e:Element){for(const a of hallAdapters)if(e.matches(a.roots))mount(e,a);}
function discoverHall(e:Element){if(e.matches(hallRoots))mountHall(e);for(const n of e.querySelectorAll(hallRoots))mountHall(n);}
let language='zh',pack=chinesePack,packStyle:HTMLStyleElement|undefined,cssForPack='',overrides:Record<string,string>={},started=false,queued=false,route='',observer:MutationObserver,lifecycle:AbortController;
const layoutMarks=new WeakMap<Element,Map<string,number>>();
const textLanguages=new WeakMap<Element,{before:string|null;locale:string;count:number}>();
const shadowStyles=new Map<ShadowRoot,HTMLStyleElement>();
const emojiRoots=new Set<ShadowRoot>();
function mountEmoji(root:ShadowRoot){
 const shell=root.querySelector(emojiPickerAdapter.roots);
 if(!shell)return;
 if(!shadowStyles.has(root)){
  const style=document.createElement('style');
  style.dataset.nya='';
  style.textContent=pairCSS+cssForPack;
  root.append(style);shadowStyles.set(root,style);
 }
 mount(shell,emojiPickerAdapter);
}
function discoverEmoji(element:Element){
 const hosts=element.matches('em-emoji-picker')?[element]:element.querySelectorAll('em-emoji-picker');
 for(const host of hosts){
  const root=host.shadowRoot;
  if(!root||emojiRoots.has(root))continue;
  emojiRoots.add(root);
  observer.observe(root,{childList:true,subtree:true});
  mountEmoji(root);
 }
}
const translated=(id:string,values?:MessageDescriptor['values'])=>renderMessage(pack,id,values,overrides);
function setLayout(e:Element,state:LayoutState,i:Instance,slot:Slot,paint:boolean,typography?:LayoutState['typography']){
 const id=componentId(i.adapter.id,slot);
 if(state.componentId===id&&!!state.releaseLayout===paint&&state.typography===typography)return;
 state.releaseLayout?.();state.releaseLayout=undefined;state.componentId=id;state.typography=typography;
 if(!paint)return;
 const target=packLayoutTarget(e,slot.layout);
 const leases:[Element,string,string][]=[
  [e,'data-nya-pack-slot',id],[target,'data-nya-pack-layout',id],
 ];
 if(typography)leases.push([e,'data-nya-pack-'+typography,'']);
 const lang=typography==='text'?(textLanguages.get(e)??{before:e.getAttribute('lang'),locale:pack.manifest.locale,count:0}):undefined;
 if(lang){lang.count++;textLanguages.set(e,lang);if(e.getAttribute('lang')!==lang.locale)e.setAttribute('lang',lang.locale)}
 const change=(element:Element,attribute:string,token:string,delta:number)=>{
  const marks=layoutMarks.get(element)||new Map<string,number>();layoutMarks.set(element,marks);
  const name=attribute+' '+token,next=(marks.get(name)||0)+delta;
  if(next>0)marks.set(name,next);else marks.delete(name);
  const tokens=[...marks.keys()].filter(key=>key.startsWith(attribute+' ')).map(key=>key.slice(attribute.length+1));
  const value=tokens.join(' ');
  if(tokens.length){if(element.getAttribute(attribute)!==value)element.setAttribute(attribute,value)}
  else element.removeAttribute(attribute);
 };
 for(const [element,attribute,token] of leases)change(element,attribute,token,1);
 state.releaseLayout=()=>{
  for(const [element,attribute,token] of leases)change(element,attribute,token,-1);
  if(lang&&!--lang.count){
   textLanguages.delete(e);
   if(e.getAttribute('lang')===lang.locale){
    if(lang.before===null)e.removeAttribute('lang');else e.setAttribute('lang',lang.before);
   }
  }
 };
}
function refreshPackStyles(){
 const mode:DisplayMode=language==='en'?'original':language==='bilingual'?'bilingual':'localized';
 const css=packStyles(pack,mode);
 if(cssForPack===css&&packStyle?.isConnected)return;
 cssForPack=css;
 if(!packStyle&&css==='')return;
 if(!packStyle){packStyle=document.createElement('style');packStyle.dataset.nya=''}
 if(!packStyle.isConnected)(document.head||document.documentElement)?.append(packStyle);
 packStyle.textContent=css;
 for(const [root,style] of shadowStyles){if(!root.host.isConnected)shadowStyles.delete(root);else style.textContent=pairCSS+css}
}
const notificationLeases=new Map<Element,{translate:string|null;classed:boolean}>();
function excluded(e:Element,i:Instance,attribute=false){return !!(e.closest(own)||foreignText(e)||e.closest('script,style,noscript,code,pre,[data-user-content],[data-customer-content]')||!attribute&&e.closest('input,textarea,[contenteditable]')||i.adapter.exclude&&e.closest(i.adapter.exclude))}
function clearHint(s:TextState){releasePair(s.hint);const row=s.hint?.parentElement;s.hint?.remove();if(row?.hasAttribute('data-nya-rich-caption')&&!row.children.length){row.remove();s.rich?.removeAttribute('data-nya-locale-layout')}s.hint=undefined;s.rich=undefined}
function releaseText(n:Text){const s=texts.get(n);if(!s)return;s.releaseLayout?.();clearHint(s);if(n.data===s.rendered){const native=s.domSource?null:primitiveOriginal(n);n.data=native??s.original;}releaseNativeText(n);texts.delete(n)}
function releaseAttribute(e:Element,name:string){const slotMap=attributes.get(e),s=slotMap?.get(name);if(!s)return;s.releaseLayout?.();s.hint?.remove();if(e.getAttribute(name)===s.rendered){const native=readUI<string>(e,'attribute',{name});if(native==null||native===s.original){if(s.absent)e.removeAttribute(name);else e.setAttribute(name,s.original);}}releaseNativeAttribute(e,name);slotMap.delete(name);if(!slotMap.size)attributes.delete(e);if(name==='placeholder')e.removeAttribute('data-nya-original')}
function queue(i:Instance){pending.add(i);if(!queued){queued=true;queueMicrotask(flush)}}
function primitiveOriginal(n:Text){const parent=n.parentElement;if(!parent)return;return readUI<{original?:string}>(parent,'text-slot',{index:[...parent.childNodes].indexOf(n)})?.original}
function richRoot(n:Text){
 const chatPreview=n.parentElement.closest<HTMLElement>('[class*="ChatChannelListPreview__Container"] .lastMsg');if(chatPreview)return chatPreview;
 const profileHelper=n.parentElement.closest<HTMLElement>('[class*="EditProfileModal__Container"] .labelDescription >span,[class*="UserBadgesSelectField__UserBadgeInfoContainer"] [class*="InfoNote__Text"]');if(profileHelper)return profileHelper;
 const note=n.parentElement.closest<HTMLElement>('[class*="InfoNote__Text"] > span');
 const tax=n.parentElement.closest<HTMLElement>('[class*="ProductDetailsTab__Container"] .productInputContainer > [class*="Alert__Container"] .messageContainer > .message,#quest-component-verification .questWarningNote .message >span');
 let p=note||tax||n.parentElement.closest<HTMLElement>('.notificationTitle,.notificationSubtitle,p,h1,h2,h3,[class*="HowVerifiedMediaWorksModal__Container"] .inlinePoints >li,.description,.subtitle,[class*="ServiceListGalleryCard__CardSubtitle"],[class*="LicenseInfoModal__Container"] .pricePerLicenseOuterContainer >.infoSubheader,[class*="LicenseInfoModal__Container"] .customLicensesHeader >[class*="Text__StyledSpan"],[class*="RequestFormLicensesDisplay__Container"] .customLicensesHeader >[class*="Text__StyledSpan"]');
 if(!p||p.querySelector('input,textarea,select,button,svg,img,[contenteditable]'))return null;
 // A heading with one label span is not a rich sentence. Keep its caption inside
 // that declared span, rather than adding a 100%-width sibling to a native flex row.
 // Composite notification/link phrases retain their original inline children.
 while(p!==n.parentElement){const parts=[...p.childNodes].filter(c=>c instanceof Text?!!c.data.trim():c instanceof HTMLElement&&!c.hasAttribute('data-nya-i18n'));if(parts.length!==1||!(parts[0] instanceof HTMLElement)||!parts[0].contains(n))break;p=parts[0]}
 const children=[...p.querySelectorAll('*')].filter(e=>!e.closest('[data-nya-i18n]'));
 // Service sidebar captions contain a native prefix and a separate user folder/price parameter.
 const parameterLine=p.matches('[class*="EmailInsteadButton__Container"] button .text >[class*="Text__StyledSpan"],.alertInfoHeading > .parentCategory,.alertInfoHeading .priceContainer > p,[class*="ModalHeader"] .center > p,.downloadAllInvoicesTitle +p,[class*="WorkflowModalSideColumn__Container"] > .header,[class*="ServiceListGalleryCard__CardSubtitle"],[class*="LicenseInfoModal__Container"] .pricePerLicenseOuterContainer >.infoSubheader,[class*="LicenseInfoModal__Container"] .customLicensesHeader >[class*="Text__StyledSpan"],[class*="RequestFormLicensesDisplay__Container"] .customLicensesHeader >[class*="Text__StyledSpan"]')&&[...p.childNodes].filter(n=>n instanceof Text&&n.data.trim()).length>1;
 return (children.length||parameterLine)&&children.every(e=>e.matches('span,strong,b,em,i,u,a,br'))?p:null;
}
const hintSources=new WeakMap<Element,Text>();
function bilingual(n:Text,s:TextState,translation:string,slot:Slot,component:string){
 if(s.hint?.isConnected&&s.hint.textContent===translation){styleSecondary(s.hint,n.parentElement);return;}clearHint(s);const p=n.parentElement,hint=protectOwnUI(document.createElement('small'));hint.dataset.nyaI18n='';hint.setAttribute('aria-hidden','true');hint.textContent=translation;hint.lang=pack.manifest.locale;
 const font=parseFloat(getComputedStyle(p).fontSize)||14;hint.style.fontSize=Math.max(9,Math.min(28,font*(pack.layout[s.componentId]?.bilingual?.secondaryFontScale as number||pack.typography.secondary?.scale||(slot.layout==='heading'?.58:.76))))+'px';hint.style.lineHeight='1.3';
 const rich=pack.layout[s.componentId]?.bilingual?.displayMode==='inline'?null:richRoot(n);if(rich){let row=rich.querySelector<HTMLElement>(':scope > [data-nya-rich-caption]');if(!row){row=protectOwnUI(document.createElement('span'));row.dataset.nyaI18n='';row.dataset.nyaRichCaption='';rich.append(row)}hintSources.set(hint,n);const next=[...row.children].find(e=>!!(n.compareDocumentPosition(hintSources.get(e))&Node.DOCUMENT_POSITION_FOLLOWING));if(next)row.insertBefore(hint,next);else row.append(hint);rich.dataset.nyaLocaleLayout='rich';s.rich=rich}else{n.after(hint);registerPair(n,hint,component,slot.layout,pack.layout[s.componentId]?.bilingual,pack.typography.secondary)}s.hint=hint;styleSecondary(hint,p);
}
function descriptor(e:Element,slot:Slot,original:string,index?:number):MessageDescriptor|null{
 if(slot.state?.startsWith('challenge-'))return resolveChallenge(slot.state,original,translated);
 if(slot.state?.startsWith('public-catalogue-'))return resolvePublicCatalogue(slot.state,e,original,translated);
 if(slot.state?.startsWith('commission-new-order-'))return commissionCaption(slot.state,original);
 if(slot.state==='native-service-error')return serviceAlert(original);
 if(slot.state?.startsWith('creator-service-folder-'))return resolveCreatorServiceMessage(slot.state,e,original);
 if(slot.state?.startsWith('vsona-'))return resolveVsonaMessage(slot.state,e,original,translated,pack.manifest.locale);
 if(slot.state)return readUI<MessageDescriptor>(e,'semantic',{role:slot.state,index,original})||null;
 return slot.messageId?{messageId:slot.messageId,expected:slot.expected}:null;
}
function textSlot(n:Text,i:Instance,slot:Slot){
 const e=n.parentElement;if(!e)return;
 const nativePlaceholder=slot.nativePlaceholder&&e.matches('[contenteditable="false"]')&&(e.closest('.editable[aria-placeholder]')?.getAttribute('aria-placeholder')===slot.expected||(i.adapter.id.startsWith('public-challenge-submit-')&&e.matches('[data-slate-placeholder="true"]')&&Boolean(e.closest('[data-slate-editor="true"]'))));
 if(excluded(e,i,!!nativePlaceholder))return;
 const domSource=slot.state==='public-catalogue-all'||i.adapter.id.startsWith('public-challenge-');
 const old=texts.get(n);let original=(domSource?null:primitiveOriginal(n))??(old&&n.data===old.rendered?old.original:n.data);
 const desc=descriptor(e,slot,original,[...e.childNodes].indexOf(n));if(!desc)return;
 original=desc.sourceOriginal??original;
 if(!matchesExpected(original,desc.expected))return;
 const zh=translated(desc.messageId,desc.values);
 if(old&&old.original!==original){clearHint(old);old.original=original}
 const state=old||{original,rendered:original,instance:i};state.instance=i;state.descriptor=desc;state.domSource=domSource;texts.set(n,state);i.nodes.add(n);setLayout(e,state,i,slot,language!=='en'&&zh!==null,language==='zh'&&zh!==null&&zh!==original.trim()?'text':undefined);if(language!=='en'&&zh!==null)protectNativeText(n);else releaseNativeText(n);
 const value=language==='zh'&&zh!==null?original.replace(original.trim(),()=>zh):original;if(n.data!==value)n.data=value;state.rendered=value;
 const secondary=translated(desc.bilingualId||desc.messageId,desc.values)??zh;
 if(language==='bilingual'&&secondary&&secondary!==original.trim()&&!e.closest('option'))bilingual(n,state,secondary,slot,i.adapter.id);else clearHint(state);
}
function attributeSlot(e:Element,i:Instance,slot:Slot){
 if(excluded(e,i,true))return;for(const name of slot.attributes||[]){
  const old=attributes.get(e)?.get(name),current=e.getAttribute(name);if(current===null)continue;
  const original=(i.adapter.id.startsWith('public-challenge-')?null:readUI<string>(e,'attribute',{name}))??(old&&current===old.rendered?old.original:current),desc=descriptor(e,slot,original);
  if(!desc||!matchesExpected(original,desc.expected))continue;
  const zh=translated(desc.messageId,desc.values);
  if(old&&old.original!==original)releaseAttribute(e,name);let m=attributes.get(e);if(!m){m=new Map();attributes.set(e,m)}
  const state=m.get(name)||{original,rendered:original,instance:i};m.set(name,state);state.instance=i;state.descriptor=desc;i.attributes.add(e);setLayout(e,state,i,slot,language!=='en'&&zh!==null,language==='zh'&&zh!==null&&zh!==original?(name==='placeholder'?'placeholder':name==='data-placeholder'?'text':undefined):undefined);if(language!=='en'&&zh!==null)protectNativeAttribute(e,name);else releaseNativeAttribute(e,name);
  const value=language==='zh'&&zh!==null?zh:language==='bilingual'&&zh!==null&&slot.bilingualAttribute==='append'?`${original} / ${zh}`:original;if(current!==value)e.setAttribute(name,value);state.rendered=value;
  if(name==='placeholder'){if(language!=='en'&&zh!==null)e.setAttribute('data-nya-original',original);else e.removeAttribute('data-nya-original');state.hint?.remove();state.hint=undefined;const container=e.closest('label,[class*="InputField__Container"],.formLabel');if(language==='bilingual'&&zh&&zh!==original&&container&&(!(e instanceof HTMLInputElement||e instanceof HTMLTextAreaElement)||!e.value)){const hint=protectOwnUI(document.createElement('small'));hint.dataset.nyaI18n='';hint.dataset.nyaPlaceholder='';hint.textContent=zh;hint.lang=pack.manifest.locale;hint.style.fontSize=Math.max(9,Math.min(14,parseFloat(getComputedStyle(e).fontSize)*.76))+'px';container.append(hint);styleSecondary(hint,e);state.hint=hint}}
 }
}
function nativeOptions(select:HTMLSelectElement,i:Instance,slot:Slot){
 if(excluded(select,i,true))return;
 for(const option of select.options){
  if(option.hasAttribute('value')){for(const n of [...option.childNodes])if(n instanceof Text)textSlot(n,i,{...slot,select:false});continue}
  // An implicit option value comes from its text. Translate only its display
  // label, so the native value, selection and change payload stay untouched.
  if(!option.disabled)continue;
  const old=attributes.get(option)?.get('label'),current=option.getAttribute('label'),original=old?.absent?option.textContent:old&&current===old.rendered?old.original:option.label,desc=descriptor(option,slot,original);
  if(!desc||!matchesExpected(original,desc.expected))continue;const zh=translated(desc.messageId,desc.values);
  let map=attributes.get(option);if(!map){map=new Map();attributes.set(option,map)}
  const state=old||{original,rendered:original,instance:i,absent:current===null};state.original=original;state.instance=i;state.descriptor=desc;map.set('label',state);i.attributes.add(option);setLayout(option,state,i,slot,language!=='en'&&zh!==null,language==='zh'&&zh!==null&&zh!==original?'text':undefined);if(language!=='en'&&zh!==null)protectNativeAttribute(option,'label');else releaseNativeAttribute(option,'label');
  if(language==='zh'&&zh!==null)option.setAttribute('label',zh);else if(state.absent)option.removeAttribute('label');else option.setAttribute('label',original);state.rendered=language==='zh'&&zh!==null?zh:original;
 }

 nativeSelectHint(select,language==='bilingual'?pack.manifest.locale:undefined,option=>{const node=[...option.childNodes].find(n=>n instanceof Text)as Text,state=texts.get(node),label=attributes.get(option)?.get('label'),desc=label?.descriptor||state?.descriptor;return {en:label?.original||state?.original||option.textContent,zh:desc?translated(desc.messageId,desc.values):null}})
}
function apply(i:Instance){
 if(!i.root.isConnected)return;if(i.adapter.id.endsWith('-rich-label'))adoptEditorPlaceholder(i.root,i.adapter);const previous=new Set(i.nodes),attrs=new Set(i.attributes);i.nodes.clear();i.attributes.clear();
 const signature=i.adapter.signature;
 const matchesSignature=!signature||[...i.root.querySelectorAll(signature.selector)].some(e=>!excluded(e,i)&&
   [...e.childNodes].some(n=>{
     if(!(n instanceof Text))return false;
     const state=texts.get(n);
     return matchesExpected(state&&n.data===state.rendered?state.original:n.data,signature.expected);
   }));
 for(const slot of matchesSignature?i.adapter.slots:[]){let elements:Element[]=[];if(slot.selector.split(',').some(s=>s.trim()===':scope'))elements.push(i.root);elements.push(...i.root.querySelectorAll(slot.selector));elements=[...new Set(elements)];if(slot.ordinal!==undefined)elements=elements[slot.ordinal]?[elements[slot.ordinal]]:[];
  for(const e of elements){if(excluded(e,i,!!slot.attributes||!!slot.nativePlaceholder))continue;if(slot.select&&e instanceof HTMLSelectElement){nativeOptions(e,i,slot);continue}if(slot.attributes){attributeSlot(e,i,slot);continue}for(const n of [...e.childNodes])if(n instanceof Text)textSlot(n,i,slot)}
 }
 for(const n of previous)if(!i.nodes.has(n)&&texts.get(n)?.instance===i)releaseText(n);
 for(const e of attrs)if(!i.attributes.has(e))for(const [name,state]of attributes.get(e)||[])if(state.instance===i)releaseAttribute(e,name);
 if(language!=='en'&&i.adapter.id==='notification'){
  if(!noticeWatches.has(i.root)&&readUI<boolean>(i.root,'notification-locale-watch'))noticeWatches.add(i.root);
  isolateNotification(i.root);
 }
}
function isolateNotification(card:Element){const activity=readUI<number>(card,'notification-activity');if(![1,29,30,76,79,82,91,107,110,151].includes(activity))return;for(const e of card.querySelectorAll(activity===110?'.notificationTitle':'.notificationTitle,.notificationSubtitle,.notificationDate')){if(!notificationLeases.has(e))notificationLeases.set(e,{translate:e.getAttribute('translate'),classed:e.classList.contains('notranslate')});protectOwnUI(e as HTMLElement);e.setAttribute('data-nya-native-system-region','');e.querySelectorAll(foreignTranslation).forEach(n=>n.remove())}}
const localObservation={childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['placeholder','title','aria-label','disabled','class','hidden','aria-hidden','data-immersive-translate-translation-element-mark','data-immersive-translate-translation-element']};
const treeObservation={childList:true,subtree:true,attributes:true,attributeFilter:['class','role','data-state','data-cy','id']};
// Shadow hosts may disappear before an adapter mounts; editor styles also live in
// roots other than emoji pickers. Release on host removal, not on language change.
function pruneShadowHosts(){
 let observationChanged=false;
 for(const root of emojiRoots)if(!root.host.isConnected){emojiRoots.delete(root);observationChanged=true}
 for(const [root,style] of shadowStyles)if(!root.host.isConnected){style.remove();shadowStyles.delete(root)}
 return observationChanged;
}
function observeRoots(){observer.disconnect();observer.observe(document,treeObservation);for(const root of instances.keys())if(root.isConnected)observer.observe(root,localObservation);for(const root of emojiRoots)observer.observe(root,{childList:true,subtree:true})}
function mount(root:Element,adapter:Adapter){if(root.closest(own)||foreignText(root))return;const list=instances.get(root)||[];if(list.some(i=>i.adapter.id===adapter.id))return;const i={root,adapter,nodes:new Set<Text>(),attributes:new Set<Element>()};list.push(i);instances.set(root,list);queue(i);observer.observe(root,localObservation);if(adapter.id!=='modal-header'){const dialog=root.closest('.ReactModal__Content,[role=dialog]');if(dialog)for(const [peer,items]of instances)if(dialog.contains(peer))for(const item of items)queue(item)}if(adapter.editor||adapter.id==='vsona-gallery-editor')discoverEditors(root,adapter)}
const showcasePlaceholder="Add a backstory, caption, details, or whatever else you'd like to include. Write a little... or a lot... (or leave this completely blank)... up to you!";
const ordinaryRichEditor='[class*="RichTextEditor__EditorContainer"].descriptionEditor';
const galleryRichEditor='[class*="RichTextEditor__EditorContainer"].inputField';
function discoverEditors(root:Element,adapter:Adapter,tries=12){
 if(!started||!root.isConnected)return;
 const gallery=adapter.id==='vsona-gallery-editor';
 const host=gallery?root.querySelector('.inputColumn > [data-cy="outer-shadow-root"]'):root;
 if(!host)return;
 const editors=deepQueryAll(gallery?host.shadowRoot:host,gallery?galleryRichEditor:ordinaryRichEditor);
 for(const editor of editors)adoptEditor(editor,adapter);
 if(gallery&&!editors.length&&tries>0)setTimeout(()=>discoverEditors(root,adapter,tries-1),85);
}
function adoptEditor(editor:Element,parent:Adapter){
 const root=editor.getRootNode();if(!(root instanceof ShadowRoot))return;
 if(!root.querySelector('[data-nya-locale-shadow]')){const style=document.createElement('style');style.dataset.nya='';style.dataset.nyaLocaleShadow='';style.textContent=pairCSS+cssForPack;root.append(style);shadowStyles.set(root,style)}
 mount(editor,{id:parent.id+'-rich-label',roots:parent.id==='vsona-gallery-editor'?galleryRichEditor:'.descriptionEditor',source:parent.source,slots:[{selector:'.labelContainer,.labelContainer > span,.labelText',layout:'field',messageId:'showcase.description.label',componentId:'showcase.richEditor.field',expected:'Description'},{selector:'[data-placeholder]',layout:'plain',componentId:'showcase.richEditor.plain',messageId:'feedback.showcasePlaceholder',expected:showcasePlaceholder,attributes:['data-placeholder'],bilingualAttribute:'append'}]});
 adoptEditorPlaceholder(editor,parent);
}
function adoptEditorPlaceholder(editor:Element,parent:Adapter){
 // Slate inserts this decoration after mounting the empty editor.
 for(const leaf of deepQueryAll(editor,'.editable[aria-placeholder] [data-slate-placeholder="true"][contenteditable="false"]'))if(leaf.closest('.editable')?.getAttribute('aria-placeholder')===showcasePlaceholder)mount(leaf,{id:parent.id.replace(/-rich-label$/,'')+'-native-placeholder',roots:'[data-slate-placeholder="true"][contenteditable="false"]',source:parent.source,slots:[{selector:':scope',layout:'description',componentId:'showcase.richEditor.description',messageId:'feedback.showcasePlaceholder',expected:showcasePlaceholder,nativePlaceholder:true}]});
}
function discover(root:Element){if(root.closest(own)||foreignText(root))return;if(inOverviewHall(root)){if(!inHallMedia(root))discoverHall(root);return;}if(root.matches('img.tiltedChallengeLogo,.tiltedChallengeLogoContainer'))refreshChallengeBrand();if(!standaloneVsona){discoverNativeCurrencySizing(root);discoverEmoji(root)}const parent=relationalRoots&&root.parentElement?.closest(relationalRoots);if(parent)for(const adapter of relationalAdapters)if(parent.matches(adapter.roots))mount(parent,adapter);const found=[...(root.matches(roots)?[root]:[]),...root.querySelectorAll(roots)];for(const e of found)for(const a of activeAdapters)if(e.matches(a.roots)){mount(e,a);if(a.id==='public-challenge-hero'||a.id==='public-challenge-detail-hero')refreshChallengeBrand()}}
function* owners(e:Element){for(let current=e;current;current=current.parentElement||((current.getRootNode()as ShadowRoot).host??null)){const ancestors=instances.get(current);if(ancestors)yield* ancestors}}
// Known text/placeholder mutations queue their owners directly. Only native
// element topology/selector changes can invalidate the other mounted roots.
let topologyDirty=true;
function flush(){
 queued=false;if(!started)return;let pruned=false;
 const validate=topologyDirty;topologyDirty=false;let prunedNotice=false;
 if(validate)for(const [root,list]of instances){
  const keep=root.isConnected?list.filter(i=>root.matches(i.adapter.roots)):[];
  if(keep.length===list.length)continue;
  for(const i of list)if(!keep.includes(i)){
   for(const n of i.nodes)if(texts.get(n)?.instance===i)releaseText(n);
   for(const e of i.attributes)for(const [name,s]of attributes.get(e)||[])if(s.instance===i)releaseAttribute(e,name);
   pending.delete(i);if(i.adapter.id==='notification'&&noticeWatches.delete(root))prunedNotice=true;
  }
  if(keep.length)instances.set(root,keep);else instances.delete(root);
  pruned=true;
 }
 if(prunedNotice)document.dispatchEvent(new Event(noticeLocalePrune));
 if(validate)for(const [e,s]of notificationLeases)if(!e.isConnected){if(e.getAttribute('translate')==='no'){if(s.translate===null)e.removeAttribute('translate');else e.setAttribute('translate',s.translate)}if(!s.classed)e.classList.remove('notranslate');e.removeAttribute('data-nya-native-system-region');notificationLeases.delete(e)}
 const work=[...pending];pending.clear();for(const i of work)apply(i);if(validate)pruneSelects();if(pruned)observeRoots();
}
function changes(records:MutationRecord[]){const additions=new Set<Element>(),rekeyed=new Set<Element>();let removed=false;for(const r of records){if(r.target instanceof Document&&r.target.documentElement)additions.add(r.target.documentElement);if(r.target instanceof ShadowRoot&&emojiRoots.has(r.target))mountEmoji(r.target);const e=r.target instanceof Element?r.target:r.target.parentElement;if(!e||inHallMedia(e))continue;const hint=e.closest<HTMLElement>('[data-nya-i18n]');if(hint){protectOwnUI(hint);hint.querySelectorAll(foreignTranslation).forEach(n=>n.remove());continue}if(e.closest(own))continue;if(r.type==='childList'&&[...r.addedNodes,...r.removedNodes].length&&[...r.addedNodes,...r.removedNodes].every(n=>n instanceof Element&&n.matches(own)))continue;if(r.type==='characterData'&&texts.get(r.target as Text)?.rendered===(r.target as Text).data)continue;if(r.type==='attributes'&&attributes.get(e)?.get(r.attributeName)?.rendered===e.getAttribute(r.attributeName))continue;
 if(foreignText(e)){const controlled=e.closest('[data-nya-localized],[data-nya-native-system-region]');if(controlled){cleanNativeForeignUI(controlled);if(controlled.hasAttribute('data-nya-native-system-region'))controlled.querySelectorAll(foreignTranslation).forEach(n=>n.remove())}continue}for(const i of owners(e))queue(i);if(r.type==='attributes'&&treeObservation.attributeFilter.includes(r.attributeName)){topologyDirty=true;rekeyed.add(e);if(instances.has(e))removed=true}if(r.type==='childList'){
  if([...r.removedNodes].some(n=>n instanceof Element)){removed=true;topologyDirty=true}
  for(const n of r.addedNodes)if(n instanceof Element&&!n.matches(own)){topologyDirty=true;additions.add(n)}
 }
 }
 for(const e of rekeyed)if(e.isConnected&&!additions.has(e)){
  if(inOverviewHall(e)){mountHall(e);continue;}
  if(e.matches(roots))for(const adapter of activeAdapters)if(e.matches(adapter.roots))mount(e,adapter);
  const parent=relationalRoots&&e.parentElement?.closest(relationalRoots);
  if(parent)for(const adapter of relationalAdapters)if(parent.matches(adapter.roots))mount(parent,adapter);
 }
 for(const node of additions){
  if(!node.isConnected)continue;
  let nested=false;
  for(let parent=node.parentElement;parent&&!nested;parent=parent.parentElement)nested=additions.has(parent);
  if(!nested)discover(node);
 }
 if(removed){pruneNativeCurrencySizing();if(pruneShadowHosts())observeRoots()}
 if(topologyDirty&&(removed||rekeyed.size||additions.size)&&!queued){queued=true;queueMicrotask(flush)}
}
// The SPA can replace History method wrappers. Chromium also emits a native event
// when this document navigates or traverses its history.
function bindRouteLifecycle(signal:AbortSignal){
 const sync=()=>{if(started)localize(language)};
 const navigation=(window as Window&{navigation?:EventTarget}).navigation;
 if(navigation)navigation.addEventListener('currententrychange',sync,{signal});
 else for(const event of ['popstate','nya-route'])window.addEventListener(event,sync,{signal});
 window.addEventListener('pageshow',event=>{if(event.persisted)sync()},{signal});
}
/** Known component lifecycle -> declared UI slot/state -> shipped resource. No runtime discovery of text. */
function refreshChallengeBrand(){syncChallengeBrand(language==='zh'&&/^zh(?:-|$)/i.test(pack.manifest.locale),translated('challenge.brand.local')??undefined,translated('challenge.brand.alt')??undefined,{stock:pack.manifest.id===chinesePack.manifest.id,family:fontStack(pack.typography.native),locale:pack.manifest.locale})}
export function localize(mode:string){
const value=mode==='original'?'en':mode==='localized'?'zh':mode;
if(started&&language!==value)releaseRendering();
const key=location.pathname+location.search,routeChanged=route!==key,changed=language!==value||routeChanged;language=value;if(language==='en')resetNoticeWatches();refreshPackStyles();refreshChallengeBrand();route=key;if(started&&routeChanged&&document.documentElement)discover(document.documentElement);if(document.documentElement)document.documentElement.dataset.nyaLanguage=value;if(!started){started=true;lifecycle=new AbortController();bindPairLifecycle(lifecycle.signal);observer=new MutationObserver(changes);observer.observe(document,treeObservation);bindRouteLifecycle(lifecycle.signal);if(document.documentElement)discover(document.documentElement);document.addEventListener('nya-native-ui-ready',()=>{for(const list of instances.values())for(const i of list)queue(i)},{signal:lifecycle.signal});document.addEventListener(noticeLocaleChanged,event=>{const card=event.composedPath()[0];if(language!=='en'&&card instanceof Element&&noticeWatches.has(card))for(const i of instances.get(card)||[])if(i.adapter.id==='notification')queue(i)},{signal:lifecycle.signal});document.addEventListener('nya-native-field-bound',event=>{const field=event.composedPath()[0];if(field instanceof Element)for(const i of owners(field))if(i.adapter.editor||i.adapter.id==='vsona-gallery-editor')discoverEditors(i.root,i.adapter)},{signal:lifecycle.signal});document.addEventListener('input',event=>{const e=event.composedPath()[0];if(e instanceof Element)for(const i of owners(e))queue(i)},{capture:true,signal:lifecycle.signal})}if(changed)for(const list of instances.values())for(const i of list)queue(i);syncSelects();refreshPairs()}
function releaseRendering(){
 for(const [node] of texts)releaseText(node);
 for(const [element,names] of attributes)for(const name of names.keys())releaseAttribute(element,name);
 attributes.clear();
 for(const [element,state] of notificationLeases){
  if(state.translate===null)element.removeAttribute('translate');else element.setAttribute('translate',state.translate);
  if(!state.classed)element.classList.remove('notranslate');element.removeAttribute('data-nya-native-system-region');
 }
 notificationLeases.clear();disposeSelects();
}
export function configureLocale(value:LocalePack|Record<string,string>){
 const next='manifest' in value&&typeof value.manifest==='object'?value as LocalePack:chinesePack;
 const custom=next===value?{}:value as Record<string,string>;
 if(JSON.stringify(overrides)===JSON.stringify(custom)&&(pack===next||pack.manifest.id===next.manifest.id&&JSON.stringify(pack)===JSON.stringify(next)))return;
 if(started)releaseRendering();
 pack=next;overrides=custom;
 refreshPackStyles();if(started)refreshChallengeBrand();
 for(const list of instances.values())for(const instance of list)queue(instance);
}
export function inspectResource(element:Element){
 for(let target:Element|null=element;target;target=target.parentElement){
  const text=[...target.childNodes].flatMap(node=>node instanceof Text&&texts.has(node)?[texts.get(node)]:[]);
  const attrs=[...(attributes.get(target)?.values()||[])];
  const state=[...text,...attrs].find(item=>item.descriptor&&item.original.trim());
  if(!state)continue;
  const id=state.descriptor.messageId,component=state.componentId||structureAt(target)||state.instance.adapter.id;
  return {messageId:id,componentId:component,original:state.original,translation:translated(id,state.descriptor.values),contract:componentCatalog[component],layout:pack.layout[component],structuralId:structureAt(target)};
 }
 return null;
}
export const bilingualCSS=challengeTypographyCSS+selectCSS+pairCSS+nativeLayoutCSS+vsonaGalleryCSS+homeSoldCountCSS;

/** Called by WXT when this content-script instance becomes invalid. */
export function disposeLocale(){
 syncChallengeBrand(false);
 started=false;resetNoticeWatches();lifecycle?.abort();observer?.disconnect();pending.clear();queued=false;
 for(const n of [...texts.keys()])releaseText(n);
 for(const [e,names]of attributes)for(const name of [...names.keys()])releaseAttribute(e,name);
 for(const [e,s]of notificationLeases){if(s.translate===null)e.removeAttribute('translate');else e.setAttribute('translate',s.translate);if(!s.classed)e.classList.remove('notranslate');e.removeAttribute('data-nya-native-system-region')}
 notificationLeases.clear();attributes.clear();instances.clear();disposeSelects();disposePairs();pruneNativeCurrencySizing(true);
 for(const style of shadowStyles.values())style.remove();shadowStyles.clear();emojiRoots.clear();packStyle?.remove();packStyle=undefined;delete document.documentElement.dataset.nyaLanguage;route='';
}
