import assert from 'node:assert/strict';
import test from 'node:test';
import 'fake-indexeddb/auto';
import {IDBFactory} from 'fake-indexeddb';
import {createTranslationCache,translationIdentity,translationCacheKey} from '../src/communication-translation-cache.ts';

const identity=(a='fixture-a',k='first',surface='chat',locale='en-US')=>translationIdentity(a,'fixture-region',surface,k,locale);
function storage(initial={},opts={}){
 const saved={...initial};let failures=opts.failures||0,removals=opts.removals||0;
 return {saved,get:async()=>{if(failures-->0)throw Error('read temporarily unavailable');return {...saved}},
  remove:async key=>{if(removals-->0)throw Error('cleanup interrupted');delete saved[key]}};
}
const epoch=(cache,id)=>cache.generation(id.account,id.surface);
const hit=(cache,id)=>cache.get(id,epoch(cache,id));
const put=(cache,id,text='cached sample')=>cache.put(id,epoch(cache,id),text,()=>true);

test('legacy migration is atomic and retryable; hash claims require exact locale/account/source; a scoped clear blocks later fallback',async()=>{
 const [a,b,unknown,wrongLocale,wrongOwner]=await Promise.all([identity(),identity('fixture-b'),identity('fixture-a','unclaimed'),identity('fixture-a','first','chat','de-DE'),identity('fixture-other')]);
 const old=Object.fromEntries([a,b,unknown].map((id,i)=>[id.key,{surface:id.surface,value:'old '+i,used:100+i}]));
 const data=storage({[translationCacheKey]:old},{failures:1,removals:1}),factory=new IDBFactory();
 let cache=createTranslationCache({factory,storage:data});
 await assert.rejects(cache.stats(),/temporarily unavailable/);
 assert.ok(data.saved[translationCacheKey],'failure leaves the only source copy');
 assert.equal((await cache.stats()).legacy,3);
 assert.ok(data.saved[translationCacheKey],'interrupted legacy cleanup is retryable');
 cache=createTranslationCache({factory,storage:data});
 assert.equal((await cache.stats()).count,3);assert.equal(data.saved[translationCacheKey],undefined);
 assert.equal((await cache.stats('fixture-a')).count,0);
 assert.equal((await cache.stats('fixture-a')).legacyBusiness.chat,3);
 assert.equal(await hit(cache,wrongOwner),undefined);
 assert.equal(await hit(cache,wrongLocale),undefined);
 assert.equal(await hit(cache,a),'old 0');
 assert.equal((await cache.stats('fixture-a')).count,1);
 const oldEpoch=epoch(cache,a),otherEpoch=epoch(cache,b);
 await cache.clear('chat','fixture-a');
 await cache.put(a,oldEpoch,'late',()=>true);
 assert.equal(await hit(cache,a),undefined);
 assert.equal(await hit(cache,unknown),undefined,'unassigned cache cannot resurrect for the account cleared');
 assert.equal(await hit(createTranslationCache({factory,storage:data}),unknown),undefined,'clear marker survives reopening the database');
 assert.equal(epoch(cache,b),otherEpoch);
 assert.equal(await hit(cache,b),'old 1');
 const independent=await identity('fixture-b','current-review','review');await put(cache,independent);
 assert.equal((await cache.clear('chat')).byBusiness.review.count,1);
 await cache.clear('all'); assert.equal((await cache.stats()).count,0);
});
test('live reads protect reused records against a long sequential cold scan; chat does not evict another business prematurely',async()=>{
 const data=storage(),limits={all:{count:15,bytes:1e6},account:{count:13,bytes:1e6},chat:{count:10,bytes:1e6},other:{count:6,bytes:1e6},legacy:{count:8,bytes:1e6}};
 let clock=1000;
 const cache=createTranslationCache({factory:new IDBFactory(),storage:data,limits,now:()=>clock});
 const [hot,review,b]=await Promise.all([identity('fixture-a','hot'),identity('fixture-a','rare','review'),identity('fixture-b','original')]);
 for(const entry of [hot,review,b])await put(cache,entry);
 clock+=60_000; await hit(cache,hot);
 for(let i=0;i<60;i++){clock+=31_000;await put(cache,await identity('fixture-a','cold '+i))}
 assert.equal(await hit(cache,hot),'cached sample');
 assert.equal(await hit(cache,review),'cached sample');
 assert.equal(await hit(cache,b),'cached sample');
 assert.equal((await cache.stats('fixture-a')).byBusiness.chat.count,10);
});
test('unavailable IndexedDB cannot erase the old storage or mark a failed migration as completed',async()=>{
 const data=storage({[translationCacheKey]:{example:{surface:'chat',value:'kept'}}});
 const factory={open(){throw Error('database not available')}};
 const cache=createTranslationCache({factory,storage:data});
 await assert.rejects(cache.stats(),/database not available/);
 assert.equal(data.saved[translationCacheKey].example.value,'kept');
});
test('a migration aborted after the first IndexedDB write leaves both original records recoverable',async()=>{
 const a=await identity(),b=await identity('fixture-b');
 const data=storage({[translationCacheKey]:{
  [a.key]:{surface:'chat',value:'first migration entry',used:100},
  [b.key]:{surface:'chat',value:'second migration entry',used:101},
 }});
 const factory=new IDBFactory(),originalOpen=factory.open.bind(factory);let interrupt=true;
 factory.open=(...args)=>{
  const r=originalOpen(...args);
  r.addEventListener('success',()=>{
   const db=r.result,transaction=db.transaction.bind(db);
   db.transaction=(...opts)=>{
    const tx=transaction(...opts);
    if(opts[1]==='readwrite'&&interrupt){
     interrupt=false;const rows=tx.objectStore('translations'),put=rows.put.bind(rows);
     rows.put=(...values)=>{const wrote=put(...values);wrote.addEventListener('success',()=>tx.abort(),{once:true});return wrote};
    }
    return tx;
   };
  });
  return r;
 };
 const cache=createTranslationCache({factory,storage:data});
 await assert.rejects(cache.stats());
 assert.ok(data.saved[translationCacheKey]);
 assert.equal((await cache.stats()).count,2);
 assert.equal(data.saved[translationCacheKey],undefined);
 assert.equal(await hit(cache,a),'first migration entry');
 assert.equal(await hit(cache,b),'second migration entry');
});
