import type {Config,Preset} from './core';
import {sameResourceValue,type ResourceChanges} from './resource-changes';
import {el,mount,theme} from './ui';
import {labelIcon,setIcon} from './icons';
import {attachWorkStyle} from './work-preset-editor';
import {renderWorkPreview} from './work-preset-picker';
import {workPickerCSS} from './work-preset-picker-style';
import {wp} from './work-preset-copy';
import {nativeUI} from './locale/ui-language';
import {changeOrderPreset,orderPresetEntries,orderPresetLabel,orderPresetTabs,orderPresetManagerLabel,orderPickerWords,orderPresetRoute,type OrderPresetManagerKind} from './order-text-presets';

import {blankClientReview,decodeClientReview,reviewSignature,type ClientReviewDraft} from './review-preset-state';
import {mountReviewChoices,reviewControlsCSS} from './review-preset-editor';

import {mountReviewAiTagChoices,reviewAiTagHelp,reviewAiTagsCSS} from './review-ai-tags';
import {isWritingPointResource,reviewAiTagIds,reviewAiTagMax,reviewAiTagResources,reviewAiTagText,validReviewAiTag,writingPointForPreset,writingPointKindForResource,type WritingPointKind} from './review-ai-tag-resource';

const css=`
.order-preset-manager{inline-size:100%;max-inline-size:none;container-type:inline-size}
.order-preset-manager .wp-top{grid-template-columns:auto minmax(0,1fr);gap:10px}
.order-preset-manager .wp-top h2{text-align:start}
.opm-tools{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:10px 16px;border-bottom:1px solid var(--wp-line)}
.opm-tabs{display:flex;align-items:center;flex-wrap:wrap;gap:5px}
.opm-tabs a{border-radius:999px;color:var(--wp-muted);text-decoration:none;padding:6px 11px;font-size:13px}
.opm-tabs a[aria-current=page],.opm-tabs a:hover{color:var(--wp-ink);background:var(--wp-picked)}
.wp .opm-create{border:0;border-radius:999px;padding:7px 14px;white-space:nowrap}
.wp .opm-create[hidden]{display:none}
.opm-body{display:grid;gap:8px;padding:14px 16px;box-sizing:border-box}
.opm-status{margin:0;min-width:0;color:var(--wp-muted);font-size:12px;overflow-wrap:anywhere;white-space:pre-wrap}
.opm-status:empty,.opm-list:empty,.opm-extra:empty{display:none}
.opm-list{display:grid;gap:10px}
.opm-card{display:grid;grid-template-columns:28px minmax(0,1fr);align-items:start;gap:9px;padding:12px;border:1px solid var(--wp-line);border-radius:15px;background:var(--wp-panel)}
.opm-card[data-drop=before]{box-shadow:0 -2px var(--nya-accent-fill,#a6f00f)}
.opm-card[data-drop=after]{box-shadow:0 2px var(--nya-accent-fill,#a6f00f)}
.opm-card .opm-content,.opm-card .work-picker{min-width:0;display:grid;gap:7px}
.opm-card .wpk-rich{font-size:14px;font-weight:550;line-height:1.5}
.opm-card .wpk-rich[data-clamp]{max-height:calc(1.5em * 5)}
.opm-card .wpk-rich p,.opm-card .wpk-note{margin:0;white-space:pre-wrap;overflow-wrap:anywhere}
.opm-card .wpk-note{display:block;margin-block-start:8px;font-size:12px;line-height:1.5}
.opm-actions{display:flex;align-items:center;flex-wrap:wrap;gap:5px;margin:0;padding:2px 0 0}
.order-preset-manager.wp button.opm-action{display:inline-flex;align-items:center;justify-content:center;min-height:28px;gap:5px;border:0;border-radius:8px;padding:4px 7px;background:none;box-shadow:none;color:var(--wp-muted);font:inherit}
.order-preset-manager.wp button.opm-action:hover,.order-preset-manager.wp button.opm-action:focus-visible{background:var(--wp-picked);color:var(--wp-ink)}
.wp .opm-action svg,.wp .opm-create svg{width:15px;height:15px;flex:none}
.wp .opm-grip{cursor:grab;align-self:start;width:28px}
.wp .opm-grip:active{cursor:grabbing}
.order-preset-manager.wp button.opm-delete{margin-inline-start:auto;color:var(--sf-error,#b44761)}
.opm-confirm{display:flex;align-items:center;flex-wrap:wrap;gap:6px;width:100%}
.opm-confirm span{margin-inline-end:auto}
.order-preset-manager.wp button.opm-confirm-delete{color:var(--sf-error,#b44761);font-weight:650}
.order-preset-editor{display:grid;min-width:0;gap:10px;margin:0}
.order-preset-editor h3{margin:0;font-size:14px}
.order-preset-editor textarea{display:block;width:100%;min-width:0;min-height:92px;max-height:270px;overflow:auto;resize:vertical;box-sizing:border-box}
.order-preset-editor .opm-tag-name textarea{min-height:38px;resize:none}
.order-preset-editor textarea[data-order-editor-note]{min-height:62px;max-height:170px}
.opm-editor-actions{justify-content:flex-end}
.opm-extra .opm-card{grid-template-columns:minmax(0,1fr)}
@container(max-width:500px){.order-preset-manager .wp-top{padding-inline:10px}.opm-tools{padding:8px 10px;align-items:start}.opm-tabs a{padding-inline:7px;font-size:12px}.wp .opm-create{padding-inline:8px}.opm-body{padding:9px 10px}.opm-card{padding:9px;grid-template-columns:23px minmax(0,1fr);gap:4px}.wp .opm-grip{width:23px;padding-inline:3px}}
`;

