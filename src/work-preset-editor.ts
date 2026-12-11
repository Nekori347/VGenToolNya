import {button,el,mount,theme} from './ui';
import {labelIcon,setIcon} from './icons';
import {nativeUI} from './locale/ui-language';
import {richPresetField} from './rich-preset-field';
import {createWorkPicker} from './work-preset-picker';
import {exportWorkPresetBackup} from './work-preset-backup';
import {makeGroupLibrary} from './work-preset-toolbar';
import {workPresetCSS} from './work-preset-style';
import {workName,wp} from './work-preset-copy';
import {gatedWarnings,checkedTags,discoveryFromKeys,enabledWorkFields,fieldProperty,json,matchedWork,normalizeSchema,normalizeWork,orderedWork,parseTagEntries,sameCharacter,serializeWork,storedTagRecords,tagKey,tagNames,tagRecords,updateWorkChild,validSearchTag,workEntries,workEntryNote,workFromPreset,workMatches,type PresetContext,type TagRecord,type WorkEntry,type WorkField,type WorkKind,type WorkValues} from './work-presets';
import {resourceChanges,type ResourceChanges} from './resource-changes';
import type {Config,Preset} from './core';

export type WorkUI={
 config:()=>Config;
 change:(changes:ResourceChanges)=>Promise<void>;
 context:(refresh?:boolean,catalog?:boolean)=>Promise<PresetContext>;
 importBackup:(text:string)=>Promise<{added:number;updated:number}>;
 expand:(key:string,value:boolean)=>Promise<void>;
 refreshResources?:()=>Promise<void>;
 cachedSchema?:()=>PresetContext['discoverySchema'];
 mountIn?:Document;
};
type FieldReader=()=>Record<string,unknown>;

export function workAction(parent:Node,icon:string,key:string,action:()=>unknown){
 const b=button(parent,'',action);b.className='wp-icon';setIcon(b,icon,wp(key));return b as HTMLButtonElement;
}
export function workMessage(element:HTMLElement,key='',error=false,values:Record<string,string|number>={}){
 element.textContent=key?wp(key,values):'';element.dataset.error=String(error);
}
export function workError(element:HTMLElement,error:unknown){
 const reason=String((error as Error)?.message??'');const label=wp(reason);
 workMessage(element,label===reason?'unavailable':reason,true);if(label===reason)element.title=reason;
}
export function workIconLabel(parent:Node,icon:string,key:string,action:()=>unknown){
 const b=button(parent,'',action);b.className='wp-action';labelIcon(b,icon,wp(key));return b as HTMLButtonElement;
}
function wrap(parent:Node,name:string,className='wp-field'){
 const e=el('label','',parent);e.className=className;
 el('span',name,e);return e as HTMLLabelElement;
}
function textField(parent:Node,title:string,value='',max?:number,multi=false){
 const label=wrap(parent,title),input=el(multi?'textarea':'input','',label) as HTMLInputElement|HTMLTextAreaElement;
 input.value=value;if(max)input.maxLength=max;return input;
}
function checkbox(parent:Node,text:string,checked:boolean,sw=false){
 const l=el('label','',parent);l.className=sw?'wp-label':'wp-include';
 const b=el('input','',l) as HTMLInputElement;b.type='checkbox';b.checked=checked;
 if(sw){b.setAttribute('role','switch');l.prepend(el('span',text));}
 else el('span',text,l);
 return b;
}
function select(parent:Node,title:string,wide=true){
 const node=el('select','',parent) as HTMLSelectElement;
 if(wide)node.className='wp-select-full';
 node.setAttribute('aria-label',title);return node;
}
function option(node:HTMLElement,value:string,text:string,disabled=false){
 const item=el('option',text,node) as HTMLOptionElement;item.value=value;item.disabled=disabled;return item;
}
export function attachWorkStyle(parent:Node){el('style',workPresetCSS,parent)}
export function workPortal(
 cfg:Config,label:string,onClose?:()=>void,doc=document,owner?:HTMLElement,
){
 const view=mount(doc.body,'private');theme(view.host,cfg);
 view.host.style.display='contents';view.host.dataset.nyaWorkPortal='';
 attachWorkStyle(view.root);
 const dialog=el('dialog','',view.root) as HTMLDialogElement;
 dialog.className='wp wp-dialog';dialog.setAttribute('aria-label',label);
 const focused=owner??(doc.activeElement instanceof HTMLElement?doc.activeElement:undefined);
 let opened=true;
 const close=()=>{if(!opened)return;opened=false;
  dialog.close();view.host.remove();onClose?.();if(focused?.isConnected)focused.focus({preventScroll:true});
 };
 dialog.addEventListener('cancel',event=>{event.preventDefault();close()});
 return {dialog,host:view.host,show:()=>dialog.showModal(),close};
}

