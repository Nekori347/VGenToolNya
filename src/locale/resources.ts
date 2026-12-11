import {IntlMessageFormat} from 'intl-messageformat';
import {chinesePack,englishPack,defaultFormats,type FormatSet,type LocalePack} from './packs';

export type SemanticValue=string|number|{format:'dateTime'|'month';timestamp:number;utc?:boolean}|{messageId:string};
export type MessageValues=Record<string,SemanticValue>;
export type MessageDescriptor={messageId:string;values?:MessageValues;expected?:string|string[];sourceOriginal?:string;bilingualId?:string};

const cache=new WeakMap<LocalePack,Map<string,IntlMessageFormat<Record<string,string|number|Date>>>>();
function dateFormatter(pack:LocalePack,key:Exclude<keyof FormatSet,'number'>,utc=false){
 return new Intl.DateTimeFormat(pack.manifest.locale,{...(pack.formats[key]??defaultFormats[key]),...(utc?{timeZone:'UTC'}:{})});
}
function calendar(parts:MessageValues,prefix=''){
 const key=(field:string)=>prefix?prefix+field[0].toUpperCase()+field.slice(1):field;
 const month=Number(parts[key('month')]),day=Number(parts[key('day')]??1),year=Number(parts[key('year')]||2000);
 if(!(month>=1&&month<=12&&day>=1&&day<=31))return null;
 const result=new Date(Date.UTC(year,month-1,day,Number(parts.hour||0),Number(parts.minute||0)));
 return Number.isFinite(result.getTime())?result:null;
}
function argumentsFor(pack:LocalePack,values:MessageValues){
 const args:Record<string,string|number|Date>={};
 for(const [key,value] of Object.entries(values)){
  if(value&&typeof value==='object'){
   if('messageId' in value){args[key]=renderMessage(pack,value.messageId)??renderMessage(englishPack,value.messageId)??'';continue}
   args[key]=dateFormatter(pack,value.format,!!value.utc).format(value.timestamp);
   args.timestamp=new Date(value.timestamp);
  }else args[key]=value as string|number;
 }
 const date=calendar(values);
 if(date&&!Object.hasOwn(args,'date'))args.date=dateFormatter(pack,values.day?values.year?'date':'shortDate':'month',true).format(date);
 if(values.hour!==undefined&&values.minute!==undefined){
  const time=date||new Date(Date.UTC(2000,0,1,Number(values.hour),Number(values.minute)));
  if(!Object.hasOwn(args,'time'))args.time=dateFormatter(pack,'time',true).format(time);
  if(date&&!Object.hasOwn(args,'dateTime'))args.dateTime=dateFormatter(pack,'dateTime',true).format(date);
 }
 const start=calendar(values,'start'),end=calendar(values,'end');
 if(start&&end){
  const formatter=dateFormatter(pack,values.endYear?'date':'shortDate',true);
  args.range=values.startDay===undefined?dateFormatter(pack,'month',true).format(start)+' – '+formatter.format(end):formatter.formatRange(start,end);
 }
 if(typeof args.count==='string'&&/^\d+$/.test(args.count))args.count=Number(args.count);
 if(typeof args.count==='number')args.formattedCount=new Intl.NumberFormat(pack.manifest.locale,pack.formats.number).format(args.count);
 return args;
}
export function renderMessage(pack:LocalePack,id:string,values:MessageValues={},overrides:Record<string,string>={}){
 const template=(Object.hasOwn(overrides,id)?overrides[id]:undefined)??(Object.hasOwn(pack.messages,id)?pack.messages[id]:undefined);
 if(typeof template!=='string')return null;
 if(!template.includes('{'))return template;
 const compiled=cache.get(pack)||new Map<string,IntlMessageFormat<Record<string,string|number|Date>>>();cache.set(pack,compiled);
 try{
  let formatter=compiled.get(template);
  if(!formatter){formatter=new IntlMessageFormat<Record<string,string|number|Date>>(template,pack.manifest.locale,{number:{pack:pack.formats.number||{}}},{ignoreTag:true});compiled.set(template,formatter)}
  return String(formatter.format(argumentsFor(pack,values)));
 }catch{return null}
}
/** Message IDs only. Expected native captions are asserted in the adapter. */
export function message(id:string,values:MessageValues={},overrides:Record<string,string>={},locale='zh-CN'){
 return locale==='zh-CN'?renderMessage(chinesePack,id,values,overrides):null;
}
export {messageIds} from './packs';
export const normalizeUI=(s:string)=>s.replace(/[\u2018\u2019]/g,"'").replace(/\u2026/g,'...').replace(/\s+/g,' ').trim();
export function matchesExpected(original:string,expected?:string|string[]){return expected===undefined||(Array.isArray(expected)?expected:[expected]).some(v=>normalizeUI(v)===normalizeUI(original))}
