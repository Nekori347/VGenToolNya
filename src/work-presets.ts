import type {Preset} from './core';
import {sameResourceValue} from './resource-changes';

export const workKinds=['global','title','description','discovery','tags'] as const;
export type WorkKind=typeof workKinds[number];
export type WorkField=Exclude<WorkKind,'global'>;
export type DiscoveryOption={optionID:string;slug?:string;label:string;allowMultipleSelections?:boolean;variants:{variantID:string;label:string;slug?:string}[]};
export type DiscoveryValues=Record<string,string|string[]>|string[];
export type CharacterRef={characterID:string;characterConceptID:string};
export type ServiceValue={enabled:boolean;id:string;account?:string};
export type CharacterValue={enabled:boolean;refs:CharacterRef[];account?:string};
export const warningKeys=['suggestive','sexual','violent','other','flashing','violence','artisticNudity','revealing'] as const;
export const gatedWarnings=['suggestive','sexual','violence'] as const;
export type SensitiveValue={enabled:boolean;warnings:Partial<Record<typeof warningKeys[number],boolean>> & {otherLabel?:string}};
export type WorkFields={
 title?:string;description?:string;discoveryValues?:DiscoveryValues;discoverySchema?:DiscoveryOption[];
 tags?:TagRecord[];linkedService?:ServiceValue;characters?:CharacterValue;sensitive?:SensitiveValue;visibility?:'draft'|'public';
};
// Disabled editor values are kept outside the fields that the native writer
// and older extension builds recognize. Re-enabling moves the value back.
export type WorkValues=WorkFields&{inactive?:WorkFields;fieldNotes?:Partial<Record<WorkField,string>>};
export type TagRecord={tag:string;note?:string};
export type PresetContext={account?:string;services?:{id:string;label:string}[];characters?:(CharacterRef&{label:string})[];discoverySchema?:DiscoveryOption[];tagLimit?:number;titleLimit?:number;canTagCharacters?:boolean;warningKeys?:readonly string[];adultWarningsAllowed?:boolean;visibility?:boolean};
export const fieldProperty={title:'title',description:'description',discovery:'discoveryValues',tags:'tags'} as const;
export const propertyOrder=['title','description','discoveryValues','tags','linkedService','characters','sensitive','visibility'] as const;
const record=(value:unknown):value is Record<string,any>=>!!value&&typeof value==='object'&&!Array.isArray(value);
const string=(v:unknown)=>typeof v==='string'?v:'';
export function json(text:string){try{return JSON.parse(text)}catch{return undefined}}
export const tagKey=(value:unknown)=>string(value).trim().replace(/\s+/g,' ').toLowerCase();
export const validSearchTag=(value:string)=>value.length<=50&&/^[a-z0-9]+(?: [a-z0-9]+)*$/.test(value);
export function storedTagRecords(values:unknown):TagRecord[]{
 if(!Array.isArray(values))return [];
 return values.flatMap(value=>{
  const tag=typeof value==='string'?value:string(value?.tag??value?.value),note=string(value?.note);
  return tag.trim()?[note?{tag,note}:{tag}]:[];
 });
}
export function tagRecords(values:unknown):TagRecord[]{
 const result=new Map<string,TagRecord>();
 for(const value of Array.isArray(values)?values:[]){
  const tag=tagKey(typeof value==='string'?value:value?.tag??value?.value),note=string(value?.note).trim();
  if(tag&&!result.has(tag))result.set(tag,note?{tag,note}:{tag});
 }
 return [...result.values()];
}
export const tagNames=(values:unknown)=>tagRecords(values).map(t=>t.tag);
export function parseTagEntries(text:string){
 let token='',depth=0;const entries:string[]=[];
 const insert=()=>{if(token.trim())entries.push(token.trim());token=''};
 for(const c of text){if(c==='【')depth++;if(c==='】')depth=Math.max(0,depth-1);if(/[\n,，、]/.test(c)&&!depth)insert();else token+=c}
 insert();return tagRecords(entries.map(entry=>{const m=entry.match(/^(.*?)\s*【([\s\S]*)】$/);return {tag:m?m[1]:entry,note:m?.[2]}}));
}
export function checkedTags(values:unknown,limit:number){
 if(!Array.isArray(values))throw Error('invalidTags');
 const tags=tagNames(values);
 if(tags.some(tag=>!validSearchTag(tag)))throw Error('invalidTags');
 if(tags.length>limit)throw Error('limitTags');
 return tags;
}
export function normalizeSchema(raw:unknown):DiscoveryOption[]{
 const list:DiscoveryOption[]=[];
 for(const option of Array.isArray(raw)?raw:[]){
  const optionID=string(option?.optionID??option?.id).trim();
  if(!optionID||list.some(other=>other.optionID===optionID))continue;
  const variants=(Array.isArray(option.variants)?option.variants:[]).flatMap(r=>{
   const variantID=string(r?.variantID??r?.id??r?.value??r?.variantKey??r?.searchCategoryVariantKey??r?.name).trim();
   return variantID?[{variantID,label:string(r?.label??r?.name)||variantID,slug:string(r?.slug)||undefined}]:[];
  });
  if(variants.length)list.push({optionID,label:string(option.label??option.name)||optionID,slug:string(option.slug)||undefined,allowMultipleSelections:option.allowMultipleSelections===true,variants});
 }
 return list;
}
export function discoveryKeys(value:DiscoveryValues){
 if(Array.isArray(value))return [...new Set(value.filter(k=>typeof k==='string'&&k.length>0))];
 return Object.entries(value??{}).flatMap(([id,v])=>[...(Array.isArray(v)?v:[v])].filter(Boolean).map(key=>id+'_'+key));
}
export function discoveryFromKeys(value:DiscoveryValues,schema:DiscoveryOption[]){
 if(!Array.isArray(value))return structuredClone(value??{});
 const keys=new Set(value);
 return Object.fromEntries(schema.flatMap(o=>{
  const ids=o.variants.filter(v=>keys.has(o.optionID+'_'+v.variantID)).map(v=>v.variantID);
  return ids.length?[[o.optionID,o.allowMultipleSelections?ids:ids[0]]]:[];
 }));
}
const discovery=(value:unknown):DiscoveryValues|undefined=>Array.isArray(value)
 ?value.filter((i):i is string=>typeof i==='string')
 :record(value)?Object.fromEntries(Object.entries(value).flatMap<[string,string|string[]]>(([k,v])=>
  typeof v==='string'?[[k,v]]:Array.isArray(v)?[[k,v.filter(x=>typeof x==='string')]]:[])):undefined;