function makeTagEditor(parent:HTMLElement,initial:TagRecord[],limit:()=>number|null,update:()=>void){
 let entries=storedTagRecords(initial);
 const row=el('div','',parent);row.className='wp-tag-input';
 const input=el('input','',row) as HTMLInputElement;input.placeholder=wp('tagInput');input.setAttribute('aria-label',wp('tagInput'));
 const message=el('small','',parent);message.className='wp-message';message.setAttribute('role','status');
 const header=el('div','',parent);header.className='wp-section-head wp-tag-current';
 el('strong',wp('currentTags'),header).className='wp-label';
 const meta=el('div','',header);meta.className='wp-commands';
 const count=el('small','',meta);count.className='wp-muted';
 const clear=button(meta,wp('clearCurrentTags'),()=>{entries=[];workMessage(message);render();update();input.focus()}) as HTMLButtonElement;
 clear.className='wp-tag-clear';
 const holder=el('div','',parent);
 function add(){
  const incoming=parseTagEntries(input.value);
  if(!incoming.length)return;
  if(incoming.some(item=>!validSearchTag(item.tag))){workMessage(message,'invalidTags',true);return}
  const prior=new Set(tagNames(entries));
  const updated=[...entries,...incoming.filter(t=>!prior.has(tagKey(t.tag)))],max=limit();
  if(max!==null&&tagNames(updated).length>max){workMessage(message,'limitTags',true);return}
  entries=updated;input.value='';workMessage(message);render();update();input.focus();
 }
 const enter=workAction(row,'enter','addTag',add);enter.classList.add('wp-tag-icon');
 input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();add()}};
 function syncCount(){
  const n=entries.length,max=limit();count.textContent=max===null?wp('tagCount',{count:n}):n+' / '+max;
  clear.disabled=!n;
 }
 function render(){
  syncCount();holder.replaceChildren();holder.hidden=!entries.length;
  for(const item of entries){
   const row=el('div','',holder);row.className='wp-tag-item';row.dataset.workTag=tagKey(item.tag);
   el('strong',item.tag,row).className='wp-tag-name';
   const middle=el('div','',row);middle.className='wp-tag-note';
   const note=el('input','',middle) as HTMLInputElement;
   note.placeholder=wp('tagNotePlaceholder');note.setAttribute('aria-label',wp('tagNote',{tag:item.tag}));note.value=item.note??'';note.readOnly=true;
   const confirm=workAction(middle,'copyConfirmed','confirmTagNote',()=>finish(true));
   confirm.classList.add('wp-tag-icon');confirm.hidden=true;
   let editing=false;
   function begin(){
    if(editing)return;
    editing=true;middle.dataset.editing='';note.readOnly=false;confirm.hidden=false;
   }
   function finish(apply:boolean){
    if(!editing)return;
    if(apply)item.note=note.value.trim()||undefined;
    if(note.getRootNode() instanceof ShadowRoot&&(note.getRootNode() as ShadowRoot).activeElement===confirm)note.focus({preventScroll:true});
    editing=false;delete middle.dataset.editing;confirm.hidden=true;note.readOnly=true;note.value=item.note??'';
    if(apply)update();
   }
   note.addEventListener('focus',begin);note.addEventListener('click',begin);
   confirm.onpointerdown=e=>e.preventDefault();
   middle.addEventListener('focusout',e=>{if(!middle.contains(e.relatedTarget as Node|null))finish(false)});
   note.onkeydown=e=>{
    if(e.isComposing)return;
    if(e.key==='Enter'||e.key==='Escape'){
     if(!editing&&e.key==='Escape')return;
     e.preventDefault();e.stopPropagation();if(editing)finish(e.key==='Enter');else begin();
    }
   };
   const remove=workAction(row,'close','removeTag',()=>{entries=entries.filter(t=>t!==item);render();update();input.focus()});
   remove.classList.add('wp-tag-icon');remove.title=wp('removeNamedTag',{tag:item.tag});remove.setAttribute('aria-label',remove.title);
  }
 }
 render();return {syncCount,read:()=>entries.map(item=>({...item})),replace:(tags:TagRecord[])=>{entries=storedTagRecords(tags);render()}};
}
function discoveryEditor(parent:HTMLElement,current:WorkValues,schema:PresetContext['discoverySchema'],remembered:Map<string,boolean>){
 const options=normalizeSchema(schema?.length?schema:current.discoverySchema);
 if(!options.length){
  const m=el('p',wp('noDiscovery'),parent);m.className='wp-message';
  return ()=>({discoveryValues:current.discoveryValues,discoverySchema:current.discoverySchema});
 }
 const picked=discoveryFromKeys(current.discoveryValues??{},options);
 const previous=Array.isArray(current.discoveryValues)?current.discoveryValues:[];
 const unknown=previous.filter(key=>!options.some(o=>o.variants.some(v=>key===o.optionID+'_'+v.variantID)));
 const unsourced=unknown.length>0;
 const changed=new Set<string>();
 if(unsourced){const m=el('small',wp('someDiscoveryMissing'),parent);m.className='wp-message'}
 for(const o of options){
  const frame=el('div','',parent);frame.className='wp-group';
  const group=el('details','',frame) as HTMLDetailsElement;group.dataset.workDiscoveryOption=o.optionID;group.open=remembered.get(o.optionID)??true;
  group.addEventListener('toggle',()=>{if(group.isConnected)remembered.set(o.optionID,group.open)});
  const label=o.slug?nativeUI('showcase.discovery.'+o.slug+'.heading'):o.label;
  el('summary',label.startsWith('showcase.discovery.')?o.label:label,group);
  const chips=el('div','',group);chips.className='wp-chips';
  const buttons=new Map<string,HTMLButtonElement>();
  const current=()=>Array.isArray(picked[o.optionID])?picked[o.optionID] as string[]:[picked[o.optionID]].filter(Boolean) as string[];
  const sync=()=>{const ids=current();for(const [id,b] of buttons)b.setAttribute('aria-pressed',String(ids.includes(id)))};
  for(const v of o.variants){
   const message=o.slug&&v.slug?nativeUI('showcase.discovery.'+o.slug+'.'+v.slug):v.label;
   const chip=button(chips,message.startsWith('showcase.discovery.')?v.label:message,()=>{
    const selected=current();changed.add(o.optionID);
    if(o.allowMultipleSelections)picked[o.optionID]=selected.includes(v.variantID)?selected.filter(id=>id!==v.variantID):[...selected,v.variantID];
    else picked[o.optionID]=selected.includes(v.variantID)?'':v.variantID;
    sync();
   });
   chip.className='wp-chip';buttons.set(v.variantID,chip);
  }
  sync();
 }
 return ()=>({discoveryValues:unsourced
  ?[...Object.entries(picked).flatMap(([id,values])=>[values].flat().filter(Boolean).map(v=>id+'_'+v)),
    ...unknown.filter(key=>!options.some(o=>changed.has(o.optionID)&&!o.allowMultipleSelections&&key.startsWith(o.optionID+'_')))]
  :picked,discoverySchema:options});
}

