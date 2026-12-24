import {button,el,mount,theme} from './ui';
import {setIcon} from './icons';
import {workName,wp} from './work-preset-copy';
import {attachWorkStyle,workAction,workError,workMessage,type WorkUI} from './work-preset-editor';
import {createWorkPicker} from './work-preset-picker';
import {discoveryKeys,discoveryFromKeys,checkedTags,enabledWorkFields,json,matchedWork,normalizeWork,serializeWork,tagKey,tagNames,storedTagRecords,validSearchTag,sameDraftField,type NativeDraftKey,workEntries,workEntryNote,workFromPreset,type TagRecord,type WorkEntry,type WorkKind,type WorkValues} from './work-presets';

export type SiteField={bulk?:boolean;id:string;kind:WorkKind;value:string;schema?:any[];limit?:number|null};
type NativeResult={applied:string[];skipped:{field:string;reason:string}[]};
type ToolbarContext=WorkUI & {
 read:(field:string)=>Promise<string>;
 write:(field:string,value:string)=>Promise<NativeResult|unknown>;
 expand:(key:string,value:boolean)=>Promise<void>;
 workspace:(kind:WorkKind,trigger:HTMLElement,seed:WorkValues,entry?:WorkEntry)=>void;
 changed:()=>void;
};

const nameFor=(key:string)=>({linkedService:'service',characters:'characters',sensitive:'sensitive',visibility:'visibility'}[key]??(key==='global'?'kind.global':key==='tags'?'kind.tags':key==='discovery'?'kind.discovery':key));
const classNative=(token:string,name:string)=>':is(.'+token+', [class*="'+name+'"])';
const uploadTitle=classNative('vg__sc-28bad0f9-0','InputField__Container');
const uploadDiscover=classNative('vg__sc-ab8eb32f-2','ShowcaseModal__StyledShowcaseOptionsForm');
const uploadLabel=classNative('vg__sc-f50eea68-0','FieldLabel__Container');
const uploadTags=classNative('vg__sc-ab8eb32f-1','ShowcaseModal__StyledTagSearch');
export function workToolbarAnchor(field:SiteField,element:HTMLElement){
 if(field.bulk)return {anchor:element,mode:'bulk' as const};
 if(field.kind==='global')return {anchor:element.querySelector<HTMLElement>('.serviceSideColumn')??element.querySelector<HTMLElement>('.inputGroup')??element,mode:'append' as const};
 if(field.kind==='tags')return {anchor:element.closest<HTMLElement>(uploadTags),mode:'append' as const};
 if(field.kind==='title'){
  const frame=element.closest<HTMLElement>(uploadTitle);
  return {anchor:frame?.querySelector<HTMLElement>('.labelContainer'),mode:'heading' as const};
 }
 if(field.kind==='description'){
  const root=element.getRootNode(),native=element.closest?.('.descriptionEditor')??(root instanceof ShadowRoot?root.host.closest('.descriptionEditor'):null);
  return {anchor:native?.querySelector<HTMLElement>('.labelContainer'),mode:'heading' as const};
 }
 const frame=element.closest<HTMLElement>(uploadDiscover);
 return {anchor:frame?.querySelector<HTMLElement>(':scope > '+uploadLabel+' > .labelLine'),mode:'heading' as const};
}
function headingLayout(anchor:HTMLElement,host:HTMLElement){
 // Scoped to this native title row. Original ownership, tooltip and label semantics remain.
 const original=new Map(['display','align-items','flex-wrap','gap'].map(name=>[name,anchor.style.getPropertyValue(name)]));
 const owned=new Map([['display','flex'],['align-items','center'],['flex-wrap','wrap'],['gap','6px 10px']]);
 for(const [k,v] of owned)anchor.style.setProperty(k,v);
 host.style.marginInlineStart='auto';host.style.minWidth='0';
 return ()=>{for(const [key,val] of owned)if(anchor.style.getPropertyValue(key)===val)anchor.style.setProperty(key,original.get(key)??'')};
}
function currentValue(field:SiteField,text:string):WorkValues{
 if(field.kind==='global')return normalizeWork(json(text));
 return workFromPreset({id:'native',name:'',kind:field.kind,note:'',text,schema:field.schema});
}
export type TagLibraryContext=Pick<ToolbarContext,'config'|'expand'|'read'> & {
 write:(field:string,value:string,sources?:TagRecord[],before?:string)=>Promise<unknown>;
 changed?:()=>void;
 groups?:()=>WorkEntry[];
 localDraft?:boolean;
 active?:()=>boolean;
 manage?:(opener:HTMLButtonElement)=>void;
};
export function makeGroupLibrary(parent:HTMLElement,deps:TagLibraryContext,field:SiteField,status:HTMLElement){
 const panel=el('div','',parent);panel.className='wp-tag-panel';panel.dataset.workTagLibrary='';
 const head=el('header','',panel);const top=el('div','',head);top.className='wp-section-head';
 const title=el('strong',wp(deps.localDraft?'sourceTags':'kind.tags'),top);title.className='wp-label';
 const right=el('div','',top);right.className='wp-commands';
 const count=el('small','',right);count.className='wp-muted';count.hidden=!!deps.localDraft;
 if(deps.localDraft)el('small',wp('sourceTagsHint'),head).className='wp-muted';
 const list=el('div','',panel);list.className='wp-group-set';
 let current:string[]=[],signature='',painted='',limit=field.limit===null?null:field.limit??20;
 type GroupNode={id:string;title:string;toggle:HTMLButtonElement;body:HTMLElement;names:string[];count:HTMLElement;fill:HTMLElement;chips:Map<string,HTMLButtonElement>;add:HTMLButtonElement;remove:HTMLButtonElement;progress:HTMLElement};
 let groups:GroupNode[]=[];
 // Keep subsequent clicks using the most recent native selection until bridge scan catches up.
 let queue=Promise.resolve();
 const change=(fn:(tags:string[])=>unknown[],sources:TagRecord[]=[])=>{
  queue=queue.then(async()=>{
   if(deps.active?.()===false)return;
   const before=await deps.read(field.id),tags=tagNames(json(before));
   const raw=fn(tags);
   const checked=checkedTags(raw,limit??Number.MAX_SAFE_INTEGER);
   if(deps.active?.()===false)return;
   await deps.write(field.id,JSON.stringify(checked),sources,before);
   workMessage(status);sync(tagNames(json(await deps.read(field.id))));if(field.bulk)deps.changed?.();
  }).catch(error=>{workError(status,error)});
  return queue;
 };
 if(!deps.localDraft){
  const clear=workAction(right,'close','clearTags',()=>{});clear.dataset.workTagClear='';
  clear.onclick=event=>{if(event.isTrusted)void change(()=>[])};
 }
 if(deps.manage){const gear=workAction(right,'settings','configure',()=>deps.manage(gear));gear.dataset.workTagManage=''}
 const togglePanel=workAction(right,'collapse','collapseLibrary',async()=>{
  const expanded=deps.config().groupExpanded.__panel_tags!==false;
  await deps.expand('__panel_tags',!expanded);render();
 });
 function sync(tags:string[],nextLimit=limit){
  current=tags;limit=nextLimit;
  const next=JSON.stringify([tags,limit]);if(next===painted)return;painted=next;
  const picked=new Set(tags);
  count.textContent=limit===null?wp('tagCount',{count:tags.length}):wp('selectedTags',{count:tags.length,limit});
  for(const group of groups){
   const n=group.names.filter(tag=>picked.has(tag)).length;
   group.count.textContent=n+' / '+group.names.length;
   group.progress.setAttribute('aria-valuenow',String(n));
   group.fill.style.width=(group.names.length?n/group.names.length*100:0)+'%';
   group.add.disabled=n===group.names.length||(limit!==null&&tags.length+group.names.length-n>limit)||group.names.some(x=>!validSearchTag(x));
   group.remove.disabled=n===0;
   for(const [tag,b] of group.chips){b.setAttribute('aria-pressed',String(picked.has(tag)));b.disabled=!picked.has(tag)&&(!validSearchTag(tag)||(limit!==null&&tags.length>=limit))}
  }
 }
 function render(){
  const cfg=deps.config(),open=cfg.groupExpanded.__panel_tags!==false;
  const entries=deps.groups?.()??workEntries(cfg.presets,'tags').filter(item=>!item.child);
  list.hidden=!open;
  togglePanel.setAttribute('aria-expanded',String(open));
  setIcon(togglePanel,open?'chevron-up':'collapse',wp(open?'collapseLibrary':'expandLibrary'));
  const next=JSON.stringify(entries.map(item=>[item.resource.id,item.resource.name,item.resource.note,item.value.tags]));
  const updateExpand=({id,title,toggle,body}:GroupNode)=>{
   const expanded=cfg.groupExpanded[id]!==false,aria=String(expanded),text=(expanded?'▾  ':'▸  ')+title;
   if(body.hidden===expanded)body.hidden=!expanded;
   if(toggle.getAttribute('aria-expanded')!==aria)toggle.setAttribute('aria-expanded',aria);
   if(toggle.textContent!==text)toggle.textContent=text;
  };
  if(next===signature){groups.forEach(updateExpand);sync(current);return}signature=next;painted='';
  groups=[];list.replaceChildren();
  if(!entries.length)el('small',wp('emptyTags'),list).className='wp-muted';
  for(const entry of entries){
   const resource=entry.resource,items=storedTagRecords(entry.value.tags),names=tagNames(items);
   const note=resource.note?.trim(),label=resource.name?.trim()||note||items.slice(0,2).map(t=>t.tag).join(' · ')||wp('empty');
   const group=el('section','',list);group.className='wp-group';group.dataset.workTagGroup=resource.id;
   const row=el('header','',group);row.className='wp-group-bar';
   const toggle=button(row,label,async()=>{const expanded=deps.config().groupExpanded[resource.id]!==false;await deps.expand(resource.id,!expanded);render()});toggle.className='wp-group-toggle';toggle.title=note&&note!==label?label+' · '+note:label;
   const meter=el('small','',row);meter.className='wp-count';
   const bulk=(glyph:string,key:string,run:()=>unknown)=>{
    const control=el('button','',row) as HTMLButtonElement;control.type='button';control.className='wp-icon wp-tag-bulk';
    control.dataset.workTagBulk=key;setIcon(control,glyph,wp(key));control.onclick=event=>{if(deps.localDraft||event.isTrusted)void run()};return control;
   };
   const add=bulk('list-plus','addGroup',()=>change(tags=>[...tags,...names],items));
   const remove=bulk('list-minus','removeGroup',()=>change(tags=>tags.filter(tag=>!names.includes(tag))));
   const progress=el('div','',group);progress.className='wp-progress';progress.setAttribute('role','progressbar');progress.setAttribute('aria-label',label);progress.setAttribute('aria-valuemin','0');progress.setAttribute('aria-valuemax',String(names.length));
   const fill=el('span','',progress);
   const chips=el('div','',group);chips.className='wp-chips';
   const byName=new Map<string,HTMLButtonElement>(),record={id:resource.id,title:label,toggle,body:chips,names,count:meter,fill,chips:byName,add,remove,progress};groups.push(record);updateExpand(record);
   for(const item of items){
    const key=tagKey(item.tag);
    const chip=el('button',item.tag,chips) as HTMLButtonElement;chip.type='button';
    chip.onclick=event=>{if(deps.localDraft||event.isTrusted)void change(tags=>tags.includes(key)?tags.filter(tag=>tag!==key):[...tags,key],[item])};
    chip.className='wp-chip';chip.title=item.note||item.tag;byName.set(key,chip);
   }
  }
  sync(current);
 }
 render();return {panel,sync,render};
}
export function mountWorkPresetField(element:HTMLElement,field:SiteField,deps:ToolbarContext){
 const {anchor,mode}=workToolbarAnchor(field,element);
 if(!anchor)return null;
 const view=mount(anchor,'private');view.host.dataset.nyaToolbar=field.kind;view.host.dataset.nyaAnchor=mode;
 view.host.style.containerType='normal';
 if(mode==='bulk'){
  anchor.firstElementChild?.after(view.host);
  Object.assign(view.host.style,{display:'block',inlineSize:'100%',minInlineSize:'0'});
 }
 theme(view.host,deps.config());attachWorkStyle(view.root);
 const cleanup=mode==='heading'?headingLayout(anchor,view.host):()=>{};
 if(mode==='heading')Object.assign(view.host.style,{inlineSize:'clamp(min(100%,14rem),45%,100%)',maxInlineSize:'100%',minInlineSize:'0'});
 if(field.kind==='tags'||field.kind==='global')Object.assign(view.host.style,{display:'block',inlineSize:'100%'});

 const content=el('div','',view.root) as HTMLElement;content.className='wp';
 let row=content,heading:HTMLElement|undefined;
 if(field.kind==='global'){
  row=el('section','',content);row.className='wp-global-toolbar';
  heading=el('header','',row);heading.className='wp-section-head';
  el('strong',workName('global'),heading).className='wp-label';
 }
 let form=field,busy=false;
 const status=el('div','',content);status.className='wp-message wp-summary-status';status.setAttribute('role','status');
 if(form.bulk){
  if(form.kind==='discovery'){
   const label=el('strong',wp('kind.discovery'),content);label.className='wp-label';status.before(label);
   Object.assign(label.style,{display:'block',marginBlock:'10px 6px'});
  }
  const hint=el('small',wp(form.kind==='tags'?'bulkShared':'bulkDiscovery'),content);hint.className='wp-muted';
  Object.assign(hint.style,{display:'block',marginBlock:'6px 10px'});
 }
 if(form.kind==='tags'){
  const groups=makeGroupLibrary(content,{...deps,active:()=>view.host.isConnected,manage:opener=>deps.workspace('tags',opener,{})},form,status);
  status.before(groups.panel);
  if(form.bulk)Object.assign(groups.panel.querySelector('.wp-group-set').style,{maxHeight:'none',overflow:'visible',scrollbarGutter:'auto'});
  function refresh(){theme(view.host,deps.config());groups.render();groups.sync(tagNames(json(form.value)),form.limit)}
  refresh();
  return {host:view.host,update(next:SiteField){form=next;refresh()},dispose(){cleanup();view.host.remove()}};
 }
 const toolbar=el('div','',row);toolbar.className='wp-toolbar';toolbar.dataset.kind=field.kind;
 if(row===content)status.before(toolbar);
 const entries=()=>workEntries(deps.config().presets,form.kind).filter(item=>form.kind!=='global'||enabledWorkFields(item.value).length);
 const current=()=>currentValue(form,form.value);
 const selected=()=>{
  const list=entries(),now=current(),exact=matchedWork(list,now);
  if(exact||!form.bulk||form.kind!=='discovery')return exact;
  // A partial preset leaves other input groups untouched. Only report a match
  // when all its groups match the live draft and the choice is unambiguous.
  const draft=discoveryFromKeys(now.discoveryValues??{},form.schema??[]);
  const matches=list.filter(entry=>{
   const raw=entry.value.discoveryValues??{},picked=discoveryFromKeys(raw,form.schema??[]);
   return Object.keys(picked).length>0&&discoveryKeys(raw).length===discoveryKeys(picked).length&&
    Object.keys(picked).every(key=>JSON.stringify(picked[key])===JSON.stringify(draft[key]));
  });
  return matches.length===1?matches[0]:undefined;
 };
 let retry:{id:string;text:string;failed:Set<string>;snapshot:WorkValues}|undefined;
 const property=(key:string)=>(key==='discovery'?'discoveryValues':key) as NativeDraftKey;
 const picker=createWorkPicker({
  kind:form.kind,list:entries,selected,trustedSelection:true,matchAnchor:form.kind==='global',onOpen:deps.refreshResources,
  onEdit:target=>deps.workspace(form.kind,manage,current(),target),
  schema:()=>form.schema?.length?form.schema:form.kind==='global'?current().discoverySchema??deps.cachedSchema?.():undefined,note:workEntryNote,
  onSelect:async target=>{
   if(busy)return;
   busy=true;picker.refresh();workMessage(status);
   try{
    const kind=form.kind,ident=target.resource.text,rest=kind==='global'&&retry?.id===target.id&&retry.text===ident?retry:undefined;
    let toApply=target.value;
    const protectedFields:{field:string;reason:string}[]=[];
    if(rest){
     const now=currentValue(form,await deps.read(form.id));toApply={};
     for(const key of rest.failed){const k=property(key);
      if(sameDraftField(k,target.value,now))continue;
      if(!sameDraftField(k,rest.snapshot,now)){protectedFields.push({field:key,reason:'fieldChanged'});continue}
      Object.assign(toApply,{[k]:target.value[k]});
     }
    }
    const {text}=serializeWork(form.kind,toApply);
    const result=rest&&!enabledWorkFields(toApply).length?{applied:[],skipped:[]}:await deps.write(form.id,text) as NativeResult|string;
    // A stale selection is never reported as applied: read from the native adapter
    // after the reducer/layout commits instead of trusting our input.
    form={...form,value:typeof result==='string'?result:await deps.read(form.id)};
    if(kind==='global'&&typeof result!=='string'){
     const skipped=[...result.skipped,...protectedFields];
     retry=skipped.length?{id:target.id,text:ident,failed:new Set(skipped.map(x=>x.field)),snapshot:rest?.snapshot??current()}:undefined;
     if(skipped.length) {
      const reasons=skipped.map(i=>{const word=wp(i.reason);return wp(nameFor(i.field))+': '+(word===i.reason||word==='workPresets.'+i.reason?wp('unavailable'):word)});
      if(result.applied.length)workMessage(status,'partial',true,{applied:result.applied.map(k=>wp(nameFor(k))).join(', '),skipped:reasons.join('; ')});
      else {status.textContent=reasons.join('; ');status.dataset.error='true'}
     }else workMessage(status,'applied');
    }else if(form.bulk||matchedWork([target],current()))workMessage(status,'applied');
    else workMessage(status,'unavailable',true);
   }catch(error){workError(status,error)}
   finally{busy=false;picker.refresh();deps.changed()}
  },
 });
 toolbar.append(picker.root);
 const manage=workAction(heading??toolbar,'settings','configure',async()=>{
  let seed=current();
  try{seed=currentValue(form,await deps.read(form.id))}catch{/* field was replaced; current cached snapshot is for this toolbar only */}
  if(!view.host.isConnected)return;
  deps.workspace(form.kind,manage,seed,matchedWork(entries(),seed));
 });
 const refresh=()=>{theme(view.host,deps.config());picker.refresh()};
 refresh();
 return {host:view.host,update(next:SiteField){form=next;refresh()},dispose(){picker.close();cleanup();view.host.remove()}};
}
