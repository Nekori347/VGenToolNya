import {activePack, localeDefaults, migrateLocalePreferences, type LocalePreferences} from './locale/packs';

export function canonicalAiLocale(value:unknown):string {
 if(typeof value!=='string'||value.length>96)return '';
 try{return Intl.getCanonicalLocales(value.trim())[0]||''}catch{return ''}
}

export function activeUserLocale(config:LocalePreferences):string {
 return canonicalAiLocale(activePack(config).manifest.locale)||'en-US';
}

export function languageName(locale:string):string {
 const tag=canonicalAiLocale(locale)||'en-US';
 if(/^zh(?:-|$)/i.test(tag))return /(?:^|-)Hant(?:-|$)|(?:^|-)TW(?:-|$)|(?:^|-)HK(?:-|$)|(?:^|-)MO(?:-|$)/i.test(tag)?'Traditional Chinese':'Simplified Chinese';
 try{return new Intl.DisplayNames(['en'],{type:'language'}).of(tag)||tag}catch{return tag}
}

export async function readActiveUserLocale():Promise<string> {
 const saved=await chrome.storage.local.get<{userSettings?:{activeLocalePack?:string};userResources?:{localePacks?:LocalePreferences['localePacks']}}>(['userSettings','userResources']);
 const selected=saved.userSettings?.activeLocalePack;
 const packs=saved.userResources?.localePacks;
 return activeUserLocale(migrateLocalePreferences({...localeDefaults,activeLocalePack:selected,localePacks:packs}));
}

export function assertAiRequestLocale(expected:unknown,actual:string):void {
 if(expected!==undefined&&canonicalAiLocale(expected)!==actual)throw Error('Language settings changed. Please try again.');
}

