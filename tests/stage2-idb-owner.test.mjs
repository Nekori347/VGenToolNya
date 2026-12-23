import 'fake-indexeddb/auto';
import {IDBFactory} from 'fake-indexeddb';
import test from 'node:test';
import assert from 'node:assert/strict';
import {createIDBConnection} from '../src/idb-connection.ts';
import {createTranslationDatabase} from '../src/translation-cache-db.ts';
const finish=t=>new Promise((resolve,reject)=>{t.oncomplete=resolve;t.onabort=()=>reject(t.error||Error('abort'))});
test('first open failure is released, concurrent next actions share exactly one successful open; closed before issuance retries once',async()=>{
 const factory=new IDBFactory();let opened=0;
 const owner=createIDBConnection(()=>{opened++;if(opened===1)throw Error('temporary');return factory.open('fixture',1)},d=>d.createObjectStore('s'));
 await assert.rejects(owner.get(),/temporary/);let [a,b]=await Promise.all([owner.get(),owner.get()]);assert.equal(a,b);assert.equal(opened,2);
 a.close();let [t,u]=await Promise.all([owner.transaction('s','readwrite'),owner.transaction('s','readonly')]);const f=finish(t),g=finish(u);t.objectStore('s').put(1,'x');await Promise.all([f,g]);assert.equal(opened,3);
 const x=await owner.transaction('s','readwrite'),aborted=finish(x);x.objectStore('s').put(2,'x');x.abort();await assert.rejects(aborted);assert.equal(opened,3);
 const r=await owner.transaction('s','readonly'),q=r.objectStore('s').get('x');await finish(r);assert.equal(q.result,1);
});
test('translation API can read after unexpected connection close without losing data or duplicating migration',async()=>{
 const factory=new IDBFactory(),real=factory.open.bind(factory);let db,opens=0;
 factory.open=(...args)=>{const q=real(...args);opens++;q.addEventListener('success',()=>db=q.result);return q};
 const c=createTranslationDatabase(['chat'],{factory,storage:{get:async()=>({}),remove:async()=>{}}}),i={key:'a'.repeat(64),account:'A',target:'zh',surface:'chat'},epoch=c.generation('A','chat');
 await c.put(i,epoch,'kept',()=>true);db.close();const [x,y]=await Promise.all([c.get(i,epoch),c.stats('A')]);assert.equal(x,'kept');assert.equal(y.count,1);assert.equal(opens,2);
});
test('late success from a blocked open closes its orphan handle; it cannot invalidate a newer successful owner',async()=>{
 const requests=[],owner=createIDBConnection(()=>{const r={};requests.push(r);return r},()=>{});
 const one=owner.get();requests[0].onblocked();await assert.rejects(one);const two=owner.get();
 let closed=0;const old={close(){closed++}},fresh={close(){}};requests[0].result=old;requests[0].onsuccess();requests[1].result=fresh;requests[1].onsuccess();assert.equal(await two,fresh);assert.equal(await owner.get(),fresh);assert.equal(closed,1);
});
