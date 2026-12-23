import {editorSelection,insertNativeSelection,editableNativeText} from './native-textarea';
import type {Preset} from './core';
import {setIcon} from './icons';
import {nativeAccent} from './native-accent';
import {reorderQuickPhrase} from './quick-phrase-order';
import type {ResourceChanges} from './resource-changes';
import {ui,applyUITypography,uiTypography} from './locale/ui-language';
import {protectOwnUI,protectSurface} from './locale/isolation';

const rootSel='.str-chat__channel .str-chat__message-input';
const editorSel='textarea.str-chat__message-textarea[data-testid="message-input"]';
const emojiSel='.str-chat__message-textarea-with-emoji-picker .str-chat__message-textarea-emoji-picker > .str-chat__emoji-picker-button';
const triggerCSS=`
[data-nya-phrase-trigger]{flex:none;display:inline-grid;place-items:center;align-self:flex-end;border:0;cursor:pointer;padding:0;margin:0;background:transparent!important;box-shadow:none!important}
[data-nya-phrase-trigger]:focus-visible{outline:2px solid currentColor;outline-offset:2px}
`;
const panelCSS=`
[data-nya-phrase-panel]{position:fixed;z-index:2147483100;box-sizing:border-box;display:flex;flex-direction:column;overflow:hidden;border-radius:14px 14px 0 0;color:var(--theme-BLACK,#16151d);background:var(--theme-WHITE,#fff);border:1px solid color-mix(in srgb,currentColor 18%,transparent);border-bottom:0;box-shadow:0 -5px 16px -10px #0005;line-height:1.5;font-size:14px}
[data-nya-phrase-panel] :is(button,input,textarea){font:inherit;color:inherit;box-sizing:border-box}
[data-nya-phrase-panel] :is(button,input,textarea):focus-visible{outline:2px solid currentColor;outline-offset:-2px}
[data-nya-phrase-panel] button{cursor:pointer;border:0;background:transparent;border-radius:8px;text-align:start}
[data-nya-phrase-panel] button:enabled:hover{background:color-mix(in srgb,currentColor 9%,transparent)}
[data-nya-phrase-panel] button:enabled:active{background:color-mix(in srgb,currentColor 15%,transparent)}
[data-nya-phrase-panel] button:disabled{opacity:.42;cursor:default}
[data-nya-phrase-panel] .phrase-head{flex:none;display:flex;align-items:center;justify-content:space-between;gap:8px;padding:5px 9px 5px 12px;border-bottom:1px solid color-mix(in srgb,currentColor 13%,transparent);min-height:40px;box-sizing:border-box}
[data-nya-phrase-panel] .phrase-title{font-size:14px;font-weight:700;overflow-wrap:anywhere;min-width:0}
[data-nya-phrase-panel] .phrase-actions{display:flex;align-items:center;gap:2px;flex:none}
[data-nya-phrase-panel] .phrase-icon{display:grid;place-items:center;width:30px;height:30px;padding:0;flex:none;color:color-mix(in srgb,currentColor 83%,transparent)}
[data-nya-phrase-panel] .phrase-icon svg{display:block;width:16px;height:16px;pointer-events:none}
[data-nya-phrase-panel] .phrase-scroll{min-height:0;overflow:auto;overscroll-behavior:contain;padding:6px 8px 8px}
[data-nya-phrase-panel] .phrase-items{display:grid;gap:4px}
[data-nya-phrase-panel] .phrase-row{min-width:0;box-sizing:border-box;border-radius:8px;background:color-mix(in srgb,currentColor 4%,transparent)}
[data-nya-phrase-panel] button.phrase-row{display:block;width:100%;padding:7px 9px}
[data-nya-phrase-panel] .phrase-content{display:grid;min-width:0;gap:1px;overflow-wrap:anywhere;white-space:pre-wrap;text-align:start}
[data-nya-phrase-panel] .phrase-body{font-size:13px;font-weight:600}
[data-nya-phrase-panel] .phrase-note,[data-nya-phrase-panel] .phrase-empty{font-size:12px;font-weight:400;color:color-mix(in srgb,currentColor 72%,transparent)}
[data-nya-phrase-panel] .phrase-empty{display:block;padding:5px 4px}
[data-nya-phrase-panel] .phrase-managed{display:grid;grid-template-columns:30px minmax(0,1fr) auto;align-items:center;gap:4px;padding:3px 4px;position:relative}

[data-nya-phrase-panel] .phrase-handle:enabled{cursor:grab}
[data-nya-phrase-panel] .phrase-handle:enabled:active{cursor:grabbing}
[data-nya-phrase-panel] .phrase-managed[data-dragging]{opacity:.48}
[data-nya-phrase-panel] .phrase-managed[data-drop]::after{content:'';position:absolute;inset-inline:2px;height:2px;background:var(--theme-SUCCESS-DARKER,#618222);pointer-events:none}
[data-nya-phrase-panel] .phrase-managed[data-drop=before]::after{top:-2px}
[data-nya-phrase-panel] .phrase-managed[data-drop=after]::after{bottom:-2px}
[data-nya-phrase-panel] .phrase-delete:enabled:hover,[data-nya-phrase-panel] .phrase-delete-confirm{color:var(--theme-ERROR,#da4963)}
[data-nya-phrase-panel] .phrase-confirm{display:flex;align-items:center;justify-content:space-between;gap:4px;padding:2px 5px 2px 8px;border-radius:8px;background:color-mix(in srgb,currentColor 6%,transparent);font-size:12px}
[data-nya-phrase-panel] .phrase-confirm span{overflow-wrap:anywhere;min-width:0}
[data-nya-phrase-panel] .phrase-form{display:grid;gap:7px;padding:2px 4px 6px;margin-bottom:6px;border-bottom:1px solid color-mix(in srgb,currentColor 13%,transparent)}
[data-nya-phrase-panel] .phrase-form label{display:grid;min-width:0;gap:2px;font-size:12px}
[data-nya-phrase-panel] .phrase-form-actions{justify-content:flex-end;gap:8px;flex-wrap:wrap}
[data-nya-phrase-panel] button.phrase-form-action{display:inline-flex;align-items:center;justify-content:center;gap:7px;min-height:36px;padding:5px 14px;border-radius:999px;text-align:center;white-space:nowrap;background:color-mix(in srgb,currentColor 8%,transparent)}
[data-nya-phrase-panel] button.phrase-form-action:enabled:hover{background:color-mix(in srgb,currentColor 14%,transparent)}
[data-nya-phrase-panel] button.phrase-form-save{background:${nativeAccent.fill};color:${nativeAccent.ink};font-weight:700}
[data-nya-phrase-panel] button.phrase-form-save:enabled:hover{background:${nativeAccent.neon}}
[data-nya-phrase-panel] button.phrase-form-save:enabled:active{background:${nativeAccent.vivid}}
[data-nya-phrase-panel] button.phrase-form-action svg{display:block;width:15px;height:15px;flex:none;pointer-events:none}
[data-nya-phrase-panel] .phrase-status:empty{display:none}
[data-nya-phrase-panel] .phrase-status{display:block;padding:4px;font-size:12px;overflow-wrap:anywhere}
[data-nya-phrase-panel] :is(textarea,input){width:100%;min-width:0;padding:6px;border:1px solid color-mix(in srgb,currentColor 26%,transparent);border-radius:7px;background:transparent}
[data-nya-phrase-panel] textarea{min-height:42px;resize:vertical}
`;
type OwnerContext={account:string;cid:string};
type Options={context:()=>Promise<OwnerContext>;enabled:()=>boolean;items:()=>Preset[];save:(changes:ResourceChanges)=>Promise<void>};
type Draft={base?:Preset;text:string;note:string};
const orderType='application/x-vgentoolnya-quick-order';
function glyph(d:string,control=false){
 const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),path=document.createElementNS(ns,'path');
 svg.setAttribute('viewBox',control?'0 0 24 24':'0 0 28 28');svg.setAttribute('aria-hidden','true');svg.setAttribute('width','16');svg.setAttribute('height','16');
 path.setAttribute('d',d);path.setAttribute('fill-rule','evenodd');path.setAttribute('fill',control?'none':'currentColor');
 if(control){path.setAttribute('stroke','currentColor');path.setAttribute('stroke-width','1.8');path.setAttribute('stroke-linecap','round')}
 svg.append(path);return svg;
}
export function createQuickPhrases(opts:Options){
 const composing=new WeakSet<HTMLTextAreaElement>();
 const composition=(e:Event)=>{const field=e.target;if(field instanceof HTMLTextAreaElement&&field.matches(editorSel)){if(e.type==='compositionstart')composing.add(field);else composing.delete(field)}};
 document.addEventListener('compositionstart',composition,true);document.addEventListener('compositionend',composition,true);
 const triggers=new Map<HTMLElement,HTMLButtonElement>();
 const measure=(b:HTMLButtonElement,emoji:HTMLButtonElement)=>{
  const peer=emoji.querySelector('svg'),target=b.querySelector('svg');if(!peer||!target)return;
  const box=peer.getBoundingClientRect(),wrap=emoji.parentElement!.getBoundingClientRect();
  // The native picker reserves 27px; the SVG can shrink inside its 20px VGen button.
  // Match its rendered glyph, not its declared width or the full tap target.
  if(box.width&&box.height){target.style.width=box.width+'px';target.style.height=box.height+'px'}
  if(wrap.width&&wrap.height){b.style.width=wrap.width+'px';b.style.height=wrap.height+'px'}
  const ink=peer.querySelector('path');if(ink)b.style.color=getComputedStyle(ink).fill;
  b.style.opacity=String(Number(getComputedStyle(emoji).opacity)*Number(getComputedStyle(emoji.parentElement!).opacity));
 };
 const peers=new WeakMap<HTMLButtonElement,Element>();
 const measures=new ResizeObserver(entries=>{for(const {target}of entries){const root=target.closest<HTMLElement>(rootSel),b=root&&triggers.get(root),emoji=root?.querySelector<HTMLButtonElement>(emojiSel);if(b&&emoji)measure(b,emoji)}});
 const repaint=()=>{for(const [r,b]of triggers){const e=r.querySelector<HTMLButtonElement>(emojiSel);if(e)measure(b,e)}};
 const themeObserver=new MutationObserver(repaint);
 themeObserver.observe(document.documentElement,{attributes:true,attributeFilter:['class','style','data-theme']});
 if(document.body)themeObserver.observe(document.body,{attributes:true,attributeFilter:['class','style','data-theme']});
 let panel:HTMLElement|undefined,panelHost:HTMLElement|undefined,current:HTMLElement|undefined,editor:HTMLTextAreaElement|undefined,style:HTMLStyleElement|undefined,resize:ResizeObserver|undefined;
 let state:'list'|'manage'='list',draft:Draft|undefined,deleteId:string|undefined,owner='',busy=false,signature='',error='';
 let dragId:string|undefined,dragRow:HTMLElement|undefined,dropRow:HTMLElement|undefined;
 const phrases=()=>opts.items().filter(p=>p.kind==='chat');
 const viewSignature=(items=phrases())=>JSON.stringify([uiTypography().lang,items.map(p=>[p.id,p.text,p.note])]);
 function endDrag(){dragRow?.removeAttribute('data-dragging');dropRow?.removeAttribute('data-drop');dragId=undefined;dragRow=undefined;dropRow=undefined}
 const marked=(root:HTMLElement,cid:string)=>{const surface=root.closest<HTMLElement>('.str-chat__channel');return !!cid&&!!surface?.hasAttribute('data-nya-comm-active')&&surface.dataset.nyaChatCid===cid};
 const ownerKey=(x:OwnerContext|undefined)=>x?.account&&x.cid?JSON.stringify([x.account,x.cid]):'';
 let sequence=0,initialOwner:Promise<OwnerContext|undefined>|undefined,ownerCID='',fallback='';
 async function readOwner(root:HTMLElement){try{const x=await opts.context();return ownerKey(x)&&marked(root,x.cid)?x:undefined}catch{return undefined}}
 function close(){sequence++;ownerCID=owner=fallback='';initialOwner=undefined;if(current)triggers.get(current)?.setAttribute('aria-expanded','false');panelHost?.remove();panelHost=undefined;panel=undefined;current=undefined;editor=undefined;draft=undefined;deleteId=undefined;busy=false;error='';signature='';endDrag();resize?.disconnect();resize=undefined;window.removeEventListener('resize',position);document.removeEventListener('scroll',position,true);document.removeEventListener('pointerdown',outside,true);document.removeEventListener('keydown',escape,true)}
 function outside(e:PointerEvent){if(!e.composedPath().includes(panelHost!)&&!e.composedPath().includes(triggers.get(current!)!))close()}
 function escape(e:KeyboardEvent){if(e.key==='Escape'){e.preventDefault();e.stopPropagation();const trigger=current&&triggers.get(current);close();trigger?.focus()}}
 function position(){if(!panel||!current)return;const r=current.getBoundingClientRect();if(!current.isConnected||r.width<1||r.height<1){close();return}const column=current.closest('.str-chat__main-panel-inner,.str-chat__main-panel,.str-chat__channel');
 const list=column?.querySelector<HTMLElement>('.str-chat__list,[data-testid="virtuoso-scroller"],[data-testid="message-list"],.str-chat__message-list');
 let left=Math.max(0,r.left),right=Math.min(innerWidth,r.right);
 if(list){const box=list.getBoundingClientRect(),style=getComputedStyle(list);if(box.width&&box.bottom<=r.top+2&&box.right>left&&box.left<right){
 const nativeGutter=list.offsetWidth-list.clientWidth-(parseFloat(style.borderLeftWidth)||0)-(parseFloat(style.borderRightWidth)||0);
 const overlay=nativeGutter<1&&list.scrollHeight>list.clientHeight&&style.scrollbarWidth!=='none'?8:0;
 left=Math.max(left,box.left+list.clientLeft+(style.direction==='rtl'?overlay:0));right=Math.min(right,box.left+list.clientLeft+list.clientWidth-(style.direction==='rtl'?0:overlay));
 }}
 Object.assign(panel.style,{width:Math.max(0,right-left)+'px',left:left+'px',bottom:Math.max(0,window.innerHeight-r.top)+'px',maxHeight:Math.min(360,Math.max(0,r.top-10))+'px'})}
 function render(focusId?:string){
  if(!panel||!current||!editor)return;
  const box=panel,items=phrases(),oldScroll=box.querySelector('.phrase-scroll')?.scrollTop??0;
  endDrag();signature=viewSignature(items);box.replaceChildren();
  const title=ui(state==='manage'?'quick.manage':'quick.title');
  box.setAttribute('aria-label',title);applyUITypography(box);
  const font=uiTypography().family;
  const node=<K extends keyof HTMLElementTagNameMap>(tag:K,txt:string,parent:HTMLElement=box)=>{
   const el=document.createElement(tag);el.textContent=txt;
   if(['strong','small','button','label','input','textarea','span','output'].includes(tag)){
    // Native text leaves carry their own font rules; apply the extension text role directly.
    el.style.setProperty('font-family',font,'important');el.style.setProperty('line-height','1.5','important');
    el.style.setProperty('font-synthesis','none');
   }
   parent.append(el);return el
  };
  const btn=(action:()=>void,parent:HTMLElement)=>{
   const b=node('button','',parent);b.type='button';b.disabled=busy;b.onclick=action;return b;
  };
  const icon=(name:string,label:string,action:()=>void,parent:HTMLElement,css='')=>{
   const b=btn(action,parent);b.className='phrase-icon '+css;setIcon(b,name,ui(label));return b;
  };
  const edit=(base?:Preset)=>{
   if(busy)return;deleteId=undefined;error='';
   draft={base:base&&structuredClone(base),text:base?.text??'',note:base?.note??''};
   render();box.querySelector<HTMLTextAreaElement>('.phrase-form textarea')?.focus();
  };
  const save=async(changes:ResourceChanges,after:()=>void,focus?:string)=>{
   if(busy)return;busy=true;error='';box.setAttribute('aria-busy','true');
   const buttons=[...box.querySelectorAll('button')].map(b=>[b,b.disabled] as const);
   for(const [b]of buttons)b.disabled=true;
   const out=box.querySelector<HTMLOutputElement>('.phrase-status');if(out)out.textContent='';
   try{await opts.save(changes);if(panel===box){busy=false;box.removeAttribute('aria-busy');after();render(focus)}}
   catch(e){if(panel!==box)return;busy=false;box.removeAttribute('aria-busy');error=String((e as Error).message);if(out)out.textContent=error;
    for(const [b,disabled]of buttons)b.disabled=disabled;
   }
  };
  const move=(source:string,target:string,after:boolean,keyboard=false)=>{
   const changes=reorderQuickPhrase(opts.items(),source,target,after);
   if(changes)void save(changes,()=>{},keyboard?source:undefined);
  };
  const insert=async(text:string)=>{
   const root=current,input=editor,session=sequence,initial=initialOwner;if(!root||!input||!initial)return;
   const snapshot=editorSelection(input);
   const live=()=>session===sequence&&opts.enabled()&&current===root&&editor===input&&!composing.has(input)&&root.querySelector(editorSel)===input;
   const first=await initial;if(!live())return;
   const next=await readOwner(root);if(!live())return;
   if(!ownerKey(first)||ownerKey(first)!==ownerKey(next)||!next||!marked(root,next.cid)||
      !insertNativeSelection(snapshot,text,()=>live()&&marked(root,next.cid))){
    fallback=text;error=ui('quick.copyOnly');render();return;
   }
   close();
  };
  const header=node('header','');header.className='phrase-head';node('strong',title,header).className='phrase-title';
  const actions=node('div','',header);actions.className='phrase-actions';
  if(state==='list'){
   const manage=icon('settings','quick.manage',()=>{state='manage';error='';render()},actions,'phrase-manage-icon');
   manage.replaceChildren(glyph('M3 6h5m4 0h9M3 12h11m4 0h3M3 18h3m4 0h11M8 3v6m8 0v6M8 15v6',true));
  }else{
   icon('add','quick.add',()=>edit(),actions,'phrase-add');
   icon('back','quick.back',()=>{state='list';draft=undefined;deleteId=undefined;error='';render();box.querySelector<HTMLButtonElement>('.phrase-manage-icon')?.focus()},actions,'phrase-back');
  }
  const scroll=node('div','');scroll.className='phrase-scroll';
  if(state==='manage'&&draft){
   const form=node('form','',scroll),record=draft;form.className='phrase-form';
   const field=(key:string,tag:'textarea'|'input',value:string)=>{
    const label=node('label',ui(key),form);const el=node(tag,'',label);el.value=value;return el;
   };
   const body=field('quick.body','textarea',record.text),note=field('quick.note','input',record.note);
   body.required=true;body.oninput=()=>record.text=body.value;note.oninput=()=>record.note=note.value;
   const bottom=node('div','',form);bottom.className='phrase-actions phrase-form-actions';
   const cancel=btn(()=>{draft=undefined;error='';render()},bottom);
   cancel.className='phrase-form-action';cancel.textContent=ui('quick.cancel');
   const commit=btn(()=>{},bottom);commit.type='submit';commit.className='phrase-form-action phrase-form-save';
   setIcon(commit,'copyConfirmed',ui('quick.save'));node('span',ui('quick.save'),commit);
   form.onsubmit=e=>{
    e.preventDefault();if(!body.value.trim()){body.focus();return}
    const base=record.base,text=body.value,id=base?.id??crypto.randomUUID();
    const after={...base,id,kind:'chat',name:base?.text===text?base.name:text.trim().split('\n')[0],text,note:note.value};
    void save({items:[{id,before:base,after}]},()=>{draft=undefined});
   };
  }
  const out=node('output',error,scroll);out.className='phrase-status';out.setAttribute('role','status');
  if(fallback){const copy=node('textarea','',scroll);copy.className='phrase-copy-fallback';copy.value=fallback;copy.readOnly=true;copy.setAttribute('aria-label',ui('quick.copyOnly'));copy.onfocus=()=>copy.select()}
  if(!items.length)node('small',ui('quick.empty'),scroll).className='phrase-empty';
  const list=node('div','',scroll);list.className='phrase-items';list.setAttribute('role','list');
  const content=(item:Preset,parent:HTMLElement)=>{
   const fields=node('span','',parent);fields.className='phrase-content';
   node('span',item.text,fields).className='phrase-body';if(item.note)node('small',item.note,fields).className='phrase-note';
  };
  for(const item of items){
   if(state==='list'){
    const group=node('div','',list);group.setAttribute('role','listitem');
    const row=btn(()=>insert(item.text),group);row.className='phrase-row';content(item,row);continue;
   }
   const row=node('div','',list);row.setAttribute('role','listitem');row.className='phrase-row phrase-managed';row.dataset.phraseId=item.id;
   const handle=icon('drag','quick.drag',()=>{},row,'phrase-handle');handle.draggable=items.length>1;handle.disabled=busy||items.length<2;
   handle.onkeydown=e=>{
    if(e.key!=='ArrowUp'&&e.key!=='ArrowDown')return;
    e.preventDefault();const direction=e.key==='ArrowDown'?1:-1;
    const current=phrases(),other=current[current.findIndex(p=>p.id===item.id)+direction];
    if(other)move(item.id,other.id,direction===1,true);
   };
   handle.ondragstart=e=>{
    if(busy||!e.dataTransfer){e.preventDefault();return}
    dragId=item.id;dragRow=row;row.dataset.dragging='';e.dataTransfer.effectAllowed='move';e.dataTransfer.setData(orderType,item.id);
    e.dataTransfer.setDragImage(row,14,row.offsetHeight/2);
   };
   handle.ondragend=()=>{endDrag();if(!draft&&!busy&&viewSignature()!==signature)render()};
   const afterY=(e:DragEvent)=>{const bounds=row.getBoundingClientRect();return e.clientY>(bounds.top+bounds.bottom)/2};
   row.ondragover=e=>{
    if(!dragId||!e.dataTransfer)return;e.preventDefault();
    e.dataTransfer.dropEffect='move';if(dropRow!==row)dropRow?.removeAttribute('data-drop');dropRow=row;
    if(dragId!==item.id)row.dataset.drop=afterY(e)?'after':'before';else row.removeAttribute('data-drop');
   };
   row.ondragleave=e=>{if(!row.contains(e.relatedTarget as Node)){row.removeAttribute('data-drop');if(dropRow===row)dropRow=undefined}};
   row.ondrop=e=>{
    if(!dragId||e.dataTransfer?.getData(orderType)!==dragId)return;e.preventDefault();
    const source=dragId,after=afterY(e);endDrag();move(source,item.id,after);
   };
   content(item,row);

   const rowActions=node('div','',row);rowActions.className='phrase-actions';
   icon('edit','quick.edit',()=>edit(item),rowActions,'phrase-edit');
   icon('delete','quick.delete',()=>{deleteId=item.id;error='';render();box.querySelector<HTMLButtonElement>('.phrase-confirm .phrase-icon')?.focus()},rowActions,'phrase-delete');
   if(deleteId===item.id){
    const confirm=node('div','',list);confirm.className='phrase-confirm';
    node('span',ui('quick.deleteConfirm'),confirm);
    const tools=node('div','',confirm);tools.className='phrase-actions';
    icon('close','quick.cancel',()=>{deleteId=undefined;error='';render()},tools);
    icon('delete','quick.delete',()=>void save({items:[{id:item.id,before:item}]},()=>{
     if(draft?.base?.id===item.id)draft=undefined;deleteId=undefined;
    }),tools,'phrase-delete-confirm');
   }
  }
  scroll.scrollTop=oldScroll;
  if(focusId)list.querySelector<HTMLButtonElement>('[data-phrase-id="'+CSS.escape(focusId)+'"] .phrase-handle')?.focus();
 }
 function open(root:HTMLElement,b:HTMLButtonElement){
  if(current===root){close();return}close();editor=root.querySelector<HTMLTextAreaElement>(editorSel)??undefined;if(!editor||!editableNativeText(editor))return;
  current=root;const session=sequence;initialOwner=readOwner(root).then(result=>{if(sequence===session&&result){owner=ownerKey(result);ownerCID=result.cid}return result});state='list';b.setAttribute('aria-expanded','true');
  panelHost=document.createElement('div');panelHost.dataset.nya='';panelHost.dataset.nyaPhraseHost='';panelHost.style.display='contents';
  const surface=protectSurface(panelHost), sheet=document.createElement('style');sheet.textContent=panelCSS;surface.append(sheet);
  panel=protectOwnUI(document.createElement('section'));panel.dataset.nya='';panel.dataset.nyaPhrasePanel='';panel.setAttribute('role','dialog');panel.setAttribute('aria-label',ui('quick.title'));applyUITypography(panel);surface.append(panel);render();document.body.append(panelHost);position();resize=new ResizeObserver(position);resize.observe(root);window.addEventListener('resize',position);document.addEventListener('scroll',position,true);document.addEventListener('pointerdown',outside,true);document.addEventListener('keydown',escape,true)
 }
 function sync(){
  for(const [r,b]of triggers)if(!opts.enabled()||!r.isConnected||!b.isConnected){if(current===r)close();const e=peers.get(b);if(e)measures.unobserve(e);b.remove();triggers.delete(r)}
  if(!opts.enabled())return;
  if(current&&(!editor?.isConnected||current.querySelector(editorSel)!==editor||(ownerCID&&!marked(current,ownerCID))))close();
  if(panel&&!draft&&!deleteId&&!busy&&!dragId&&signature!==viewSignature())render();
  for(const root of document.querySelectorAll<HTMLElement>(rootSel)){
   const emoji=root.querySelector<HTMLButtonElement>(emojiSel);const wrap=emoji?.parentElement; if(!wrap||!root.querySelector(editorSel))continue;
   const existing=triggers.get(root);if(existing){measure(existing,emoji!);existing.title=ui('quick.title');existing.setAttribute('aria-label',existing.title);continue}
   if(!style){style=document.createElement('style');style.textContent=triggerCSS;document.head.append(style)}
   const b=protectOwnUI(document.createElement('button'));b.type='button';b.dataset.nya='';b.dataset.nyaPhraseTrigger='';b.setAttribute('aria-haspopup','dialog');b.setAttribute('aria-expanded','false');b.title=ui('quick.title');b.setAttribute('aria-label',b.title);
   // Native 28-unit emoji uses 2..26 ink bounds (24 units). Give the bubble the same optical bounds.
   b.append(glyph('M14 2C7.35 2 2 6.8 2 13.1c0 2.7 1 5.1 2.7 7L3.5 26l6.4-2.8c1.3.6 2.7.9 4.1.9 6.65 0 12-4.8 12-11S20.65 2 14 2zm0 2.3c5.53 0 9.7 3.85 9.7 8.8s-4.17 8.7-9.7 8.7a10.7 10.7 0 0 1-3.9-.75l-.45-.2-3.1 1.3.58-2.74-.47-.5A8.3 8.3 0 0 1 4.3 13.1c0-4.95 4.17-8.8 9.7-8.8z'));
   b.onmousedown=e=>e.preventDefault();b.onclick=()=>open(root,b);wrap.before(b);triggers.set(root,b);measure(b,emoji!);const peer=emoji!.querySelector('svg');if(peer){peers.set(b,peer);measures.observe(peer)}
  }
 }
 return {sync,dispose(){document.removeEventListener('compositionstart',composition,true);document.removeEventListener('compositionend',composition,true);close();themeObserver.disconnect();measures.disconnect();for(const b of triggers.values())b.remove();triggers.clear();style?.remove()}};
}
