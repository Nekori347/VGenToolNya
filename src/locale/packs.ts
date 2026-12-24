import {parse,TYPE,type MessageFormatElement} from '@formatjs/icu-messageformat-parser';
import zh from '../../locales/zh-CN.json';
import en from '../../locales/en-US.json';
import {componentCatalog,layoutProperties,layoutModes,type LayoutOptions,type LayoutMode,type DisplayMode} from './contracts';

export const formatVersion=1,catalogRevision=2;
export const defaultPackId='builtin.zh-CN',customChineseId='local.zh-CN.custom',englishPackId='builtin.en-US';
export type FormatSet={date?:Intl.DateTimeFormatOptions;shortDate?:Intl.DateTimeFormatOptions;month?:Intl.DateTimeFormatOptions;time?:Intl.DateTimeFormatOptions;dateTime?:Intl.DateTimeFormatOptions;number?:Intl.NumberFormatOptions};
export type TypographyRole={families?:string[];scale?:number;lineHeight?:number;synthesis?:'none'};
export type LocalePack={
 manifest:{formatVersion:number;id:string;locale:string;name:string;version:string;catalogRevision:number;author?:string;direction:'ltr'|'rtl'};
 messages:Record<string,string>;formats:FormatSet;typography:{native?:TypographyRole;extension?:TypographyRole;secondary?:TypographyRole};
 layout:Record<string,Partial<Record<LayoutMode,LayoutOptions>>>;
};
export type LocalePreferences={activeLocalePack:string;displayMode:DisplayMode;localePacks:Record<string,LocalePack>};
export const chinesePack=zh as LocalePack,englishPack=en as LocalePack;
export const builtinPacks:Readonly<Record<string,LocalePack>>=Object.freeze({[defaultPackId]:chinesePack,[englishPackId]:englishPack});
export const defaultFormats:Required<FormatSet>={
 date:{year:'numeric',month:'short',day:'numeric'},shortDate:{month:'short',day:'numeric'},
 month:{year:'numeric',month:'long'},time:{hour:'numeric',minute:'2-digit'},
 dateTime:{year:'numeric',month:'short',day:'numeric',hour:'numeric',minute:'2-digit'},number:{},
};
export const displayModes=['original',...layoutModes] as const;
export const localeDefaults:LocalePreferences={activeLocalePack:defaultPackId,displayMode:'localized',localePacks:{}};
export const nativeSiteLocale='en';
function localeProfile(tag:unknown){
 if(typeof tag!=='string')return null;
 try{const locale=new Intl.Locale(tag);const max=locale.maximize();return {tag:locale.baseName,language:locale.language,script:max.script,region:max.region}}catch{return null}
}
export function sameWebsiteLanguage(tag:string){return localeProfile(tag)?.language===nativeSiteLocale}
function structurallyUsablePack(candidate:LocalePack|undefined):candidate is LocalePack {
 const m=candidate?.manifest;
 return !!m&&typeof m.name==='string'&&!!m.name.trim()&&!!localeProfile(m.locale)&&
   (m.direction==='ltr'||m.direction==='rtl')&&object(candidate.messages)&&object(candidate.formats)&&object(candidate.typography)&&object(candidate.layout);
}
export function initialLocalePackId(tag:unknown,packs:Readonly<Record<string,LocalePack>>=builtinPacks){
 const from=localeProfile(tag);
 if(!from)return englishPackId;
 const matches=Object.entries(packs).filter(([,pack])=>structurallyUsablePack(pack)).map(([id,pack])=>[id,localeProfile(pack.manifest.locale)!] as const);
 return matches.find(([,p])=>p.tag===from.tag)?.[0]??
   matches.find(([,p])=>p.language===from.language&&p.script===from.script&&p.region===from.region)?.[0]??
   matches.find(([,p])=>p.language===from.language&&p.script===from.script)?.[0]??englishPackId;
}
export function browserLocalePackId() {
 return initialLocalePackId(globalThis.chrome?.i18n?.getUILanguage?.()??globalThis.navigator?.language);
}
export function installedLocalePacks(local:Record<string,LocalePack>|undefined) {
 return {...builtinPacks,...Object.fromEntries(Object.entries(local??{}).filter(([id,pack])=>!Object.hasOwn(builtinPacks,id)&&id===pack?.manifest?.id&&structurallyUsablePack(pack)))};
}
export function activePack(config:LocalePreferences) {
 const id=config.activeLocalePack;
 if(Object.hasOwn(builtinPacks,id))return builtinPacks[id];
 const candidate=Object.hasOwn(config.localePacks??{},id)?config.localePacks[id]:undefined;
 return structurallyUsablePack(candidate)&&candidate.manifest.id===id?candidate:englishPack;
}
export const catalog=en.reference.messages as Record<string,{source:string;context:string[];parameters:Record<string,string>;liveOriginal?:boolean}>;
export const messageIds=Object.keys(catalog);
export const packFileName=(pack:LocalePack)=>'VGenToolNya.'+pack.manifest.locale+'.json';
export function migrateLocalePreferences(value:any,overrides:Record<string,string>={}):LocalePreferences{
 const localePacks={...(value.localePacks||{})};
 let activeLocalePack=typeof value.activeLocalePack==='string'?value.activeLocalePack:defaultPackId;
 if(value.activeLocalePack===undefined&&Object.keys(overrides).length){
  localePacks[customChineseId]={...chinesePack,manifest:{...chinesePack.manifest,id:customChineseId,name:'简体中文（自定义）'},messages:{...chinesePack.messages,...overrides}};
  activeLocalePack=customChineseId;
 }
 if(!Object.hasOwn(installedLocalePacks(localePacks),activeLocalePack))activeLocalePack=englishPackId;
 return {localePacks,activeLocalePack,displayMode:displayModes.includes(value.displayMode)?value.displayMode:value.language==='en'?'original':value.language==='bilingual'?'bilingual':'localized'};
}
export function makeTemplate(pack:LocalePack=englishPack){
 return {...pack,manifest:{...pack.manifest,id:'community.'+pack.manifest.locale,catalogRevision},
  messages:{...englishPack.messages,...pack.messages},layout:Object.fromEntries(Object.keys(componentCatalog).map(id=>[id,pack.layout[id]||{}])),
  reference:{messages:Object.fromEntries(Object.entries(catalog).map(([id,entry])=>[id,entry.liveOriginal?{...entry,zhReference:chinesePack.messages[id]}:entry])),components:componentCatalog}};
}
const object=(v:unknown):v is Record<string,any>=>!!v&&typeof v==='object'&&!Array.isArray(v);
export const sizePattern='^(?:0|(?:\\d{1,4}(?:\\.\\d{1,3})?|\\.\\d{1,3})(?:px|em|rem|ch|%))$';
export const fontPattern='^[-\\p{L}\\p{N} _]{1,64}$';
export const idPattern='^[A-Za-z0-9][A-Za-z0-9._-]{0,95}$';
export const versionPattern='^\\d+\\.\\d+\\.\\d+(?:-[0-9A-Za-z.-]+)?(?:\\+[0-9A-Za-z.-]+)?$';
export function validateLayoutValue(key:string,value:unknown){
 const rule=Object.hasOwn(layoutProperties,key)?layoutProperties[key]:null;
 if(!rule)return false;
 if(typeof rule!=='string')return (rule as readonly unknown[]).includes(value);
 if(rule==='size')return typeof value==='string'&&new RegExp(sizePattern).test(value)&&parseFloat(value)<=(value.endsWith('px')?1440:100);
 return typeof value==='number'&&Number.isFinite(value)&&value>=(rule==='scale'?.55:.8)&&value<=(rule==='scale'?2:3);
}
export function parameters(ast:MessageFormatElement[],output=new Map<string,Set<string>>()){
 for(const node of ast){
  if(node.type===TYPE.literal||node.type===TYPE.pound)continue;
  if(node.type===TYPE.tag)throw Error('HTML tags are not allowed');
  const uses=output.get(node.value)||new Set<string>();uses.add(TYPE[node.type]);output.set(node.value,uses);
  if(node.type===TYPE.select||node.type===TYPE.plural)for(const option of Object.values(node.options))parameters(option.value,output);
 }
 return output;
}
export const formatKeys=['date','shortDate','month','time','dateTime','number'];
export const dateOptions=['calendar','numberingSystem','year','month','day','weekday','era','hour','minute','second','hourCycle','hour12','dateStyle','timeStyle'];
export const numberOptions=['numberingSystem','useGrouping','minimumIntegerDigits','minimumFractionDigits','maximumFractionDigits','minimumSignificantDigits','maximumSignificantDigits','notation','compactDisplay','signDisplay'];

