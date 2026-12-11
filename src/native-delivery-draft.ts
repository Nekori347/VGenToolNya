import {hostFiber} from './locale/react-source';
import {editableNativeText} from './native-textarea';

export const finalDeliveryRootSelector='[class*="FinalDeliveryScreen__Container"],.vg__sc-c5258dcf-0';
const frameSelector=':is([class*="InputField__Container"],.vg__sc-28bad0f9-0)';
const ask='nya-delivery-draft-facts',answer='nya-delivery-draft-facts-result';
export type DeliveryTarget={section:HTMLElement;wrapper:HTMLElement;uploader:HTMLElement;input:HTMLTextAreaElement};
export type DeliveryFacts={files:string[];links:string[];context?:string};
export function deliveryTargets(doc:Document):DeliveryTarget[]{
 const result:DeliveryTarget[]=[];
 for(const screen of doc.querySelectorAll(finalDeliveryRootSelector)){
  for(const section of screen.querySelectorAll<HTMLElement>(':scope > .sectionContainer > .finalDeliverySection')){
   const wrappers=section.querySelectorAll<HTMLElement>(':scope > '+frameSelector);
   const uploaders=section.querySelectorAll<HTMLElement>(':scope > .fileUploader');
   if(wrappers.length!==1||uploaders.length!==1)continue;
   const fields=wrappers[0].querySelectorAll<HTMLTextAreaElement>('textarea.formField');
   if(fields.length===1&&editableNativeText(fields[0]))result.push({section,wrapper:wrappers[0],uploader:uploaders[0],input:fields[0]});
  }
 }
 return result;
}
const safeText=(value:unknown)=>{
 if(typeof value!=='string')return '';
 const trimmed=value.trim();
 if(!trimmed||/(?:https?:\/\/|[^\s]+@[^\s]+\.[^\s]+|(?:[A-Za-z]:[\\/])|^\\\\)/i.test(trimmed))return '';
 return trimmed.slice(0,180);
};
export function installDeliveryDraftFacts(doc:Document){
 doc.addEventListener(ask,e=>{
  if(!(e.target instanceof HTMLTextAreaElement))return;
  const target=deliveryTargets(doc).find(t=>t.input===e.target);
  if(!target)return;
  let items:unknown[]|undefined,context:string|undefined;
  for(let f=hostFiber(target.uploader),i=0;f&&i++<65;f=f.return){
   const p=f.memoizedProps;
   if(p?.className==='fileUploader'&&typeof p.addFile==='function'&&typeof p.addLink==='function'&&Array.isArray(p.items)){
    items=p.items;break;
   }
  }
  const seen=new Set<unknown>();
  for(let f=hostFiber(target.input),i=0;f&&!context&&i++<100;f=f.return){
   const p=f.memoizedProps,b=[p?.value?.store,p?.store];
   for(let c=f.dependencies?.firstContext,j=0;c&&j++<25;c=c.next)b.push(c.memoizedValue?.store);
   for(const store of b){
    if(!store||seen.has(store)||typeof store.getState!=='function'||typeof store.subscribe!=='function')continue;
    seen.add(store);
    try{
     const entry=store.getState()?.commission;
     if(entry?.isModalOpen===false)continue;
     context=safeText(entry?.body?.service?.title)||undefined;
    }catch{}
   }
  }
  const files:string[]=[],links:string[]=[];
  for(const entry of items?.slice(0,60)??[]){
   if(!entry||typeof entry!=='object')continue;
   const item=entry as {type?:unknown;name?:unknown;originalFileName?:unknown};
   if(item.type==='FILE') files.push(safeText(item.name)||safeText(item.originalFileName)||'File');
   else if(item.type==='LINK') links.push(safeText(item.name)||'Link');
  }
  target.input.dispatchEvent(new CustomEvent(answer,{detail:JSON.stringify({files,links,context})}));
 });
}
export function readDeliveryFacts(input:HTMLTextAreaElement):DeliveryFacts{
 let facts:DeliveryFacts={files:[],links:[]};
 const receive=(event:Event)=>{
  try{const value=JSON.parse(String((event as CustomEvent).detail));
   const list=(v:unknown)=>Array.isArray(v)?v.slice(0,60).map(safeText).filter(Boolean):[];
   facts={files:list(value?.files),links:list(value?.links),context:safeText(value?.context)||undefined};
  }catch{}
 };
 input.addEventListener(answer,receive);
 try{input.dispatchEvent(new Event(ask,{bubbles:true}))}finally{input.removeEventListener(answer,receive)}
 return facts;
}
