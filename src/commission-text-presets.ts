import type {Config} from './core';
import {mount,el,theme} from './ui';
import {setIcon} from './icons';
import {createWorkPicker} from './work-preset-picker';
import {attachWorkStyle} from './work-preset-editor';
import {orderPresetEntries,matchingOrderPreset,matchingClientReviewPreset,orderPresetCaption,orderPickerWords,orderPresetLabel,orderPresetEnabled,orderPresetManagerLabel,type OrderPresetKind} from './order-text-presets';
import {uiTypography} from './locale/ui-language';
import {editableNativeText,fillNativeText} from './native-textarea';
import {findClientReviewForms,readClientReview,clientReviewRootSelector,applyClientReviewPreset,currentClientReviewForm,type ClientReviewForm} from './native-review-form';
import {writingPointForPreset} from './review-ai-tag-resource';
import {decodeClientReview} from './review-preset-state';
import {createReviewAiTags,reviewAiTagSelection,selectedReviewAiTagIds,setSelectedReviewAiTagIds,selectedWritingPointIds,setSelectedWritingPointIds,writingPointsVisible} from './review-ai-tags';
import {reviewDraftScope} from './review-ai-identity';
import type {ResourceChanges} from './resource-changes';

const proposal=':is([class*="CommissionModal__Container"],.vg__sc-4c2cde4-1) .proposalContainer > .inputSection';
const final=':is([class*="FinalDeliveryScreen__Container"],.vg__sc-c5258dcf-0) > .sectionContainer';
const inputFrame=':is([class*="InputField__Container"],.vg__sc-28bad0f9-0)';
const nativeArea='[class*="CommissionModal__Container"],.vg__sc-4c2cde4-1,[class*="FinalDeliveryScreen__Container"],.vg__sc-c5258dcf-0,'+clientReviewRootSelector;
const editable=editableNativeText;
type Surface={kind:OrderPresetKind;area:HTMLElement;heading:HTMLElement;field:HTMLTextAreaElement;review?:ClientReviewForm};
function exact<T extends Element>(node:Element,selector:string):T|undefined{
 const matches=node.querySelectorAll<T>(selector);return matches.length===1?matches[0]:undefined;
}

/** Semantic field anchors from the native proposal and delivery components.
 * Historical final deliveries contain a pre; the files-only Add More modal has no field. */
export function orderPresetFields(doc:Document){
 const fields:Surface[]=[];
 for(const area of doc.querySelectorAll<HTMLElement>(proposal)){
  const scope=exact<HTMLElement>(area,':scope > '+inputFrame+'.scope');
  const heading=exact<HTMLElement>(area,':scope > .groupSubHeader');
  const field=scope&&exact<HTMLTextAreaElement>(scope,'textarea.formField');
  if(heading&&field&&editable(field))fields.push({kind:'orderScope',area,heading,field});
 }
 for(const section of doc.querySelectorAll<HTMLElement>(final)){
  const area=exact<HTMLElement>(section,':scope > .inputTitleGroup');
  const body=exact<HTMLElement>(section,':scope > .finalDeliverySection');
  const message=body&&exact<HTMLElement>(body,':scope > '+inputFrame);
  const heading=area&&exact<HTMLElement>(area,':scope > .inputGroupTitle');
  const field=message&&exact<HTMLTextAreaElement>(message,'textarea.formField');
  if(area&&heading&&field&&editable(field))fields.push({kind:'orderDelivery',area,heading,field});
 }
 for(const review of findClientReviewForms(doc)){
  const choices=review.recommend.true.closest<HTMLElement>('.thumbsSelector');
  if(choices&&choices.parentElement===review.reviewHeading.parentElement&&choices.contains(review.recommend.false))
   fields.push({kind:'orderReview',area:review.reviewSection,heading:choices,field:review.reviewText,review});
  fields.push({kind:'orderPrivateNote',area:review.privateSection,heading:review.privateHeading,field:review.privateText,review});
 }
 return fields;
}

