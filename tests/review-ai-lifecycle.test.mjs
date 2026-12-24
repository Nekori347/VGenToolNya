import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {test} from 'node:test';
import {registerAiBackground} from '../src/ai-background.ts';
import {aiReviewKey,aiServiceKey} from '../src/ai-settings-store.ts';

test('navigating a tab aborts its live or still-preflighting review work, and only that document',async()=>{
 const oldChrome=globalThis.chrome,oldFetch=globalThis.fetch;
 const listeners={};let delayPermission,permissionWaiting,requestCount=0;
 const event=key=>({addListener(fn){listeners[key]=fn}});
 const saved={userSettings:{activeLocalePack:'builtin.en-US'},
  [aiServiceKey]:{provider:'deepseek',providers:{deepseek:{key:'unit-test-only',defaultModel:'fixture-model'}}},
  [aiReviewKey]:{business:{review:{enabled:true,autoGenerate:false,autoTranslate:false}}}};
 globalThis.chrome={
  runtime:{id:'fixture',getURL:part=>'chrome-extension://fixture/'+part,onMessage:event('message')},
  tabs:{onRemoved:event('removed'),onUpdated:event('updated')},
  storage:{local:{get:async()=>structuredClone(saved)},onChanged:event('changed')},
  permissions:{contains:async()=>{
   if(delayPermission){const pending=delayPermission;delayPermission=undefined;permissionWaiting();return pending}
   return true;
  },onRemoved:event('permissionRemoved')},
 };
 const transport=new Map();let transportListening;
 globalThis.fetch=async(_url,options)=>{
  requestCount++;
  return new Promise((resolve,reject)=>{
   const instruction=JSON.parse(JSON.parse(options.body).messages[1].content).instruction;
   const signal=options.signal;
   if(signal.aborted){reject(signal.reason);return}
   signal.addEventListener('abort',()=>reject(signal.reason),{once:true});
   transport.set(instruction,()=>resolve(Response.json({choices:[{message:{content:instruction},finish_reason:'stop'}]})));
   transportListening?.();
  });
 };
 const send=(tab,documentId,note)=>new Promise(resolve=>{
  assert.equal(listeners.message({type:'review-ai-run',locale:'en-US',id:randomUUID(),request:{kind:'review',action:'generate',opinion:true,note}},
   {id:'fixture',url:'https://vgen.co/creator/commissions',frameId:0,tab:{id:tab},documentId},resolve),true);
 });
 async function waitTransport(which){while(!transport.has(which))await new Promise(resolve=>{transportListening=resolve});}
 try{
  registerAiBackground();
  let allow;
  delayPermission=new Promise(resolve=>{allow=resolve});
  const checking=new Promise(resolve=>{permissionWaiting=resolve});
  const waiting=send(3,'before-navigation','no network for this lease');
  await checking;listeners.updated(3,{status:'loading'});allow(true);
  assert.equal((await waiting).ok,false);assert.equal(requestCount,0);
  const running=send(3,'current','cancelled tab');await waitTransport('cancelled tab');
  const other=send(8,'independent','other tab lives');await waitTransport('other tab lives');
  listeners.updated(3,{status:'loading'});
  assert.equal((await running).ok,false);
  transport.get('other tab lives')();assert.deepEqual(await other,{ok:true,value:'other tab lives'});
  const replacement=send(3,'new-page','replacement document');await waitTransport('replacement document');
  transport.get('replacement document')();assert.deepEqual(await replacement,{ok:true,value:'replacement document'});
 }finally{globalThis.chrome=oldChrome;globalThis.fetch=oldFetch}
});
