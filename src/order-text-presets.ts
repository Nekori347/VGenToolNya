import {orderPresetKinds,type Preset,type Config} from './core';
import type {WorkEntry} from './work-presets';
import type {ResourceChanges} from './resource-changes';
import {ui} from './locale/ui-language';
import {wp} from './work-preset-copy';
import {decodeClientReview,reviewSignature,reviewLineEndings,type ClientReviewDraft} from './review-preset-state';
import {resolveReviewAiTags,reviewAiTagResources,writingPointKinds,writingPointForPreset,writingPointResource,reviewAiTagIds,orderWritingPoint} from './review-ai-tag-resource';
import {reviewCaption,reviewPreview} from './review-preset-editor';

export {orderPresetKinds};
export type OrderPresetKind=typeof orderPresetKinds[number];
export const orderPresetSetting={orderScope:'orderScopePresets',orderDelivery:'orderDeliveryPresets',orderReview:'orderReviewPresets',orderPrivateNote:'orderPrivateNotePresets'} as const;
export const orderPresetManagerKinds=[...orderPresetKinds,...writingPointKinds] as const;
export type OrderPresetManagerKind=typeof orderPresetManagerKinds[number];
export const orderPresetRoute=(kind:OrderPresetManagerKind)=>'orders/presets/'+kind;
export const orderPresetEnabled=(cfg:Config,kind:OrderPresetKind)=>cfg[orderPresetSetting[kind]];
export const orderPresetLabel=(key:string,values:Record<string,string|number>={})=>ui('orderPreset.'+key,values);
export const orderPresetTabs=(kind:OrderPresetManagerKind):readonly OrderPresetManagerKind[]=>{
 for(const [preset,pointKind] of Object.entries(orderWritingPoint)){
  const point=writingPointResource[pointKind];
  if(kind===preset||kind===point)return [preset as OrderPresetKind,point];
 }
 return ['orderScope'];
};
export const orderPresetManagerLabel=(kind:OrderPresetManagerKind)=>orderPresetLabel(kind==='orderScope'?'manage':kind);

export function orderPresetEntries(all:Preset[],kind:OrderPresetManagerKind):WorkEntry[]{
 return all.filter(item=>item.kind===kind).flatMap(resource=>{
  const review=kind==='orderReview'?decodeClientReview(resource.text):undefined;
  const pointKind=writingPointForPreset(kind),refs=review?.localTagIds??resource.pointIds??[],points=pointKind&&resolveReviewAiTags(all,refs,pointKind).join(' · ');
  return kind==='orderReview'&&!review?[]:[{id:resource.id,kind:'description' as const,child:false,resource,value:{description:[review?reviewPreview(review):resource.text,points].filter(Boolean).join('\n')}}];
 });
}
export function matchingOrderPreset(entries:WorkEntry[],value:string,last?:string,pointIds?:string[],all?:Preset[],kind?:OrderPresetKind){
 if(!value.trim()&&!pointIds?.length)return;
 const pointKind=kind&&writingPointForPreset(kind),known=pointKind&&all&&new Set(reviewAiTagResources(all,pointKind).map(p=>p.id));
 const signature=(ids:unknown)=>reviewAiTagIds(ids).filter(id=>!known||known.has(id)).join('\0');
 const matching=entries.filter(item=>reviewLineEndings(item.resource.text)===reviewLineEndings(value)&&(pointIds===undefined||signature(item.resource.pointIds)===signature(pointIds)));
 return matching.find(item=>item.id===last)??matching[0];
}
export function matchingClientReviewPreset(entries:WorkEntry[],value:ClientReviewDraft,last?:string,resources?:Preset[]){
 const known=resources&&new Set(reviewAiTagResources(resources).map(row=>row.id));
 const sign=(row:ClientReviewDraft|undefined)=>row&&reviewSignature(known?{...row,localTagIds:row.localTagIds?.filter(id=>known.has(id))}:row);
 const signature=sign(value);if(!signature)return;
 const matching=entries.filter(item=>sign(decodeClientReview(item.resource.text))===signature);
 return matching.find(item=>item.id===last)??matching[0];
}
export const orderPresetCaption=(kind:OrderPresetKind,entry:WorkEntry)=>{
 if(kind==='orderReview'){const row=decodeClientReview(entry.resource.text);if(row)return reviewCaption(row)}
 return entry.resource.text.trim()||entry.value.description?.trim()||orderPresetLabel(kind);
};
export function changeOrderPreset(current:Preset[],kind:OrderPresetManagerKind,source:string,target:string,after:boolean):ResourceChanges|undefined{
 if(source===target)return;
 const ids=current.filter(item=>item.kind===kind).map(item=>item.id);
 if(!ids.includes(source)||!ids.includes(target))return;
 const ordered=ids.filter(id=>id!==source);ordered.splice(ordered.indexOf(target)+(after?1:0),0,source);
 if(ordered.every((id,i)=>id===ids[i]))return;
 return {items:[],order:ordered,orderBefore:ids};
}
export function orderPickerWords(kind:OrderPresetManagerKind){
 return (k:string,values:Record<string,string|number>={})=>k==='kind.description'?orderPresetLabel(kind):
  k==='choosePreset'?orderPresetLabel(({orderScope:'chooseScope',orderDelivery:'chooseDelivery',orderReview:'chooseReview',orderPrivateNote:'choosePrivateNote',reviewAiTag:'reviewAiTag',privateWritingPoint:'privateWritingPoint',deliveryWritingPoint:'deliveryWritingPoint',scopeWritingPoint:'scopeWritingPoint'})[kind]):wp(k,values);
}

