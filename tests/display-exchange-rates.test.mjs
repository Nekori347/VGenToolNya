import test from 'node:test';
import assert from 'node:assert/strict';
import {
 createDisplayExchangeRateCache,displayCurrencyCode,convertDisplayAmount,
 formatDisplayAmount,displayExchangeFreshMs,displayExchangeRetryMs,
 displayExchangeRateStorageKey,displayExchangeSelectableCurrencies,
} from '../src/display-exchange-rates.ts';
const now0=Date.parse('2026-12-07T16:30:00Z');
const quote=Date.parse('2026-12-07T16:05:00Z');
const raw={rates:{USD:{USD:1,EUR:.91,CNY:6.66615},EUR:{EUR:1,USD:1.1},CNY:{EUR:.137}}};
const reply=(body=raw,modified=quote)=>new Response(JSON.stringify(body),{
 headers:Number.isFinite(modified)?{'Last-Modified':new Date(modified).toUTCString()}:{},
});
function setup(){
 let now=now0,record,requests=0,reads=0,writes=0;
 let handle=async()=>reply();
 const deps={
  read:async()=>{reads++;return structuredClone(record)},
  write:async next=>{writes++;record=structuredClone(next)},
  now:()=>now,
  fetch:async(url,init)=>{
   requests++;
   assert.equal(url,'https://api.vgen.co/exchange-rate');
   assert.equal(init.method,'GET');
   assert.equal(init.credentials,'omit');
   assert.equal(init.redirect,'error');
   assert.equal(init.referrerPolicy,'no-referrer');
   assert.deepEqual(init.headers,{Accept:'application/json'});
   assert.equal(init.body,undefined);
   return handle();
  },
 };
 return {
  create:()=>createDisplayExchangeRateCache(deps),step:ms=>{now+=ms},
  set fetch(action){handle=action},
  count:()=>({requests,reads,writes}), saved:()=>record,
  seed:v=>{record=v},
 };
}
test('native ragged matrix keeps exact directed pair, validates currency and formats only at display',()=>{
 const table={...raw,fetchedAt:now0,quoteAt:quote};
 assert.equal(displayCurrencyCode(' cny '),'CNY');
 assert.deepEqual(displayExchangeSelectableCurrencies.slice(0,5),['USD','EUR','GBP','CAD','AUD']);
 assert.ok(displayExchangeSelectableCurrencies.every(code=>displayCurrencyCode(code)===code));
 assert.equal(new Set(displayExchangeSelectableCurrencies).size,displayExchangeSelectableCurrencies.length);
 assert.equal(displayCurrencyCode('ZZZ'),null);
 assert.equal(displayCurrencyCode('XXX'),null);
 assert.equal(displayCurrencyCode('US'),null);
 assert.equal(convertDisplayAmount(150,'USD','CNY',table),150*6.66615);
 assert.equal(convertDisplayAmount(150,'CNY','USD',table),null);
 assert.equal(convertDisplayAmount(-30,'CNY','EUR',table),-30*.137);
 assert.equal(convertDisplayAmount(4,'USD','USD',null),4);
 assert.equal(convertDisplayAmount(Infinity,'USD','USD',table),null);
 assert.equal(convertDisplayAmount(17,'USD','__proto__',table),null);
 assert.equal(formatDisplayAmount(12.325,'USD','en-US'),'$12.33');
 assert.equal(formatDisplayAmount(12.325,'JPY','en-US'),'¥12');
 assert.equal(formatDisplayAmount(12,'foo','en-US'),null);
});
test('isolated cache coalesces first request, uses browser passive-only options, and stays fresh across worker restarts',async()=>{
 const s=setup(),worker=s.create();
 const a=worker.get(),b=worker.get();
 assert.equal(a,b);
 const result=await a;
 assert.deepEqual(result,{...raw,quoteAt:quote,fetchedAt:now0});
 assert.deepEqual(await worker.get(),result);
 assert.deepEqual(await s.create().get(),result);
 assert.deepEqual(s.count(),{requests:1,reads:2,writes:1});
 assert(!['userSettings','config'].includes(displayExchangeRateStorageKey));
});
test('offline, corrupt response, and older quote preserve last known table across restart with a retry cooldown',async()=>{
 const s=setup(),worker=s.create(),good=await worker.get();
 s.step(displayExchangeFreshMs);
 s.fetch=async()=>{throw Error('offline')};
 assert.deepEqual(await worker.get(),good);
 assert.equal(s.count().requests,2);
 assert.deepEqual(s.saved().table,good);
 const restarted=s.create();
 assert.deepEqual(await restarted.get(),good);
 assert.equal(s.count().requests,2);
 s.step(displayExchangeRetryMs);
 s.fetch=async()=>reply({rates:{USD:{USD:1,EUR:-3},EUR:{EUR:1}}});
 assert.deepEqual(await restarted.get(),good);
 assert.equal(s.count().requests,3);
 s.step(displayExchangeRetryMs);
 s.fetch=async()=>reply(raw,quote-1000);
 assert.deepEqual(await restarted.get(),good);
 s.step(displayExchangeRetryMs);
 s.fetch=async()=>reply(raw,quote+19*60_000);
 const refreshed=await restarted.get();
 assert.equal(refreshed.quoteAt,quote+19*60_000);
 assert.equal(refreshed.fetchedAt,now0+displayExchangeFreshMs+3*displayExchangeRetryMs);
 assert.equal(s.saved().retryAfter,0);
});
test('no quote is reported when unavailable; missing source timestamp remains distinct from reception',async()=>{
 const s=setup();
 s.seed({table:{quoteAt:quote,fetchedAt:now0,rates:{USD:{USD:1}}},retryAfter:0});
 s.fetch=async()=>new Response('unavailable',{status:503});
 assert.equal(await s.create().get(),null);
 s.step(displayExchangeRetryMs);
 s.fetch=async()=>reply(raw,NaN);
 assert.deepEqual(await s.create().get(),{...raw,fetchedAt:now0+displayExchangeRetryMs,quoteAt:null});
});


