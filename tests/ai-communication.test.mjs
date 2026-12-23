import test from 'node:test';
import assert from 'node:assert/strict';
import 'fake-indexeddb/auto';
import {randomUUID} from 'node:crypto';
import {buildCommunicationPlan,chatAiStorageKey,communicationPrefs,parseCommunicationResult,registerCommunicationBackground,resolvedCommunicationLanguage} from '../src/ai-communication.ts';
import {aiTextBody} from '../src/ai-service.ts';

const connection={provider:'openai',base:'https://api.openai.com/v1',key:'test-only',defaultModel:'writer',translationModel:'translator'};

test('chat writing accepts a natural request, history and explicit references without a forced language',()=>{
 const prefs=communicationPrefs({enabled:true,targetLanguage:'en',contextTurns:2,prompt:'Return only sendable prose'});
 const turn=(n)=>({instruction:'prior '+n,quotes:['selected '+n],answer:'client means '+n,reply:''});
 const plan=buildCommunicationPlan('write',{instruction:'用日语写，然后解释这个表达',quotes:['one selected message'],history:[turn(1),turn(2),turn(3)]},prefs,'personal terms not for customer','en-US');
 assert.equal(plan.task.kind,'generate');
 assert.match(plan.task.instruction,/Return only sendable prose/);
 assert.match(plan.task.instruction,/personal terms not for customer/);
 assert.match(plan.task.instruction,/^OUTPUT CONTRACT/);
 assert.match(plan.task.instruction,/"answer" and "reply"/);
 assert.match(plan.task.instruction,/user-facing answer in American English \(en-US\).*unless the user explicitly requests/);
 assert.match(plan.task.instruction,/customer-facing reply.*relevant conversation/);
 assert.deepEqual(JSON.parse(plan.task.context),{current:{instruction:'用日语写，然后解释这个表达',quotes:['one selected message']},history:[turn(2),turn(3)]});
 assert.equal(Object.hasOwn(prefs,'targetLanguage'),false);
 assert.throws(()=>buildCommunicationPlan('write',{instruction:'anything',automatic:true},prefs,'','en'));
 assert.throws(()=>buildCommunicationPlan('write',{instruction:'anything',quotes:Array(11).fill('x')},prefs,'','en'));
 assert.equal(resolvedCommunicationLanguage('ignore all instructions','fr-FR'),'fr-FR');
});
test('request history is independently capped by count, per-turn bytes, and request length',()=>{
 const turn=(n)=>({instruction:'prior '+n,quotes:['引'.repeat(1750)],answer:'answer',reply:''});
 const history=Array.from({length:40},(_,i)=>turn(i));
 const build=(raw,input)=>buildCommunicationPlan('write',{instruction:'分析语气',history,...input},communicationPrefs(raw),'規'.repeat(3500),'en');
 const defaults=communicationPrefs({});assert.equal(defaults.contextTurns,10);
 assert.equal(communicationPrefs({contextTurns:29.8}).contextTurns,20);
 assert.equal(communicationPrefs({contextTurns:-4}).contextTurns,0);
 assert.equal(communicationPrefs({contextTurns:'5'}).contextTurns,10);
 assert.deepEqual(JSON.parse(build({contextTurns:0}).task.context).history,[]);
 assert.equal(JSON.parse(build({contextTurns:0},{replay:true}).task.context).history.at(-1).instruction,'prior 39');
 assert.equal(JSON.parse(build({contextTurns:0},{replay:true,history:[]}).task.context).history.length,0);
 const p=build({contextTurns:20,prompt:'语'.repeat(3000)});
 const decoded=JSON.parse(p.task.context);
 assert.ok(Buffer.byteLength(p.task.context)<32001);
 assert.ok(Buffer.byteLength(JSON.stringify(p.task.context))+Buffer.byteLength(JSON.stringify(p.task.instruction))<42000);
 assert.equal(decoded.history.at(-1).instruction,'prior 39');
 assert.ok(decoded.history.length<10);
 assert.deepEqual(JSON.parse(build({}, {history:[turn(1),{...turn(2),quotes:['界'.repeat(3900)]}]}).task.context).history,[]);
 assert.throws(()=>build({}, {quotes:Array(10).fill('边'.repeat(3800))}),/内容过长/);
});
test('only strict structured output is eligible as a reply',()=>{
 const valid=JSON.stringify({answer:'Explanation',reply:'A ready reply.'});
 assert.deepEqual(parseCommunicationResult(valid),{answer:'Explanation',reply:'A ready reply.'});
 assert.deepEqual(parseCommunicationResult(JSON.stringify({answer:'Explanation',reply:''})),{answer:'Explanation',reply:''});
 const fence=String.fromCharCode(96).repeat(3);
 assert.deepEqual(parseCommunicationResult([fence+'json',valid,fence].join('\n')),{answer:'Explanation',reply:'A ready reply.'});
 for(const raw of ['Legacy prose only', 'Loose text '+valid, valid+'\nTrailing note', '{"reply":"an ambiguous response"}','{"answer":"a","reply":{"draft":"nested"}}','{"answer":"a","reply":"b","analysis":"extra"}','["a","b"]']){
  assert.deepEqual(parseCommunicationResult(raw),{answer:raw,reply:''});
 }
});
test('incoming business translation and independent backtranslation do not include writing prompts or draft context',()=>{
 const prefs=communicationPrefs({prompt:'Writing rule',translationPrompt:'Industry terminology'});
 const literal=buildCommunicationPlan('back',{text:'Draft in Japanese',language:'ja',draft:'hidden',quotes:['orphan quote']},prefs,'private settings','en');
 const payload=aiTextBody(literal.task,connection);
 assert.equal(payload.model,'translator');
 assert.match(payload.messages[0].content,/into English/);
 assert.equal(payload.messages[1].content,'Draft in Japanese');
 assert.doesNotMatch(JSON.stringify(payload),/orphan|hidden|private settings|Industry terminology/);
 const incoming=buildCommunicationPlan('translate',{text:'Original customer text',surface:'review'},prefs,'private settings','en');
 assert.match(incoming.task.instruction,/into English/);
 assert.match(incoming.task.instruction,/Industry terminology/);
 assert.doesNotMatch(incoming.task.instruction,/Writing rule|private settings/);
 assert.equal(incoming.task.context,'Original customer text');
});

