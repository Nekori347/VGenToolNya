import {nativeAccent} from './native-accent';
import type {Config} from './core';
import {ui} from './locale/ui-language';
import {theme} from './ui';

const root=':is([class*="FinalDeliveryScreen__Container"],.vg__sc-c5258dcf-0)';
const area=root+' .finalDeliverySection';
const styleText=`
[data-nya-delivery-drop]{position:relative}
[data-nya-delivery-shade]{position:absolute;inset:0;z-index:10;display:grid;place-items:center;pointer-events:none;border-radius:inherit;border:2px dashed ${nativeAccent.deep};background:color-mix(in srgb,${nativeAccent.fill} 24%,rgb(255 255 255 / .96));color:${nativeAccent.deep};font-size:1rem;font-weight:650;text-align:center;padding:1em}
[data-nya-delivery-shade][data-dark]{border-color:${nativeAccent.fill};background:color-mix(in srgb,${nativeAccent.vivid} 14%,rgb(33 33 46 / .96));color:${nativeAccent.fill}}
[data-nya-delivery-shade][hidden]{display:none}
`;

/** FinalDeliveryScreen renders its private uploader and verified media as different siblings.
 * Only the private uploader's labelled picker participates in the existing change workflow. */
export function findDeliveryPicker(section:HTMLElement){
 const buttons=[...section.querySelectorAll<HTMLButtonElement>(':scope > .fileUploader label[for] button.uploadButton')];
 if(buttons.length!==1)return;
 const button=buttons[0], label=button.closest<HTMLLabelElement>('label[for]');
 const picker=label?.control, uploader=button.closest('.fileUploader');
 if(!(picker instanceof HTMLInputElement)||picker.type!=='file'||!uploader?.contains(picker)||
    button.disabled||button.getAttribute('aria-disabled')==='true'||picker.matches(':disabled'))return;
 return picker;
}
function hasFiles(event:DragEvent){return event.dataTransfer?.types.includes('Files')===true}
function install(section:HTMLElement, config:()=>Config){
 const listener=new AbortController(), options={signal:listener.signal};
 const overlay=document.createElement('span');
 overlay.dataset.nya='';overlay.dataset.nyaDeliveryShade='';
 overlay.setAttribute('aria-hidden','true');overlay.hidden=true;
 section.dataset.nyaDeliveryDrop='';section.append(overlay);
 let depth=0,leaveFrame=0;
 const hide=()=>{depth=0;cancelAnimationFrame(leaveFrame);overlay.hidden=true};
 const show=()=>{
  cancelAnimationFrame(leaveFrame);
  const point=section.querySelector<HTMLElement>(':scope > [data-nya-delivery-ai]');
  overlay.style.bottom=point?Math.max(0,section.getBoundingClientRect().bottom-point.getBoundingClientRect().top-parseFloat(getComputedStyle(section).paddingBottom))+'px':'';
  if(overlay.hidden){theme(overlay,config());overlay.textContent=ui('delivery.releaseFiles');overlay.hidden=false}
 };
 const outsideAi=(event:DragEvent)=>!(event.target instanceof Element&&event.target.closest('[data-nya-delivery-ai],[data-nya-delivery-back]'));
 section.addEventListener('dragenter',event=>{
  if(!outsideAi(event)||!hasFiles(event)||!findDeliveryPicker(section))return;
  event.preventDefault();++depth;show();
 },options);
 section.addEventListener('dragover',event=>{
  if(!outsideAi(event)){hide();return}
  if(!hasFiles(event)||!findDeliveryPicker(section))return;
  event.preventDefault();event.dataTransfer.dropEffect='copy';depth=Math.max(1,depth);show();
 },options);
 section.addEventListener('dragleave',event=>{
  if(overlay.hidden)return;
  depth=Math.max(0,depth-1);
  if(event.relatedTarget instanceof Node&&section.contains(event.relatedTarget))return;
  // Descendant transitions can omit relatedTarget on native file drags; wait one paint.
  if(depth===0||event.relatedTarget instanceof Node){
   cancelAnimationFrame(leaveFrame);leaveFrame=requestAnimationFrame(hide);
  }
 },options);
 section.addEventListener('drop',event=>{
  hide();
  const files=event.dataTransfer?.files, picker=findDeliveryPicker(section);
  if(!outsideAi(event)||!picker||!hasFiles(event)||!files?.length)return;
  event.preventDefault();event.stopPropagation();
  // The site's own FileUploader handles single-file naming, multi-file upload and failures.
  picker.files=files;
  picker.dispatchEvent(new Event('change',{bubbles:true}));
 },options);
 const sync=()=>{if(!findDeliveryPicker(section))hide()};
 return {sync,dispose:()=>{hide();listener.abort();overlay.remove();delete section.dataset.nyaDeliveryDrop}};
}

export function createDeliveryDrop(config:()=>Config){
 const mounts=new Map<HTMLElement,ReturnType<typeof install>>();
 let style:HTMLStyleElement;
 const sync=()=>{
  const active=new Set(document.querySelectorAll<HTMLElement>(area));
  for(const [section,mount] of mounts)if(!active.has(section)){mount.dispose();mounts.delete(section)}
  for(const section of active){
   const mounted=mounts.get(section);
   if(mounted){mounted.sync();continue}
   if(!findDeliveryPicker(section))continue;
   if(!style){style=document.createElement('style');style.dataset.nya='';style.textContent=styleText;document.head.append(style)}
   mounts.set(section,install(section,config));
  }
 };
 const changes=(records:MutationRecord[])=>{
  if(records.some(r=>{
   const target=r.target instanceof Element?r.target:null;
   if(target?.closest('[data-nya]'))return false;
   if(r.type==='attributes')return !!target?.closest(area);
   const relevant=[...r.addedNodes,...r.removedNodes].filter((n):n is Element=>n instanceof Element&&!n.matches('[data-nya]'));
   return relevant.some(n=>n.matches(root)||!!n.querySelector(root)||!!target?.closest(root));
  }))sync();
 };
 return {sync,changes,dispose:()=>{for(const mount of mounts.values())mount.dispose();mounts.clear();style?.remove()}};
}

