import {safeWorkLink} from './work-safe-link';
import {el} from './ui';
import {setIcon} from './icons';
import {nativeUI} from './locale/ui-language';
import {wp} from './work-preset-copy';
import {discoveryFromKeys,discoveryKeys,json,normalizeSchema,sameCharacter,storedTagRecords,type DiscoveryOption,type PresetContext,type WorkEntry,type WorkKind} from './work-presets';
import {workPickerCSS} from './work-preset-picker-style';

type Words=(key:string,values?:Record<string,string|number>)=>string;
type Action=(entry:WorkEntry)=>unknown;
export type WorkPickerOptions={
 kind:WorkKind;
 plainText?:boolean;
 caption?:(entry:WorkEntry)=>string;
 inline?:boolean;
 list:()=>WorkEntry[];
 selected:()=>WorkEntry|undefined;
 placeholder?:()=>string;
 matchAnchor?:boolean;
 alignAnchor?:'right';
 t?:Words;
 onSelect:Action;
 trustedSelection?:boolean;
 beforeOpen?:()=>void;
 onOpen?:()=>void|Promise<void>;
 onNew?:()=>unknown;
 onEdit?:Action;
 onCopy?:Action;
 onDelete?:Action;
 onMove?:(entry:WorkEntry,direction:-1|1)=>unknown;
 onReorder?:(entry:WorkEntry,target:WorkEntry,after:boolean)=>unknown;
 canReorder?:(entry:WorkEntry)=>boolean;
 schema?:()=>DiscoveryOption[]|undefined;
 note?:(entry:WorkEntry)=>string;
 context?:()=>PresetContext|undefined;
};
type PreviewOptions=Pick<WorkPickerOptions,'schema'|'note'|'t'|'context'|'plainText'|'caption'>;
let pickerNode=0;
type SlateNode={type?:string;text?:string;children?:SlateNode[];bold?:boolean;italic?:boolean;underline?:boolean;strikethrough?:boolean;url?:string};

