import type {DisplayMode} from './contracts';
import labels from './extension-labels.json';
import {englishPack,defaultFormats,fontStack,sameWebsiteLanguage,type LocalePack,type FormatSet} from './packs';
import {renderMessage,type MessageValues} from './resources';

let pack=englishPack;
export function setUIPack(next:LocalePack){pack=next}
export function uiPackSignature(){const {id,version,locale}=pack.manifest;return [id,version,locale].join(':')}
export function uiLanguageName(){
 const locale=pack.manifest.locale;
 try{return new Intl.DisplayNames([locale],{type:'language'}).of(locale)||locale}
 catch{return locale}
}
export function uiList(values:readonly string[]){
 return new Intl.ListFormat(pack.manifest.locale,{style:'short',type:'unit'}).format(values);
}
export function uiDateSettings(){
 return {locale:pack.manifest.locale,time:pack.formats.time??defaultFormats.time,dateTime:pack.formats.dateTime??defaultFormats.dateTime};
}
export function uiDate(value:Date|number,kind:Exclude<keyof FormatSet,'number'>='dateTime'){
 const timestamp=typeof value==='number'?value:value.getTime();if(!Number.isFinite(timestamp))return '';
 try{return new Intl.DateTimeFormat(pack.manifest.locale,pack.formats[kind]??defaultFormats[kind]).format(timestamp)}
 catch{return new Intl.DateTimeFormat(pack.manifest.locale,defaultFormats[kind]).format(timestamp)}
}
export function uiNumber(value:number,options:Intl.NumberFormatOptions={}){
 try{return new Intl.NumberFormat(pack.manifest.locale,{...pack.formats.number,...options}).format(value)}
 catch{return new Intl.NumberFormat(pack.manifest.locale,options).format(value)}
}
export function ui(id:string,values:MessageValues={}){
 return renderMessage(pack,'extension.'+id,values)??renderMessage(englishPack,'extension.'+id,values)??id;
}
export function websiteModeLabel(mode:DisplayMode,shortcut=false){
 return shortcut&&mode==='localized'&&!sameWebsiteLanguage(pack.manifest.locale)?pack.manifest.name:ui('language.'+mode);
}
export function nativeUI(id:string,values:MessageValues={}){
 return renderMessage(pack,id,values)??renderMessage(englishPack,id,values)??id;
}
/** Labels here are extension-authored string literals, never VGen or user text. */
export function uiLabel(source:string){
 const id=Object.hasOwn(labels,source)?labels[source]:undefined;
 return id?ui(id.slice('extension.'.length)):source;
}
export function uiTypography(){
 const role=pack.typography.extension??englishPack.typography.extension;
 return {lang:pack.manifest.locale,dir:pack.manifest.direction,family:fontStack(role),synthesis:role?.synthesis||'',scale:role?.scale,lineHeight:role?.lineHeight};
}
export function applyUITypography(element:HTMLElement){
 const role=uiTypography();
 element.lang=role.lang;
 element.dir=role.dir;
 const family=role.family;
 element.style.setProperty('--nya-ui-font',family);
 element.style.fontFamily=family;
 element.style.setProperty('font-synthesis',role?.synthesis||'');
 if(role?.scale)element.style.setProperty('--nya-ui-scale',String(role.scale));else element.style.removeProperty('--nya-ui-scale');
 if(role?.lineHeight)element.style.setProperty('--nya-ui-line-height',String(role.lineHeight));else element.style.removeProperty('--nya-ui-line-height');
}