type Draft={key:string;base?:Preset;text:string;note:string;copyFrom?:string;review?:ClientReviewDraft;pointIds?:string[]};
type Card={item:Preset;row:HTMLElement;grip:HTMLButtonElement;content:HTMLElement;shown:'view'|'edit';confirm?:boolean;tagLibraryStamp?:string};
type Options={kind:OrderPresetManagerKind;config:()=>Config;save:(changes:ResourceChanges)=>Promise<void>;back:()=>void;backText:string;changes:EventTarget;onSize?:(height:number)=>void;inline?:boolean};
export function mountOrderPresetManager(parent:HTMLElement,{kind,config,save,back,backText,changes,onSize,inline=false}:Options){
 const view=mount(parent,'private');if(!inline)view.host.style.height='100%';view.host.dataset.nyaOrderPresetManager=kind;
 const shell=parent.closest('[data-settings-shell]')??(parent.getRootNode() as ShadowRoot).host;
 const settingsHost=shell instanceof HTMLElement&&shell.matches('[data-settings-shell]')?shell:undefined;
 const syncTheme=()=>{
  theme(view.host,config());
  if(settingsHost)view.host.toggleAttribute('data-dark',settingsHost.hasAttribute('data-dark'));
 };
 const hostThemeObserver=settingsHost&&new MutationObserver(syncTheme);
 if(settingsHost)hostThemeObserver?.observe(settingsHost,{attributes:true,attributeFilter:['data-dark']});
 syncTheme();attachWorkStyle(view.root);el('style',workPickerCSS+css+reviewControlsCSS+reviewAiTagsCSS,view.root);
 const frame=el('section','',view.root);frame.className='wp wp-dialog wp-settings-editor order-preset-manager';frame.dataset.orderPresetManager=kind;
 const structured=kind==='orderReview',tagLibrary=isWritingPointResource(kind),presetPoint=writingPointForPreset(kind),pointKind:WritingPointKind=presetPoint??writingPointKindForResource(kind)??'review',managerLabel=orderPresetManagerLabel(kind);
 if(inline){frame.classList.add('opm-inline');el('style','.order-preset-manager.opm-inline{display:block;height:auto;max-height:none;min-height:0;border:0;border-radius:0;background:transparent;box-shadow:none}.order-preset-manager.opm-inline .wp-scroll{overflow:visible;max-height:none}.order-preset-manager.opm-inline .opm-tools{justify-content:flex-end}.order-preset-manager.opm-inline .wp-top[hidden]{display:none}',view.root)}
 frame.setAttribute('aria-label',managerLabel);
 const heading=el('header','',frame);heading.className='wp-top';heading.hidden=inline;
 const button=(root:HTMLElement,label:string,action:()=>unknown,glyph?:string,onlyIcon=false)=>{
  const node=el('button',label,root) as HTMLButtonElement;node.type='button';node.onclick=()=>void action();
  if(glyph)onlyIcon?setIcon(node,glyph,label):labelIcon(node,glyph,label);return node;
 };
 const backButton=button(heading,backText,back,'back');backButton.classList.add('wp-action','wp-settings-back');
 el('h2',managerLabel,heading);
 const tool=el('div','',frame);tool.className='opm-tools';
 if(!inline){
 const tabs=el('nav','',tool);tabs.className='opm-tabs';tabs.setAttribute('aria-label',managerLabel);
 for(const type of orderPresetTabs(kind)){const link=el('a',orderPresetLabel(type),tabs);link.href='#'+orderPresetRoute(type);if(type===kind)link.setAttribute('aria-current','page')}
 }
 const create=button(tool,tagLibrary?reviewAiTagHelp('add'):orderPresetLabel('new'),()=>begin({key:'new',text:'',note:'',review:structured?blankClientReview():undefined}),'add');create.className='wp-action wp-primary opm-create';create.dataset.orderPresetNew='';
 const scroll=el('div','',frame);scroll.className='wp-scroll';
 const body=el('div','',scroll);body.className='opm-body';
 if(tagLibrary)el('p',reviewAiTagHelp('manageHelp')+(pointKind==='review'?' '+reviewAiTagHelp('nativeNote'):''),body).className='opm-status';
 const report=el('p','',body);report.className='opm-status';report.setAttribute('role','status');
 const extra=el('div','',body);extra.className='opm-extra';
 const list=el('div','',body);list.className='opm-list';list.setAttribute('role','list');
 const empty=el('p',tagLibrary?reviewAiTagHelp('empty'):wp('empty'),body);empty.className='opm-status';empty.hidden=true;
 const cards=new Map<string,Card>(),parked=new Map<string,Draft>();
 let active:Draft|undefined,editor:{key:string;form:HTMLElement;text:HTMLTextAreaElement;note:HTMLTextAreaElement;save:HTMLButtonElement;report:HTMLElement;choices:HTMLInputElement[];localTags?:ReturnType<typeof mountReviewAiTagChoices>}|undefined;
 let busy=false,grabbing='',size=0,lastWidth=0,raf=0;
 const reviewText=(d:Draft)=>d.review?reviewSignature({...d.review,reviewText:d.text}):undefined;
 const isDirty=(d:Draft)=>{
  if(!d.review){const changedPoints=reviewAiTagIds(d.pointIds).join('\0')!==reviewAiTagIds(d.base?.pointIds).join('\0');return changedPoints||(d.base?d.text!==d.base.text||d.note!==d.base.note:d.text.trim()!==''||d.note!=='')}
  if(d.base)return reviewText(d)!==reviewSignature(decodeClientReview(d.base.text))||d.note!==d.base.note;
  return d.review.wouldRecommend!==null||d.review.notables.length>0||d.review.difficulties.length>0||d.review.isAnonymous||!!d.review.localTagIds?.length||d.text!==''||d.note!=='';
 };
 const canSave=(d:Draft)=>d.review?!!reviewText(d):tagLibrary?!!validReviewAiTag(d.text,config().presets,d.base?.id,pointKind):!!d.text.trim()||!!presetPoint&&reviewAiTagResources(config().presets,pointKind).some(p=>d.pointIds?.includes(p.id));
 const dirty=()=>!!active&&isDirty(active)||[...parked.values()].some(isDirty);
 const entries=()=>orderPresetEntries(config().presets,kind);
 const textKeys=(item:Preset)=>{
  const review=structured?decodeClientReview(item.text):undefined;
  return {text:review?.reviewText??item.text,note:item.note,review,pointIds:reviewAiTagIds(item.pointIds)};
 };
 const tell=(value:string)=>{if(report.textContent!==value)report.textContent=value};
 function measure(){
  raf=0;if(!frame.getClientRects().length)return;
  const width=body.getBoundingClientRect().width;
  if(width!==lastWidth){lastWidth=width;for(const node of frame.querySelectorAll('.wpk-rich'))node.dispatchEvent(new Event('wpk-layout'))}
  const height=heading.offsetHeight+tool.offsetHeight+body.scrollHeight;
  if(height>0&&height!==size){size=height;onSize?.(height)}
 }
 const requestMeasure=()=>{if(!raf)raf=requestAnimationFrame(measure)};
 const observer=new ResizeObserver(requestMeasure);for(const node of [heading,tool,body])observer.observe(node);
 function begin(initial:Draft){
  if(busy)return;
  if(active?.key===initial.key){editor?.text.focus({preventScroll:true});return}
  if(active&&isDirty(active))parked.set(active.key,active);
  active=parked.get(initial.key)??initial;parked.delete(initial.key);
  render();
  editor?.text.focus({preventScroll:true});
  editor?.form.scrollIntoView({block:'nearest'});
 }
 function finish(){
  if(!active)return;
  const target=active.base?.id??active.copyFrom;
  active=undefined;editor=undefined;render();
  const card=target?cards.get(target):undefined;
  (card?.content.querySelector<HTMLElement>('[data-wpk-action=edit]')??create).focus({preventScroll:true});
 }
 function pair(action:(...params:any[])=>unknown){return (...params:any[])=>Promise.resolve().then(()=>action(...params)).catch(error=>tell(error.message))}
 async function perform(change:ResourceChanges){
  if(busy)return false;
  busy=true;patchControls();tell('');
  try{await save(change);return true}finally{busy=false;patchControls()}
 }
 function buildChange(draft:Draft):ResourceChanges['items'][number]{
  if(!canSave(draft))throw Error(tagLibrary?reviewAiTagHelp('invalid'):orderPresetLabel(draft.review?'missingReviewChoice':'blank'));
  const id=draft.base?.id??crypto.randomUUID();
  return {id,before:draft.base,after:{...draft.base,id,kind,name:draft.base?.name??'',text:reviewText(draft)??(tagLibrary?reviewAiTagText(draft.text):draft.text),note:tagLibrary?'':draft.note,...(presetPoint&&!draft.review?{pointIds:reviewAiTagIds(draft.pointIds)}:{})}};
 }
 async function commit(all=false){
  if(busy)return;
  const local=active&&isDirty(active)?active:undefined;
  const drafts=all?[...parked.values()].filter(isDirty):[];
  if(local)drafts.push(local);
  if(!drafts.length)return;
  if(await perform({items:drafts.map(buildChange)})){
   if(all)parked.clear();
   if(local)finish();
   tell(tagLibrary?reviewAiTagHelp('saved'):orderPresetLabel('saved'));requestMeasure();
  }
 }
 const attachLocal=()=>void commit().catch(error=>{if(editor)editor.report.textContent=error.message;else tell(error.message);requestMeasure()});
 function patchControls(){
  create.disabled=busy;
  if(presetPoint||tagLibrary)create.hidden=!!active;
  if(!editor||!active)return;
  editor.save.disabled=busy||!canSave(active)||!isDirty(active);
  for(const input of editor.choices)input.disabled=busy;
  editor.text.readOnly=editor.note.readOnly=busy;
 }
 function editForm(d:Draft){
  if(editor?.key===d.key)return editor.form;
  const form=el('form') as HTMLFormElement;form.className='order-preset-editor';
  el('h3',tagLibrary?reviewAiTagHelp(d.base?'edit':'add'):d.base?orderPresetLabel('edit'):d.copyFrom?orderPresetLabel('copy'):orderPresetLabel('new'),form);
  const field=(name:string,value:string,selector:string)=>{
   const label=el('label','',form);label.className='wp-field';el('span',name,label);
   const input=el('textarea','',label) as HTMLTextAreaElement;input.value=value;input.setAttribute(selector,'');return input;
  };
  const toggleAnonymous=d.review&&mountReviewChoices(form,d.review,()=>{patchControls();requestMeasure()});
  const localTags=presetPoint&&mountReviewAiTagChoices(form,{kind:pointKind,items:()=>config().presets,ids:()=>d.review?.localTagIds??d.pointIds??[],change:ids=>{if(d.review)d.review.localTagIds=ids;else d.pointIds=ids;patchControls();requestMeasure()},help:reviewAiTagHelp('presetHelp')});
  const text=field(d.review?nativeUI('feedback.elaborate'):tagLibrary?reviewAiTagHelp('name'):orderPresetLabel('body'),d.text,'data-order-editor-text');
  if(tagLibrary){text.rows=1;text.maxLength=reviewAiTagMax;text.parentElement?.classList.add('opm-tag-name');text.placeholder=reviewAiTagHelp('placeholder')}
  if(d.review){text.parentElement?.classList.add('opm-review-body');text.placeholder=nativeUI('feedback.semiReviewPlaceholder')}
  const choices=toggleAnonymous?.()??[];
  const note=field(orderPresetLabel('note'),d.note,'data-order-editor-note');
  if(tagLibrary){note.parentElement?.setAttribute('hidden','');note.parentElement?.style.setProperty('display','none')}
  if(kind==='orderReview'||kind==='orderPrivateNote')note.parentElement?.classList.add('opm-resource-note');
  const status=el('p','',form);status.className='opm-status';status.setAttribute('role','status');
  const actions=el('div','',form);actions.className='opm-actions opm-editor-actions';
  const cancel=button(actions,wp('cancel'),()=>{if(!busy)finish()});cancel.className='opm-action';cancel.dataset.orderPresetCancel='';
  const apply=button(actions,orderPresetLabel('save'),attachLocal,'copyConfirmed');apply.className='wp-action wp-primary';apply.dataset.orderPresetSave='';
  form.onsubmit=event=>{event.preventDefault();if(!apply.disabled)attachLocal()};
  const grow=(input:HTMLTextAreaElement)=>{
   input.style.height='auto';input.style.height=input.scrollHeight+2+'px';
  };
  const revise=()=>{
   if(active?.key!==d.key)return;
   d.text=text.value;d.note=note.value;status.textContent='';patchControls();requestMeasure();
  };
  for(const input of [text,note])input.addEventListener('input',()=>{grow(input);revise()});
  requestAnimationFrame(()=>{if(form.isConnected){grow(text);grow(note);requestMeasure()}});
  editor={key:d.key,form,text,note,save:apply,report:status,choices,localTags};patchControls();
  return form;
 }
 const reorder=pair(async(source:string,target:string,after:boolean)=>{
  const change=changeOrderPreset(config().presets,kind,source,target,after);
  if(change&&await perform(change)){render();cards.get(source)?.grip.focus({preventScroll:true})}
 });
 function clearDrop(){for(const {row} of cards.values())delete row.dataset.drop}
 function makeCard(item:Preset):Card{
  const row=el('article');row.className='opm-card';row.dataset.entryId=item.id;row.setAttribute('role','listitem');
  const grip=button(row,wp('sort'),()=>{},'drag',true);grip.className='opm-action opm-grip';grip.dataset.wpkAction='drag';grip.draggable=true;
  const content=el('div','',row);content.className='opm-content';
  const card:Card={item,row,grip,content,shown:'view'};
  grip.onkeydown=event=>{
   if(!['ArrowUp','ArrowDown'].includes(event.key)||busy)return;
   event.preventDefault();const peers=entries(),at=peers.findIndex(entry=>entry.id===item.id),step=event.key==='ArrowUp'?-1:1;
   if(peers[at+step])void reorder(item.id,peers[at+step].id,step>0);
  };
  grip.ondragstart=event=>{if(busy){event.preventDefault();return}grabbing=item.id;event.dataTransfer?.setData('text/plain','');if(event.dataTransfer)event.dataTransfer.effectAllowed='move'};
  grip.ondragend=()=>{grabbing='';clearDrop()};
  row.ondragover=event=>{
   if(!grabbing||grabbing===item.id||busy)return;
   event.preventDefault();clearDrop();row.dataset.drop=event.clientY>row.getBoundingClientRect().top+row.clientHeight/2?'after':'before';
  };
  row.ondrop=event=>{
   if(!grabbing||grabbing===item.id||busy)return;
   event.preventDefault();const moved=grabbing,after=row.dataset.drop==='after';grabbing='';clearDrop();void reorder(moved,item.id,after);
  };
  cardView(card);return card;
 }
 const tagLibraryStamp=()=>presetPoint?JSON.stringify(reviewAiTagResources(config().presets,pointKind).map(({id,text})=>[id,text])):undefined;
 function cardView(card:Card){
  const {content,row}=card;
  content.replaceChildren();card.shown='view';card.tagLibraryStamp=tagLibraryStamp();delete row.dataset.editing;
  const resource=card.item,entry=orderPresetEntries(presetPoint?[resource,...reviewAiTagResources(config().presets,pointKind)]:[resource],kind)[0];
  const visual=el('div','',content);visual.className='work-picker';
  renderWorkPreview(visual,entry,{plainText:true,t:orderPickerWords(kind)});
  const actions=el('footer','',content);actions.className='opm-actions';
  const action=(id:string,label:string,glyph:string,fn:()=>unknown,onlyIcon=false)=>{
   const node=button(actions,label,fn,glyph,onlyIcon);node.dataset.wpkAction=id;node.className='opm-action';return node;
  };
  if(card.confirm){
   const confirm=el('div','',actions);confirm.className='opm-confirm';
   el('span',wp('confirmDelete'),confirm);
   const cancel=button(confirm,wp('cancel'),()=>{card.confirm=false;cardView(card);content.querySelector<HTMLElement>('[data-wpk-action=delete]')?.focus()});cancel.className='opm-action';
   const del=button(confirm,wp('delete'),pair(async()=>{
    if(await perform({items:[{id:resource.id,before:resource}]})){parked.delete(resource.id);render();create.focus({preventScroll:true})}
   }), 'delete');del.className='opm-action opm-confirm-delete';del.dataset.wpkAction='confirm-delete';
  }else{
   action('edit',tagLibrary?reviewAiTagHelp('edit'):orderPresetLabel('edit'),'edit',()=>begin({key:resource.id,base:structuredClone(resource),...textKeys(resource)}));
   if(!tagLibrary)action('copy',orderPresetLabel('copy'),'copy',()=>begin({key:'copy:'+resource.id,copyFrom:resource.id,...textKeys(resource)}));
   const remove=action('delete',wp('delete'),'delete',()=>{if(!busy){card.confirm=true;cardView(card);content.querySelector<HTMLElement>('[data-wpk-action=confirm-delete]')?.focus()}},true);
   remove.classList.add('opm-delete');
  }
  requestMeasure();
 }
 function render(){
  editor?.localTags?.refresh();
  const stamp=tagLibraryStamp();const items=entries();const ids=new Set(items.map(x=>x.id));
  for(const [id,card] of cards)if(!ids.has(id)&&active?.base?.id!==id){card.row.remove();cards.delete(id)}
  // A concurrently deleted existing row stays in place as an editable draft until the user decides what to do.
  if(active?.base&&!ids.has(active.base.id))items.push(orderPresetEntries([active.base],kind)[0]);
  let position:ChildNode|null=list.firstChild;
  for(const {id,resource} of items){
   let card=cards.get(id);if(!card){card=makeCard(resource);cards.set(id,card)}
   const changed=!sameResourceValue(card.item,resource);
   card.item=resource;
   if(active?.base?.id===id){
    const form=editForm(active);card.shown='edit';card.row.dataset.editing='';
    if(form.parentElement!==card.content)card.content.replaceChildren(form);
   }else if(card.shown==='edit'||changed||card.tagLibraryStamp!==stamp)cardView(card);
   if(card.row!==position)list.insertBefore(card.row,position);
   position=card.row.nextSibling;
  }
  if(active&&!active.base){
   const form=editForm(active),host=extra.firstElementChild??el('div','',extra);host.className='opm-card';
   if(form.parentElement!==host)host.replaceChildren(form);
  }else if(extra.firstChild)extra.replaceChildren();
  empty.hidden=items.length>0||!!active;
  patchControls();requestMeasure();
 }
 const refresh=()=>{syncTheme();render()};
 changes.addEventListener('change',refresh);
 render();
 return {dirty,save:()=>commit(true),dispose:()=>{observer.disconnect();hostThemeObserver?.disconnect();cancelAnimationFrame(raf);changes.removeEventListener('change',refresh)},measure:()=>{size=0;requestMeasure()},setBackText:(caption:string)=>{if(backButton.getAttribute('aria-label')!==caption)labelIcon(backButton,'back',caption)}};
}
