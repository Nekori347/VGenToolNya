import {aiProviders,aiProviderIds,isAiProvider,providerBase,type AiProvider} from './ai-providers';
import type {AiConnection} from './ai-service';
import {aiPromptLimit,type AiPromptPrefs} from './ai-prompts';
import {aiBusinessDefaults,aiBusinessKinds,supportsAutoGeneration,type AiBusinessAvailability,type AiBusinessKind,type AiBusinessPrefs} from './ai-business';

export const aiServiceKey='aiServiceLocalV1',aiReviewKey='aiReviewLocalV1',legacyAiKey='reviewAiLocal';
export const aiStorageKeys=[aiServiceKey,aiReviewKey,legacyAiKey] as const;
export type AiCatalog={state:'connected'|'unverified'|'error';models:string[];checkedAt:number;error?:string};
export type AiProviderPrefs=Omit<AiConnection,'provider'>&{catalog?:AiCatalog};
export type AiServicePrefs={provider:AiProvider;providers:Partial<Record<AiProvider,AiProviderPrefs>>};
export type ReviewAutomatic='prefill'|'editBack';
export type ReviewAutomation={prefill:boolean;editBack:boolean};
export type AiBusinessGrants=Partial<Record<AiBusinessKind,ReviewAutomation>>;
export type AiReviewPrefs=AiPromptPrefs&{business:Record<AiBusinessKind,AiBusinessPrefs>;grants:Record<string,AiBusinessGrants>};
export type AiState={service:AiServicePrefs;review:AiReviewPrefs};
const data=(v:unknown):Record<string,unknown>=>v!==null&&typeof v==='object'&&!Array.isArray(v)?v as Record<string,unknown>:{};
export const aiString=(v:unknown,n:number)=>typeof v==='string'?v.trim().slice(0,n):'';
const bool=(v:unknown,d=true)=>typeof v==='boolean'?v:d;
const automatic=(v:unknown):ReviewAutomation=>({prefill:data(v).prefill===true,editBack:data(v).editBack===true});
export const aiTarget=(connection:AiConnection)=>connection.provider+'|'+connection.base;
export const aiConnectionReady=(c:AiConnection)=>Boolean(c.base&&c.key&&c.defaultModel);
export function catalogFor(input:unknown):AiCatalog|undefined{
 const row=data(input),state=row.state;if(state!=='connected'&&state!=='unverified'&&state!=='error')return;
 const models=Array.isArray(row.models)?[...new Set<string>(row.models.slice(0,500).map(value=>aiString(value,160)).filter(Boolean))]:[];
 return {state,models,checkedAt:typeof row.checkedAt==='number'&&Number.isFinite(row.checkedAt)?row.checkedAt:0,
  ...(state==='error'?{error:aiString(row.error,200)||'无法获取模型列表'}:{})};
}
function readConnection(provider:AiProvider,input:unknown):AiConnection{
 const row=data(input),base=providerBase(provider);
 return {provider,base,key:base?aiString(row.key,1024):'',defaultModel:typeof row.defaultModel==='string'?aiString(row.defaultModel,160):typeof row.model==='string'?aiString(row.model,160):aiProviders[provider].model,
  translationModel:typeof row.translationModel==='string'?aiString(row.translationModel,160):aiString(row.backModel,160)};
}
export function connectionFor(service:AiServicePrefs,provider=service.provider){
 return readConnection(provider,service.providers[provider]);
}
/** A blank password leaves a credential alone, and only for the identical API endpoint. */
export function changeConnection(input:unknown,prior:AiConnection):AiConnection{
 const row=data(input),base=providerBase(prior.provider);
 return {...prior,base,key:aiString(row.key,1024)||(prior.base===base?prior.key:''),
  defaultModel:typeof row.defaultModel==='string'?aiString(row.defaultModel,160):prior.defaultModel,
  translationModel:typeof row.translationModel==='string'?aiString(row.translationModel,160):prior.translationModel};
}
export function reviewGrantFor(state:AiState,kind:AiBusinessKind,connection=connectionFor(state.service)){
 const saved=automatic(state.review.grants[aiTarget(connection)]?.[kind]);
 return {...saved,prefill:supportsAutoGeneration(kind)&&saved.prefill};
}
export function reviewAutomaticFor(state:AiState,connection=connectionFor(state.service),kind:AiBusinessKind='review'){
 const approved=reviewGrantFor(state,kind,connection),saved=state.review.business[kind];
 return {prefill:saved.enabled&&approved.prefill&&saved.autoGenerate,editBack:saved.enabled&&approved.editBack&&saved.autoTranslate};
}
export function businessAvailability(state:AiState,authorized:boolean,connection=connectionFor(state.service)){
 const available={} as Record<AiBusinessKind,AiBusinessAvailability>;
 for(const kind of aiBusinessKinds){
  const active=reviewAutomaticFor(state,connection,kind),p=state.review.business[kind];
  available[kind]={enabled:p.enabled,autoGenerate:authorized&&active.prefill,autoTranslate:authorized&&active.editBack,translateGenerated:p.enabled&&p.autoTranslate};
 }
 return available;
}
export function readAiState(source:Record<string,unknown>):AiState{
 const legacy=data(source[legacyAiKey]),saved=data(source[aiServiceKey]),prefs=data(source[aiReviewKey]);
 const hasService=Object.hasOwn(source,aiServiceKey),hasReview=Object.hasOwn(source,aiReviewKey);
 const oldProviders=Object.hasOwn(legacy,'providers')?data(legacy.providers):{deepseek:legacy};
 const providerSource=hasService?saved.provider:legacy.provider;
 const provider=isAiProvider(providerSource)?providerSource:'deepseek';
 const providers:AiServicePrefs['providers']={};
 const policy=hasReview?prefs:legacy,grants:AiReviewPrefs['grants']={};
 for(const id of aiProviderIds){
  const raw=hasService?data(saved.providers)[id]:oldProviders[id];
  if(!raw)continue;
  const connection=readConnection(id,raw),catalog=connection.key?catalogFor(data(raw).catalog):undefined;providers[id]={...connection,...(catalog?{catalog}:{})};
  // A legacy authorization required an intentional checkbox on that saved service.
  // Never infer it from stored keys, defaults, or the former provider name alone.
  const target=aiTarget(connection);
  if(!connection.base||!connection.key)continue;
  if(hasReview){
   const grant=data(data(prefs.grants)[target]),byBusiness:AiBusinessGrants={};
   if(Object.hasOwn(grant,'prefill')||Object.hasOwn(grant,'editBack')){
    // dev.68's grant applied only to the two existing writing surfaces.
    byBusiness.review=automatic(grant);byBusiness.private=automatic(grant);
   }else for(const kind of aiBusinessKinds)if(Object.hasOwn(grant,kind)){
    const item=automatic(grant[kind]);if(!supportsAutoGeneration(kind))item.prefill=false;
    if(item.prefill||item.editBack)byBusiness[kind]=item;
   }
   if(Object.keys(byBusiness).length)grants[target]=byBusiness;
  }
  else if(data(oldProviders[id]).background===true&&Object.hasOwn(legacy,'providers'))
   grants[target]={review:{prefill:true,editBack:true},private:{prefill:true,editBack:true}};
 }
 const business={} as AiReviewPrefs['business'];
 for(const kind of aiBusinessKinds){
  const saved=data(data(policy.business)[kind]),defaults=aiBusinessDefaults(kind);
  business[kind]={enabled:bool(saved.enabled,!supportsAutoGeneration(kind)?defaults.enabled:bool(policy[kind],defaults.enabled)),
   autoGenerate:supportsAutoGeneration(kind)&&bool(saved.autoGenerate,bool(policy.autoFill,defaults.autoGenerate)),
   autoTranslate:bool(saved.autoTranslate,!supportsAutoGeneration(kind)?defaults.autoTranslate:bool(policy.autoBack,defaults.autoTranslate))};
 }
 return {service:{provider,providers},review:{
  business,
  corePrompt:aiString(policy.corePrompt,aiPromptLimit.corePrompt),reviewPrompt:aiString(policy.reviewPrompt,aiPromptLimit.reviewPrompt),
  privatePrompt:aiString(policy.privatePrompt,aiPromptLimit.privatePrompt),deliveryPrompt:aiString(policy.deliveryPrompt,aiPromptLimit.deliveryPrompt),scopePrompt:aiString(policy.scopePrompt,aiPromptLimit.scopePrompt),grants,
 }};
}
export function safeAiStatus(state:AiState,checking?:(id:AiProvider,key:string)=>boolean){
 const providers=Object.fromEntries(aiProviderIds.map(id=>{
  const c=connectionFor(state.service,id);return [id,{base:c.base,defaultModel:c.defaultModel,translationModel:c.translationModel,hasKey:!!c.key,ready:aiConnectionReady(c),connecting:!!c.key&&checking?.(id,c.key)===true,catalog:c.key?state.service.providers[id]?.catalog:undefined}];
 }));
 const {business,corePrompt,reviewPrompt,privatePrompt,deliveryPrompt,scopePrompt}=state.review;
 const grants=Object.fromEntries(aiBusinessKinds.map(kind=>[kind,reviewGrantFor(state,kind)])) as Record<AiBusinessKind,ReviewAutomation>;
 return {provider:state.service.provider,providers,business,grants,corePrompt,reviewPrompt,privatePrompt,deliveryPrompt,scopePrompt,
  review:business.review.enabled,private:business.private.enabled,autoFill:business.review.autoGenerate,autoBack:business.review.autoTranslate,automatic:reviewAutomaticFor(state)};
}
