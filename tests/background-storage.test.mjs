import assert from 'node:assert/strict';
import test from 'node:test';
import background from '../entrypoints/background.ts';
import {ChatStorage} from '../src/chat-storage.ts';
import {configWithDefaults} from '../src/core.ts';
import {splitUserData,userKeys} from '../src/user-data.ts';

// Drive the real service-worker message handler without starting Chrome or contacting a site.
function worker(t,initial){
 const data=structuredClone(initial),reads=[],writes=[];let handler;
 const get=async keys=>{
  keys=[keys].flat();reads.push(keys);
  return structuredClone(Object.fromEntries(keys.filter(k=>Object.hasOwn(data,k)).map(k=>[k,data[k]])));
 };
 const set=async patch=>{writes.push(Object.keys(patch));Object.assign(data,structuredClone(patch));};
 const previous=Object.getOwnPropertyDescriptor(globalThis,'chrome');
 Object.defineProperty(globalThis,'chrome',{configurable:true,value:{
  storage:{local:{get,set,setAccessLevel:async()=>{}},session:{get:async()=>({}),set:async()=>{}}},
  tabs:{query:async()=>[],create:async()=>{},onRemoved:{addListener(){}},sendMessage:async()=>{}},
  runtime:{id:'test',getURL:path=>'chrome-extension://test/'+path,onMessage:{addListener:fn=>handler=fn}},
 }});
 t.after(()=>{if(previous)Object.defineProperty(globalThis,'chrome',previous);else delete globalThis.chrome});
 background.main();
 const options='chrome-extension://test/options.html';
 const send=(msg,{url=['data-restore','data-export','data-reset-settings'].includes(msg.type)?options:'https://vgen.co/',id='test',tab={id:1},frameId=0}={})=>new Promise((resolve,reject)=>{
  const keepOpen=handler(msg,{id,url,tab,frameId},reply=>reply.ok?resolve(reply.value):reject(Error(reply.error)));
  if(keepOpen!==true)reject(Error('Sender or command not accepted'));
 });
 return {data,reads,writes,send};
}

test('migrated worker checks only pending restore and schema on wake, and reads resources only for commands needing them',async t=>{
 const cfg=configWithDefaults({chatMessageCache:false,clients:[{id:'fixture',username:'artist',note:'preserved'}]});
 const state={...splitUserData(cfg),userDataSchema:1};
 state.userSettings.chatCacheLimit=2;
 const w=worker(t,state);
 let args;
 t.mock.method(ChatStorage.prototype,'update',async(...values)=>{args=values;return []});
 await w.send({type:'options'});
 assert.deepEqual(w.reads,[['userRestoreJournalV1'],['userDataSchema']]);assert.deepEqual(w.writes,[]);
 await w.send({type:'chat-storage',action:'update',account:'artist',items:[],boundaries:[],opened:[]});
 assert.deepEqual(w.reads.slice(2),[['userSettings']]);
 assert.deepEqual(args.slice(-2),[500,false]);
 w.reads.length=0;
 await w.send({type:'save-patch',config:{keepUnread:true},featureChoice:'keepUnread'});
 assert.deepEqual(w.reads,[[...userKeys]]);assert.deepEqual(w.writes,[['userSettings']]);
 assert.deepEqual(w.data.userResources,state.userResources);
 assert.equal((await w.send({type:'load'})).keepUnread,true);
});

test('simultaneous first commands wait for the same legacy migration and leave the original record intact',async t=>{
 const config={keepUnread:true,clients:[{id:'one',username:'artist',note:'saved'}]};
 const w=worker(t,{config});
 const [a,b]=await Promise.all([w.send({type:'load'}),w.send({type:'load'})]);
 assert.deepEqual(a,b);assert.equal(a.keepUnread,true);assert.equal(a.clients[0].note,'saved');
 assert.deepEqual(w.data.config,config);assert.equal(w.data.userDataSchema,1);
 assert.deepEqual(w.reads.filter(keys=>keys.includes('config')),[['config']]);assert.equal(w.writes.length,1);
});


