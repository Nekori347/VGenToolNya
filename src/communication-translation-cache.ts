export const translationSurfaces=['chat','scope','review','private','profile','service','delivery','background'] as const;
export type TranslationSurface=typeof translationSurfaces[number];
const bySurface=<T>(fn:(surface:TranslationSurface)=>T)=>Object.fromEntries(translationSurfaces.map(k=>[k,fn(k)])) as Record<TranslationSurface,T>;
export const translationCacheKey = 'communicationTranslationsV1';
const maxEntries = 640, maxBytes = 2_000_000;
type Entry = {surface: TranslationSurface; value: string; used: number};
type Entries = Record<string,Entry>;
type Usage = {count:number;bytes:number};
export type TranslationCacheStats = Usage & {byBusiness:Record<TranslationSurface,Usage>};
const encoder = new TextEncoder();
const bytes = (key:string, entry:Entry) => encoder.encode(JSON.stringify({[key]:entry})).byteLength;
export const normalizeTranslationOriginal = (text:string) => text.replace(/\r\n?/g,'\n').normalize('NFC').trim();
export async function translationIdentity(account:unknown,region:unknown,surface:TranslationSurface,original:string,target:string) {
 if(typeof account!=='string'||!/^[\w.:@-]{1,128}$/.test(account)||typeof region!=='string'||!/^[\w.:@-]{1,96}$/.test(region))return null;
 const input=encoder.encode(JSON.stringify([1,account,region,surface,normalizeTranslationOriginal(original),target]));
 return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',input)),x=>x.toString(16).padStart(2,'0')).join('');
}
function records(raw:unknown):Entries {
 const out:Entries={};
 if(!raw||typeof raw!=='object'||Array.isArray(raw))return out;
 for(const [key,v] of Object.entries(raw).slice(0,maxEntries))
  if(/^[0-9a-f]{64}$/.test(key)&&v&&translationSurfaces.includes(v.surface)&&typeof v.value==='string'&&v.value.length<=36000&&Number.isFinite(v.used))
   out[key]={surface:v.surface,value:v.value,used:v.used};
 return out;
}
function usage(data:Entries):TranslationCacheStats {
 const out:TranslationCacheStats={count:0,bytes:0,byBusiness:bySurface(()=>({count:0,bytes:0}))};
 for(const [key,entry] of Object.entries(data)){
  const n=bytes(key,entry), business=out.byBusiness[entry.surface];
  out.count++;out.bytes+=n;business.count++;business.bytes+=n;
 }
 return out;
}
export function createTranslationCache(storage:Pick<typeof chrome.storage.local,'get'|'set'>=chrome.storage.local) {
 const generations=bySurface(()=>0);
 let serial:Promise<unknown>=Promise.resolve();
 const queue=<T>(work:()=>Promise<T>)=>{const next=serial.then(work);serial=next.catch(()=>{});return next};
 const read=async()=>records((await storage.get(translationCacheKey))[translationCacheKey]);
 const save=async(data:Entries)=>storage.set({[translationCacheKey]:data});
 return {
  generation:(surface:TranslationSurface)=>generations[surface],
  get:(key:string,surface:TranslationSurface,generation:number)=>queue(async()=>{
   const entry=(await read())[key];
   return entry?.surface===surface&&generation===generations[surface]?entry.value:undefined;
  }),
  put:(key:string,surface:TranslationSurface,generation:number,value:string,current:()=>boolean)=>queue(async()=>{
   if(!value||value.length>36000||generation!==generations[surface]||!current())return;
   const data=await read();
   if(generation!==generations[surface]||!current())return;
   data[key]={surface,value,used:Date.now()};
   const next:Entries={};
   let total=0;
   const sorted=Object.entries(data).sort((a,b)=>b[1].used-a[1].used);
   for(const [index,[id,entry]] of sorted.entries()){
    const n=bytes(id,entry);
    if(index>=maxEntries||total+n>maxBytes)break;
    total+=n;next[id]=entry;
   }
   await save(next);
  }),
  stats:()=>queue(async()=>usage(await read())),
  clear:(surface:TranslationSurface|'all')=>{
   for(const business of translationSurfaces)if(surface==='all'||business===surface)generations[business]++;
   return queue(async()=>{
    const data=surface==='all'?{}:await read();
    for(const [id,entry] of Object.entries(data))if(entry.surface===surface)delete data[id];
    await save(data);return usage(data);
   });
  }
 };
}
export function createTranslationFlights() {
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
