import {createTranslationDatabase,type CacheIdentity} from './translation-cache-db';
export const translationSurfaces=['chat','scope','review','private','profile','service','delivery','background'] as const;
export type TranslationSurface=typeof translationSurfaces[number];
type Usage={count:number;bytes:number};
export type TranslationCacheStats=Usage&{byBusiness:Record<TranslationSurface,Usage>;legacy:number;legacyBusiness:Partial<Record<TranslationSurface,number>>};
export const translationCacheKey='communicationTranslationsV1';
const encoder=new TextEncoder();
export const normalizeTranslationOriginal=(text:string)=>text.replace(/\r\n?/g,'\n').normalize('NFC').trim();
export const isTranslationAccount=(value:unknown):value is string=>typeof value==='string'&&/^[\w.:@-]{1,128}$/.test(value);
export async function translationIdentity(account:unknown,region:unknown,surface:TranslationSurface,original:string,target:string):Promise<CacheIdentity|null>{
 if(!isTranslationAccount(account)||typeof region!=='string'||!/^[\w.:@-]{1,96}$/.test(region))return null;
 const input=encoder.encode(JSON.stringify([1,account,region,surface,normalizeTranslationOriginal(original),target]));
 const key=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',input)),x=>x.toString(16).padStart(2,'0')).join('');
 return {key,account,surface,target};
}
export function createTranslationCache(options?:Parameters<typeof createTranslationDatabase>[1]){
 return createTranslationDatabase(translationSurfaces,options);
}
export function createTranslationFlights()  {
 type Flight={controller:AbortController;promise:Promise<string>;users:number};
 const flights=new Map<string,Flight>();
 return (key:string,signal:AbortSignal,start:(shared:AbortSignal)=>Promise<string>)=>{
  signal.throwIfAborted();
  let found=flights.get(key);
  if(!found||found.controller.signal.aborted){
   const controller=new AbortController();
   const fresh:Flight={controller,users:0,promise:Promise.resolve().then(()=>{
    controller.signal.throwIfAborted();return start(controller.signal);
   }).finally(()=>{if(flights.get(key)===fresh)flights.delete(key)})};
   flights.set(key,fresh);found=fresh;
  }
  const flight=found;
  flight.users++;
  return new Promise<string>((resolve,reject)=>{
   let settled=false;
   const done=()=>{
    if(settled)return false;
    settled=true;signal.removeEventListener('abort',abort);flight.users--;return true;
   };
   const abort=()=>{
    if(!done())return;
    reject(signal.reason);
    if(flight.users===0)flight.controller.abort();
   };
   signal.addEventListener('abort',abort,{once:true});
   flight.promise.then(v=>{if(done())resolve(v)},err=>{if(done())reject(err)});
  });
 };
}