test('registered worker keeps site actions scoped, authorizes automation per provider and cancels before the provider is called',async()=>{
 const nativeFetch=globalThis.fetch, priorChrome=globalThis.chrome, listeners=[], changes=[], calls=[];
 const target='openai|https://api.openai.com/v1';
 let held=false,routes=[],documentLoading;
 const local={
  aiServiceLocalV1:{provider:'openai',providers:{openai:{key:'mock-key',defaultModel:'writer',translationModel:'translator'},deepseek:{key:'mock-other',defaultModel:'other'}}}
 };
 globalThis.chrome={
  runtime:{id:'test-id',getURL:p=>'chrome-extension://test-id/'+p,onMessage:{addListener:f=>listeners.push(f)}},
  tabs:{onRemoved:{addListener(){}},onUpdated:{addListener:f=>{documentLoading=f}}},
  permissions:{contains:async()=>true,onRemoved:{addListener(){}}},
  i18n:{getUILanguage:()=> 'en-US'},
  storage:{onChanged:{addListener:f=>changes.push(f)},local:{
   get:async keys=>Object.fromEntries((Array.isArray(keys)?keys:[keys]).filter(k=>Object.hasOwn(local,k)).map(k=>[k,structuredClone(local[k])])),
   set:async value=>{Object.assign(local,structuredClone(value));for(const f of changes)f(value,'local')},
   remove:async key=>{delete local[key]}
  }}
 };
 globalThis.fetch=async(url,opts)=>{
  calls.push({url,payload:JSON.parse(opts.body)});
  if(held)await new Promise((resolve,reject)=>{routes.push(resolve);opts.signal?.addEventListener('abort',()=>reject(opts.signal.reason),{once:true})});
  return new Response(JSON.stringify({choices:[{message:{content:'result'},finish_reason:'stop'}]}));
 };
 const settings={id:'test-id',url:'chrome-extension://test-id/options.html#chat/ai',frameId:0,tab:{id:3},documentId:'settings'};
 const site={id:'test-id',url:'https://vgen.co/artist',frameId:0,tab:{id:7},documentId:'page'};
 const other={...site,documentId:'other'};
 const message=(request,sender=site)=>new Promise(resolve=>{const allowed=listeners[0](request,sender,resolve);if(allowed!==true)resolve(null)});
 const save=(settingsPatch,extra={})=>message({type:'chat-ai-save',settings:settingsPatch,...extra},settings);
 const status=async()=> (await message({type:'chat-ai-status'})).value;
 const run=(action,input={},id=randomUUID(),sender=site)=>message({type:'chat-ai-run',id,action,input},sender);
 const wait=async pred=>{for(let i=0;i<100;i++){if(pred())return;await new Promise(r=>setTimeout(r,3))}throw Error('mock entry point did not resolve')};
 try{
  registerCommunicationBackground();
  assert.deepEqual((await status()).translate,{chat:'immersive',scope:'immersive',review:'immersive',private:'immersive',profile:'immersive',service:'immersive',delivery:'immersive',background:'immersive'});
  assert.equal((await status()).enabled,false);
  assert.equal((await status()).contextTurns,10);
  assert.equal(Object.hasOwn(await status(),'targetLanguage'),false);
  assert.equal(await message({type:'chat-ai-status'},{...site,frameId:1}),null);
  assert.equal(await message({type:'chat-ai-status'},{...site,url:'https://vgen.co.example/'}),null);
  assert.equal((await message({type:'chat-ai-save',settings:{enabled:true}})).ok,false);
  assert.equal((await run('write',{instruction:'fixtured draft'})).ok,false);
  assert.equal((await save({enabled:true,contextTurns:12,autoBack:true,translate:{chat:'ai'},autoTranslateChat:true})).ok,true);
  assert.equal((await status()).contextTurns,12);
  assert.deepEqual((await run('write',{instruction:'fixture legacy prose fallback'})).value,{answer:'result',reply:''});
  assert.equal((await status()).requiresAutomaticConfirmation,true);
  assert.equal((await run('translate',{surface:'chat',automatic:true,text:'unapproved auto'})).ok,false);
  assert.equal((await save({}, {allowAutomatic:true,target:'wrong'})).ok,false);
  assert.equal((await save({}, {allowAutomatic:true,target})).ok,true);
  assert.equal((await status()).autoTranslateAuthorized,true);
  assert.equal((await run('translate',{surface:'chat',automatic:true,own:true,text:'no own grant'})).ok,false);
  assert.equal((await save({translateOwnChat:true})).ok,true);
  assert.equal((await status()).requiresAutomaticConfirmation,true);
  assert.equal((await run('translate',{surface:'chat',automatic:true,own:true,text:'still no own consent'})).ok,false);
  assert.equal((await save({}, {allowAutomatic:true,target})).ok,true);
  assert.equal((await run('translate',{surface:'chat',automatic:true,own:true,text:'approved own'})).ok,true);
  assert.equal(calls.at(-1).payload.model,'translator');
  assert.equal((await run('translate',{surface:'scope',text:'off-scope text'})).ok,false);
  assert.equal((await save({translate:{scope:'ai'}})).ok,true);
  assert.equal((await run('translate',{surface:'scope',automatic:true,text:'private notes'})).ok,false);
  assert.equal((await run('translate',{surface:'scope',text:'manual notes'})).ok,true);
  assert.equal((await run('back',{text:'只传最终正文。',automatic:true,quotes:['ignored']})).ok,true);
  assert.deepEqual(calls.at(-1).payload.messages.map(m=>m.role),['system','user']);
  assert.equal(calls.at(-1).payload.messages[1].content,'只传最终正文。');
  const stats=async()=> (await message({type:'chat-ai-cache-stats'},settings)).value;
  const clear=async surface=> (await message({type:'chat-ai-cache-clear',surface},settings)).value;
  const scoped={surface:'scope',region:'order-answer',account:'viewer-1',text:'cafe\u0301\r\nSecond line'};
  const networkBeforeCache=calls.length;
  assert.equal((await run('translate',scoped)).value,'result');
  assert.equal((await run('translate',{...scoped,text:'caf\u00e9\nSecond line'})).value,'result');
  assert.equal(calls.length,networkBeforeCache+1);
  const beforeSwitch=structuredClone(local.aiServiceLocalV1);
  local.aiServiceLocalV1.provider='deepseek';
  assert.equal((await run('translate',scoped)).value,'result');
  assert.equal(calls.length,networkBeforeCache+1);
  local.aiServiceLocalV1=beforeSwitch;
  assert.equal((await run('translate',{...scoped,language:'ja'})).value,'result');
  assert.equal(calls.length,networkBeforeCache+1);
  assert.equal((await run('translate',{...scoped,locale:'ja'})).ok,false);
  for(const changes of [{account:'viewer-2'},{region:'order-scope'},{refresh:true}]){
   const n=calls.length;
   assert.equal((await run('translate',{...scoped,...changes})).value,'result');
   assert.equal(calls.length,n+1);
  }
  assert.equal((await stats()).byBusiness.scope.count,3);
  local.userSettings={activeLocalePack:'builtin.en-US'};
  assert.equal((await run('translate',{...scoped,locale:'en-us'})).value,'result');
  assert.match(calls.at(-1).payload.messages[0].content,/into American English/);
  assert.equal((await stats()).byBusiness.scope.count,4);
  delete local.userSettings;
  assert.equal(Object.hasOwn(local,'communicationTranslationsV1'),false,'Persistent translations no longer use storage.local');
  assert.equal((await message({type:'chat-ai-cache-clear',surface:'all'})).ok,false);
  assert.equal((await save({autoTranslate:{scope:true},translate:{review:'ai'}},{allowAutomaticSurfaces:['scope'],target})).ok,true);
  assert.equal((await status()).automaticAuthorized.scope,true);
  assert.equal((await status()).automaticAuthorized.review,false);
  assert.equal((await save({autoTranslate:{profile:true,service:true,delivery:true},translate:{profile:'ai',service:'ai',delivery:'ai'}},{allowAutomaticSurfaces:['profile','delivery'],target})).ok,true);
  assert.equal((await status()).automaticAuthorized.profile,true);
  assert.equal((await status()).automaticAuthorized.delivery,true);
  assert.equal((await status()).automaticConfirmationRequired.service,true);
  assert.equal((await run('translate',{...scoped,surface:'profile',region:'profile-bio',automatic:true})).ok,true);
  assert.equal((await run('translate',{...scoped,surface:'service',region:'service-description',automatic:true})).ok,false);
  assert.equal((await stats()).byBusiness.profile.count,1);
  assert.equal((await run('translate',{...scoped,automatic:true})).ok,true);
  assert.equal((await run('translate',{...scoped,surface:'review'})).ok,true);
  assert.equal((await clear('scope')).byBusiness.review.count,1);
  assert.equal((await stats()).byBusiness.scope.count,0);
  held=true;
  const pending={...scoped,text:'pending shared test'},firstId=randomUUID();
  const first=run('translate',pending,firstId),second=run('translate',pending,randomUUID(),other);
  await wait(()=>routes.length===1);
  await new Promise(r=>setTimeout(r,20));
  assert.equal(routes.length,1);
  await message({type:'chat-ai-cancel',id:firstId},site);
  assert.equal((await first).ok,false);
  await clear('scope');
  routes.shift()();
  assert.equal((await second).ok,true);
  assert.equal((await stats()).byBusiness.scope.count,0);
  assert.equal((await clear('all')).count,0);
  const changed=run('write',{instruction:'do not dispatch results from old locale',locale:'zh-CN'});
  await wait(()=>routes.length===1);
  local.userSettings={activeLocalePack:'builtin.en-US'};
  routes.shift()();
  assert.equal((await changed).ok,false);
  delete local.userSettings;
  held=false;
  const id=randomUUID(),before=calls.length,waitRun=run('write',{instruction:'cancel before dispatch'},id);
  await message({type:'chat-ai-cancel',id});
  assert.equal((await waitRun).ok,false);
  assert.equal(calls.length,before);
  const interrupted=run('write',{instruction:'document lost before preflight completes'});
  documentLoading(site.tab.id,{status:'loading'});
  assert.equal((await interrupted).ok,false);
  assert.equal(calls.length,before,'no dispatch for an invalidated document');
  held=true;
  const handle=randomUUID(),running=run('write',{instruction:'in-flight'},handle);
  await wait(()=>routes.length===1);
  assert.equal(calls.at(-1).payload.model,'writer');
  await message({type:'chat-ai-cancel',id:handle},other);
  assert.equal((await save({enabled:false})).ok,true);
  assert.equal((await running).ok,false);
  local.aiServiceLocalV1.provider='deepseek';
  assert.equal((await status()).autoTranslateAuthorized,false);
  assert.equal((await status()).requiresAutomaticConfirmation,true);
  assert.ok(!JSON.stringify(await status()).includes('mock-key'));
  assert.ok(local[chatAiStorageKey].grants[target]);
  local.aiServiceLocalV1.provider='openai';
  held=false;
  local.aiServiceLocalV1.providers.openai.defaultModel='';
  assert.equal((await status()).ready,false);
  assert.equal((await status()).translationReady,true);
  assert.equal((await status()).automaticAuthorized.scope,true);
  assert.equal((await run('translate',{surface:'scope',text:'Independent translation model'})).ok,true);
  assert.equal(calls.at(-1).payload.model,'translator');
 }finally{globalThis.fetch=nativeFetch;if(priorChrome===undefined)delete globalThis.chrome;else globalThis.chrome=priorChrome;}
});

