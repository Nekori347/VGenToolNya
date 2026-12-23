import type {Config,Preset} from './core';
import {theme,el,mount} from './ui';
import {ui} from './locale/ui-language';
import {findClientReviewForms,type ClientReviewForm} from './native-review-form';
import {draftScopeKey,reviewDraftScope} from './review-ai-identity';
import {writingPointResource,type WritingPointKind,reviewAiTagMax,reviewAiTagIds,reviewAiTagText,reviewAiTagResources,resolveReviewAiTags,validReviewAiTag} from './review-ai-tag-resource';
import type {ResourceChanges} from './resource-changes';

const words=(key:string)=>ui('reviewAiTags.'+key);
const initial=()=>({ids:[] as string[]});
const byOrder=new Map<string,ReturnType<typeof initial>>();
const listeners=new Set<()=>void>();
const pointRefreshers=new Set<()=>void>();
export const reviewAiTagSelection=new EventTarget();
const visible=new Set<WritingPointKind>();
let resources:()=>Preset[]=()=>[];
let saveResource:(change:ResourceChanges)=>Promise<void>=async()=>{throw Error('Writing points resource is unavailable')};
function state(kind:WritingPointKind,field:HTMLTextAreaElement){
 const order=reviewDraftScope(field);
 const partition=draftScopeKey(order);
 if(partition){
  const key=kind+':'+partition,old=byOrder.get(key);if(old)return old;
  const next=initial();byOrder.set(key,next);if(byOrder.size>300)byOrder.delete(byOrder.keys().next().value!);return next;
 }
 return initial(); // Unknown identity must never retain or later replay an order's choices.
}
export const writingPointsVisible=(kind:WritingPointKind)=>visible.has(kind);
export function setWritingPointsVisible(kind:WritingPointKind,value:boolean){
 if(value===visible.has(kind))return;
 if(value)visible.add(kind);else visible.delete(kind);
 reviewAiTagSelection.dispatchEvent(new Event('change'));
 for(const fn of listeners)fn();
}
export function selectedWritingPointIds(kind:WritingPointKind,field:HTMLTextAreaElement){return reviewAiTagIds(state(kind,field).ids)}
export function selectedWritingPoints(kind:WritingPointKind,field:HTMLTextAreaElement):string[]{
 return visible.has(kind)?resolveReviewAiTags(resources(),selectedWritingPointIds(kind,field),kind):[];
}
export function setSelectedWritingPointIds(kind:WritingPointKind,field:HTMLTextAreaElement,ids:readonly string[]){
 if(!reviewDraftScope(field))return;
 const value=state(kind,field),next=reviewAiTagIds(ids);
 if(value.ids.join('\0')===next.join('\0'))return;
 value.ids=next;reviewAiTagSelection.dispatchEvent(new Event('change'));for(const refresh of pointRefreshers)refresh();
 for(const fn of listeners)fn();
}
// dev.68 wrappers retained while runtime updates independently.
export const setReviewAiTagsVisible=(value:boolean)=>setWritingPointsVisible('review',value);
export const selectedReviewAiTagIds=(form:ClientReviewForm)=>selectedWritingPointIds('review',form.reviewText);
export const selectedReviewAiTags=(form:ClientReviewForm)=>selectedWritingPoints('review',form.reviewText);
export const setSelectedReviewAiTagIds=(form:ClientReviewForm,ids:readonly string[])=>setSelectedWritingPointIds('review',form.reviewText,ids);