export function normalizeWork(raw:unknown,allowInactive=true):WorkValues{
 const result:WorkValues={};if(!record(raw))return result;
 for(const key of ['title','description'] as const)if(typeof raw[key]==='string')result[key]=raw[key];
 const d=discovery(raw.discoveryValues);if(d!==undefined){result.discoveryValues=d;result.discoverySchema=normalizeSchema(raw.discoverySchema)}
 if(Array.isArray(raw.tags))result.tags=storedTagRecords(raw.tags);
 if(record(raw.linkedService)&&typeof raw.linkedService.enabled==='boolean')result.linkedService={enabled:raw.linkedService.enabled,id:string(raw.linkedService.id),...(string(raw.linkedService.account)?{account:raw.linkedService.account}:{})};
 if(record(raw.characters)&&typeof raw.characters.enabled==='boolean'&&Array.isArray(raw.characters.refs)){
  const refs=new Map<string,CharacterRef>();
  for(const item of raw.characters.refs){
   const characterID=string(item?.characterID),characterConceptID=string(item?.characterConceptID);
   if(characterID&&characterConceptID)refs.set(JSON.stringify([characterID,characterConceptID]),{characterID,characterConceptID});
  }
  result.characters={enabled:raw.characters.enabled,refs:[...refs.values()],...(string(raw.characters.account)?{account:raw.characters.account}:{})};
 }
 if(record(raw.sensitive)&&typeof raw.sensitive.enabled==='boolean'){
  const src=record(raw.sensitive.warnings)?raw.sensitive.warnings:{};
  const warnings=Object.fromEntries(warningKeys.flatMap(key=>typeof src[key]==='boolean'?[[key,src[key]]]:[])) as SensitiveValue['warnings'];
  if(typeof src.otherLabel==='string')warnings.otherLabel=src.otherLabel;
  result.sensitive={enabled:raw.sensitive.enabled,warnings};
 }
 if(allowInactive&&record(raw.fieldNotes)){
  const notes=Object.fromEntries(Object.keys(fieldProperty).flatMap(field=>
   typeof raw.fieldNotes[field]==='string'?[[field,raw.fieldNotes[field]]]:[]));
  if(Object.keys(notes).length)result.fieldNotes=notes;
 }
 if(raw.visibility==='draft'||raw.visibility==='public')result.visibility=raw.visibility;
 if(allowInactive&&record(raw.inactive)){
  const hidden=normalizeWork(raw.inactive,false);
  for(const key of propertyOrder)if(Object.hasOwn(result,key))delete hidden[key];
  if(!Object.hasOwn(hidden,'discoveryValues'))delete hidden.discoverySchema;
  if(Object.keys(hidden).length)result.inactive=hidden;
 }
 return result;
}
export function workFromPreset(p:Preset):WorkValues{
 switch(p.kind){
  case 'global':return normalizeWork(json(p.text));
  case 'title':return {title:p.text};
  case 'description':return {description:p.text};
  case 'discovery':return normalizeWork({discoveryValues:json(p.text),discoverySchema:p.schema});
  case 'tags':return normalizeWork({tags:json(p.text)});
  default:return {};
 }
}
export type WorkEntry={id:string;resource:Preset;kind:WorkKind;child:boolean;value:WorkValues};
export function workEntries(presets:Preset[],kind:WorkKind):WorkEntry[]{
 return presets.flatMap<WorkEntry>(resource=>{
  const value=workFromPreset(resource);
  if(resource.kind===kind)return [{id:resource.id,resource,kind,child:false,value}];
  if(kind!=='global'&&kind!=='tags'&&resource.kind==='global'&&Object.hasOwn(value,fieldProperty[kind])){
   const slice=kind==='discovery'?{discoveryValues:value.discoveryValues,discoverySchema:value.discoverySchema}:{[fieldProperty[kind]]:value[fieldProperty[kind]]};
   return [{id:'child:'+resource.id,resource,kind,child:true,value:slice}];
  }
  return [];
 });
}
export function serializeWork(kind:WorkKind,raw:WorkValues,previous?:Preset):{text:string;schema?:any[]}{
 const p=normalizeWork(raw);
 if(kind==='global'){
  const previousRaw=json(previous?.text??'');
  const current=record(previousRaw)?{...previousRaw}:{};
  for(const key of [...propertyOrder,'discoverySchema','fieldNotes','inactive'])delete current[key];
  return {text:JSON.stringify({...current,...p}),schema:p.discoverySchema??p.inactive?.discoverySchema??[]};
 }
 if(kind==='discovery')return {text:JSON.stringify(p.discoveryValues??{}),schema:p.discoverySchema??[]};
 if(kind==='tags')return {text:JSON.stringify(p.tags??[])};
 return {text:p[kind]??''};
}
export function updateWorkChild(parent:Preset,kind:WorkField,raw:WorkValues,note?:string):Preset{
 const value=workFromPreset(parent);
 const key=fieldProperty[kind];
 (value as any)[key]=structuredClone(raw[key]);
 if(kind==='discovery')value.discoverySchema=structuredClone(raw.discoverySchema??[]);
 if(note!==undefined){value.fieldNotes??={};if(note)value.fieldNotes[kind]=note;else delete value.fieldNotes[kind]}
 return {...parent,...serializeWork('global',value,parent)};
}
export const sameCharacter=(a:CharacterRef,b:CharacterRef)=>a.characterID===b.characterID&&a.characterConceptID===b.characterConceptID;
export function orderedWork(before:Preset[],kind:WorkKind,fromId:string,toId:string,after=false){
 const subset=before.filter(p=>p.kind===kind),from=subset.findIndex(r=>r.id===fromId);
 if(fromId===toId||from<0||!subset.some(p=>p.id===toId))return before;
 const [fromItem]=subset.splice(from,1);const to=subset.findIndex(r=>r.id===toId)+(after?1:0);
 subset.splice(to,0,fromItem);let i=0;return before.map(p=>p.kind===kind?subset[i++]:p);
}
/** A preset owns exactly the fields it explicitly saved; editor-only notes
    and discovery label metadata can never take part in native matching. */