function words(t:Words,key:string,zh:string,en:string){
 const result=t(key);
 return result&&result!==key&&result!=='workPresets.'+key?result:document.documentElement.lang?.toLowerCase().startsWith('zh')?zh:en;
}
function plain(nodes:unknown):string{
 if(typeof nodes==='string')return nodes;
 if(Array.isArray(nodes))return nodes.map(plain).join(' ');
 if(nodes&&typeof nodes==='object'){
  const n=nodes as SlateNode;
  if(typeof n.text==='string')return n.text;
  if(Array.isArray(n.children))return n.children.map(plain).join('');
 }
 return '';
}
function textBody(value:string){const nodes=json(value);return Array.isArray(nodes)?nodes:undefined}
const slateElements:Record<string,string>={paragraph:'p','heading-one':'h3','heading-two':'h4','bulleted-list':'ul','numbered-list':'ol','list-item':'li',link:'a','block-quote':'blockquote'};
function safeURL(raw:unknown){const safe=safeWorkLink(raw);return safe?new URL(safe).href:''}
function nativeRich(parent:HTMLElement,raw:string){
 const document=parent.ownerDocument,nodes=textBody(raw);
 if(!nodes){const p=el('p',raw,parent);p.className='wpk-plain-text';return}
 function add(host:HTMLElement,node:SlateNode){
  if(!node||typeof node!=='object')return;
  if(typeof node.text==='string'){
   let current=host;
   for(const [mark,element] of [['bold','strong'],['italic','em'],['underline','u'],['strikethrough','s']] as const)if(node[mark]){const child=document.createElement(element);current.append(child);current=child}
   current.append(document.createTextNode(node.text));return;
  }
  if(!Array.isArray(node.children))return;
  const tag=slateElements[node.type]??'span',url=tag==='a'?safeURL(node.url):'';
  const element=document.createElement(tag==='a'&&!url?'span':tag);
  if(tag==='a'&&url){
   const a=element as HTMLAnchorElement;
   a.href=url;a.rel='noopener noreferrer';a.target='_blank';
  }
  host.append(element);for(const child of node.children)add(element,child);
  if(tag==='p'&&!element.textContent)element.append(document.createElement('br'));
 }
 for(const node of nodes)add(parent,node);
}
function translated(key:string,fallback:string){const label=nativeUI(key);return label===key?fallback:label}
function discoveryPills(entry:WorkEntry,options:PreviewOptions){
 const v=entry.value,available=options.schema?.()??options.context?.()?.discoverySchema;
 const schema=normalizeSchema(available?.length?available:v.discoverySchema);
 const values=discoveryFromKeys(v.discoveryValues??{},schema),resolved=new Set<string>();
 const result=schema.flatMap(o=>{
  const picked=values[o.optionID],set=new Set(Array.isArray(picked)?picked:picked?[picked]:[]);
  const found=o.variants.filter(v=>set.has(v.variantID)).map(v=>{
   resolved.add(o.optionID+'_'+v.variantID);
   return o.slug&&v.slug?translated('showcase.discovery.'+o.slug+'.'+v.slug,v.label):v.label;
  });
  const label=o.slug?translated('showcase.discovery.'+o.slug+'.heading',o.label):o.label;
  return found.length?[{label,values:found}]:[];
 });
 return {groups:result,missing:discoveryKeys(v.discoveryValues??{}).some(k=>!resolved.has(k))};
}
function fieldValue(entry:WorkEntry,options:PreviewOptions){
 const v=entry.value,t=options.t??wp;
 if(options.plainText)return (options.caption?.(entry)??entry.resource.text.trim())||words(t,'emptyField','空白','Empty');
 if(entry.kind==='global')return globalPreviewCaption(entry,options);
 if(entry.kind==='title')return v.title?.trim()||words(t,'emptyField','空白','Empty');
 if(entry.kind==='description')return plain(textBody(v.description??'')??v.description??'').replace(/\s+/g,' ').trim()||words(t,'emptyField','空白','Empty');
 if(entry.kind==='tags')return entry.resource.name?.trim()||storedTagRecords(v.tags).map(item=>item.tag).join(' · ')||words(t,'emptyField','空白','Empty');
 const {groups,missing}=discoveryPills(entry,options);
 return groups.flatMap(group=>group.values).join(' · ')||(missing?t('someDiscoveryMissing'):words(t,'emptyField','空白','Empty'));
}
export function globalPreviewCaption(entry:WorkEntry,options:PreviewOptions={}){
 const v=entry.value,t=options.t??wp;
 if(v.title?.trim())return v.title.trim();
 const discovery=discoveryPills(entry,options).groups.flatMap(group=>group.values);
 const tags=storedTagRecords(v.tags).map(item=>item.tag);
 const rich=plain(textBody(v.description??'')??v.description??'').replace(/\s+/g,' ').trim();
 return [...discovery,...tags].join(' · ')||rich||words(t,'emptyField','空白','Empty');
}
function box(parent:Node,tag:string,cls:string,text=''){const node=el(tag,text,parent) as HTMLElement;node.className=cls;return node}
function tagPills(parent:HTMLElement,value:WorkEntry['value']['tags']){
 const records=storedTagRecords(value);
 for(const record of records){
  const pill=box(parent,'span','wpk-chip',record.tag);
  if(record.note)pill.title=record.note;
 }
 return records.length;
}
function appendDiscovery(parent:HTMLElement,entry:WorkEntry,options:PreviewOptions){
 const {groups,missing}=discoveryPills(entry,options),t=options.t??wp;
 for(const group of groups){
  const row=box(parent,'div','wpk-disc-group');
  box(row,'span','wpk-key',group.label);
  const chips=box(row,'div','wpk-chips');
  for(const item of group.values)box(chips,'span','wpk-chip',item);
 }
 if(missing)box(parent,'small','wpk-note',t('someDiscoveryMissing'));
 return groups.length||missing;
}
function summaryLine(parent:HTMLElement,label:string,value:string|HTMLElement,setting?:'unset'|'off'){
 const row=box(parent,'div','wpk-summary-line');
 if(setting)row.dataset.setting=setting;
 box(row,'span','wpk-key',label);
 if(typeof value==='string')box(row,'span','wpk-val',value);
 else row.append(value);
 return row;
}

