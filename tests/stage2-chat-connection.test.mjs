import 'fake-indexeddb/auto';
import test from 'node:test';
import assert from 'node:assert/strict';
import {ChatStorage} from '../src/chat-storage.ts';
test('chat read after explicit close reopens once, retains existing hidden state and isolates accounts',async()=>{
 const factory=indexedDB,open=factory.open.bind(factory);let opens=0,handle;
 factory.open=(...args)=>{const req=open(...args);opens++;req.addEventListener('success',()=>handle=req.result);return req};
 try{const store=new ChatStorage();await store.confirmedMembership('a','missing',0,true);
 const gen=await store.drawerCheckpoint('a');assert.ok(gen);handle.close();
 const [x,y]=await Promise.all([store.drawerCheckpoint('a'),store.drawerCheckpoint('b')]);assert.equal(x,gen);assert.equal(y,'');assert.equal(opens,2);
 }finally{factory.open=open}
});