const anchorCSS=`
[data-nya-order-text-anchor]:not([data-nya-order-text-anchor=orderReview]){display:grid!important;grid-template-columns:repeat(auto-fit,minmax(min(100%,max(14rem,50% - 4px)),1fr));align-items:center;gap:6px 8px}
[data-nya-order-text-anchor]:not([data-nya-order-text-anchor=orderReview]) > :not(.inputGroupTitle,.groupSubHeader,.separateSectionHeading,[data-nya-order-text-preset]){grid-column:1/-1}
[data-nya-order-text-anchor] > [data-nya-order-text-preset]{min-width:0;justify-self:stretch;align-self:center}
[data-nya-order-text-anchor] > :is(.inputGroupTitle,.groupSubHeader,.separateSectionHeading){margin-block:0;align-self:center}
/* Keep the native heading full-width; only the control lane shares its row. */
[data-nya-order-text-anchor=orderReview]{display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px}
[data-nya-order-text-anchor=orderReview] > .wouldReccHeader{box-sizing:border-box;flex:0 0 100%;min-inline-size:0}
[data-nya-order-text-anchor=orderReview] > .thumbsSelector{flex:0 0 auto;margin-block:0}
[data-nya-order-text-anchor=orderReview] > [data-nya-order-text-preset]{flex:1 1 min(206px,100%);max-inline-size:min(284px,100%);margin-inline-start:auto}
@media(min-width:768px){[data-nya-order-text-anchor=orderReview]{padding-block-end:1rem}}
`;
const toolbarCSS=`
.wp .order-text-tools.gear-only{display:flex;justify-content:flex-end}
.order-text-tools [hidden]{display:none!important}

.order-text-tools{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:4px;align-items:center;min-width:0}
.order-text-tools button.order-text-manage{display:grid;place-items:center;inline-size:30px;block-size:30px;min-width:0;padding:0;border:0;border-radius:50%;background:transparent;color:var(--theme-BLACK,currentColor);cursor:pointer}
.order-text-tools button.order-text-manage:hover{background:var(--theme-BLACK-LIGHTEST-0,var(--sf-hover))}
.order-text-tools button.order-text-manage:focus-visible{outline:2px solid currentColor;outline-offset:-2px}
.order-text-tools button.wpk-trigger{padding-inline:10px 23px}
:host([data-nya-order-text-preset=orderReview]) .order-text-tools button.wpk-trigger{min-block-size:38px}
:host([data-nya-order-text-preset=orderReview]) .order-text-tools button.order-text-manage{inline-size:36px;block-size:38px}
`;

