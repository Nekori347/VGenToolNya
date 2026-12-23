const exchangeRateUrl='https://api.vgen.co/exchange-rate';
export const displayExchangeRateStorageKey='displayExchangeRateCache';
export const displayExchangeFreshMs=10*60_000;
export const displayExchangeRetryMs=60_000;
// Native display menu, 0-646_asqog6e module 618085 (STRIPE_SUPPORTED).
export const displayExchangeSelectableCurrencies=Object.freeze('USD EUR GBP CAD AUD AED ALL AMD AOA ARS AZN BAM BDT BND BOB BRL CHF CLP CNY COP CRC CZK DKK DOP DZD EGP GIP GMD GTQ GYD HKD HUF IDR ILS INR JMD JPY KES KHR KRW LKR MAD MDL MKD MOP MUR MXN MYR NAD NGN NOK NZD PAB PEN PHP PLN PYG QAR RON RSD RUB SAR SEK SGD THB TRY TTD TWD TZS UAH UYU UZS VND XCD XOF ZAR'.split(' '));

export type DisplayExchangeRateTable={
 rates:Record<string,Record<string,number>>;
 /** Time this extension last successfully received and validated the table. */
 fetchedAt:number;
 /** Native quote timestamp from Last-Modified, when available. */
 quoteAt:number|null;
};
type Cache={table:DisplayExchangeRateTable|null;retryAfter:number};
type RateCacheOptions={
 read:()=>Promise<unknown>;
 write:(cache:Cache)=>Promise<void>;
 fetch?:typeof fetch;
 now?:()=>number;
};
const isRecord=(value:unknown):value is Record<string,unknown>=>!!value&&typeof value==='object'&&!Array.isArray(value);
const isoShape=(value:unknown):value is string=>typeof value==='string'&&/^[A-Z]{3}$/.test(value);
const time=(value:unknown):value is number=>typeof value==='number'&&Number.isFinite(value)&&value>0;
const allowedCurrencyName=new Intl.DisplayNames('en',{type:'currency',fallback:'none'});

export function displayCurrencyCode(value:unknown):string|null{
 if(typeof value!=='string')return null;
 const code=value.trim().toUpperCase();
 return isoShape(code)&&code!=='XXX'&&code!=='XTS'&&allowedCurrencyName.of(code)!==undefined?code:null;
}
export function convertDisplayAmount(amount:unknown,from:unknown,to:unknown,table:DisplayExchangeRateTable|null):number|null{
 const source=displayCurrencyCode(from),target=displayCurrencyCode(to);
 if(typeof amount!=='number'||!Number.isFinite(amount)||!source||!target)return null;
 if(source===target)return amount;
 const rate=table?.rates[source]?.[target];
 if(typeof rate!=='number'||!Number.isFinite(rate)||rate<=0)return null;
 const converted=amount*rate;
 return Number.isFinite(converted)?converted:null;
}
export function formatDisplayAmount(amount:unknown,currency:unknown,locale?:string):string|null{
 const code=displayCurrencyCode(currency);
 if(typeof amount!=='number'||!Number.isFinite(amount)||!code)return null;
 try{return new Intl.NumberFormat(locale,{style:'currency',currency:code}).format(amount)}catch{return null}
}
function normalizeRates(value:unknown):DisplayExchangeRateTable['rates']|null{
 if(!isRecord(value))return null;
 const rows=Object.entries(value);
 // The native matrix is not necessarily square (e.g. recently retired currencies).
 // Missing pairs remain unavailable; never derive a rate from another pair.
 if(rows.length<2||rows.length>250)return null;
 const result:DisplayExchangeRateTable['rates']={};
 let crossPair=false;
 for(const [source,row] of rows){
  if(!isoShape(source)||!isRecord(row))return null;
  const cols=Object.entries(row);
  if(!cols.length||cols.length>250||(Object.hasOwn(row,source)&&row[source]!==1))return null;
  const clean:Record<string,number>={};
  for(const [target,rate] of cols){
   if(!isoShape(target)||typeof rate!=='number'||!Number.isFinite(rate)||rate<=0)return null;
   clean[target]=rate;
   if(source!==target)crossPair=true;
  }
  result[source]=clean;
 }
 return crossPair?result:null;
}
export function normalizeDisplayExchangeCache(value:unknown):Cache{
 if(!isRecord(value))return {table:null,retryAfter:0};
 const table=value.table;
 const retryAfter=time(value.retryAfter)?value.retryAfter:0;
 if(!isRecord(table)||!time(table.fetchedAt))return {table:null,retryAfter};
 const rates=normalizeRates(table.rates);
 if(!rates)return {table:null,retryAfter};
 return {table:{rates,fetchedAt:table.fetchedAt,quoteAt:time(table.quoteAt)?table.quoteAt:null},retryAfter};
}
export function createDisplayExchangeRateCache({read,write,fetch:request=fetch,now=Date.now}:RateCacheOptions){
 let cache:Cache={table:null,retryAfter:0};
 let initialized=false,flight:Promise<DisplayExchangeRateTable|null>|null=null;
 const usable=()=>{
  const t=now(),saved=cache.table?.fetchedAt;
  return saved!==undefined&&saved<=t&&t-saved<displayExchangeFreshMs||
    cache.retryAfter>t&&cache.retryAfter-t<=displayExchangeRetryMs;
 };
 const persist=async()=>{try{await write(cache)}catch{/* Continue with the valid in-memory value if storage is full. */}};
 const refresh=async()=>{
  if(!initialized){
   try{cache=normalizeDisplayExchangeCache(await read())}catch{/* Cache can be regenerated from the fixed public source. */}
   initialized=true;
  }
  if(usable())return cache.table;
  const timeout=new AbortController();
  const cancel=setTimeout(()=>timeout.abort(),8_000);
  try{
   const response=await request(exchangeRateUrl,{
    method:'GET',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',
    cache:'no-cache',headers:{Accept:'application/json'},signal:timeout.signal,
   });
   if(!response.ok)throw Error('Exchange rate unavailable');
   const json:unknown=await response.json();
   const rates=normalizeRates(isRecord(json)?json.rates:null);
   if(!rates)throw Error('Invalid exchange rates');
   const fetchedAt=now(),modified=Date.parse(response.headers.get('last-modified')??'');
   const quoteAt=time(modified)&&modified<=fetchedAt+60_000?modified:null;
   if(quoteAt!==null&&cache.table?.quoteAt&&quoteAt<cache.table.quoteAt)throw Error('Older exchange rates');
   cache={table:{rates,fetchedAt,quoteAt},retryAfter:0};
  }catch{
   // A failed refresh cannot replace the last valid quote; the retry marker
   // also survives an MV3 service-worker stop.
   cache={...cache,retryAfter:now()+displayExchangeRetryMs};
  }finally{clearTimeout(cancel)}
  await persist();
  return cache.table;
 };
 return {
  get(){
   if(flight)return flight;
   if(initialized&&usable())return Promise.resolve(cache.table);
   flight=refresh().finally(()=>{flight=null});
   return flight;
  },
 };
}

