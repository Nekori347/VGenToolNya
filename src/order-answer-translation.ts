import {review,receivedNote,receivedReview} from './received-review';
import {isPagePluginNode} from './dom-safe';
import {foreignTranslation} from './locale/isolation';
import {hostProps} from './locale/react-source';
import {createActionIcon,setIcon} from './icons';
import {profileAboutRoot,profileAboutBio} from './profile-bio';

// The native order's saved customer responses are distinct from the editable
// request, proposal, final-delivery and artist-note forms.
const modal='[class*="CommissionModal__Container"],.vg__sc-4c2cde4-1';
const form=modal.split(',').map(value=>value+' .formResponses .questionFields').join(',');
const portal=':is(.ReactModalPortal,.ReactModal__Overlay,.ReactModal__Content,[class*="CommissionModal__LoadingContainer"])';
// A native persisted custom-text answer has one of these display roles
// regardless of the seller's label, template generation or field name.
const savedField='[data-request-form-screen-item] .questionForDisplay > .questionContent';
const textAnswer=savedField+' pre.detailsText';
const choiceAnswer=savedField+' .choiceInputContainer p.customResponseText:not([data-nya-order-projection])';
// Native saved license Other uses a disabled text input, while choices use a
// displayed paragraph. Placeholder captions are never read as answers.
const selectedInput=savedField+' :is(.customChoiceContainer > .otherInputField,.choiceInputContainer > .choiceInputField)';
const readonlyText=':is(input:is([type=text],:not([type])),textarea):is(:disabled,[readonly])';
const inputAnswer=`${selectedInput} ${readonlyText},${selectedInput}:is(${readonlyText}),${savedField} > ${readonlyText},${savedField} > [class*="InputField__Container"] ${readonlyText}`;
const translated='[class*="immersive-translate-target-wrapper"],[data-immersive-translate-translation-element],[class*="immersive-translate-target-translation-"],font[data-immersive-translate-translation-element-mark],.immersive-translate-target-inner';
const loading='[class*="immersive-translate-loading-spinner"]';
const inlineSpace='--nya-order-actions-space';
const css=`
[data-nya-order-frame]{position:relative}
:is([data-nya-order-answer],[data-nya-order-projection],[data-nya-order-result])[data-nya-order-inline]{padding-inline-end:var(--nya-order-actions-space)!important}
[data-nya-order-answer][data-nya-order-projecting]{display:none!important}
[data-nya-order-projection]{min-width:0;white-space:pre-wrap;overflow-wrap:anywhere;word-break:normal}
[data-nya-order-input-projection]{box-sizing:border-box;min-height:2.5rem;width:100%;margin:0;padding:.48rem .75rem;display:block;color:inherit;font:inherit;line-height:1.45}
[data-nya-order-projection] :is(.immersive-translate-target-wrapper,[data-immersive-translate-translation-element]){min-width:0;max-width:100%;overflow-wrap:anywhere}
[data-nya-order-actions]{position:absolute;top:6px;right:6px;z-index:1;box-sizing:border-box;display:flex;align-items:center;gap:3px;width:max-content;color:inherit;font-size:.75rem;line-height:1.2}
[data-nya-order-actions][data-nya-order-extended]:not([data-nya-order-stacked]){border-radius:6px;background:var(--theme-BLACK-LIGHTEST-0,color-mix(in srgb,currentColor 8%,transparent))}
[data-nya-order-frame][data-nya-order-flow]{flex-wrap:wrap}
[data-nya-order-actions][data-nya-order-stacked]{position:static;width:100%;min-width:0;flex:0 1 100%;flex-wrap:wrap;justify-content:flex-end;margin-top:3px}
[data-nya-order-actions] button{box-sizing:border-box;display:grid;place-items:center;width:29px;height:27px;min-width:0;padding:0;border:0;border-radius:4px;background:transparent;color:inherit;cursor:pointer;opacity:.78}
[data-nya-order-actions] button[hidden]{display:none!important}
[data-nya-order-actions] button svg{display:block;width:19px;height:19px;pointer-events:none}
[data-nya-order-actions] button:disabled{opacity:.3;cursor:default}
[data-nya-order-actions] button:not(:disabled):is(:hover,:focus-visible,[aria-pressed=true]){opacity:1}
[data-nya-order-actions] button:focus-visible{outline:1px solid currentColor;outline-offset:-1px}
[data-nya-order-copy][data-nya-copy-feedback]{opacity:1;color:var(--theme-SUCCESS-DARKER,#59bf79)}
[data-nya-order-copy][data-nya-copy-failed]{color:var(--theme-ERROR,#e67187)}
[data-nya-order-copy-status]{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap;pointer-events:none}
[data-nya-order-status]{margin:3px 4px;color:inherit;opacity:.72;font-size:.75rem;line-height:1.3}
`;
type Labels={profileTranslate?:string;translate:string;inactive:string;empty?:string;present?:string;copyOriginal?:string;copyTranslation?:string;copyUnavailable?:string;copySucceeded?:string;copyFailed?:string};
type Frame={profileSurface?:true;reviewSurface?:'note'|'review';native:HTMLElement;container:HTMLElement;value:string;prefix:HTMLElement|null;identity:unknown;translated:boolean;multiline:boolean};
type Mount=Frame&{button:HTMLButtonElement;actions:HTMLElement;original:HTMLButtonElement;translation:HTMLButtonElement;copyStatus:HTMLElement;feedback?:number;copyAttempt:number;results:Set<HTMLElement>;projection?:HTMLParagraphElement;automatic?:boolean;status?:HTMLElement};
// Long/legacy answer renderers still use a PRE even when the saved text is short.
const nativeMultiline='textarea,.vg__sc-fa880839-0,.vg__sc-33a02743-0,[class*="LongTextField__Container"],[class*="LegacyTemplateField__Container"]';
function clearSpace(element:HTMLElement){
 element.removeAttribute('data-nya-order-inline');element.style.removeProperty(inlineSpace);
}
// A real single-line input cannot wrap its value. Keep its original
// available width if the copy actions would conceal any more of that value.
const measureCanvas=new WeakMap<Document,CanvasRenderingContext2D>();
function textInputWouldClip(state:Mount,style:CSSStyleDeclaration,width:number) {
 const input=state.native;
 if(!inputField(input)||input instanceof HTMLTextAreaElement||!state.value)return false;
 let ctx=measureCanvas.get(input.ownerDocument);
 if(!ctx){
  const canvas=input.ownerDocument.createElement('canvas');
  const created=canvas.getContext('2d');
  if(!created)return false;
  ctx=created;measureCanvas.set(input.ownerDocument,ctx);
 }
 ctx.font=[style.fontStyle,style.fontWeight,style.fontSize,style.fontFamily].join(' ');
 ctx.letterSpacing=style.letterSpacing==='normal'?'0px':style.letterSpacing;
 const px=(value:string)=>parseFloat(value)||0;
 // Chromium can report input.clientWidth net of padding on a native control.
 // Use its stable border box rather than charging our own reservation twice.
 const available=input.offsetWidth-px(style.borderInlineStartWidth)-px(style.borderInlineEndWidth)-px(style.paddingInlineStart);
 return Math.ceil(ctx.measureText(state.value).width)+width+14>available;
}
function positionActions(state:Mount,results:HTMLElement[]){
 const source=state.projection?.isConnected?state.projection:state.native;
 const inputFrame=inputField(state.native)?state.native.closest<HTMLElement>('.inputContainer'):null;
 const visibleFrame=inputFrame&&state.container.contains(inputFrame)&&inputFrame.offsetWidth?inputFrame:
  source.offsetWidth?source:results.find(element=>element.offsetWidth)??source;
 const box=visibleFrame.getBoundingClientRect(),frame=state.container.getBoundingClientRect();
 if(!frame.width||!frame.height)return;
 const view=source.ownerDocument.defaultView;
 if(!view)return;
 // Measure the controls themselves so locales and label widths never compete
 // with the answer. If space is tight the whole group moves into normal flow.
 const widths=[state.button,state.original,state.translation].map(button=>button.offsetWidth);
 const width=widths.reduce((sum,next)=>sum+next,0)+6;
 const scaleX=frame.width/(state.container.offsetWidth||frame.width);
 const scaleY=frame.height/(state.container.offsetHeight||frame.height);
 const computed=view.getComputedStyle(source);
 const stack=!box.width||box.width/scaleX<width+160||box.height/scaleY<state.button.offsetHeight+2||
  source===state.native&&textInputWouldClip(state,computed,width);
 state.container.toggleAttribute('data-nya-order-flow',stack);
 state.actions.toggleAttribute('data-nya-order-stacked',stack);
 const targets=new Set([source,...results.filter(element=>!source.contains(element))]);
 for(const old of state.results)if(!targets.has(old)){old.removeAttribute('data-nya-order-result');clearSpace(old)}
 state.results=targets;
 for(const element of targets){
  if(element!==source)element.dataset.nyaOrderResult='';
  if(stack){clearSpace(element);continue}
  element.dataset.nyaOrderInline='';
  const space=Math.ceil(width+12)+'px';
  if(element.style.getPropertyValue(inlineSpace)!==space)element.style.setProperty(inlineSpace,space);
 }
 if(source!==state.native)clearSpace(state.native);
 if(stack){state.actions.removeAttribute('data-nya-order-extended');return}
 const px=(value:string)=>parseFloat(value)||0;
 const line=px(computed.lineHeight)||px(computed.fontSize)*1.2||18;
 const contentHeight=source.offsetHeight-px(computed.paddingTop)-px(computed.paddingBottom)-px(computed.borderTopWidth)-px(computed.borderBottomWidth);
 const wraps=!inputField(source)&&contentHeight>line+2;
 const separateHeight=results.filter(element=>!source.contains(element)).reduce((height,element)=>height+element.offsetHeight,0);
 state.actions.toggleAttribute('data-nya-order-extended',!inputField(source)&&contentHeight+separateHeight>line*2+2);
 const topInset=state.multiline||wraps?6:Math.max(0,(box.height/scaleY-state.actions.offsetHeight)/2);
 const top=(box.top-frame.top)/scaleY-state.container.clientTop+topInset;
 const right=(frame.right-box.right)/scaleX-(state.container.offsetWidth-state.container.clientLeft-state.container.clientWidth)+6;
 for(const [property,value] of [['top',top],['right',right]] as const){
  const next=Math.round(value*100)/100+'px';
  if(state.actions.style[property]!==next)state.actions.style[property]=next;
 }
}
const textBlocks='address,article,blockquote,div,li,p,pre,section';
function rawText(element:Element,skip=foreignTranslation+',.bolded,[data-nya],script,style,svg,[hidden],[aria-hidden=true]'):string{
 let value='';
 for(const node of element.childNodes){
  if(node.nodeType===3){value+=node.nodeValue??'';continue}
  if(!(node instanceof Element)||isPagePluginNode(node)||node.matches(skip))continue;
  if(node.matches('br')){value+='\n';continue}
  const nested=rawText(node,skip);
  if(!nested)continue;
  if(node.matches(textBlocks)){
   if(value&&!value.endsWith('\n'))value+='\n';
   value+=nested;
   if(!value.endsWith('\n'))value+='\n';
  }else value+=nested;
 }
 return value;
}
function inputField(element:HTMLElement):element is HTMLInputElement|HTMLTextAreaElement{return element instanceof HTMLInputElement||element instanceof HTMLTextAreaElement}
function savedAnswer(element:HTMLElement){
 if(inputField(element))return element.value;
 const fromSite=hostProps(element)?.children;
 if(typeof fromSite==='string')return fromSite;
 if(element.matches('.customResponseText')&&Array.isArray(fromSite)){
  const original=fromSite.filter(item=>typeof item==='string').join('');
  if(original)return original;
 }
 return rawText(element);
}
function translationText(element:Element):string{
 return rawText(element,loading+',.bolded,[data-nya],script,style,svg,[hidden],[aria-hidden=true]').trim();
}
function answerResults(source:HTMLElement,frame:HTMLElement,projected=false){
 const roots:HTMLElement[]=[];
 const isResult=(element:HTMLElement|null|undefined):element is HTMLElement=>!!element&&
  element.matches(translated)&&!element.matches(loading)&&!frame.contains(element.closest('[hidden],[aria-hidden=true]'))&&
  (projected||!element.closest('[data-nya-order-projection]'))&&!!translationText(element);
 const add=(element:HTMLElement|null|undefined)=>{
  if(isResult(element)&&frame.contains(element)&&!roots.some(root=>root.contains(element)))roots.push(element);
 };
 for(const element of source.querySelectorAll<HTMLElement>(translated))add(element);
 // Immersive can insert the target after the source or its own source wrapper,
 // but never borrow targets from other questions or an active projection.
 add(source.nextElementSibling as HTMLElement|null);
 const wrapper=source.parentElement;
 if(wrapper&&wrapper!==frame&&wrapper.matches('[class*="immersive-translate-source"]'))add(wrapper.nextElementSibling as HTMLElement|null);
 return roots;
}
function savedFieldValue(native:HTMLElement){
 const row=native.closest<HTMLElement>('.choiceInputContainer,.customChoiceContainer');
 return !row||row.querySelector(':scope > :is(.choiceCheckbox,.licenseRow) input:checked')?savedAnswer(native):'';
}
function frames(document:Document,identity:(element:Element)=>unknown,allowReview:(field:HTMLElement)=>boolean,allowProfile:boolean){
 const result=new Map<HTMLElement,Frame>();
 for(const scope of document.querySelectorAll<HTMLElement>(form)){
  const order=scope.closest(modal);
  if(!order||order.closest('[hidden],[inert]')||!order.getClientRects().length)continue;
  for(const native of scope.querySelectorAll<HTMLElement>([textAnswer,choiceAnswer,inputAnswer].join(','))){
   const row=native.closest<HTMLElement>('.choiceInputContainer,.customChoiceContainer');
   const isInput=inputField(native);
   const field=isInput?native.closest<HTMLElement>('.otherInputField,.choiceInputField,[class*="InputField__Container"]'):null;
   const container=isInput?(field===native?row:field)??row??native.closest<HTMLElement>('.questionContent'):
    row??native.closest<HTMLElement>('.questionContent');
   if(!container||!scope.contains(container)||native.closest('[contenteditable=true]'))continue;
   const prefix=native.matches('.customResponseText')?native.querySelector<HTMLElement>(':scope > .bolded'):null;
   const value=savedFieldValue(native);
   const multiline=!!native.closest(nativeMultiline);
   result.set(native,{native,container,value,prefix,identity:identity(native)??order,translated:answerResults(native,container).length>0,multiline});
  }
 }
 for(const native of document.querySelectorAll<HTMLElement>(receivedNote+','+receivedReview)){
  const container=native.parentElement,screen=native.closest(review);
  if(!container||!screen||native.closest('[hidden],[inert],[aria-hidden=true],[contenteditable=true]')||!screen.getClientRects().length||!allowReview(native))continue;
  const value=savedAnswer(native);
  if(value.trim())result.set(native,{reviewSurface:native.matches(receivedNote)?'note':'review',native,container,value,prefix:null,identity:identity(native)??screen,translated:answerResults(native,container).length>0,multiline:true});
 }
 if(allowProfile)for(const native of document.querySelectorAll<HTMLElement>(profileAboutBio)){
  const container=native.parentElement,screen=native.closest(profileAboutRoot);
  if(!container||!screen||native.closest('[hidden],[inert],[aria-hidden=true],[contenteditable=true]')||!screen.checkVisibility({checkVisibilityCSS:true}))continue;
  const value=savedAnswer(native);
  if(value.trim())result.set(native,{profileSurface:true,native,container,value,prefix:null,identity:screen,translated:answerResults(native,container).length>0,multiline:true});
 }
 return result;
}
function pageTranslationIsRunning(document:Document){
 // Presence of the translator's rendered output distinguishes current translation
 // from merely having the translator installed or a theme marker on <html>.
 return [...document.querySelectorAll(translated)].some(element=>!element.closest('[data-nya-order-projection]'));
}
export function installOrderAnswerTranslation(document:Document,identity:(element:Element)=>unknown,hasSession:(field:HTMLElement)=>boolean=()=>false){
 const mounted=new Map<HTMLElement,Mount>();
 let profileImmersive=false,privateImmersive=false,reviewImmersive=false,auto=false,immersive=true,labels:Labels={translate:'Translate answer',inactive:'Turn on Immersive Translate for this page first.'};
 let style:HTMLStyleElement|undefined;
 // The real answer has its own margins/border and translators may wrap its
 // element. Observe both the source and the current visible projection.
 const resize=new ResizeObserver(entries=>{
  const targets=new Set(entries.map(entry=>entry.target));
  for(const state of mounted.values())if(targets.has(state.native)||targets.has(state.container)||targets.has(state.actions)||!!state.projection&&targets.has(state.projection))layout(state);
 });
 function resetProjection(mount:Mount){
  if(mount.projection){
   for(const element of answerResults(mount.projection,mount.container,true))if(!mount.projection.contains(element))element.remove();
   resize.unobserve(mount.projection);mount.projection.remove();
  }
  mount.projection=undefined;mount.automatic=false;
  mount.native.removeAttribute('data-nya-order-projecting');
  mount.button.setAttribute('aria-pressed','false');
 }
 function cleanup(mount:Mount){
  resetProjection(mount);resetFeedback(mount);resize.unobserve(mount.native);resize.unobserve(mount.container);resize.unobserve(mount.actions);
  mount.actions.remove();mount.status?.remove();
  for(const element of mount.results){element.removeAttribute('data-nya-order-result');clearSpace(element)}
  clearSpace(mount.native);mount.native.removeAttribute('data-nya-order-answer');mount.container.removeAttribute('data-nya-order-frame');mount.container.removeAttribute('data-nya-order-flow');
 }
 const allowReview=(field:HTMLElement)=>hasSession(field)&&(field.matches(receivedNote)?privateImmersive:reviewImmersive&&field.matches(receivedReview));
 const canUseImmersive=(mount:Mount)=>(mount.profileSurface?profileImmersive:mount.reviewSurface?allowReview(mount.native):immersive)&&!mount.native.hasAttribute('data-nya-ai-original');
 function activate(mount:Mount,automatic:boolean,pageActive=pageTranslationIsRunning(document)){
  if(!canUseImmersive(mount)||!mount.value.trim()||mount.translated)return;
  if(mount.projection?.isConnected){
   if(!automatic)mount.automatic=false;
   return;
  }
  if(!pageActive){
   if(!automatic&&!mount.status){
    const status=document.createElement('span');status.dataset.nya='';status.dataset.nyaOrderStatus='';
    status.setAttribute('role','status');status.translate=false;status.textContent=labels.inactive;
    if(mount.profileSurface)mount.native.after(status);else mount.container.after(status);mount.status=status;
   }
   return;
  }
  mount.status?.remove();mount.status=undefined;
  if(answerResults(mount.native,mount.container).length)return;
  // Plain paragraph + real source text: this is the installed translator's
  // ordinary dynamic-page scanning path, with no extension API or fake typing.
  const paragraph=document.createElement('p');paragraph.dataset.nyaOrderProjection='';
  if(inputField(mount.native))paragraph.dataset.nyaOrderInputProjection='';
  else paragraph.className=mount.native.className;
  paragraph.setAttribute('translate','yes');
  if(mount.prefix){
   const prefix=document.createElement('span');prefix.className='bolded notranslate';prefix.translate=false;
   prefix.textContent=rawText(mount.prefix);paragraph.append(prefix);
  }
  paragraph.append(mount.value);
  if(inputField(mount.native)||mount.native.parentElement===mount.container)mount.native.after(paragraph);else mount.container.insertBefore(paragraph,mount.actions);
  mount.native.dataset.nyaOrderProjecting='';
  mount.projection=paragraph;mount.automatic=automatic;
  resize.observe(paragraph);layout(mount);
  mount.button.setAttribute('aria-pressed','true');
 }
 function currentResults(state:Mount){
  if(state.projection?.isConnected)return answerResults(state.projection,state.container,true);
  return answerResults(state.native,state.container);
 }
 function layout(state:Mount){
  const results=currentResults(state);
  state.translation.disabled=!state.value.trim()||!results.length;
  paintCopy(state,'original');paintCopy(state,'translation');
  positionActions(state,results);
 }
 function paintCopy(state:Mount,key:'original'|'translation'){
  const button=state[key];
  const label=key==='original'?labels.copyOriginal??'Copy original':labels.copyTranslation??'Copy translation';
  const message=button.dataset.nyaCopyFeedback;
  const icon=message?(button.hasAttribute('data-nya-copy-failed')?'close':'copyConfirmed'):key==='original'?'copy':'copy-translation';
  if(button.dataset.nyaOrderIcon!==icon){
   setIcon(button,icon,label);
   button.dataset.nyaOrderIcon=icon;
  }
  if(button.getAttribute('aria-label')!==label)button.setAttribute('aria-label',label);
  const tip=message||(key==='translation'&&button.disabled?labels.copyUnavailable??'No translation available':label);
  if(button.title!==tip)button.title=tip;
 }
 function resetFeedback(state:Mount){
  state.copyAttempt++;
  if(state.feedback!==undefined){window.clearTimeout(state.feedback);state.feedback=undefined}
  for(const button of [state.original,state.translation]){
   button.removeAttribute('data-nya-copy-feedback');button.removeAttribute('data-nya-copy-failed');
  }
  paintCopy(state,'original');paintCopy(state,'translation');
  if(state.copyStatus.textContent)state.copyStatus.textContent='';
 }
 function addCopy(state:Mount,key:'original'|'translation'){
  const button=state[key];
  button.addEventListener('click',async event=>{
   if(!event.isTrusted)return;
   event.preventDefault();event.stopPropagation();
   // Read current values only after an explicit click. Do not copy a replaced
   // answer while the order is being switched or substitute the original for a translation.
   if(state.profileSurface||state.reviewSurface&&!allowReview(state.native))return;
   const order=state.native.closest(state.reviewSurface?review:modal);
   if(!state.native.isConnected||!order||order.closest('[hidden],[inert]'))return;
   const currentIdentity=identity(state.native)??order;
   if(currentIdentity!==state.identity){
    // React can attach the logical order ID after its visible node appears.
    // Accept that initial identification on the same native answer, not a
    // subsequent order change or a projection created for an older identity.
    if(state.identity===order&&!state.projection)state.identity=currentIdentity;
    else{schedule();return}
   }
   const original=savedFieldValue(state.native);
   if(!original.trim()||original!==state.value){schedule();return}
   const value=key==='original'?original:currentResults(state).map(translationText).filter(Boolean).join('\n');
   if(!value.trim()){schedule();return}
   resetFeedback(state);
   const attempt=state.copyAttempt;
   let failed=false;
   try{await document.defaultView!.navigator.clipboard.writeText(value)}
   catch{failed=true}
   if(!button.isConnected||state.copyAttempt!==attempt)return;
   const feedback=failed?labels.copyFailed??'Copy failed':labels.copySucceeded??'Copied';
   button.dataset.nyaCopyFeedback=feedback;
   button.toggleAttribute('data-nya-copy-failed',failed);
   paintCopy(state,key);
   state.copyStatus.textContent=feedback;
   state.feedback=window.setTimeout(()=>resetFeedback(state),1400);
  });
 }
 function sync(){
  const active=frames(document,identity,allowReview,profileImmersive);
  for(const [key,state] of mounted){
   const next=active.get(key);
   if(!next||next.container!==state.container||next.identity!==state.identity||!state.button.isConnected){
    cleanup(state);mounted.delete(key);continue;
   }
   if(next.value!==state.value||next.translated!==state.translated){
    resetProjection(state);resetFeedback(state);state.status?.remove();state.status=undefined;
   }
   Object.assign(state,next);
  }
  const ready=active.size>0&&pageTranslationIsRunning(document);
  for(const [key,frame] of active){
   let state=mounted.get(key);
   if(!state){
    if(!style){style=document.createElement('style');style.dataset.nya='';style.textContent=css;document.head?.append(style)}
    const button=document.createElement('button');button.type='button';button.dataset.nya='';button.dataset.nyaOrderTranslate='';
    button.translate=false;button.setAttribute('aria-pressed','false');button.append(createActionIcon(document,'content-translation'));
    const actions=document.createElement('span');actions.dataset.nya='';actions.dataset.nyaOrderActions='';actions.translate=false;
    const copyButton=(kind:string)=>{
     const control=document.createElement('button');control.type='button';control.dataset.nyaOrderCopy=kind;return control;
    };
    const original=copyButton('original'),translation=copyButton('translation');
    const copyStatus=document.createElement('span');copyStatus.dataset.nyaOrderCopyStatus='';copyStatus.setAttribute('role','status');
    actions.append(button,original,translation,copyStatus);
    const next:Mount={...frame,button,actions,original,translation,copyStatus,copyAttempt:0,results:new Set()};
    addCopy(next,'original');addCopy(next,'translation');
    button.addEventListener('click',event=>{
     if(!event.isTrusted)return;
     event.preventDefault();event.stopPropagation();activate(next,false);
    });
    frame.container.dataset.nyaOrderFrame='';frame.native.dataset.nyaOrderAnswer='';
    frame.container.append(actions);mounted.set(key,next);state=next;
    resize.observe(frame.native);resize.observe(frame.container);resize.observe(actions);
   }
   const useImmersive=canUseImmersive(state);
   state.button.hidden=!useImmersive;state.original.hidden=!!state.profileSurface;state.translation.hidden=!!state.profileSurface||!useImmersive;
   state.button.disabled=!state.value.trim()||state.translated;
   const translateLabel=state.profileSurface?labels.profileTranslate??labels.translate:labels.translate;
   state.button.title=state.translated?(labels.present??translateLabel):!state.value.trim()?(labels.empty??translateLabel):translateLabel;
   state.button.setAttribute('aria-label',translateLabel);
   state.original.disabled=!state.value.trim();
   if(state.projection&&!state.projection.isConnected)resetProjection(state);
   if(state.projection&&(!useImmersive||!auto&&state.automatic||!ready))resetProjection(state);
   // Only saved form answers opt into this setting. Private notes have their own AI consent.
   if(!state.reviewSurface&&!state.profileSurface&&auto&&ready)activate(state,true,true);
   layout(state);
  }
 }
 function relevant(record:MutationRecord){
  const element=record.target instanceof Element?record.target:record.target.parentElement;
  if(profileImmersive&&record.type==='attributes'&&['hidden','aria-hidden','inert'].includes(record.attributeName??'')&&element?.querySelector(profileAboutRoot))return true;
  if(element&&!isPagePluginNode(element)&&!element.closest('[data-nya]')&&element.closest(modal+','+review+(profileImmersive?','+profileAboutRoot:''))){
   if(element.closest(review)&&record.attributeName==='class')return true;
   if(element.closest('[data-nya-order-projection]'))return record.type!=='attributes'||record.attributeName!=='class'||element.matches(foreignTranslation)||record.oldValue?.includes('immersive-translate')===true;
   // Other attributes are state-bearing; class changes only matter on translator output.
   return record.type!=='attributes'||record.attributeName!=='class'||element.matches(foreignTranslation)||record.oldValue?.includes('immersive-translate')===true;
  }
  if(record.type!=='childList')return false;
  for(const node of [...record.addedNodes,...record.removedNodes]){
   if(!(node instanceof Element)||isPagePluginNode(node)||node.matches('[data-nya],[data-nya-order-projection]'))continue;
   if(profileImmersive&&(node.matches(profileAboutRoot)||node.querySelector(profileAboutRoot))||node.matches(review)||node.matches(modal)||(node.matches(portal)&&!!node.querySelector(modal)))return true;
   if(mounted.size&&([...mounted.keys()].some(field=>!field.isConnected)||node.matches(translated)||!!node.querySelector(translated)))return true;
  }
  return false;
 }
 let queued=false;
 function schedule(){
  if(queued)return;queued=true;queueMicrotask(()=>{queued=false;sync()});
 }
 const observer=new MutationObserver(records=>{if(records.some(relevant))schedule()});
 observer.observe(document,{subtree:true,childList:true,characterData:true,attributes:true,attributeOldValue:true,attributeFilter:['hidden','aria-hidden','inert','checked','value','class','data-immersive-translate-translation-element','data-immersive-translate-translation-element-mark','data-nya-ai-original']});
 schedule();
 // A server-rendered review can precede React attaching its session props.
 document.addEventListener('DOMContentLoaded',schedule,{once:true});
 const reset=()=>{for(const state of mounted.values())cleanup(state);mounted.clear()};
 return {configure(next:{auto:boolean;labels:Labels;immersive?:boolean;privateImmersive?:boolean;reviewImmersive?:boolean;profileImmersive?:boolean}){profileImmersive=next.profileImmersive===true;privateImmersive=next.privateImmersive===true;reviewImmersive=next.reviewImmersive===true;auto=next.auto;immersive=next.immersive!==false;labels=next.labels;schedule()},schedule,reset,
  dispose(){document.removeEventListener('DOMContentLoaded',schedule);observer.disconnect();resize.disconnect();reset();style?.remove()}};
}