export function inspectPack(value:unknown){
 const errors:string[]=[],unknown:string[]=[];
 if(!object(value)||!object(value.manifest))return {errors:['manifest: missing object'],unknown,validMessages:0,missingMessages:messageIds.length,validLayouts:0,pack:undefined as LocalePack|undefined};
 const m=value.manifest;
 let locale='';
 try{if(typeof m.locale!=='string')throw Error();locale=Intl.getCanonicalLocales(m.locale)[0]}catch{errors.push('manifest.locale: invalid BCP 47 locale')}
 if(m.formatVersion!==formatVersion)errors.push('manifest.formatVersion: unsupported version');
 if(typeof m.id!=='string'||!new RegExp(idPattern).test(m.id)||m.id.startsWith('builtin.')||['constructor','prototype'].includes(m.id))errors.push('manifest.id: use an independent ID such as community.ja-JP');
 if(typeof m.name!=='string'||!m.name.trim()||m.name.length>100)errors.push('manifest.name: expected 1–100 characters');
 if(typeof m.version!=='string'||!new RegExp(versionPattern).test(m.version)||m.version.length>60)errors.push('manifest.version: expected a semantic version');
 if(!Number.isInteger(m.catalogRevision)||m.catalogRevision<1)errors.push('manifest.catalogRevision: expected a positive integer');
 if(!['ltr','rtl'].includes(m.direction))errors.push('manifest.direction: expected ltr or rtl');
 if(m.author!==undefined&&(typeof m.author!=='string'||m.author.length>200))errors.push('manifest.author: expected up to 200 characters');
 const messages:LocalePack['messages']=Object.create(null);
 if(!object(value.messages))errors.push('messages: missing object');
 else for(const [id,item] of Object.entries(value.messages)){
  if(!Object.hasOwn(catalog,id)){unknown.push('messages.'+id);continue}
  if(item===null)continue;
  if(typeof item!=='string'||item.length>8000){errors.push(id+': expected message text');continue}
  try{
   for(const [key,uses] of parameters(parse(item,{ignoreTag:true}))){
    const type=Object.hasOwn(catalog[id].parameters,key)?catalog[id].parameters[key]:null;
    if(!type)throw Error('unknown argument '+key);
    if((uses.has('plural')||uses.has('number'))&&type!=='number')throw Error(key+' requires a number');
    if((uses.has('date')||uses.has('time'))&&type!=='datetime')throw Error(key+' requires a date');
   }
   messages[id]=item;
  }catch(error){errors.push(id+': '+(error.message||'invalid ICU syntax'))}
 }
 const layout:LocalePack['layout']=Object.create(null);
 if(!object(value.layout))errors.push('layout: missing object');
 else for(const [id,modes] of Object.entries(value.layout)){
  if(!Object.hasOwn(componentCatalog,id)){unknown.push('layout.'+id);continue}
  if(!object(modes)){errors.push(id+': expected layout modes');continue}
  const accepted:LocalePack['layout'][string]={};
  for(const [mode,options] of Object.entries(modes)){
   if(!layoutModes.includes(mode as LayoutMode)||!object(options)){errors.push(id+'.'+mode+': invalid layout mode');continue}
   const params:LayoutOptions={};
   for(const [key,item] of Object.entries(options)){
    if((key==='displayMode'||key==='secondaryFontScale')&&mode!=='bilingual'||!componentCatalog[id].properties.includes(key)||!validateLayoutValue(key,item))errors.push(id+'.'+mode+'.'+key+': invalid layout value');
    else params[key]=item as string|number;
   }
   if(Object.keys(params).length)accepted[mode]=params;
  }
  if(Object.keys(accepted).length)layout[id]=accepted;
 }
 const typography:LocalePack['typography']={};
 if(!object(value.typography))errors.push('typography: missing object');
 else for(const [role,options] of Object.entries(value.typography)){
  if(!['native','secondary','extension'].includes(role)||!object(options)||Object.keys(options).some(k=>!['families','scale','lineHeight','synthesis'].includes(k))||options.synthesis!==undefined&&options.synthesis!=='none'){errors.push('typography.'+role+': invalid role');continue}
  const {families,scale,lineHeight}=options;
  if(families!==undefined&&(!Array.isArray(families)||families.length>8||families.some((name:unknown)=>typeof name!=='string'||!new RegExp(fontPattern,'u').test(name)))){errors.push('typography.'+role+'.families: invalid local font name');continue}
  if(scale!==undefined&&!validateLayoutValue('fontScale',scale)||lineHeight!==undefined&&!validateLayoutValue('lineHeight',lineHeight)){errors.push('typography.'+role+': invalid scale or line height');continue}
  typography[role]=options;
 }
 const formats:FormatSet={};
 if(!object(value.formats))errors.push('formats: missing object');
 else for(const [key,options] of Object.entries(value.formats)){
  const allowed=key==='number'?numberOptions:dateOptions;
  if(!formatKeys.includes(key)||!object(options)||Object.keys(options).some(k=>!allowed.includes(k))){errors.push('formats.'+key+': unsupported format options');continue}
  try{
   if(!locale)continue;
   if(key==='number')new Intl.NumberFormat(locale,options).format(1000);
   else new Intl.DateTimeFormat(locale,options).format(0);
   formats[key]=options;
  }catch(error){errors.push('formats.'+key+': '+error.message)}
 }
 const manifest={formatVersion,id:m.id,locale,name:m.name,version:m.version,catalogRevision:m.catalogRevision,direction:m.direction,...(m.author?{author:m.author}:{})};
 return {errors,unknown,validMessages:Object.keys(messages).length,missingMessages:messageIds.length-Object.keys(messages).length,validLayouts:Object.keys(layout).length,
  pack:errors.length?undefined:{manifest,messages,layout,typography,formats} as LocalePack};
}
export function fontStack(role:TypographyRole|undefined){
 return role?.families?.map(name=>['serif','sans-serif','monospace','system-ui','cursive','fantasy'].includes(name)?name:JSON.stringify(name)).join(', ')||'';
}
