import {languageName} from './active-ai-locale';
import {reviewNotables,reviewDifficulties} from './review-preset-state';
import type {AiTextTask} from './ai-service';
import {writingPrompt,type AiPromptPrefs} from './ai-prompts';
import {reviewAiTagLimit} from './review-ai-tag-resource';
import {isAiBusiness,type AiBusinessKind} from './ai-business';

export type ReviewAiKind=AiBusinessKind;
export type ReviewAiRequest={kind:ReviewAiKind;action:'generate'|'revise'|'back';draft:string;note?:string;opinion?:boolean;positive?:string[];negative?:string[];localTags?:string[];variation?:number;
 scope?:{customerRequests:string[];confirmed:string[]};delivery?:{files?:string[];links?:string[];context?:string}};
export type ReviewAiRules=Partial<AiPromptPrefs>;
const short=(v:unknown,n:number)=>typeof v==='string'?v.trim().slice(0,n):'';
const linkMetadata=(value:string)=>value.replace(/https?:\/\/[^\s<>"']+/gi,url=>{try{return new URL(url).hostname}catch{return ''}});
function deliveryFacts(input:ReviewAiRequest['delivery']){
 const bounded=(values:unknown,clean:(value:string)=>string,size:number)=>Array.isArray(values)?[...new Set(values.slice(0,24).map(v=>clean(short(v,1000)).slice(0,size)).filter(Boolean))]:[];
 const files=bounded(input?.files,value=>/^(?:https?|blob|data):/i.test(value)?'':value.split(/[\\/]/).at(-1)??'',180);
 const links=bounded(input?.links,linkMetadata,180);
 return {files,links,context:linkMetadata(short(input?.context,1000))};
}
function scopeFacts(input:ReviewAiRequest['scope']){
 // Quote facts are restricted to deliberate source fields, never raw order metadata, IDs or contact details.
 const bounded=(v:unknown,count:number,size:number)=>Array.isArray(v)?[...new Set(v.slice(0,count).map(x=>short(x,size)
  .replace(/(?:https?:\/\/|blob:|data:|www\.)[^\s<>"']+/gi,'')
  .replace(/[\p{L}\p{N}._%+-]+@[\p{L}\p{N}.-]+\.[\p{L}]{2,}/gu,'').trim()).filter(Boolean))]:[];
 return {customerRequests:bounded(input?.customerRequests,12,600),confirmedProposalFields:bounded(input?.confirmed,12,300)};
}
/** Review workflow owns facts and writing rules; shared AI code knows neither. */
export function reviewAiTask(req:ReviewAiRequest,rules:ReviewAiRules,locale?:string):AiTextTask{
 if(!isAiBusiness(req?.kind))throw Error('无效的撰写类型');
 const draft=typeof req.draft==='string'?req.draft:'';
 if(draft.length>12000)throw Error('正文过长，请缩短后再试');
 if(req.action==='back')return {kind:'translate',text:draft,targetLanguage:languageName(locale||'zh-CN')};
 if(req.action!=='generate'&&req.action!=='revise')throw Error('无效的撰写请求');
 const review=req.kind==='review';
 if(review&&typeof req.opinion!=='boolean')throw Error('请先选择是否愿意再次合作');
 const select=(v:unknown,allowed:readonly string[])=>Array.isArray(v)?[...new Set(v)].filter((x):x is string=>typeof x==='string'&&allowed.includes(x)):[];
 const localTags=Array.isArray(req.localTags)?[...new Set(req.localTags.map(value=>short(value,120)).filter(Boolean))].slice(0,reviewAiTagLimit):[];
 const facts={...(req.kind==='delivery'?{delivery:deliveryFacts(req.delivery)}:req.kind==='scope'?{scope:scopeFacts(req.scope)}:{workAgain:typeof req.opinion==='boolean'?req.opinion:null,positive:select(req.positive,reviewNotables),negative:select(req.negative,reviewDifficulties)}),localTags,
  instruction:short(req.note,2000),...(req.action==='revise'&&draft?{currentDraft:draft}:{}),
  ...(Number.isInteger(req.variation)?{revisionIndex:req.variation}:{})};
 return {kind:req.action,instruction:writingPrompt(req.kind,{corePrompt:'',reviewPrompt:'',privatePrompt:'',deliveryPrompt:'',scopePrompt:'',...rules},locale),context:JSON.stringify(facts)};
}