function serviceEditor(parent:HTMLElement,initial:WorkValues['linkedService'],ctx:PresetContext){
 const active=checkbox(parent,wp('linkService'),initial?.enabled??false,true);
 const input=select(parent,wp('chooseService'));let chosen=initial?.id??'';
 const missing=el('small','',parent);missing.className='wp-message';missing.setAttribute('role','status');
 const matches=()=>!initial?.account||initial.account===ctx.account||chosen!==initial.id;
 option(input,'',wp(ctx.services?'chooseService':'noAccountResources'));
 const serviceNames=new Map<string,number>();
 for(const item of ctx.services??[])serviceNames.set(item.label,(serviceNames.get(item.label)??0)+1);
 for(const item of ctx.services??[])option(input,item.id,(serviceNames.get(item.label)??0)>1?item.label+' · '+item.id.slice(-8):item.label);
 const previous=ctx.services?.find(r=>r.id===chosen);
 if(chosen&&(!previous||!matches())){
  const invalid=option(input,'__saved',wp(ctx.services?'unavailableService':'notChecked'),true);
  invalid.title=chosen;input.value='__saved';
 }else input.value=chosen;
 const update=()=>{
  input.hidden=!active.checked;missing.hidden=!active.checked;
  input.disabled=!ctx.services;
  workMessage(missing,!ctx.services?'resourcesHint':chosen&&(!matches()||!ctx.services.some(r=>r.id===chosen))?'invalidService':'',Boolean(chosen&&ctx.services&&!ctx.services.some(r=>r.id===chosen)));
 };
 active.onchange=update;input.onchange=()=>{chosen=input.value;update()};update();
 return ()=>({linkedService:{enabled:active.checked,id:active.checked?chosen:'',account:chosen===initial?.id?initial.account||ctx.account:ctx.account}});
}
function characterEditor(parent:HTMLElement,initial:WorkValues['characters'],ctx:PresetContext){
 const active=checkbox(parent,wp('tagCharacter'),initial?.enabled??false,true);
 const box=el('div','',parent);box.className='wp-field';
 const roster=el('div','',box);
 const line=el('div','',box);line.className='wp-linked-row';
 const chooser=select(line,wp('chooseCharacter'));
 let refs=structuredClone(initial?.refs??[]);
 const originalOwner=initial?.account;
 const referenceAvailable=(ref:typeof refs[number])=>ctx.characters?.find(item=>sameCharacter(ref,item))&&
  (!originalOwner||originalOwner===ctx.account||!initial?.refs.some(item=>sameCharacter(ref,item)));
 const key=(ref:typeof refs[number])=>JSON.stringify([ref.characterID,ref.characterConceptID]);
 const add=workAction(line,'add','addCharacter',()=>{
  const picked=ctx.characters?.find(c=>key(c)===chooser.value);
  if(picked&&!refs.some(x=>sameCharacter(x,picked)))refs.push({characterID:picked.characterID,characterConceptID:picked.characterConceptID});
  render();
 });
 const info=el('small','',box);info.className='wp-message';info.setAttribute('role','status');
 const render=()=>{
  box.hidden=!active.checked;roster.replaceChildren();chooser.replaceChildren();
  option(chooser,'',wp(ctx.characters?'chooseCharacter':'noAccountResources'));
  for(const item of ctx.characters??[])if(!refs.some(x=>sameCharacter(x,item)))option(chooser,key(item),item.label);
  chooser.disabled=!ctx.characters||chooser.options.length<2;
  add.disabled=!chooser.value;
  for(const ref of refs){
   const row=el('div','',roster);row.className='wp-linked-row';
   const match=referenceAvailable(ref)?ctx.characters?.find(item=>sameCharacter(ref,item)):null;
   const label=el('span',match?.label??wp(ctx.characters?'unavailableCharacter':'notChecked'),row);
   label.title=ref.characterConceptID;
   workAction(row,'close','removeCharacter',()=>{refs=refs.filter(x=>x!==ref);render()});
  }
  workMessage(info,!ctx.characters?'resourcesHint':refs.some(ref=>!referenceAvailable(ref))?'invalidCharacters':'',Boolean(ctx.characters&&refs.some(ref=>!referenceAvailable(ref))));
 };
 chooser.onchange=()=>{add.disabled=!chooser.value};active.onchange=render;render();
 return ()=>({characters:{enabled:active.checked,refs:active.checked?refs:[],account:refs.some(ref=>initial?.refs.some(x=>sameCharacter(x,ref)))?(originalOwner||ctx.account):ctx.account}});
}
function sensitivityEditor(parent:HTMLElement,initial:WorkValues['sensitive'],ctx:PresetContext){
 const active=checkbox(parent,wp('markSensitive'),initial?.enabled??false,true);
 const box=el('div','',parent);box.className='wp-field';
 const initialWarnings=structuredClone(initial?.warnings??{});
 const known=ctx.warningKeys?.length?ctx.warningKeys:['suggestive','sexual','violent','flashing','artisticNudity','revealing','other'];
 const keys=[...new Set([...known,...Object.keys(initialWarnings).filter(k=>k!=='otherLabel')])];
 const switches=keys.flatMap(key=>{
  const locked=gatedWarnings.some(flag=>flag===key)&&ctx.adultWarningsAllowed!==true;
  if(locked&&initialWarnings[key]!==true)return [];
  const b=checkbox(box,wp('warning.'+key),initialWarnings[key]===true);b.disabled=locked;return [[key,b] as const];
 });
 const other=textField(box,wp('otherReason'),initialWarnings.otherLabel??'',50);
 const update=()=>{box.hidden=!active.checked;other.parentElement.hidden=!switches.find(([key])=>key==='other')?.[1].checked};
 active.onchange=update;switches.find(([key])=>key==='other')?.[1].addEventListener('change',update);update();
 return ()=>({sensitive:{enabled:active.checked,warnings:active.checked?Object.fromEntries([...switches.map(([key,b])=>[key,b.checked]),['otherLabel',other.value]]):{...initialWarnings}}});
}
function visibleField(parent:HTMLElement,initial:WorkValues['visibility']){
 const box=select(parent,wp('visibility'));
 option(box,'public',wp('visibilityPublic'));option(box,'draft',wp('visibilityDraft'));
 box.value=initial??'public';return ()=>({visibility:box.value});
}