export const reviewAiTagsCSS=`
.nya-ai-tags{box-sizing:border-box;min-width:0;display:grid;gap:7px;margin:4px 0 13px;padding:11px 0 0;border-top:1px solid color-mix(in srgb,currentColor 14%,transparent)}
.nya-ai-tags .nya-ai-tag-heading{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:5px 10px;min-width:0}
.nya-ai-tags .nya-ai-tag-compose>p{flex:0 0 100%}
.nya-ai-tags .nya-ai-tag-compose button[data-primary]{background:var(--theme-SUCCESS-LIGHT,#d3f887);color:#0c090d;border-color:transparent;font-weight:650}
.nya-ai-tags h3,.nya-ai-tags p{margin:0}
.nya-ai-tags h3{font-size:14px;font-weight:650;line-height:1.25}
.nya-ai-tags p{font-size:12px;line-height:1.45;color:color-mix(in srgb,currentColor 72%,transparent);overflow-wrap:anywhere}
.nya-ai-tags .nya-ai-tag-lane,.nya-ai-tags .nya-ai-tag-compose{display:flex;align-items:center;flex-wrap:wrap;gap:6px;min-width:0;margin:0}
.nya-ai-tags .nya-ai-tag-compose[hidden]{display:none}
.nya-ai-tags button.nya-ai-tag-choice,.nya-ai-tags button.nya-ai-tag-add{display:inline-flex;align-items:center;justify-content:center;box-sizing:border-box;min-height:28px;max-width:100%;padding:4px 10px;border:1px solid color-mix(in srgb,currentColor 27%,transparent);border-radius:999px;background:transparent;color:inherit;font:inherit;font-size:13px;line-height:1.3;overflow-wrap:anywhere;cursor:pointer}
.nya-ai-tags button.nya-ai-tag-choice[aria-pressed=true]{border-color:var(--theme-SUCCESS-DARKER,#6a9109);background:var(--theme-SUCCESS-LIGHT,#d3f887);color:#0c090d}
.nya-ai-tags button.nya-ai-tag-choice:hover:not([aria-pressed=true]),.nya-ai-tags button.nya-ai-tag-add:hover{background:color-mix(in srgb,currentColor 10%,transparent)}
.nya-ai-tags button:focus-visible{outline:2px solid currentColor;outline-offset:2px}
.nya-ai-tag-compose input{box-sizing:border-box;min-width:min(145px,100%);max-width:100%;flex:1 1 160px;background:color-mix(in srgb,currentColor 6%,transparent);color:inherit;border:1px solid color-mix(in srgb,currentColor 25%,transparent);border-radius:9px;padding:6px 9px;font:inherit}
.nya-ai-tags .nya-ai-tag-error{color:var(--theme-ERROR,#bf555f)}
`;
type Choices={items:()=>Preset[];ids:()=>string[];change:(ids:string[])=>void;help?:string;kind?:WritingPointKind;headingActions?:HTMLElement;quickAdd?:(value:string)=>Promise<void>};
export function mountReviewAiTagChoices(parent:HTMLElement,opts:Choices){
 const box=el('section','',parent) as HTMLElement;box.className='nya-ai-tags';box.dataset.nyaAiTagChoices='';
 const kind=opts.kind??'review';
 const heading=el('header','',box);heading.className='nya-ai-tag-heading';
 el('h3',words('title'),heading);if(opts.headingActions)heading.append(opts.headingActions);
 if(opts.help)el('p',opts.help,box);
 const lane=el('div','',box) as HTMLDivElement;lane.className='nya-ai-tag-lane';
 lane.setAttribute('role','group');lane.setAttribute('aria-label',words('title'));
 const status=el('p','',box) as HTMLElement;status.className='nya-ai-tag-error';status.setAttribute('role','status');status.hidden=true;
 const displayError=(value:string)=>{status.textContent=value;status.hidden=!value};
 const buttons=new Map<string,HTMLButtonElement>();
 const quick=opts.quickAdd;
 let add:HTMLButtonElement|undefined;
 if(quick){
  const compose=el('div','',box) as HTMLElement;compose.className='nya-ai-tag-compose';compose.hidden=true;
  el('p',words('addHelp')+(kind==='review'?' '+words('nativeNote'):''),compose);
  const input=el('input','',compose) as HTMLInputElement;input.type='text';input.maxLength=reviewAiTagMax;input.placeholder=words('placeholder');input.setAttribute('aria-label',words('name'));
  const make=(label:string,parent:HTMLElement)=>{const b=el('button',label,parent) as HTMLButtonElement;b.type='button';b.className='nya-ai-tag-add';return b};
  add=make('+ '+words('add'),lane);
  const save=make(words('save'),compose),cancel=make(words('cancel'),compose);save.dataset.primary='';
  const close=()=>{input.value='';compose.hidden=true;displayError('');add?.focus()};
  add.onclick=()=>{compose.hidden=!compose.hidden;displayError('');if(!compose.hidden)input.focus()};
  cancel.onclick=close;
  const submit=async()=>{
   if(save.disabled)return;
   const value=input.value;
   if(!validReviewAiTag(value,opts.items(),undefined,kind)){displayError(words('invalid'));input.focus();return}
   save.disabled=cancel.disabled=input.disabled=true;
   try{await quick(value);close()}catch{displayError(words('failed'))}
   finally{save.disabled=cancel.disabled=input.disabled=false;if(!compose.hidden)input.focus()}
  };
  save.onclick=()=>void submit();
  input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();e.stopPropagation();void submit()}};
 }
 function refresh(){
  const items=reviewAiTagResources(opts.items(),kind),selected=opts.ids(),ids=new Set(items.map(row=>row.id));
  for(const [id,b] of buttons)if(!ids.has(id)){b.remove();buttons.delete(id)}
  let cursor=lane.firstChild;
  for(const item of items){
   let b=buttons.get(item.id);
   if(!b){
    b=el('button','') as HTMLButtonElement;b.type='button';b.className='nya-ai-tag-choice';b.dataset.nyaAiTagId=item.id;
    b.onclick=()=>{const ids=opts.ids();opts.change(ids.includes(item.id)?ids.filter(id=>id!==item.id):[...ids,item.id]);refresh()};
    buttons.set(item.id,b);
   }
   const label=reviewAiTagText(item.text),pressed=String(selected.includes(item.id));
   if(b.textContent!==label)b.textContent=label;
   if(b.getAttribute('aria-pressed')!==pressed)b.setAttribute('aria-pressed',pressed);
   if(b!==cursor)lane.insertBefore(b,cursor);
   cursor=b.nextSibling;
  }
  if(add&&add.parentElement!==lane)lane.append(add);
  if(!add)lane.hidden=!items.length;
 }
 refresh();
 return {refresh,dispose:()=>box.remove()};
}
export function createWritingPointsView(kind:WritingPointKind,field:HTMLTextAreaElement,parent:HTMLElement,headingActions?:HTMLElement){
 const choices=mountReviewAiTagChoices(parent,{
  kind,headingActions,items:()=>resources(),ids:()=>selectedWritingPointIds(kind,field),
  change:ids=>setSelectedWritingPointIds(kind,field,ids),
  quickAdd:async value=>{
   const id=crypto.randomUUID(),text=reviewAiTagText(value),scope=reviewDraftScope(field);
   await saveResource({items:[{id,after:{id,kind:writingPointResource[kind],name:'',text,note:''}}]});
   if(scope&&field.isConnected&&scope===reviewDraftScope(field))setSelectedWritingPointIds(kind,field,[...selectedWritingPointIds(kind,field),id]);
  }
 });
 pointRefreshers.add(choices.refresh);
 return {host:parent,refresh:choices.refresh,dispose:()=>{pointRefreshers.delete(choices.refresh);choices.dispose()}};
}
type Mounted={host:HTMLElement;refresh:()=>void;dispose:()=>void;scope:string;container:HTMLElement};
export function createReviewAiTags(config:()=>Config,save:(change:ResourceChanges)=>Promise<void>){
 resources=()=>config().presets;saveResource=save;
 const active=new Map<HTMLTextAreaElement,Mounted>();
 function sync(){
  for(const refresh of pointRefreshers)refresh();
  const next=new Map<HTMLTextAreaElement,{form:ClientReviewForm;kind:WritingPointKind;anchor:Element;before:boolean;scope:string}>();
  for(const form of visible.has('review')||visible.has('private')?findClientReviewForms(document):[]){
   const reviewAnchor=form.reviewSection.querySelector(':scope > .tagsSection');
   if(visible.has('review')&&reviewAnchor)next.set(form.reviewText,{form,kind:'review',anchor:reviewAnchor,before:false,scope:reviewDraftScope(form.reviewText)});
   const privateAnchor=form.privateText.closest('.privateNote');
   if(visible.has('private')&&privateAnchor)next.set(form.privateText,{form,kind:'private',anchor:privateAnchor,before:true,scope:reviewDraftScope(form.privateText)});
  }
  for(const [field,m] of active){
   const item=next.get(field);
   if(!item||item.form.container!==m.container||item.scope!==m.scope||!m.host.isConnected){m.dispose();active.delete(field)}
  }
  for(const [field,{form,kind,anchor,before,scope}] of next){
   const live=active.get(field);
   if(live){live.refresh();continue}
   const view=mount(document.createDocumentFragment(),'private');
   view.host.dataset.nyaWritingPoints=kind;if(kind==='review')view.host.dataset.nyaReviewAiTags='';
   if(before)anchor.before(view.host);else anchor.after(view.host);
   theme(view.host,config());
   el('style',':host{color:var(--theme-BLACK,inherit);font:inherit;display:block;min-inline-size:0}'+reviewAiTagsCSS+(kind==='private'?'.nya-ai-tags{margin-bottom:6px;border-top:0;padding-top:0}':''),view.root);
   const box=el('div','',view.root) as HTMLElement,points=createWritingPointsView(kind,field,box);
   active.set(field,{host:view.host,container:form.container,scope,refresh:()=>{theme(view.host,config());points.refresh()},dispose:()=>{points.dispose();view.host.remove()}});
  }
 }
 listeners.add(sync);
 return {sync,get active(){return active.size>0},dispose(){listeners.delete(sync);for(const item of active.values())item.dispose();active.clear();byOrder.clear();resources=()=>[]}};
}
export const reviewAiTagHelp=words;