test('unset switches take the new defaults without an unrelated save materializing them',async t=>{
 const w=worker(t,{userDataSchema:1,userSettings:{theme:'dark',modules:{chatJump:false}}});
 const cfg=await w.send({type:'load'});
 assert.equal(cfg.portfolioReorder,true);assert.equal(cfg.blockPortfolioTitleTranslation,true);
 assert.equal(cfg.keepUnread,false);assert.equal(Object.hasOwn(cfg,'reactionMarkRead'),false);
 assert.equal(cfg.modules.chatJump,false);assert.equal(cfg.modules.chatRead,true);
 await w.send({type:'save-patch',config:{theme:'light'}});
 assert.equal(Object.hasOwn(w.data.userSettings,'portfolioReorder'),false);
 assert.equal(Object.hasOwn(w.data.userSettings,'blockPortfolioTitleTranslation'),false);
 assert.deepEqual(w.data.userSettings.modules,{chatJump:false});
});
test('existing and new explicit choices survive partial restore and ordinary edits',async t=>{
 const w=worker(t,{userDataSchema:1,userSettings:{portfolioReorder:false,keepUnread:true,reactionMarkRead:true}});
 await w.send({type:'save-patch',config:{blockPortfolioTitleTranslation:false},featureChoice:'blockPortfolioTitleTranslation'});
 await w.send({type:'save-patch',config:{chatListEnhanced:false},featureChoice:'chatListEnhanced'});
 await w.send({type:'data-restore',backup:{format:'VGenToolNya-user-data',schemaVersion:1,settings:{theme:'dark'}}});
 const cfg=await w.send({type:'load'});
 assert.equal(cfg.portfolioReorder,false);assert.equal(cfg.blockPortfolioTitleTranslation,false);
 assert.equal(cfg.keepUnread,true);assert.equal(Object.hasOwn(cfg,'reactionMarkRead'),false);assert.equal(cfg.chatListEnhanced,false);
 for(const [featureChoice,value] of [['portfolioReorder',true],['blockPortfolioTitleTranslation',true],['keepUnread',false]])
  await w.send({type:'save-patch',config:{[featureChoice]:value},featureChoice});
 const next=await w.send({type:'load'});
 assert.equal(next.portfolioReorder,true);assert.equal(next.blockPortfolioTitleTranslation,true);assert.equal(next.keepUnread,false);
 assert.equal(w.data.userSettings.portfolioReorder,true);assert.equal(w.data.userSettings.keepUnread,false);
 await w.send({type:'data-reset-settings'});
 assert.equal(Object.hasOwn(w.data.userSettings,'portfolioReorder'),false);
 assert.equal((await w.send({type:'load'})).portfolioReorder,true);
});
test('legacy migration retains express opt-outs and does not freeze inherited feature defaults',async t=>{
 const config={keepUnread:false,portfolioReorder:false,modules:{chat:false,fields:false},showStatusBar:false};
 const w=worker(t,{config});
 const cfg=await w.send({type:'load'});
 assert.equal(cfg.keepUnread,false);assert.equal(cfg.portfolioReorder,false);
 assert.equal(cfg.blockPortfolioTitleTranslation,true);assert.equal(cfg.showReadBadge,false);
 assert.equal(cfg.modules.chatRead,false);assert.equal(cfg.modules.chatJump,false);
 assert.equal(cfg.presetModules.title,false);assert.equal(cfg.presetModules.tags,false);
 assert.equal(Object.hasOwn(w.data.userSettings,'blockPortfolioTitleTranslation'),false);
 assert.deepEqual(w.data.config,config);
});