export function openWorkPresetEditor(deps:WorkUI,{
 kind,entry,seed={},after,opener,container,settingsView,
}:{
 kind:WorkKind;entry?:WorkEntry;seed?:WorkValues;after?:()=>void;opener?:HTMLElement;container?:HTMLElement;settingsView?:{back:()=>void;label:string};
}){
 const cfg=deps.config(),doc=deps.mountIn??document,title=wp('workspace');
 const p=container?(()=>{
  const view=mount(container,'private');theme(view.host,cfg);attachWorkStyle(view.root);
  if(settingsView)view.host.style.height='100%';
  const dialog=el('section','',view.root) as HTMLElement;dialog.className='wp wp-dialog '+(settingsView?'wp-settings-editor':'wp-inline-editor');dialog.setAttribute('aria-label',title);
  return {dialog,host:view.host,show(){},close(){view.host.remove();after?.()}};
 })():workPortal(cfg,title,after,doc,opener);
 const titlebar=el('header','',p.dialog);titlebar.className='wp-top';
 const back=workAction(titlebar,'back','back',()=>{if(resume)restore();else if(settingsView)settingsView.back();else p.close()});
 if(container&&!settingsView)back.hidden=true;
 const topResource=el('div','',titlebar) as HTMLElement;topResource.className='wp-top-resource';
 el('h2',title,titlebar);
 const actions=el('div','',titlebar);actions.className='wp-top-actions';
 const pickerInput=el('input','',actions) as HTMLInputElement;pickerInput.type='file';pickerInput.accept='.json,application/json';pickerInput.hidden=true;
 const result=el('small','',p.dialog);result.className='wp-message wp-editor-message';result.setAttribute('role','status');
 const scroll=el('div','',p.dialog);scroll.className='wp-scroll';
 const grid=el('div','',scroll) as HTMLDivElement;grid.className='wp-grid';
 const fieldsMounted=new Map<string,HTMLElement>();
 const readers=new Map<string,FieldReader>(),includes=new Map<string,HTMLInputElement>(),disclosures=new Map<string,boolean>();
 const pickers=new Map<WorkKind,ReturnType<typeof createWorkPicker>>();
 let currentMode=kind,editing=entry,source=structuredClone(entry?.value??seed),originalNote=entry?(entry.kind==='tags'?entry.resource.note:workEntryNote(entry)):'';
 let groupName=entry?.kind==='tags'?entry.resource.name:'';
 let previewValue:WorkValues=source;
 let leftView:HTMLElement|null=null,rightView:HTMLElement|null=null;
 let note:HTMLTextAreaElement|HTMLInputElement,preview:HTMLElement|null=null,group:ReturnType<typeof makeGroupLibrary>|undefined,tagEditor:ReturnType<typeof makeTagEditor>|undefined;
 let busy=false,queued=false;
 let resume:{value:WorkValues;entry?:WorkEntry;note:string;scroll:number}|undefined;
 const schemaOf=(value:WorkValues)=>value.discoverySchema?.length?value.discoverySchema:value.inactive?.discoverySchema;
 const fromImport=()=>deps.config().presets.map(item=>schemaOf(workFromPreset(item))).find(schema=>schema?.length);
 let ctx:PresetContext={discoverySchema:normalizeSchema(deps.cachedSchema?.()?.length?deps.cachedSchema():schemaOf(source)?.length?schemaOf(source):fromImport())};
 const enabled=(key:string)=>includes.get(key)?.checked!==false;
 const collect=()=>{
  const value:WorkValues=currentMode==='global'?structuredClone(source):{};
  for(const [key,read]of readers){
   const keys=key==='discoveryValues'?[key,'discoverySchema']:[key];
   for(const name of keys){Reflect.deleteProperty(value,name);if(value.inactive)Reflect.deleteProperty(value.inactive,name)}
   const target=enabled(key)?value:(value.inactive??={});
   Object.assign(target,read());
  }
  return normalizeWork(value);
 };
 const refresh=()=>{
  if(!p.dialog.isConnected)return;
  theme(p.host,deps.config());
  const value=previewValue=collect();
  for(const picker of pickers.values())picker.refresh();
  if(preview){
   const title=(value.title??value.inactive?.title)?.trim();
   preview.textContent=title||wp('untitledWork');preview.toggleAttribute('data-placeholder',!title);
  }
  tagEditor?.syncCount();group?.render();group?.sync(tagNames(tagEditor?.read()),currentMode==='global'?ctx.tagLimit??20:null);
 };
 const schedule=()=>{if(!queued)queueMicrotask(()=>{queued=false;refresh()});queued=true};
 const resourceNote=(entry:WorkEntry)=>entry.kind==='tags'?entry.resource.note:workEntryNote(entry);
 const switchDraft=(entry?:WorkEntry,raw:WorkValues={},comment='',name='')=>{
  editing=entry;source=structuredClone(entry?.value??raw);originalNote=entry?resourceNote(entry):comment;
  groupName=currentMode==='tags'?entry?.resource.name??name:'';
  render();
 };
 function restore(){
  if(!resume)return;
  const saved=resume;resume=undefined;currentMode='global';
  groupName='';
  // Keep the draft snapshot. An explicitly saved child update to this same
  // global is merged before restoring, rather than clobbered on next Save.
  editing=saved.entry;source=saved.value;originalNote=saved.note;render();scroll.scrollTop=saved.scroll;
 }
 function enterField(field:WorkField,entry?:WorkEntry,copy?:WorkEntry){
  if(currentMode==='global')resume={value:collect(),entry:editing,note:note?.value??'',scroll:scroll.scrollTop};
  currentMode=field;
  switchDraft(entry,copy?.value,copy?resourceNote(copy):'',copy?.resource.name);
 }
 function replaceField(field:WorkField,target:WorkEntry){
  const key=fieldProperty[field];if(!enabled(key))return;const value=collect();
  Object.assign(value,structuredClone(target.value));
  if(field==='discovery')value.discoverySchema=structuredClone(target.value.discoverySchema??[]);
  // Copy the selected business field, apart from its standalone resource note.
  source=value;originalNote=note.value;
  const position=scroll.scrollTop;
  render();scroll.scrollTop=position;
  grid.querySelector<HTMLElement>('[data-preset-field="'+key+'"] .wpk-trigger')?.focus({preventScroll:true});
 }
 const onFailure=(error:unknown)=>workError(result,error);
 async function remove(target:WorkEntry){
  if(busy)return;
  busy=true;
  try{
   if(target.child&&target.kind!=='global'){
    const v=workFromPreset(target.resource);
    delete v[fieldProperty[target.kind]];
    if(target.kind==='discovery')delete v.discoverySchema;
    if(v.fieldNotes)delete v.fieldNotes[target.kind];
    const saved={...target.resource,...serializeWork('global',v,target.resource)};
    const affected=currentMode==='global'&&editing?.resource.id===target.resource.id&&workMatches(target.value,collect());
    await deps.change(resourceChanges([target.resource],[saved]));
    if(editing?.resource.id===target.resource.id&&editing.child===false){
     editing={...editing,resource:saved};
     if(affected){
      source=collect();delete source[fieldProperty[target.kind]];
      if(target.kind==='discovery')delete source.discoverySchema;
      if(source.fieldNotes)delete source.fieldNotes[target.kind];
      originalNote=note.value;render();
     }
    }
    else if(editing?.id===target.id)editing=undefined;
   }else {
    await deps.change(resourceChanges([target.resource],[]));
    if(editing?.resource.id===target.resource.id)editing=undefined;
   }
   refresh();workMessage(result,'deleted');
  }catch(error){onFailure(error)}finally{busy=false}
 }
 async function move(target:WorkEntry,dest:WorkEntry,after:boolean){
  if(busy||target.child!==dest.child||target.kind!==dest.kind)return;
  const items=deps.config().presets,scope=target.child?'global':target.kind;
  const next=orderedWork(items,scope,target.resource.id,dest.resource.id,after);
  if(items===next)return;
  busy=true;
  try{
   await deps.change(resourceChanges(items.filter(p=>p.kind===scope),next.filter(p=>p.kind===scope)));
   refresh();
  }catch(error){onFailure(error)}finally{busy=false}
 }
 function installPicker(target:HTMLElement,field:WorkKind){
  function openMode(entry?:WorkEntry,copy?:WorkEntry){
   if(field===currentMode)switchDraft(entry,copy?.value,copy?resourceNote(copy):'',copy?.resource.name);
   else enterField(field as WorkField,entry,copy);
  }
  const copying=currentMode==='global'&&field!=='global';
  const rows=()=>workEntries(deps.config().presets,field).filter(row=>!copying||!row.child);
  const picker=createWorkPicker({kind:field,list:rows,selected:()=>{
   const current=previewValue,entries=rows();
   return matchedWork(field==='global'?entries.filter(row=>enabledWorkFields(row.value).join('|')===enabledWorkFields(current).join('|')):entries,current);
  },placeholder:copying?()=>wp('chooseStandalone'):field==='global'?()=>wp('chooseGlobalPreset'):undefined,
   schema:()=>ctx.discoverySchema,context:()=>ctx,note:resourceNote,onOpen:deps.refreshResources,
   onSelect:entry=>field===currentMode?openMode(entry):replaceField(field as WorkField,entry),
   onNew:()=>openMode(),onEdit:entry=>openMode(entry),onCopy:entry=>openMode(undefined,entry),onDelete:remove,
   onReorder:move,onMove:(entry,delta)=>{
    const siblings=rows().filter(row=>row.child===entry.child),index=siblings.findIndex(row=>row.id===entry.id);
    const neighbor=siblings[index+delta];if(neighbor)return move(entry,neighbor,delta===1)
   },
  });
  pickers.set(field,picker);target.append(picker.root);
 }
 function field(key:string,caption:string,fieldKind:WorkField|null,container:HTMLElement,make:(body:HTMLElement,values:WorkValues)=>FieldReader){
  const single=currentMode!=='global',section=el('section','',container);
  section.className=container.classList.contains('wp-side')?'wp-prop':'wp-control-section';section.dataset.presetField=key;fieldsMounted.set(key,section);
  const head=el('div','',section);head.className='wp-section-head';
  el('span',caption,head).className='wp-label';
  const controls=el('div','',head);controls.className='wp-commands wp-field-controls';
  const include=single?null:checkbox(controls,wp('enableField'),Object.hasOwn(source,key),true);
  if(include){include.parentElement.className='wp-field-switch';includes.set(key,include)}
  const area=el('div','',section) as HTMLElement;area.className='wp-field-area';area.dataset.presetBody='';
  const body=el('div','',area);body.className='wp-field';
  const sync=()=>{
   const on=include?.checked??true;area.classList.toggle('wp-field-inactive',!on);area.inert=!on;
   section.toggleAttribute('data-preset-disabled',!on);
   if(!on&&fieldKind)pickers.get(fieldKind)?.close();schedule();
  };
  const read=make(body,{...source.inactive,...source});
  if(include)include.onchange=sync;
  readers.set(key,read);
  if(fieldKind){
   if(single)installPicker(controls,fieldKind);
   else if(fieldKind!=='tags'){const resources=el('div','',area);resources.className='wp-field-resource';installPicker(resources,fieldKind)}
  }
  sync();return {section,area};
 }
 function addProperties(left:HTMLElement,replace=false){
  const specs=[
   ['linkedService','service',(b:HTMLElement,v:WorkValues)=>serviceEditor(b,v.linkedService,ctx)],
   ['characters','characters',(b:HTMLElement,v:WorkValues)=>characterEditor(b,v.characters,ctx)],
   ['sensitive','sensitive',(b:HTMLElement,v:WorkValues)=>sensitivityEditor(b,v.sensitive,ctx)],
   ['visibility','visibility',(b:HTMLElement,v:WorkValues)=>visibleField(b,v.visibility)],
  ] as const;
  for(const [key,caption,make] of specs){
   const old=fieldsMounted.get(key);
   // Native controls that are not rendered still retain explicit preset
   // values on Save; a missing catalog is not an implicit deletion.
   if(key==='visibility'&&ctx.visibility===false&&!Object.hasOwn(source,key)&&!Object.hasOwn(source.inactive??{},key)){
    old?.remove();fieldsMounted.delete(key);readers.delete(key);includes.delete(key);continue;
   }
   const next=field(key,wp(caption),null,left,make);
   if(replace&&old)old.replaceWith(next.section);
  }
 }
 function addDiscovery(right:HTMLElement,replace=false){
  const old=fieldsMounted.get('discoveryValues');
  if(replace)pickers.get('discovery')?.close();
  const next=field('discoveryValues',workName('discovery'),'discovery',right,
   (body,v)=>discoveryEditor(body,v,ctx.discoverySchema,disclosures));
  if(replace&&old)old.replaceWith(next.section);
 }
 function render(){
  for(const picker of pickers.values())picker.close();
  for(const disclosure of grid.querySelectorAll<HTMLDetailsElement>('[data-work-discovery-option]'))disclosures.set(disclosure.dataset.workDiscoveryOption!,disclosure.open);
  readers.clear();includes.clear();fieldsMounted.clear();pickers.clear();grid.replaceChildren();topResource.replaceChildren();group=undefined;tagEditor=undefined;
  const single=currentMode!=='global';p.dialog.dataset.workPresetEditor=currentMode;
  grid.dataset.single=String(single);back.hidden=!!container&&!settingsView&&!resume;topResource.hidden=single;
  if(settingsView){
   const label=resume?wp('back'):settingsView.label;
   back.className='wp-action wp-settings-back';labelIcon(back,'back',label);
   back.setAttribute('aria-label',label);back.title=label;
  }
  if(!single)installPicker(topResource,'global');
  const left=single?null:el('aside','',grid),right=el('div','',grid) as HTMLElement;
  if(left)left.className='wp-side';right.className='wp-content';preview=null;leftView=left;rightView=right;
  if(left){
   el('span',wp('title'),left).className='wp-preview-label';
   preview=el('h1','',left);preview.className='wp-preview';
   note=textField(left,wp('globalNote'),originalNote,300,true);note.classList.add('wp-global-note');
   addProperties(left);
  }
  if(currentMode==='title'||!single)field('title',wp('title'),'title',right,(body,v)=>{
   const input=el('input','',body) as HTMLInputElement;input.value=v.title??'';input.maxLength=ctx.titleLimit??250;input.setAttribute('aria-label',wp('title'));return ()=>({title:input.value});
  });
  if(currentMode==='description'||!single)field('description',wp('description'),'description',right,(body,v)=>{
   const rich=richPresetField(body,'',v.description??'');return ()=>({description:rich.read()});
  });
  if(currentMode==='discovery'||!single)addDiscovery(right);
  if(currentMode==='tags'||!single){
   const tagLimit=()=>single?null:ctx.tagLimit??20;
   const {area}=field('tags',workName('tags'),'tags',right,(body,v)=>{
    const editor=tagEditor=makeTagEditor(body,v.tags??[],tagLimit,schedule);
    return ()=>({tags:editor.read()});
   });
   const editor=tagEditor!;
   // Source actions update the current draft, not the saved tag library or native form.
   if(!single)group=makeGroupLibrary(area,{
    config:deps.config,expand:deps.expand,localDraft:true,active:()=>enabled('tags'),read:async()=>JSON.stringify(tagNames(editor.read())),
    write:async(_id,text,sources=[])=>{
     const current=editor.read(),present=new Set(tagNames(current)),next=tagNames(json(text)),nextSet=new Set(next);
     if(!enabled('tags'))return;
     const notes=new Map(sources.map(tag=>[tagKey(tag.tag),tag]));
     editor.replace([...current.filter(item=>nextSet.has(tagKey(item.tag))),...next.filter(key=>!present.has(key)).map(key=>notes.get(key)??{tag:key})]);schedule();
    },
   },{id:'draft',kind:'tags',value:'',limit:tagLimit()},result);
  }
  if(single){
   if(editing?.child){
    const parentNote=workEntryNote({...editing,kind:'global',child:false,value:workFromPreset(editing.resource)});
    if(parentNote)el('small',parentNote,right).className='wp-muted wp-parent-note';
    originalNote=workFromPreset(editing.resource).fieldNotes?.[currentMode as WorkField]??'';
   }
   note=textField(right,wp('note'),originalNote,300,true);
  }
  refresh();
 }
 const download=workIconLabel(actions,'download','export',()=>{
  const payload=exportWorkPresetBackup(deps.config(),ctx.discoverySchema);
  const url=URL.createObjectURL(new Blob([JSON.stringify(payload,null,2)],{type:'application/json'}));
  const link=doc.createElement('a');link.href=url;link.download='VGenToolNya-work-presets.json';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
 });
 download.dataset.workAction='export';
 const importButton=workIconLabel(actions,'upload','import',()=>pickerInput.click());
 importButton.dataset.workAction='import';
 pickerInput.onchange=async()=>{
  const file=pickerInput.files?.[0];pickerInput.value='';if(!file||busy)return;
  busy=true;try{
   if(file.size>8*1024*1024)throw Error('invalidWorkPresetBackup');
   const count=await deps.importBackup(await file.text());
   workMessage(result,'importDone',false,count);refresh();
  }catch(error){onFailure(error)}finally{busy=false}
 };
 const save=button(actions,wp('savePreset'),async()=>{
  if(busy)return;busy=true;save.disabled=true;workMessage(result);
  try{
   const fields=collect(),mode=currentMode,original=editing?.resource,base=editing;
   if(fields.tags){
    if(fields.tags.some(t=>!validSearchTag(tagKey(t.tag))))throw Error('invalidTags');
    if(mode==='global')checkedTags(fields.tags,ctx.tagLimit??20);
   }
   if(fields.description?.length>100000)throw Error('limitDescription');
   if(fields.linkedService?.enabled&&!fields.linkedService.id)throw Error('chooseService');
   if(fields.characters?.enabled&&!fields.characters.refs.length)throw Error('chooseCharacter');
   if(fields.sensitive?.enabled&&!Object.values(fields.sensitive.warnings).some(Boolean))throw Error('chooseWarning');
   const comment=note.value.trim(),updated:Preset=base?.child?updateWorkChild(original!,mode as WorkField,fields,comment):{
    ...original,id:original?.id??crypto.randomUUID(),kind:mode,name:mode==='tags'?groupName:'',note:comment,...serializeWork(mode,fields,original),
   };
   await deps.change(resourceChanges(original?[original]:[],[updated]));
   if(resume){
    if(base?.child&&resume.entry?.resource.id===original?.id){
     const field=mode as WorkField,key=fieldProperty[field];
     if(Object.hasOwn(resume.value,key)&&workMatches(base.value,resume.value)){
      Object.assign(resume.value,fields);
      if(comment)(resume.value.fieldNotes??={})[field]=comment;else if(resume.value.fieldNotes)delete resume.value.fieldNotes[field];
     }
     resume.entry={...resume.entry,resource:updated,value:workFromPreset(updated)};
    }
    restore();
   }else{
    const id=base?.child?'child:'+updated.id:updated.id;
    const stored=workEntries(deps.config().presets,mode).find(row=>row.id===id);
    switchDraft(stored??{id,kind:mode,resource:updated,child:base?.child??false,value:fields});
   }
   workMessage(result,'saved');
  }catch(error){onFailure(error)}finally{busy=false;save.disabled=false}
 });
 save.className='wp-primary';save.dataset.workAction='save';
 for(const event of ['input','change','click'])grid.addEventListener(event,schedule);
 p.dialog.addEventListener('cancel',e=>{if(resume){e.preventDefault();e.stopImmediatePropagation();restore()}},{capture:true});
 render();
 // Always preserve the mutable draft the user may have already started
 // changing. Only resolve available native catalog data asynchronously.
 function receive(next:PresetContext){
  if(!p.dialog.isConnected)return;
  const native=next.discoverySchema?.length?next.discoverySchema:deps.cachedSchema?.();
  const old=ctx,schema=native?.length?native:old.discoverySchema;
  ctx={...old,...next,discoverySchema:schema};
  const catalogChanged=['account','services','characters','adultWarningsAllowed','warningKeys','visibility'].some(key=>JSON.stringify(old[key])!==JSON.stringify(ctx[key]));
  const schemaChanged=JSON.stringify(schema)!==JSON.stringify(old.discoverySchema);
  if(catalogChanged||schemaChanged){
   const position=scroll.scrollTop;source=collect();
   if(catalogChanged&&leftView)addProperties(leftView,true);
   if(schemaChanged&&rightView&&fieldsMounted.has('discoveryValues'))addDiscovery(rightView,true);
   scroll.scrollTop=position;
  }
  refresh();
 }
 if(kind==='global'||kind==='discovery')void deps.context(false,false).then(receive).catch(()=>{});
 if(kind==='global')void deps.context(false,true).then(next=>receive({...next,discoverySchema:next.discoverySchema?.length?next.discoverySchema:ctx.discoverySchema})).catch(()=>{});
 p.show();if(deps.refreshResources)void deps.refreshResources().then(refresh).catch(()=>{});return {...p,refresh};
}
