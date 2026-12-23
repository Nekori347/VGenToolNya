import {committedOwnerPath} from './react-committed';
import {orderDraftOwner,orderProvider} from './order-draft-owner';
import {editableNativeText} from './native-textarea';

export const finalDeliveryRootSelector='[class*="FinalDeliveryScreen__Container"],.vg__sc-c5258dcf-0';
const frameSelector=':is([class*="InputField__Container"],.vg__sc-28bad0f9-0)';
const ask='nya-delivery-draft-facts',answer='nya-delivery-draft-facts-result';
export type DeliveryTarget={section:HTMLElement;wrapper:HTMLElement;uploader:HTMLElement;input:HTMLTextAreaElement};
export type DeliveryFacts={files:string[];links:string[];context?:string;scope?:string};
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
  const owner=orderDraftOwner(target.input);
  if(!owner||orderProvider(target.uploader)!==owner.store)return;
  const p=committedOwnerPath(target.uploader).map(f=>f.memoizedProps).find(p=>p?.className==='fileUploader'&&typeof p.addFile==='function'&&typeof p.addLink==='function'&&Array.isArray(p.items));
  if(!p)return;
  const items=p.items as any[],orderID=owner.state.commission.body.commissionID;
  if(items.some(item=>item?.extraIdentifiers?.commissionID&&item.extraIdentifiers.commissionID!==orderID))return;
  const context=safeText(owner.state.commission.body.service?.title)||undefined;
  const files:string[]=[],links:string[]=[];
  for(const entry of items?.slice(0,60)??[]){
   if(!entry||typeof entry!=='object')continue;
   const item=entry as {type?:unknown;name?:unknown;originalFileName?:unknown};
   if(item.type==='FILE') files.push(safeText(item.name)||safeText(item.originalFileName)||'File');
   else if(item.type==='LINK') links.push(safeText(item.name)||'Link');
  }
  target.input.dispatchEvent(new CustomEvent(answer,{detail:JSON.stringify({files,links,context,scope:owner.scope})}));
 });
}
export function readDeliveryFacts(input:HTMLTextAreaElement):DeliveryFacts{
 let facts:DeliveryFacts={files:[],links:[]};
 const receive=(event:Event)=>{
  try{const value=JSON.parse(String((event as CustomEvent).detail));
   const list=(v:unknown)=>Array.isArray(v)?v.slice(0,60).map(safeText).filter(Boolean):[];
   if(typeof value?.scope!=='string'||!/^[\w-]{1,100}:[\w-]{1,100}:\d+:\d+$/.test(value.scope))return;
   facts={scope:value.scope,files:list(value?.files),links:list(value?.links),context:safeText(value?.context)||undefined};
  }catch{}
 };
 input.addEventListener(answer,receive);
 try{input.dispatchEvent(new Event(ask,{bubbles:true}))}finally{input.removeEventListener(answer,receive)}
 return facts;
}
