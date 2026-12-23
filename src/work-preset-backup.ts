import type {Config,Preset} from './core';
import {resourceChanges,sameResourceValue,type ResourceChanges} from './resource-changes';
import {json,normalizeSchema,workKinds,type WorkKind,type DiscoveryOption} from './work-presets';

const format='VGenToolNya-work-presets';
const legacyFormat='vgen-quick-presets';
type WorkPresetConfig=Pick<Config,'presets'|'presetModules'|'autoCollapseDiscovery'|'groupExpanded'>;
export type WorkPresetConfigPatch={
 presetModules?:Partial<Config['presetModules']>;
 autoCollapseDiscovery?:boolean;
 groupExpanded?:Config['groupExpanded'];
};
export type WorkPresetBackup={
 format:typeof format;
 version:1;
 presets:Preset[];
 settings:WorkPresetConfigPatch;
 discoverySchema?:DiscoveryOption[];
};
export type WorkPresetImport={
 source:'native'|'legacy-v9';
 presetChanges:ResourceChanges;
 config:WorkPresetConfigPatch;
 discoverySchema?:DiscoveryOption[];
 added:number;
 updated:number;
 ignored:number;
};

const record=(x:unknown):x is Record<string,any>=>!!x&&typeof x==='object'&&!Array.isArray(x);
const string=(x:unknown):x is string=>typeof x==='string';
const nonEmpty=(x:unknown):x is string=>string(x)&&x.trim().length>0;
const own=(x:object,k:string)=>Object.hasOwn(x,k);
const isWork=(kind:unknown):kind is WorkKind=>(workKinds as readonly unknown[]).includes(kind);
function invalid():never {throw new Error('invalidWorkPresetBackup')}
function rows(value:unknown):unknown[]{if(!Array.isArray(value))invalid();return value}
const optionalRows=(value:unknown)=>value===undefined?[]:rows(value);
const openGroupKeys=(presets:Preset[])=>new Set(['__panel_tags',...presets.filter(item=>item.kind==='tags').map(item=>item.id)]);
function scopedSettings(raw:unknown,groups:Set<string>,legacy=false):WorkPresetConfigPatch {
 if(!record(raw))return {};
 const modules=legacy?raw.modules:raw.presetModules;
 const result:WorkPresetConfigPatch={};
 if(record(modules)){
  const entries=workKinds.filter(key=>typeof modules[key]==='boolean').map(key=>[key,modules[key]]);
  if(entries.length)result.presetModules=Object.fromEntries(entries);
 }
 if(typeof raw.autoCollapseDiscovery==='boolean')result.autoCollapseDiscovery=raw.autoCollapseDiscovery;
 if(record(raw.groupExpanded)){
  const entries=Object.entries(raw.groupExpanded).filter(([key,v])=>groups.has(key)&&typeof v==='boolean'&&!['__proto__','constructor','prototype'].includes(key));
  if(entries.length)result.groupExpanded=Object.fromEntries(entries);
 }
 return result;
}
export function parseWorkPreset(item:unknown):Preset{
 if(!record(item)||!nonEmpty(item.id)||!isWork(item.kind)||!string(item.name)||!string(item.note)||!string(item.text))invalid();
 if(item.schema!==undefined&&!Array.isArray(item.schema))invalid();
 if(item.kind==='global'){const value=json(item.text);if(!validFields(value)||value.inactive!==undefined&&!validFields(value.inactive))invalid();}
 if(item.kind==='discovery'&&!isDiscovery(json(item.text)))invalid();
 if(item.kind==='tags'&&!validTags(json(item.text)))invalid();
 return {id:item.id,kind:item.kind,name:item.name,note:item.note,text:item.text,...(item.schema===undefined?{}:{schema:structuredClone(item.schema)})};
}
const isDiscovery=(x:unknown)=>Array.isArray(x)?x.every(string):
 record(x)&&Object.values(x).every(value=>string(value)||Array.isArray(value)&&value.every(string));