/** User-facing content only: title literal, Slate projection, native discovery values and tags. */
export function renderWorkPreview(parent:HTMLElement,entry:WorkEntry,options:PreviewOptions={}){
 const t=options.t??wp,v=entry.value;
 const empty=words(t,'emptyField','空白','Empty'),unset=words(t,'notIncluded','未设置','Not set'),off=words(t,'fieldOff','关闭','Off'),on=words(t,'fieldOn','开启','On');
 const preview=box(parent,'div','wpk-content');
 if(entry.kind==='title')box(preview,'span','wpk-literal',v.title||empty);
 else if(entry.kind==='description'){
  const body=box(preview,'div','wpk-rich');
  if(v.description&&(options.plainText?v.description:plain(textBody(v.description)??v.description)).trim()){
   if(options.plainText)box(body,'p','wpk-plain-text',v.description);else nativeRich(body,v.description);
   const more=box(preview,'button','wpk-more') as HTMLButtonElement;
   more.type='button';more.setAttribute('aria-expanded','false');body.id='wpk-rich-'+ ++pickerNode;more.setAttribute('aria-controls',body.id);
   const label=()=>more.textContent=more.getAttribute('aria-expanded')==='true'?words(t,'collapsePreview','收起','Collapse'):words(t,'expandPreview','展开预览','Expand preview');
   label();
   body.dataset.clamp='';
   more.onclick=()=>{
    const expanded=more.getAttribute('aria-expanded')==='true';
    more.setAttribute('aria-expanded',String(!expanded));body.toggleAttribute('data-clamp',expanded);label();sync();
   };
   const sync=()=>{
    if(!body.isConnected)return;
    const expanded=more.getAttribute('aria-expanded')==='true';
    const clipped=!expanded&&body.scrollHeight>body.clientHeight+1;
    body.toggleAttribute('data-clipped',clipped);more.hidden=!expanded&&!clipped;
    for(const link of body.querySelectorAll('a')){if(clipped)link.tabIndex=-1;else link.removeAttribute('tabindex')}
   };
   // No persistent observers per row; each open/reflow checks the visual crop.
   body.addEventListener('wpk-layout',sync);requestAnimationFrame(sync);
  }else box(body,'span','wpk-note',empty);
 }
 else if(entry.kind==='discovery'){if(!appendDiscovery(preview,entry,options))box(preview,'small','wpk-note',empty)}
 else if(entry.kind==='tags'){
  if(entry.resource.name?.trim())box(preview,'strong','wpk-group-name',entry.resource.name.trim());
  if(!tagPills(box(preview,'div','wpk-chips'),v.tags))box(preview,'small','wpk-note',empty);
 }else{
  box(preview,'strong','wpk-name',globalPreviewCaption(entry,options));
  const global=box(preview,'div','wpk-summary'),resources=options.context?.();
  const missing=(key:string):[string,'off'|'unset']=>Object.hasOwn(v.inactive??{},key)?[t('disabledField'),'off']:[unset,'unset'];
  if(Object.hasOwn(v,'title'))summaryLine(global,t('title'),v.title||empty);else summaryLine(global,t('title'),...missing('title'));
  if(Object.hasOwn(v,'description')){
   const rich=box(global,'div','wpk-summary-rich');
   if(v.description&&plain(textBody(v.description)??v.description).trim())nativeRich(rich,v.description);
   else rich.textContent=empty;
   summaryLine(global,t('description'),rich);
  }else summaryLine(global,t('description'),...missing('description'));
  if(Object.hasOwn(v,'discoveryValues')){
   const discovery=box(global,'div','wpk-summary-discovery');
   if(!appendDiscovery(discovery,entry,options))discovery.textContent=empty;
   summaryLine(global,t('kind.discovery'),discovery);
  }else summaryLine(global,t('kind.discovery'),...missing('discoveryValues'));
  if(Object.hasOwn(v,'tags')){
   const chips=box(global,'div','wpk-chips');
   if(!tagPills(chips,v.tags))chips.textContent=empty;
   summaryLine(global,t('kind.tags'),chips);
  }else summaryLine(global,t('kind.tags'),...missing('tags'));
  const service=v.linkedService;
  const validService=service?.enabled&&(!service.account||service.account===resources?.account)
   ?resources?.services?.find(item=>item.id===service.id):undefined;
  if(!service)summaryLine(global,t('service'),...missing('linkedService'));
  else summaryLine(global,t('service'),!service.enabled?off:validService?.label||(resources?.services?t('unavailableService'):t('notChecked')),!service.enabled?'off':undefined);
  const characters=v.characters;
  const validCharacters=characters?.enabled&&(!characters.account||characters.account===resources?.account)
   ?characters.refs.map(ref=>resources?.characters?.find(item=>sameCharacter(item,ref))?.label):[];
  if(!characters)summaryLine(global,t('characters'),...missing('characters'));
  else summaryLine(global,t('characters'),!characters.enabled?off:
   !resources?.characters?t('notChecked'):validCharacters.length&&validCharacters.every(Boolean)?validCharacters.join(' · '):t('unavailableCharacter'),
   !characters.enabled?'off':undefined);
  const sensitive=v.sensitive;
  const warnings=sensitive?.enabled?Object.keys(sensitive.warnings).filter(k=>sensitive.warnings[k]===true).map(k=>t('warning.'+k)):[];
  if(!sensitive)summaryLine(global,t('sensitive'),...missing('sensitive'));
  else summaryLine(global,t('sensitive'),!sensitive.enabled?off:warnings.length?on+' · '+warnings.join(' · '):on,!sensitive.enabled?'off':undefined);
  if(v.visibility)summaryLine(global,t('visibility'),t(v.visibility==='draft'?'visibilityDraft':'visibilityPublic'));
  else summaryLine(global,t('visibility'),...missing('visibility'));
 }
 const note=options.note?.(entry)??(entry.child?'':entry.resource.note);
 if(note)box(preview,'small','wpk-note',note);
 return preview;
}
function icon(parent:HTMLElement,name:string,label:string){
 const b=box(parent,'button','wpk-icon') as HTMLButtonElement;b.type='button';setIcon(b,name,label);return b;
}
export function createWorkPicker(options:WorkPickerOptions){
 const t=options.t??wp;
 const root=el('div') as HTMLDivElement;root.className='work-picker';root.dataset.workPicker=options.kind;root.toggleAttribute('data-match-anchor',options.matchAnchor===true);
 el('style',workPickerCSS,root);
 const button=box(root,'button','wpk-trigger') as HTMLButtonElement;button.type='button';
 const value=box(button,'span','wpk-caption'),arrow=box(button,'span','wpk-chevron');
 setIcon(arrow,'collapse','');arrow.removeAttribute('aria-label');arrow.removeAttribute('title');arrow.setAttribute('aria-hidden','true');
 const panel=box(root,'div','wpk-popover');
 if(options.inline){button.hidden=true;panel.classList.add('wpk-inline');panel.setAttribute('role','region')}
 else{panel.setAttribute('popover','auto');panel.setAttribute('role','dialog')}
 panel.id='wpk-'+ ++pickerNode;
 const label=t('kind.'+options.kind);
 panel.setAttribute('aria-label',label);button.setAttribute('aria-label',label);
 button.setAttribute('aria-haspopup','dialog');button.setAttribute('aria-controls',panel.id);button.setAttribute('aria-expanded','false');
 const tools=box(panel,'header','wpk-top');box(tools,'strong','wpk-title',label);
 const error=box(panel,'small','wpk-error');error.setAttribute('role','status');error.hidden=true;
 const list=box(panel,'div','wpk-stack');
 let busy=false,drag:WorkEntry|undefined,signature='',frame=0,resize:ResizeObserver|undefined,events:AbortController|undefined;
 let keyboardOpen=false;
 let deletion:{layer:HTMLElement;trigger:HTMLButtonElement}|undefined;
 const opened=()=>options.inline||panel.matches(':popover-open');
 const close=()=>{if(!options.inline&&opened())panel.hidePopover()};
 if(!options.inline)button.popoverTargetElement=panel;
 button.addEventListener('click',event=>{keyboardOpen=event.detail===0});
 function invoke(action:()=>unknown,{dismiss=false,focusId='',control=''}={}){
  if(busy)return;
  if(dismiss)close();
  busy=true;error.hidden=true;
  const finish=()=>{busy=false;refresh();if(focusId&&opened())findControl(focusId,control)?.focus({preventScroll:true})};
  Promise.resolve().then(action).then(finish,()=>{error.hidden=false;error.textContent=t('unavailable');finish()});
 }
 if(options.onNew){
  const add=icon(tools,'add',t('newPreset'));
  add.onclick=()=>invoke(options.onNew,{dismiss:true});
 }
 function clearDeletion(restore=false){
  if(!deletion)return;
  const {layer,trigger}=deletion;deletion=undefined;layer.remove();
  if(restore&&trigger.isConnected)trigger.focus({preventScroll:true});
 }
 function confirmDeletion(entry:WorkEntry,row:HTMLElement,trigger:HTMLButtonElement){
  if(busy||!options.onDelete)return;
  clearDeletion();
  const label=t(entry.child?'confirmRemoveChild':'confirmDelete');
  const layer=box(row,'div','wpk-confirm');layer.setAttribute('role','group');layer.setAttribute('aria-label',label);
  box(layer,'span','wpk-confirm-copy',label);
  const cancel=box(layer,'button','wpk-confirm-cancel',t('cancel')) as HTMLButtonElement;cancel.type='button';
  const yes=box(layer,'button','wpk-confirm-delete',t('delete')) as HTMLButtonElement;yes.type='button';yes.dataset.wpkAction='confirm-delete';
  deletion={layer,trigger};cancel.onclick=()=>clearDeletion(true);
  yes.onclick=()=>invoke(async()=>{await options.onDelete(entry);clearDeletion()});
  yes.focus({preventScroll:true});
 }
 function findControl(id:string,control:string){
  return Array.from(list.querySelectorAll<HTMLElement>('[data-entry-id]')).find(row=>row.dataset.entryId===id)?.querySelector<HTMLElement>('[data-wpk-action="'+control+'"]');
 }
 function fillPosition(){
  frame=0;if(options.inline||!opened())return;
  const anchor=button.getBoundingClientRect(),viewport=window.visualViewport;
  const x=viewport?.offsetLeft??0,y=viewport?.offsetTop??0,w=viewport?.width??innerWidth,h=viewport?.height??innerHeight;
  const gutter=8,gap=6,maxWidth=Math.max(0,w-gutter*2);
  if(anchor.bottom<y+gutter||anchor.top>y+h-gutter||anchor.right<x||anchor.left>x+w){close();return}
  const rightAligned=options.alignAnchor==='right',rightRoom=Math.min(maxWidth,anchor.right-x-gutter);
  // Preserve right alignment on narrow order forms where the nominal width
  // would cross the opposite edge. Use the viewport if the anchor is too far left.
  const usable=rightAligned&&rightRoom>=Math.min(240,maxWidth)?rightRoom:maxWidth;
  const width=Math.min(usable,options.matchAnchor?anchor.width:Math.max(320,Math.min(480,anchor.width*1.6)));
  const alignLeft=rightAligned?anchor.right-width:anchor.left;
  const left=Math.max(x+gutter,Math.min(alignLeft,x+w-gutter-width));
  panel.style.width=width+'px';panel.style.left=left+'px';
  const below=y+h-gutter-anchor.bottom-gap,above=anchor.top-gap-(y+gutter);
  const up=below<Math.min(panel.scrollHeight,h*.6)&&above>below;
  const size=Math.max(0,Math.min(h*.6,up?above:below));
  panel.style.maxHeight=size+'px';
  panel.style.top=(up?anchor.top-gap-panel.offsetHeight:anchor.bottom+gap)+'px';
  panel.dataset.placement=up?'above':'below';
  for(const content of panel.querySelectorAll('.wpk-rich'))content.dispatchEvent(new Event('wpk-layout'));
 }
 const layout=()=>{if(!frame)frame=requestAnimationFrame(fillPosition)};
 function tracking(){
  events?.abort();resize?.disconnect();cancelAnimationFrame(frame);frame=0;
  if(!opened())return;
  events=new AbortController();const opts={signal:events.signal,capture:true,passive:true};
  document.addEventListener('scroll',layout,opts);
  // Scroll inside a VGen/extension shadow tree doesn't always reach document.
  if(root.getRootNode()!==document)root.getRootNode().addEventListener('scroll',layout,opts);
  window.addEventListener('resize',layout,opts);
  window.visualViewport?.addEventListener('resize',layout,opts);window.visualViewport?.addEventListener('scroll',layout,opts);
  resize=new ResizeObserver(layout);resize.observe(button);resize.observe(panel);
 }
 panel.addEventListener('beforetoggle',event=>{if((event as ToggleEvent).newState==='open')options.beforeOpen?.()});
 panel.addEventListener('toggle',()=>{
  const isOpen=opened();button.setAttribute('aria-expanded',String(isOpen));tracking();
  if(!isOpen){drag=undefined;clearDeletion();delete panel.dataset.placement;return}
  refresh();fillPosition();
  if(options.onOpen)void Promise.resolve().then(options.onOpen).then(()=>{if(opened())refresh()}).catch(()=>{});
  const selected=options.selected();
  const next=(selected&&findControl(selected.id,'select'))||list.querySelector<HTMLButtonElement>('[data-wpk-action="select"]')||tools.querySelector('button');
  if(keyboardOpen)next?.focus({preventScroll:true});else button.focus({preventScroll:true});
 });
 function open(){
  if(opened()){close();return}
  button.click();refresh();fillPosition();
 }
 button.onkeydown=e=>{if((e.key==='ArrowDown'||e.key==='ArrowUp')&&!opened()){e.preventDefault();open()}};
 panel.addEventListener('keydown',e=>{
  if(e.key==='Escape'){
   e.preventDefault();e.stopPropagation();
   if(deletion){clearDeletion(true);return}
   if(!options.inline){close();button.focus({preventScroll:true})}return;
  }
  const active=e.target as HTMLElement;
  if(active.dataset.wpkAction!=='select'||!['ArrowDown','ArrowUp','Home','End'].includes(e.key))return;
  const controls=Array.from(list.querySelectorAll<HTMLButtonElement>('[data-wpk-action="select"]'));
  if(!controls.length)return;
  const i=controls.indexOf(active as HTMLButtonElement);
  const target=e.key==='Home'?controls[0]:e.key==='End'?controls.at(-1):controls[(i+(e.key==='ArrowDown'?1:-1)+controls.length)%controls.length];
  e.preventDefault();target?.focus();
 });
 function addRows(items:WorkEntry[],selected?:WorkEntry){
  for(const item of items){
   const row=box(list,'article','wpk-row');row.dataset.entryId=item.id;
   row.dataset.selected=String(item.id===selected?.id);
   const contentFirst=item.kind!=='title'&&item.kind!=='global';
   if(contentFirst)row.dataset.contentFirst='';
   const body=box(row,'div','wpk-row-main');
   const caption=fieldValue(item,options);
   const choose=box(body,'button','wpk-pick',caption) as HTMLButtonElement;
   choose.type='button';choose.dataset.wpkAction='select';
   choose.setAttribute('aria-pressed',String(item.id===selected?.id));
   const select=()=>invoke(async()=>{await options.onSelect(item);close();if(!options.inline&&button.isConnected)button.focus({preventScroll:true})});
   choose.onclick=event=>{if(!options.trustedSelection||event.isTrusted)select()};
   const needsPreview=item.kind!=='title'||!!(options.note?.(item)??(!item.child&&item.resource.note));
   if(needsPreview){
    const preview=renderWorkPreview(body,item,options);
    if(item.kind==='title')preview.querySelector('.wpk-literal')?.remove();
    preview.onclick=event=>{const target=event.target as Element;if((!options.trustedSelection||event.isTrusted)&&!target.closest('button,a')&&!(preview.ownerDocument.getSelection()?.toString()))select()};
   }
   const command=box(row,'div','wpk-row-commands');
   if(item.kind==='global')row.dataset.globalPreview='';
   const canSort=options.canReorder?.(item)??!item.child;
   if(canSort&&(options.onMove||options.onReorder)){
    const grip=icon(command,'drag',t('sort'));grip.dataset.wpkAction='drag';grip.draggable=!!options.onReorder;
    grip.onkeydown=e=>{
     if(!options.onMove||!['ArrowUp','ArrowDown'].includes(e.key))return;
     e.preventDefault();e.stopPropagation();
     const direction=e.key==='ArrowUp'?-1:1;
     const peers=items.filter(entry=>options.canReorder?.(entry)??!entry.child);
     if(!peers[peers.indexOf(item)+direction])return;
     invoke(()=>options.onMove(item,direction),{focusId:item.id,control:'drag'});
    };
    grip.ondragstart=e=>{
     drag=item;row.dataset.dragging='true';
     if(e.dataTransfer){e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',t('sort'))}
    };
    grip.ondragend=()=>{drag=undefined;delete row.dataset.dragging;for(const n of list.querySelectorAll('[data-drop]'))n.removeAttribute('data-drop')};
    row.ondragover=e=>{
     if(!drag||drag===item||drag.child!==item.child||!options.onReorder)return;
     e.preventDefault();row.dataset.drop=e.clientY>row.getBoundingClientRect().top+row.clientHeight/2?'after':'before';
    };
    row.ondragleave=e=>{if(!(e.relatedTarget instanceof Node)||!row.contains(e.relatedTarget))delete row.dataset.drop};
    row.ondrop=e=>{
     const from=drag,after=row.dataset.drop==='after';
     if(!from||from===item||from.child!==item.child||!options.onReorder)return;
     e.preventDefault();drag=undefined;delete row.dataset.drop;
     invoke(()=>options.onReorder(from,item,after),{focusId:from.id,control:'drag'});
    };
   }
   for(const [action,glyph,key,handler] of [
    ['edit','edit','edit',options.onEdit],['copy','copy','duplicate',options.onCopy],['delete','delete','delete',options.onDelete]
   ] as const)if(handler){
    const b=icon(command,glyph,t(key));b.dataset.wpkAction=action;
    b.onclick=()=>{
     if(action==='delete'){confirmDeletion(item,row,b);return}
     invoke(()=>handler(item),{dismiss:action==='edit',focusId:item.id,control:action});
    };
   }
   if(item.kind==='global')row.style.setProperty('--wpk-actions',command.childElementCount*28+8+'px');
  }
 }
 function refresh(){
  const selected=options.selected(),items=options.list();
  value.textContent=selected?fieldValue(selected,options):options.placeholder?.()??t('choosePreset');
  button.toggleAttribute('data-empty',!selected);
  value.title=value.textContent;
  if(!opened())return;
  const key=JSON.stringify([selected?.id,items,options.schema?.(),options.context?.(),items.map(item=>options.note?.(item)??'')]);
  if(key===signature)return;
  const oldFocus=(panel.getRootNode() as ShadowRoot|Document).activeElement as HTMLElement,oldRow=oldFocus?.closest<HTMLElement>('[data-entry-id]'),oldAction=oldFocus?.dataset.wpkAction;
  const scroll=panel.scrollTop;
  signature=key;clearDeletion();list.replaceChildren();
  const standalone=items.filter(item=>!item.child),children=items.filter(item=>item.child);
  if(!items.length)box(list,'p','wpk-note wpk-empty',t('empty'));
  if(standalone.length&&children.length)box(list,'h3','wpk-section-label',t('standalone'));
  addRows(standalone,selected);
  if(children.length){box(list,'h3','wpk-section-label',t('fromGlobal'));addRows(children,selected)}
  panel.scrollTop=scroll;
  if(oldRow?.dataset.entryId&&oldAction)findControl(oldRow.dataset.entryId,oldAction)?.focus({preventScroll:true});
  layout();
 }
 refresh();
 return {root,refresh,close};
}