export const enabledWorkFields=(value:WorkValues)=>propertyOrder.filter(key=>Object.hasOwn(value,key));
export function workMatches(saved:WorkValues,current:WorkValues){
 const fields=enabledWorkFields(saved);
 return fields.length>0&&fields.every(key=>sameDraftField(key,saved,current));
}
export type NativeDraftKey=typeof propertyOrder[number];
export function sameDraftField(key:NativeDraftKey,expected:WorkValues,actual:WorkValues){
 return Object.hasOwn(expected,key)&&Object.hasOwn(actual,key)&&sameResourceValue(workComparable(expected,key),workComparable(actual,key));
}
function workComparable(values:WorkValues,key:typeof propertyOrder[number]):unknown{
 switch(key){
  case 'description':{
   const text=values.description??'',parsed=json(text);
   const nodes=Array.isArray(parsed)&&parsed.length?parsed:[{type:'paragraph',children:[{text}]}];
   return nodes;
  }
  case 'discoveryValues':return [...new Set(discoveryKeys(values.discoveryValues??{}))].sort();
  case 'tags':return tagNames(values.tags).sort();
  case 'linkedService':{const v=values.linkedService;return v.enabled?[true,v.id]:[false]}
  case 'characters':{const v=values.characters;return v.enabled?[true,v.refs.map(r=>JSON.stringify([r.characterID,r.characterConceptID])).sort()]:[false]}
  case 'sensitive':{const v=values.sensitive,w=v.warnings;return v.enabled?[true,warningKeys.filter(key=>w[key]===true),w.other===true?w.otherLabel??'':'']:[false]}
  default:return values[key];
 }
}
export function matchedWork(entries:WorkEntry[],current:WorkValues){
 const exact=entries.filter(entry=>{
  for(const key of ['linkedService','characters'] as const){
   const a=entry.value[key],b=current[key];
   if(a?.enabled&&a.account&&b?.account&&a.account!==b.account)return false;
  }
  return workMatches(entry.value,current);
 });
 return exact.sort((a,b)=>
  propertyOrder.filter(key=>Object.hasOwn(b.value,key)).length-propertyOrder.filter(key=>Object.hasOwn(a.value,key)).length||Number(a.child)-Number(b.child))[0];
}

/** Old display-only names survive as secondary notes when they add information. */
export function workEntryNote(entry:WorkEntry){
 if(entry.child){
  const parent=workFromPreset(entry.resource);
  return parent.fieldNotes?.[entry.kind as WorkField]??workEntryNote({...entry,kind:'global',child:false,value:parent});
 }
 const name=entry.resource.name?.trim()??'',note=entry.resource.note?.trim()??'';
 const value=entry.value;
 const primary=value.title?.trim()||(entry.kind==='description'&&typeof json(value.description??'')!=='object'?value.description?.trim():'');
 const key=(v:string)=>v.replace(/\s+/g,' ').trim().toLowerCase();
 return name&&key(name)!==key(primary??'')&&!note.split('\n').some(line=>key(line)===key(name))?[note,name].filter(Boolean).join('\n'):note;
}
