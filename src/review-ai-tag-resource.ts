import type {Preset} from './core';

export const reviewAiTagKind='reviewAiTag' as const;
export const writingPointKinds=[reviewAiTagKind,'privateWritingPoint','deliveryWritingPoint','scopeWritingPoint'] as const;
export type WritingPointResource=typeof writingPointKinds[number];
export type WritingPointKind=typeof import('./ai-business').aiBusinessKinds[number];
export const writingPointResource={review:reviewAiTagKind,private:'privateWritingPoint',delivery:'deliveryWritingPoint',scope:'scopeWritingPoint'} as const;
export const orderWritingPoint={orderReview:'review',orderPrivateNote:'private',orderDelivery:'delivery',orderScope:'scope'} as const;
export const writingPointKindForResource=(resource:string)=> (Object.keys(writingPointResource) as WritingPointKind[]).find(kind=>writingPointResource[kind]===resource);
export const writingPointForPreset=(kind:string):WritingPointKind|undefined=>Object.prototype.hasOwnProperty.call(orderWritingPoint,kind)?orderWritingPoint[kind as keyof typeof orderWritingPoint]:undefined;
export const isWritingPointResource=(kind:unknown):kind is WritingPointResource=>writingPointKinds.some(value=>kind===value);
export const reviewAiTagMax=80;
export const reviewAiTagLimit=150;
export const reviewAiTagText=(value:unknown)=>typeof value==='string'?value.trim().replace(/\s+/gu,' ').slice(0,reviewAiTagMax):'';
const tagIdentity=(value:string)=>value.normalize('NFKC').toLocaleLowerCase();
export const reviewAiTagResources=(items:readonly Preset[],kind:WritingPointKind='review')=>items.filter(row=>row.kind===writingPointResource[kind]&&!!reviewAiTagText(row.text));
export function reviewAiTagIds(values:unknown):string[]{
 if(!Array.isArray(values))return [];
 return [...new Set(values.filter((id):id is string=>typeof id==='string'&&id.length>0&&id.length<=160))].slice(0,reviewAiTagLimit).sort();
}
export function validReviewAiTag(value:string,items:readonly Preset[],except?:string,kind:WritingPointKind='review'){
 const label=reviewAiTagText(value),tags=reviewAiTagResources(items,kind);
 return !!label&&value.trim().replace(/\s+/gu,' ').length<=reviewAiTagMax&&
  (except||tags.length<reviewAiTagLimit)&&!tags.some(item=>item.id!==except&&tagIdentity(reviewAiTagText(item.text))===tagIdentity(label));
}
export const resolveReviewAiTags=(items:readonly Preset[],ids:readonly string[],kind:WritingPointKind='review')=>reviewAiTagResources(items,kind).filter(item=>ids.includes(item.id)).map(item=>reviewAiTagText(item.text));
