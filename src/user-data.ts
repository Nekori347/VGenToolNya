import {Config,configWithDefaults,defaults,migrateFeatures,isActivePreset} from './core';
import {isWritingPointResource,reviewAiTagIds,reviewAiTagMax,reviewAiTagText,writingPointForPreset} from './review-ai-tag-resource';
import {decodeClientReview} from './review-preset-state';
import {joinStoredClient,publicProfileFields} from './client-binding';
import {parseWorkPreset} from './work-preset-backup';
import {workKinds,type WorkKind} from './work-presets';
import {inspectBlockList} from './block-list-data';
import {inspectPack,type LocalePack} from './locale/packs';
import type {HiddenChat} from './chat-records';

import {inspectAiConfigBackup} from './ai-config-backup';
export const userDataSchema=1;
export const userDataFormat='VGenToolNya-user-data';
export const userKeys=['userSettings','userResources','clientProfileCache','userDataSchema'] as const;
const cacheFields=new Set<string>([...publicProfileFields,'bindingProof']);
const clientBackupFields=new Set(['id','username','handle','userID','note','noteOriginHandle','noteOwnerID','noteUnbound','createdAt','url']);
const omittedSettings=new Set(['clients','presets','localePacks','legacy','localeOverrides','legacyLocaleOverrides']);
const object=(value:unknown):value is Record<string,any>=>!!value&&typeof value==='object'&&!Array.isArray(value);
const pick=(value:object,test:(key:string)=>boolean)=>Object.fromEntries(Object.entries(value).filter(([key])=>test(key)));
const featureSettings=Object.keys(defaults).filter(key=>typeof defaults[key]==='boolean');
const featureGroups=['modules','presetModules'] as const;
const featurePaths=[...featureSettings,...featureGroups.flatMap(group=>Object.keys(defaults[group]).map(key=>group+'.'+key))];
const originKey='_featureDefaultsV1';
type FeatureOrigin='explicit'|'inherited'|'legacy';
const ownFeature=(value:any,path:string)=>{
 const [key,field]=path.split('.');
 return field?value?.[key]?.[field]:value?.[key];
};
const putFeature=(value:any,path:string,set:unknown)=>{
 const [key,field]=path.split('.');
 if(!field){if(set===undefined)delete value[key];else value[key]=set;return}
 if(set!==undefined)value[key]={...value[key],[field]:set};
 else if(value[key]){delete value[key][field];if(!Object.keys(value[key]).length)delete value[key]}
};
function featureOrigin(previous:any,path:string):FeatureOrigin{
 const stored=previous?.[originKey]?.[path];
 if(stored==='inherited')return 'inherited';
 if(typeof ownFeature(previous,path)!=='boolean')return 'inherited';
 return stored==='explicit'?'explicit':'legacy';
}
export function featureEdits(source:any,signal:unknown){
 const edits={};
 if(typeof signal==='string'&&featurePaths.includes(signal)){
  const value=ownFeature(source,signal);if(typeof value==='boolean')putFeature(edits,signal,value);
 }
 return edits;
}
export function withoutFeatureEdits(source:any){
 const result={...source};
 for(const path of featurePaths){
  if(path.includes('.')){
   const group=path.split('.')[0];if(object(result[group]))result[group]={...result[group]};else delete result[group];
  }
  putFeature(result,path,undefined);
 }
 delete result[originKey];
 return result;
}
export function storedFeatureEdits(source:any){
 const edits={};
 for(const path of featurePaths){
  const value=ownFeature(source,path);
  if(featureOrigin(source,path)!=='inherited'&&typeof value==='boolean')putFeature(edits,path,value);
 }
 return edits;
}
export function trustedImportedSettings(incoming:any,previous:any){
 const output=structuredClone(incoming??{});
 for(const path of featurePaths)if(featureOrigin(incoming,path)==='legacy'&&featureOrigin(previous,path)==='explicit')
  putFeature(output,path,undefined);
 return output;
}
export function applyImportedFeatures(next:Config,current:Config,source:any){
 for(const path of featurePaths)if(featureOrigin(source,path)==='inherited')putFeature(next,path,ownFeature(current,path));
 return next;
}
export function persistUserSettings(cfg:Config,previous:any={},edits:any={},confirmed=false){
 const settings=withoutFeatureEdits(pick(cfg,key=>!omittedSettings.has(key)));
 const origins={};
 for(const path of featurePaths){
  const prior=featureOrigin(previous,path), incoming=featureOrigin(edits,path);
  const source=incoming!=='inherited'?(confirmed?'explicit':incoming):prior;
  if(source==='inherited')continue;
  putFeature(settings,path,ownFeature(cfg,path));
  if(source==='explicit')origins[path]='explicit';
 }
 if(Object.keys(origins).length)settings[originKey]=origins;
 return settings;
}
export function migrateUserSettings(cfg:Config,legacy:any={}){
 const migrated=migrateFeatures(legacy);
 return persistUserSettings(cfg,{...legacy,modules:migrated.modules,presetModules:migrated.presetModules,
  ...(typeof migrated.showReadBadge==='boolean'?{showReadBadge:migrated.showReadBadge}:{}),
  ...(typeof migrated.showTimestamps==='boolean'?{showTimestamps:migrated.showTimestamps}:{})});
}
export function splitUserData(cfg:Config){
 const clientProfileCache=Object.fromEntries(cfg.clients.map(c=>[c.id,pick(c,key=>cacheFields.has(key))]));
 return {userSettings:pick(cfg,key=>!omittedSettings.has(key)),userResources:{
  clients:cfg.clients.map(c=>pick(c,key=>!cacheFields.has(key))),presets:cfg.presets,localePacks:cfg.localePacks,
  legacy:cfg.legacy,localeOverrides:cfg.localeOverrides,legacyLocaleOverrides:cfg.legacyLocaleOverrides,
 },clientProfileCache};
}
export function readUserData(data:any){
 const resources=data.userResources||{};
 const raw=data.userSettings??{},settings=withoutFeatureEdits(raw),features=storedFeatureEdits(raw);
 return configWithDefaults({...settings,...features,...resources,activeToolkitSchema:1,
  clients:(resources.clients||[]).map(c=>joinStoredClient(c,data.clientProfileCache?.[c.id]))});
}
export function settingsPatch(current:Config,patch:any){
 const source=object(patch)?patch:{};
 const allowed=pick(source,k=>Object.hasOwn(defaults,k)&&!omittedSettings.has(k)&&source[k]!==undefined);
 for(const group of featureGroups)if(object(allowed[group]))allowed[group]=pick(allowed[group],key=>typeof allowed[group][key]==='boolean');
 return configWithDefaults({...current,...allowed,activeToolkitSchema:1,
  modules:{...current.modules,...allowed.modules},presetModules:{...current.presetModules,...allowed.presetModules},
  clientsSettings:{...current.clientsSettings,...allowed.clientsSettings},groupExpanded:{...current.groupExpanded,...allowed.groupExpanded}});
}
export function safeHidden({account,cid,conversation,boundary}:HiddenChat):HiddenChat{
 return {account,cid,conversation,boundary:{id:boundary.id,time:boundary.time}};
}
export function createUserBackup(cfg:Config, hidden:HiddenChat[],pluginVersion:string,storedSettings?:any,rawAi?:ReturnType<typeof inspectAiConfigBackup>){
 const ai=inspectAiConfigBackup(rawAi);
 const userSettings=storedSettings===undefined?splitUserData(cfg).userSettings:persistUserSettings(cfg,storedSettings);
 return {format:userDataFormat,schemaVersion:userDataSchema,pluginVersion,exportedAt:new Date().toISOString(),
  settings:userSettings,clients:cfg.clients.map(c=>pick(c,key=>clientBackupFields.has(key))),presets:cfg.presets,
  localePacks:cfg.localePacks,hidden:hidden.map(safeHidden),...ai?{ai}:{}};
}
function distinct(items:any[],key:(item:any)=>string){return new Set(items.map(key)).size===items.length}
export function inspectUserBackup(data:any){
 const invalid=()=>{throw Error('请检查备份版本或数据格式')};
 if(!object(data)||data.format!==userDataFormat||data.schemaVersion!==userDataSchema)invalid();
 const {settings,clients,presets,localePacks,hidden}=data;
 if(!['settings','clients','presets','localePacks','hidden','ai','blockList'].some(k=>data[k]!==undefined))invalid();
 const blockList=data.blockList===undefined?undefined:inspectBlockList(data.blockList);
 const ai=inspectAiConfigBackup(data.ai);
 if(settings!==undefined){
  if(!object(settings))invalid();
  for(const [key,value] of Object.entries(settings)){
   if(!Object.hasOwn(defaults,key)||omittedSettings.has(key))continue;
   const standard=defaults[key];
   if(object(standard)){
    if(!object(value))invalid();
    for(const [field,item] of Object.entries(value))if(Object.hasOwn(standard,field)&&typeof item!==typeof standard[field])invalid();
   }else if(typeof value!==typeof standard)invalid();
  }
 }
 if(clients!==undefined&&(!Array.isArray(clients)||clients.some(c=>!object(c)||!c.id||typeof c.id!=='string'||typeof(c.username||c.handle)!=='string'||['noteOriginHandle','noteOwnerID'].some(k=>c[k]!==undefined&&typeof c[k]!=='string')||c.noteUnbound!==undefined&&typeof c.noteUnbound!=='boolean')||!distinct(clients,c=>c.id)))invalid();
 if(presets!==undefined&&(!Array.isArray(presets)||presets.some(p=>!object(p)||!isActivePreset(p as Config['presets'][number])||['id','name','text'].some(k=>typeof p[k]!=='string')||!p.id||p.kind==='orderReview'&&!decodeClientReview(p.text)||isWritingPointResource(p.kind)&&(!reviewAiTagText(p.text)||p.text.length>reviewAiTagMax)||p.pointIds!==undefined&&(!writingPointForPreset(String(p.kind))||!Array.isArray(p.pointIds)||reviewAiTagIds(p.pointIds).length!==p.pointIds.length))||!distinct(presets,p=>p.id)))invalid();
 const normalizedPresets=presets?.map(p=>(workKinds as readonly string[]).includes(p.kind)?parseWorkPreset({...p,note:p.note===undefined?'':p.note}):p);
 let packs:Record<string,LocalePack>|undefined;
 if(localePacks!==undefined){
  if(!object(localePacks))invalid();
  packs=Object.fromEntries(Object.entries(localePacks).map(([id,raw])=>{
   const parsed=inspectPack(raw).pack;if(!parsed||parsed.manifest.id!==id)return invalid();return [id,parsed];
  }));
 }
 if(hidden!==undefined&&(!Array.isArray(hidden)||hidden.some(h=>!object(h)||typeof h.account!=='string'||!h.account||typeof h.cid!=='string'||!h.cid||
  typeof h.conversation!=='string'||!object(h.boundary)||typeof h.boundary.id!=='string'||!Number.isFinite(h.boundary.time))||
  !distinct(hidden,h=>JSON.stringify([h.account,h.cid]))))invalid();
 return {settings,clients:clients?.map(c=>pick(c,k=>clientBackupFields.has(k))),presets:normalizedPresets,localePacks:packs,hidden:hidden?.map(safeHidden),ai,blockList};
}
export function restoreUserBackup(cfg:Config,data:ReturnType<typeof inspectUserBackup>){
 return settingsPatch({...cfg,...(data.clients===undefined?{}:{clients:data.clients}),...(data.presets===undefined?{}:{presets:data.presets}),
  ...(data.localePacks===undefined?{}:{localePacks:data.localePacks})},data.settings);
}
