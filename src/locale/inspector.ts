import {el,button,mount} from '../ui';
import {inspectResource} from '../localize';
import {ui} from './ui-language';

export function createLocaleInspector(){
 let destroy:(()=>void)|undefined;
 function enable(enabled?:boolean){
  if(destroy&&enabled!==true){destroy();return false}
  if(!destroy&&enabled!==false){
   const {host,root}=mount(document.body);host.dataset.nyaLocaleInspector='';
   host.style.cssText='position:fixed;z-index:2147483646;right:12px;bottom:12px;width:min(390px,calc(100vw - 24px));';
   const box=el('section','',root);box.className='card panel';
   el('h3',ui('language.inspect'),box);
   const info=el('pre',ui('language.inspectHint'),box);
   info.style.cssText='white-space:pre-wrap;overflow:auto;max-height:35vh;overflow-wrap:anywhere';
   let id='';
   const copy=button(box,ui('language.copyIds'),()=>navigator.clipboard.writeText(id));
   copy.disabled=true;
   const events=new AbortController();
   const close=()=>{events.abort();host.remove();destroy=undefined};
   button(box,ui('language.inspectStop'),close);
   const hover=(event:PointerEvent)=>{
    if(event.composedPath().includes(host))return;
    const element=event.composedPath().find(node=>node instanceof Element) as Element;
    if(!element||element.closest('[data-nya]'))return;
    const resource=inspectResource(element);
    if(!resource)return;
    id=resource.messageId+'\n'+resource.componentId+(resource.structuralId?'\n'+resource.structuralId:'');
    info.textContent=id+'\n\n'+ui('language.original')+': '+resource.original+'\n'+ui('language.translation')+': '+(resource.translation??'—')+'\n\n'+(resource.contract?.target||'')+'\n'+(resource.contract?.properties.join(', ')||'')+(resource.layout?'\n'+JSON.stringify(resource.layout):'');
    copy.disabled=false;
   };
   document.addEventListener('pointerover',hover,{signal:events.signal,capture:true});
   document.addEventListener('keydown',event=>{if(event.key==='Escape')close()},{signal:events.signal});
   destroy=close;
  }
  return !!destroy;
 }
 return {enable,dispose:()=>destroy?.()};
}