export {fillNativeText as fillOrderText} from './native-textarea';
type Options={config:()=>Config;manage:(kind:OrderPresetKind,opener:HTMLElement)=>void;refreshResources:()=>Promise<void>;save:(changes:ResourceChanges)=>Promise<void>};
export function createCommissionTextPresets({config,manage,refreshResources,save}:Options){
 const aiTags=createReviewAiTags(config,save);
 const available=(kind:OrderPresetKind)=>{const point=writingPointForPreset(kind);return orderPresetEnabled(config(),kind)||!!point&&writingPointsVisible(point)};
 type Mount={surface:Surface;refresh:()=>void;dispose:()=>void};
 const active=new Map<HTMLTextAreaElement,Mount>();
 const sheet=el('style',anchorCSS,document.head);
 let raf=0,lastLanguage='';
 const res=()=>config().presets;
 const signature=()=>JSON.stringify(uiTypography());
 function add(surface:Surface):Mount{
  const {area,heading,field,kind}=surface,anchor=kind==='orderReview'?heading.parentElement!:area,point=writingPointForPreset(kind);
  const view=mount(document.createDocumentFragment(),'private');attachWorkStyle(view.root);
  view.host.dataset.nyaOrderTextPreset=kind;el('style',toolbarCSS,view.root);
  const box=el('div','',view.root);box.className='wp order-text-tools';
  let selected:string|undefined;
  const words=orderPickerWords(kind);
  const viewValue=()=>JSON.stringify(kind==='orderReview'&&surface.review?readClientReview(surface.review):field.value);
  let selection:{scope:string;value:string}|undefined;
  const entries=()=>orderPresetEntries(res(),kind);
  const picker=createWorkPicker({kind:'description',plainText:true,caption:entry=>orderPresetCaption(kind,entry),alignAnchor:'right',list:entries,selected:()=>{
    const form=surface.review&&currentClientReviewForm(surface.review);
    return kind==='orderReview'?form&&matchingClientReviewPreset(entries(),{...readClientReview(form),localTagIds:selectedReviewAiTagIds(form)},selected,res()):matchingOrderPreset(entries(),field.value,selected,point&&selectedWritingPointIds(point,field),res(),kind);
   },
   t:words,beforeOpen:()=>{selection={scope:reviewDraftScope(field),value:viewValue()}},onOpen:refreshResources,onSelect:async entry=>{
    // Recheck this exact native field in case screen state changed while popup was open.
    const current=orderPresetFields(field.ownerDocument).find(item=>item.field===field&&item.kind===kind);
    const intent=selection;selection=undefined;const valid=()=>!!intent?.scope&&field.isConnected&&reviewDraftScope(field)===intent.scope&&orderPresetEnabled(config(),kind);
    if(!current||!valid()||viewValue()!==intent.value)throw Error(words('unavailable'));
    if(kind==='orderReview'){
     const review=decodeClientReview(entry.resource.text);
     if(!review||!current.review||!await applyClientReviewPreset(current.review,review,valid))throw Error(words('unavailable'));
     if(!valid())throw Error(words('unavailable'));setSelectedReviewAiTagIds(current.review,review.localTagIds??[]);
    }else {
     if(entry.resource.text.trim()&&!fillNativeText(field,entry.resource.text))throw Error(words('unavailable'));
     if(!valid()||entry.resource.text.trim()&&field.value!==entry.resource.text)throw Error(words('unavailable'));
     if(point)setSelectedWritingPointIds(point,field,entry.resource.pointIds??[]);
    }
    selected=entry.id;picker.refresh();
   },
  });
  box.append(picker.root);
 const syncPicker=()=>{picker.root.hidden=!orderPresetEnabled(config(),kind);box.classList.toggle('gear-only',picker.root.hidden);if(picker.root.hidden)picker.close()};
 syncPicker();
  const settings=el('button','',box) as HTMLButtonElement;settings.type='button';settings.className='order-text-manage';
  settings.dataset.orderPresetManage=kind;setIcon(settings,'settings',orderPresetManagerLabel(kind));settings.onclick=()=>manage(kind,settings);
  let pending=0;const render=()=>{if(!pending)pending=requestAnimationFrame(()=>{pending=0;picker.refresh()})};
  const events=kind==='orderReview'?area:field;
  if(point)reviewAiTagSelection.addEventListener('change',render);
  events.addEventListener('input',render);events.addEventListener('change',render);events.addEventListener('click',render);
  const observer=new MutationObserver(render);observer.observe(field,{subtree:true,childList:true,characterData:true});
  anchor.dataset.nyaOrderTextAnchor=kind;heading.after(view.host);theme(view.host,config());
  return {surface,refresh(){theme(view.host,config());syncPicker();picker.refresh()},dispose(){observer.disconnect();cancelAnimationFrame(pending);reviewAiTagSelection.removeEventListener('change',render);events.removeEventListener('input',render);events.removeEventListener('change',render);events.removeEventListener('click',render);picker.close();view.host.remove();delete anchor.dataset.nyaOrderTextAnchor}};
 }
 function sync(){
  aiTags.sync();
  const language=signature(),rebuild=language!==lastLanguage;lastLanguage=language;
  const wanted=new Map(orderPresetFields(document).filter(match=>available(match.kind)).map(match=>[match.field,match]));
  for(const [field,entry] of active){
   const next=wanted.get(field);
   if(rebuild||!next||next.area!==entry.surface.area||next.heading!==entry.surface.heading){entry.dispose();active.delete(field)}
  }
  for(const [field,s] of wanted){
   const existing=active.get(field);if(existing)existing.refresh();else active.set(field,add(s));
  }
 }
 const schedule=()=>{if(!raf)raf=requestAnimationFrame(()=>{raf=0;sync()})};
 reviewAiTagSelection.addEventListener('change',schedule);
 const changes=(records:MutationRecord[])=>{
  if(records.some(r=>{
   const target=r.target instanceof Element?r.target:r.target.parentElement;
   if(target?.closest('[data-nya]'))return false;
   if(target?.closest(nativeArea))return r.type==='attributes'||[...r.addedNodes,...r.removedNodes].some(n=>n instanceof Element&&!n.matches('[data-nya]'));
   return [...r.addedNodes,...r.removedNodes].some(n=>n instanceof Element&&(n.matches(nativeArea)||n.querySelector(nativeArea)));
  }))schedule();
 };
 return {sync,changes,get active(){return active.size>0||aiTags.active},dispose(){aiTags.dispose();reviewAiTagSelection.removeEventListener('change',schedule);cancelAnimationFrame(raf);for(const entry of active.values())entry.dispose();active.clear();sheet.remove()}};
}