const validTags=(x:unknown)=>Array.isArray(x)&&x.every(t=>string(t)||record(t)&&(string(t.tag)||string(t.value))&&(t.note===undefined||string(t.note)));
function validFields(v:unknown):v is Record<string,any>{
 return record(v)&&['title','description'].every(key=>v[key]===undefined||string(v[key]))&&
  (v.tags===undefined||validTags(v.tags))&&(v.discoveryValues===undefined||isDiscovery(v.discoveryValues))&&
  (v.discoverySchema===undefined||Array.isArray(v.discoverySchema))&&
  (v.visibility===undefined||['draft','public'].includes(v.visibility))&&
  (v.linkedService===undefined||record(v.linkedService)&&typeof v.linkedService.enabled==='boolean'&&string(v.linkedService.id))&&
  (v.characters===undefined||record(v.characters)&&typeof v.characters.enabled==='boolean'&&Array.isArray(v.characters.refs)&&v.characters.refs.every((x:any)=>record(x)&&string(x.characterID)&&string(x.characterConceptID)))&&
  (v.sensitive===undefined||record(v.sensitive)&&typeof v.sensitive.enabled==='boolean'&&record(v.sensitive.warnings));
}
const oldGlobalFields=['title','description','discoveryValues','discoverySchema','tags'] as const;
export function adaptLegacyWorkPreset(kind:WorkKind,item:unknown):Preset{
 if(!record(item)||!nonEmpty(item.id))invalid();
 const name=string(item.name)?item.name:'', note=string(item.note)?item.note:'';
 const preset:Preset={id:item.id,kind,name,note,text:''};
 if(kind==='title'||kind==='description'){
  const value=item.value??item.text;
  if(!string(value))invalid();
  preset.text=value;
  if(kind==='title'){
   // The legacy title's primary label is always its actual title. Keep a
   // separate historical label as a note rather than losing either string.
   const oldName=name.trim(),title=value.trim();
   preset.name=title?value:name;
   if(title&&oldName&&oldName!==title&&!note.split('\n').some(line=>line.trim()===oldName))
    preset.note=note.trim()?note+'\n'+name:name;
  }
 }else if(kind==='tags'){
  if(!validTags(item.tags))invalid();
  // Preserve literal legacy spellings, string/object shape and per-chip notes.
  // The editor normalizes only presentation and native selection, not import.
  preset.text=JSON.stringify(item.tags);
 }else if(kind==='discovery'){
  if(!isDiscovery(item.values))invalid();
  preset.text=JSON.stringify(item.values);
  if(own(item,'schema')){
   if(!Array.isArray(item.schema))invalid();
   preset.schema=normalizeSchema(item.schema);
  }
 }else{
  const fields:Record<string,unknown>={};
  for(const key of oldGlobalFields){
   if(!own(item,key))continue;
   const v=item[key];
   if((key==='title'||key==='description')&&!string(v))invalid();
   if(key==='tags'&&!validTags(v))invalid();
   if(key==='discoveryValues'&&!isDiscovery(v))invalid();
   if(key==='discoverySchema'&&!Array.isArray(v))invalid();
   fields[key]=key==='discoverySchema'?normalizeSchema(v):v;
  }
  preset.text=JSON.stringify(fields);
  if(own(fields,'discoverySchema'))preset.schema=structuredClone(fields.discoverySchema as any[]);
 }
 return preset;
}
function legacyPresets(data:Record<string,any>){
 if(data.copyPresets!==undefined&&!record(data.copyPresets))invalid();
 return [
  ...optionalRows(data.globalPresets).map(p=>adaptLegacyWorkPreset('global',p)),
  ...optionalRows(data.copyPresets?.title).map(p=>adaptLegacyWorkPreset('title',p)),
  ...optionalRows(data.copyPresets?.description).map(p=>adaptLegacyWorkPreset('description',p)),
  ...optionalRows(data.discoveryPresets).map(p=>adaptLegacyWorkPreset('discovery',p)),
  ...optionalRows(data.groups).map(p=>adaptLegacyWorkPreset('tags',p)),
 ];
}
function mergeLegacy(current:Preset,incoming:Preset):Preset{
 const oldTitle=current.kind==='global'?json(current.text)?.title:current.kind==='title'?current.text:'';
 const name=current.name?.trim();
 const oldLabel=name&&name!==incoming.name?.trim()&&name!==oldTitle?.trim()?name:'';
 const notes=[current.note??'', incoming.note??'',oldLabel].flatMap(note=>note.split('\n')).filter(line=>line.trim());
 const note=[...new Set(notes)].join('\n');
 if(incoming.kind!=='global'){
  const result={...current,...incoming,note};
  if(incoming.kind==='discovery'&&!own(incoming,'schema')&&own(current,'schema'))result.schema=current.schema;
  return result;
 }
 const oldFields=json(incoming.text), before=json(current.text);
 const retained=record(before)?before:{};
 const visibleLegacy=Object.fromEntries(Object.entries(oldFields).filter(([key])=>!record(retained.inactive)||!own(retained.inactive,key)));
 const merged={...retained,...visibleLegacy};
 return {...current,...incoming,note,text:sameResourceValue(merged,before)?current.text:JSON.stringify(merged)};
}
export function exportWorkPresetBackup(config:WorkPresetConfig,schema?:DiscoveryOption[]):WorkPresetBackup {
 const presets=config.presets.filter(p=>isWork(p.kind)).map(parseWorkPreset);
 const discoverySchema=normalizeSchema(schema);
 return {format,version:1,presets,settings:scopedSettings(config,openGroupKeys(presets)),...(discoverySchema.length?{discoverySchema}:{})};
}
export function importWorkPresetBackup(input:unknown,current:WorkPresetConfig):WorkPresetImport {
 const data=typeof input==='string'?json(input):input;
 if(!record(data))invalid();
 const legacy=data.type===legacyFormat&&data.version===9;
 if(!legacy&&(data.format!==format||data.version!==1))invalid();
 if(legacy&&!['groups','copyPresets','discoveryPresets','globalPresets'].some(k=>own(data,k)))invalid();
 const incoming=legacy?legacyPresets(data):rows(data.presets).map(parseWorkPreset);
 if(new Set(incoming.map(p=>p.id)).size!==incoming.length)invalid();
 const existing=new Map(current.presets.map(p=>[p.id,p]));
 const matched=new Set<string>();
 const applied:Preset[]=[];
 let added=0,updated=0,ignored=0;
 for(const p of incoming){
  const old=existing.get(p.id);
  if(old&&old.kind!==p.kind){ignored++;continue}
  const next=old&&legacy?mergeLegacy(old,p):p;
  applied.push(next);
  if(old){matched.add(old.id);if(!sameResourceValue(old,next))updated++}
  else added++;
 }
 // Keep resources absent from the import in existing order. Exact backup
 // order is restored among imported IDs, including new entries between old.
 let index=0,remaining=matched.size;
 const result=current.presets.flatMap(p=>{
  if(!matched.has(p.id))return [p];
  remaining--;
  return remaining?[applied[index++]]:applied.slice(index);
 });
 if(!matched.size)result.push(...applied);
 const presetChanges=resourceChanges(current.presets,result);
 const target=result.filter(p=>isWork(p.kind)).map(p=>p.id);
 const natural=[...current.presets.filter(p=>isWork(p.kind)),...applied.filter(p=>!existing.has(p.id))].map(p=>p.id);
 // A work backup must never move chat resources, even if someone reorders
 // them concurrently in another window.
 presetChanges.order=sameResourceValue(target,natural)?undefined:target;
 if(presetChanges.order)presetChanges.orderBefore=current.presets.filter(p=>isWork(p.kind)).map(p=>p.id);
 else delete presetChanges.orderBefore;
 const config=scopedSettings(data.settings,openGroupKeys(applied),legacy);
 if(data.discoverySchema!==undefined&&!Array.isArray(data.discoverySchema))invalid();
 const discoverySchema=normalizeSchema(data.discoverySchema);
 const inferred=legacy?incoming.find(p=>p.schema?.length)?.schema as DiscoveryOption[]|undefined:undefined;
 return {source:legacy?'legacy-v9':'native',presetChanges,config,added,updated,ignored,...(discoverySchema.length?{discoverySchema}:inferred?{discoverySchema:inferred}:{})};
}