test('the real worker RPC uses dedicated data storage without rewriting settings',async t=>{
 const {default:background}=await import('../entrypoints/background.ts');
 const stored={userDataSchema:1,userSettings:{fixture:'preserved'}},writes=[];
 let listener;
 const priorChrome=Object.getOwnPropertyDescriptor(globalThis,'chrome'),priorFetch=globalThis.fetch;
 Object.defineProperty(globalThis,'chrome',{configurable:true,value:{
  runtime:{id:'fixture',onMessage:{addListener:fn=>{listener=fn}}},
  tabs:{onRemoved:{addListener(){}}},
  storage:{local:{
   get:async key=>({[key]:stored[key]}),
   set:async data=>{writes.push(Object.keys(data));Object.assign(stored,data)},
   setAccessLevel:async()=>{},
  }},
 }});
 globalThis.fetch=async(url,init)=>{
  assert.equal(url,'https://api.vgen.co/exchange-rate');
  assert.equal(init.credentials,'omit');
  return reply();
 };
 t.after(()=>{
  if(priorChrome)Object.defineProperty(globalThis,'chrome',priorChrome);else delete globalThis.chrome;
  globalThis.fetch=priorFetch;
 });
 background.main();
 assert.equal(listener({type:'display-exchange-rates'},{id:'not-extension'},()=>assert.fail('untrusted sender')),undefined);
 const result=await new Promise((resolve,reject)=>{
  assert.equal(listener({type:'display-exchange-rates'},{id:'fixture',tab:{id:1},url:'https://vgen.co/'},r=>r.ok?resolve(r.value):reject(new Error(r.error))),true);
 });
 assert.equal(result.rates.USD.CNY,6.66615);
 assert.deepEqual(writes,[[displayExchangeRateStorageKey]]);
 assert.deepEqual(stored.userSettings,{fixture:'preserved'});
});