test('old full settings objects never relabel legacy behavior as a manually chosen opt-out',async t=>{
 const w=worker(t,{userDataSchema:1,userSettings:{portfolioReorder:false}});
 assert.equal(w.data.userSettings._featureDefaultsV1?.portfolioReorder,undefined);
 const configuration=await w.send({type:'load'});
 assert.equal(configuration.portfolioReorder,false);
 await w.send({type:'save',config:{...configuration,theme:'dark'}});
 await w.send({type:'save-patch',config:{...configuration,portfolioReorder:true}});
 assert.equal((await w.send({type:'load'})).portfolioReorder,false);
 assert.equal(w.data.userSettings._featureDefaultsV1?.portfolioReorder,undefined);
 await w.send({type:'data-reset-settings'});
 assert.equal((await w.send({type:'load'})).portfolioReorder,true);
 assert.equal(Object.hasOwn(w.data.userSettings,'portfolioReorder'),false);
 assert.notEqual(w.data.userSettings._featureDefaultsV1?.portfolioReorder,'explicit');
 for(const value of [false,true]){
  await w.send({type:'save-patch',config:{portfolioReorder:value},featureChoice:'portfolioReorder'});
  await w.send({type:'save-patch',config:{theme:'light'}});
  assert.equal((await w.send({type:'load'})).portfolioReorder,value);
  assert.equal(w.data.userSettings._featureDefaultsV1?.portfolioReorder,'explicit');
 }
});
test('default detection and reset are not per-feature user commands',async t=>{
 const w=worker(t,{userDataSchema:1,userSettings:{portfolioReorder:false}});
 await assert.rejects(w.send({type:'feature-origins'}));
 await assert.rejects(w.send({type:'feature-use-default',path:'portfolioReorder'}));
 assert.equal(w.writes.length,0);
 const cfg=await w.send({type:'load'});assert.equal(cfg.portfolioReorder,false);
 await w.send({type:'data-reset-settings'});
 assert.equal((await w.send({type:'load'})).portfolioReorder,true);
 assert.deepEqual(w.writes,[['userSettings','aiServiceLocalV1','aiReviewLocalV1','chatAiLocalV1']]);
});

test('a materialized old value certified as inherited follows the new default immediately',async t=>{
 const w=worker(t,{userDataSchema:1,userSettings:{portfolioReorder:false,_featureDefaultsV1:{portfolioReorder:'inherited'}}});
 assert.equal((await w.send({type:'load'})).portfolioReorder,true);
 assert.notEqual(w.data.userSettings._featureDefaultsV1?.portfolioReorder,'explicit');
 await w.send({type:'save-patch',config:{theme:'dark'}});
 assert.equal(Object.hasOwn(w.data.userSettings,'portfolioReorder'),false);
});

test('legacy backup values remain ambiguous and cannot replace a verified setting choice',async t=>{
 const w=worker(t,{userDataSchema:1,userSettings:{}});
 const restore=settings=>w.send({type:'data-restore',backup:{format:'VGenToolNya-user-data',schemaVersion:1,settings}});
 await restore({portfolioReorder:false});
 assert.equal(w.data.userSettings._featureDefaultsV1?.portfolioReorder,undefined);
 await w.send({type:'save-patch',config:{portfolioReorder:true},featureChoice:'portfolioReorder'});
 await restore({portfolioReorder:false});
 assert.equal((await w.send({type:'load'})).portfolioReorder,true);
 await restore({portfolioReorder:false,_featureDefaultsV1:{portfolioReorder:'explicit'}});
 assert.equal((await w.send({type:'load'})).portfolioReorder,false);
 assert.equal(w.data.userSettings._featureDefaultsV1?.portfolioReorder,'explicit');
});


test('VSona reads only its selected UI translations through its dedicated frame',async t=>{
 const cfg=configWithDefaults({displayMode:'bilingual',clients:[{id:'fixture',username:'test-client',note:'Example private note'}]});
 const w=worker(t,{...splitUserData(cfg),userDataSchema:1});
 const host={url:'https://vsona.vgen.co/example'};
 const value=await w.send({type:'vsona-locale'},host);
 assert.deepEqual(Object.keys(value).sort(),['displayMode','pack']);
 assert.equal(value.displayMode,'bilingual');
 assert.ok(value.pack.messages['vsona.gallery']);
 assert.ok(Object.keys(value.pack.messages).length>15);
 assert.equal(Object.hasOwn(value.pack.messages,'navigation.profileLinkCopied'),false);
 assert.equal(Object.hasOwn(value.pack,'reference'),false);
 assert.ok(Object.keys(value.pack.layout).every(id=>id.startsWith('vsona-')));
 assert.equal(JSON.stringify(value).includes('Example private note'),false);
 assert.deepEqual(w.reads,[['userRestoreJournalV1'],['userDataSchema'],['userSettings']]);
 await assert.rejects(w.send({type:'load'},host));
 await assert.rejects(w.send({type:'save-patch',config:{theme:'dark'}},host));
 await assert.rejects(w.send({type:'vsona-locale'},{...host,frameId:2}));
 await assert.rejects(w.send({type:'vsona-locale'},{...host,id:'other-extension'}));
 await assert.rejects(w.send({type:'vsona-locale'},{url:'https://vgen.co/vsona'}));
 assert.deepEqual(w.writes,[]);
});
