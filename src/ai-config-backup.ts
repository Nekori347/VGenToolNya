import {aiProviders,aiProviderIds,isAiProvider,type AiProvider} from './ai-providers';
import {aiBusinessDefaults,aiBusinessKinds,type AiBusinessKind,type AiBusinessPrefs} from './ai-business';
import {aiPromptLimit,type AiPromptPrefs} from './ai-prompts';
import {aiReviewKey,aiServiceKey,aiString,connectionFor,readAiState} from './ai-settings-store';
import {chatAiStorageKey,communicationPrefs,savedFor,type CommunicationPrefs} from './ai-communication';
import {translationSurfaces} from './communication-translation-cache';

const promptKeys=['corePrompt','reviewPrompt','privatePrompt','deliveryPrompt','scopePrompt'] as const;
const businessKeys=['enabled','autoGenerate','autoTranslate'] as const;
const chatFlags=['enabled','autoBack','translateOwnChat','autoTranslateChat'] as const;
const chatPrompts=['prompt','translationPrompt'] as const;
type Models={defaultModel?:string;translationModel?:string};
type AiConfig={
 schemaVersion:1;
 service?:{provider?:AiProvider;models?:Partial<Record<AiProvider,Models>>};
 writing?:Partial<AiPromptPrefs>&{business?:Partial<Record<AiBusinessKind,Partial<AiBusinessPrefs>>>};
 communication?:Partial<Omit<CommunicationPrefs,'translate'|'autoTranslate'>>&{
  translate?:Partial<CommunicationPrefs['translate']>;autoTranslate?:Partial<CommunicationPrefs['autoTranslate']>;
 };
};
const bag=(v:unknown):v is Record<string,unknown>=>typeof v==='object'&&v!==null&&!Array.isArray(v);
function object(v:unknown){if(!bag(v))throw Error('invalidAiConfigBackup');return v}
function str(v:unknown,limit:number){if(typeof v!=='string'||v.length>limit)throw Error('invalidAiConfigBackup');return v}
function bool(v:unknown){if(typeof v!=='boolean')throw Error('invalidAiConfigBackup');return v}
const optional=(o:Record<string,unknown>,key:string,fn:(value:unknown)=>unknown,out:object)=>{
 if(Object.hasOwn(o,key))(out as Record<string,unknown>)[key]=fn(o[key]);
};
/** Construct from known safe fields, rather than filtering an unrestricted object. */
export function inspectAiConfigBackup(value:unknown):AiConfig|undefined{
 if(value===undefined)return;
 const src=object(value);
 if(src.schemaVersion!==1)throw Error('invalidAiConfigBackup');
 const out:AiConfig={schemaVersion:1};
 if(Object.hasOwn(src,'service')){
  const value=object(src.service),clean:NonNullable<AiConfig['service']>={};
  if(Object.hasOwn(value,'provider')){if(!isAiProvider(value.provider))throw Error('invalidAiConfigBackup');clean.provider=value.provider}
  if(Object.hasOwn(value,'models')){
   const models=object(value.models);clean.models={};
   for(const id of aiProviderIds)if(Object.hasOwn(models,id)){
    const raw=object(models[id]),model:Models={};for(const k of ['defaultModel','translationModel'])optional(raw,k,v=>str(v,160),model);
    clean.models[id]=model;
   }
  }
  out.service=clean;
 }
 if(Object.hasOwn(src,'writing')){
  const value=object(src.writing),clean:NonNullable<AiConfig['writing']>={};
  for(const k of promptKeys)optional(value,k,v=>str(v,aiPromptLimit[k]),clean);
  if(Object.hasOwn(value,'business')){
   const business=object(value.business);clean.business={};
   for(const kind of aiBusinessKinds)if(Object.hasOwn(business,kind)){
    const row=object(business[kind]),flags={};for(const k of businessKeys)optional(row,k,bool,flags);
    clean.business[kind]=flags;
   }
  }
  out.writing=clean;
 }
 if(Object.hasOwn(src,'communication')){
  const value=object(src.communication),clean:NonNullable<AiConfig['communication']>={};
  for(const k of chatFlags)optional(value,k,bool,clean);
  for(const k of chatPrompts)optional(value,k,v=>str(v,3000),clean);
  optional(value,'contextTurns',v=>{if(!Number.isInteger(v)||Number(v)<0||Number(v)>20)throw Error('invalidAiConfigBackup');return v},clean);
  if(Object.hasOwn(value,'translate')){
   const raw=object(value.translate);clean.translate={};
   for(const k of translationSurfaces)optional(raw,k,v=>{if(v!=='off'&&v!=='ai'&&v!=='immersive')throw Error('invalidAiConfigBackup');return v},clean.translate);
  }
  if(Object.hasOwn(value,'autoTranslate')){
   const raw=object(value.autoTranslate);clean.autoTranslate={};
   for(const k of translationSurfaces)optional(raw,k,bool,clean.autoTranslate);
  }
  out.communication=clean;
 }
 return out;
}
export function exportAiConfigBackup(raw:Record<string,unknown>):AiConfig{
 const {service,review}=readAiState(raw),saved=savedFor(raw[chatAiStorageKey]);
 const models:Partial<Record<AiProvider,Models>>={};
 for(const id of aiProviderIds){
  const {defaultModel,translationModel}=connectionFor(service,id);
  if(service.providers[id]||id===service.provider||defaultModel!==aiProviders[id].model||translationModel)
   models[id]={defaultModel,translationModel};
 }
 return {
  schemaVersion:1,service:{provider:service.provider,models},
  writing:{business:review.business,...Object.fromEntries(promptKeys.map(k=>[k,review[k]]))},
  communication:saved.prefs,
 };
}
export function applyAiConfigBackup(raw:Record<string,unknown>,input:AiConfig|'reset'){
 const state=readAiState(raw),saved=savedFor(raw[chatAiStorageKey]);
 const previousProvider=state.service.provider,prior=saved.prefs;
 if(input!=='reset'&&input.service){
  if(input.service.provider)state.service.provider=input.service.provider;
  for(const id of aiProviderIds){
   const model=input.service.models?.[id];if(!model)continue;
   const before=connectionFor(state.service,id),catalog=state.service.providers[id]?.catalog;
   state.service.providers[id]={...before,...model,...catalog?{catalog}:{}};
  }
 }
 const same=state.service.provider===previousProvider;
 for(const kind of aiBusinessKinds){
  const before=state.review.business[kind],defaults=aiBusinessDefaults(kind);
  const incoming=input==='reset'?defaults:input.writing?.business?.[kind];
  if(!incoming&&same)continue;
  const after={...before,...incoming};
  state.review.business[kind]={...after,autoGenerate:defaults.enabled&&after.autoGenerate&&same&&before.enabled&&before.autoGenerate,
   autoTranslate:after.autoTranslate&&same&&before.enabled&&before.autoTranslate};
 }
 if(input!=='reset')for(const k of promptKeys){
  const value=input.writing?.[k];if(typeof value==='string')state.review[k]=aiString(value,aiPromptLimit[k]);
 }
 // An already-approved, enabled automation may stay enabled. A backup or reset
 // cannot turn a previously inactive action into an automatic provider request.
 if(input!=='reset'&&!input.communication&&same)return {[aiServiceKey]:state.service,[aiReviewKey]:state.review,[chatAiStorageKey]:saved};
 const prefs=input==='reset'?communicationPrefs({prompt:prior.prompt,translationPrompt:prior.translationPrompt}):communicationPrefs(input.communication,prior);
 prefs.autoBack=prefs.autoBack&&same&&prior.enabled&&prior.autoBack;
 for(const surface of translationSurfaces)
  prefs.autoTranslate[surface]=prefs.autoTranslate[surface]&&same&&prior.translate[surface]==='ai'&&prior.autoTranslate[surface];
 prefs.autoTranslateChat=prefs.autoTranslate.chat;
 prefs.translateOwnChat=prefs.translateOwnChat&&same&&prior.translateOwnChat&&prior.translate.chat==='ai'&&prior.autoTranslate.chat;
 return {[aiServiceKey]:state.service,[aiReviewKey]:state.review,[chatAiStorageKey]:{prefs,grants:saved.grants}};
}
