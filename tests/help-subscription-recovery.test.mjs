import assert from 'node:assert/strict';
import test from 'node:test';
import background from '../entrypoints/background.ts';

test('an unavailable Help subscriber index does not block its locale read/change, and a later publish retries delivery',async t=>{
 let available=false,handle;const sends=[];
 const data={userDataSchema:1,userSettings:{displayMode:'original',activeLocalePack:'builtin.zh-CN'}};
 const get=async key=>Object.fromEntries([key].flat().filter(k=>k in data).map(k=>[k,data[k]]));
 const prior=Object.getOwnPropertyDescriptor(globalThis,'chrome');
 Object.defineProperty(globalThis,'chrome',{configurable:true,value:{
  runtime:{id:'t',getURL:p=>'chrome-extension://t/'+p,onMessage:{addListener(f){handle=f}}},
  tabs:{onRemoved:{addListener(){}},query:async()=>[],sendMessage:async(id,m,o)=>sends.push([id,m.type,o?.documentId])},
  storage:{session:{get:async()=>{if(!available)throw Error('temporarily unavailable');return {helpPublicDocuments:[[2,'peer']]};},set:async()=>{}},local:{get,set:async d=>Object.assign(data,d),setAccessLevel:async()=>{}}}
 }});
 t.after(()=>prior?Object.defineProperty(globalThis,'chrome',prior):delete globalThis.chrome);
 background.main();const help={id:'t',frameId:0,tab:{id:1},documentId:'current',url:'https://help.vgen.co/hc/en-us/articles/123456-Example'};
 const send=(m,s=help)=>new Promise(resolve=>assert.equal(handle(m,s,resolve),true));
 assert.equal((await send({type:'help-center-locale'})).value.displayMode,'original');
 const changed=await send({type:'help-center-display-mode',displayMode:'bilingual'});assert.equal(changed.ok,true);assert.equal(data.userSettings.displayMode,'bilingual');assert.deepEqual(sends,[]);
 await new Promise(r=>setImmediate(r));available=true;
 const source={id:'t',frameId:0,tab:{id:3},url:'https://vgen.co/'};
 assert.equal((await send({type:'save-patch',config:{theme:'dark'}},source)).ok,true);
 await new Promise(r=>setImmediate(r));assert.deepEqual(sends,[[2,'help-center-locale-invalidated','peer']]);
});
