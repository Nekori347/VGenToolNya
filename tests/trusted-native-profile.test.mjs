import assert from 'node:assert/strict';
import test from 'node:test';
import {applyNativeProfileOpen,parseNativeProfileOpen,isProfileChatResult} from '../src/trusted-native-profile-runner.ts';

test('profile action parser accepts only the bounded VGen identity selectors and result statuses',()=>{
 assert.deepEqual(parseNativeProfileOpen({username:'@fixture-user'}),{username:'fixture-user'});
 assert.equal(parseNativeProfileOpen({userID:'id_fixture',username:'irrelevant'}),null);
 assert.equal(parseNativeProfileOpen({username:'creator'}),null);
 assert.equal(parseNativeProfileOpen({userID:'x'.repeat(161)}),null);
 assert.equal(isProfileChatResult('verification'),true);
 assert.equal(isProfileChatResult({ok:true}),false);
});

test('the isolated runner preserves open/create/access and native verification with a synthetic VGen store',async()=>{
 const old={window:globalThis.window,document:globalThis.document,location:globalThis.location};
 const owner='account-fixture',target='customer-fixture';
 const stats={opens:0,queries:0,requests:0,usedNativeVerification:0};
 const state={session:{userID:owner,moderation:{role:'ILLUSTRATOR'}},chat:{}};
 const client={userID:owner,queryChannels:async()=>[]};state.chat.client=client;
 const channel={cid:'messaging:fixture',getClient:()=>client,data:{},state:{members:{[owner]:{},[target]:{}},membership:{}}};
 let present=true,switchOnLookup=false,allowVerify=true,onLookup=()=>{};
 const modules=new Map([
  [274426,{f:({channel})=>{stats.opens++;Object.assign(state.chat,{isModalOpen:true,isMinimized:false,selectedChannel:channel})}}],
  [237466,{f:async(_client,ids,options)=>{
   assert.deepEqual(ids,[owner,target]);assert.equal(options.includeArchived,true);stats.queries++;
   onLookup();if(switchOnLookup)state.session.userID='other-fixture';
   return present?[channel]:[];
  }}],
  [442474,{f:async(path,opts)=>{
   stats.requests++;
   assert.equal(path,'/user/chats/initiate');assert.equal(opts.method,'POST');
   const payload=await opts.getBody();
   assert.deepEqual(payload,{userID:owner,otherUserID:target,recaptchaToken:'fixture-native-verification'});
   present=true;return {ok:true};
  }}],
  [111406,{f:()=>false}]
 ]);
 const store={getState:()=>state,dispatch(){}};
 const element={'__reactProps$fixture':{store,executeRecaptcha:async purpose=>{
  assert.equal(purpose,'chat_initiate');stats.usedNativeVerification++;
  return allowVerify?'fixture-native-verification':undefined;
 }}};
 const w={TURBOPACK:{push(entry){if(typeof entry[2]==='function')entry[2]({c:new Map(),i:id=>modules.get(id)})}}};w.top=w;
 Object.assign(globalThis,{location:{origin:'https://vgen.co'},document:{querySelector:()=>element},window:w});
 try{
  assert.equal(await applyNativeProfileOpen({userID:target,expectedAccount:'other-fixture',contact:{row:'row',revision:'generation',handle:'artist',userID:target}}),'identity');
  assert.equal(await applyNativeProfileOpen({userID:target}),'opened');
  assert.deepEqual(stats,{opens:1,queries:1,requests:0,usedNativeVerification:0});
  assert.equal(await applyNativeProfileOpen({userID:target}),'opened');
  assert.equal(stats.queries,1);
  state.chat.isModalOpen=false;present=false;
  assert.equal(await applyNativeProfileOpen({userID:target}),'opened');
  assert.equal(stats.requests,1);assert.equal(stats.usedNativeVerification,1);
  state.chat.isModalOpen=false;present=false;allowVerify=false;
  assert.equal(await applyNativeProfileOpen({userID:target}),'verification');
  assert.equal(stats.opens,2);
  const prior=stats.requests;switchOnLookup=true;
  assert.equal(await applyNativeProfileOpen({userID:target}),'unavailable');
  assert.equal(stats.requests,prior);
  // A broker-issued proof may expire between resolving a conversation and opening it.
  state.session.userID=owner;switchOnLookup=false;state.chat.isModalOpen=false;present=true;
  const clock=Date.now,checked=clock(),ttl=6*60*60_000;
  try{let stamp=checked+ttl-1;Date.now=()=>stamp;onLookup=()=>{stamp=checked+ttl};
   const contact={row:'row',revision:'generation',handle:'artist',userID:target};
   assert.equal(await applyNativeProfileOpen({userID:target,expectedAccount:owner,contact}),'identity');
   const before={...stats};assert.equal(await applyNativeProfileOpen({userID:target,expectedAccount:owner,contact,identityCheckedAt:checked}),'unavailable');
   assert.equal(stats.queries,before.queries+1);assert.equal(stats.opens,before.opens);assert.equal(stats.requests,before.requests);
  }finally{Date.now=clock;onLookup=()=>{}}
  state.session.userID='';assert.equal(await applyNativeProfileOpen({userID:target}),'signIn');
  globalThis.location.origin='https://vsona.vgen.co';assert.equal(await applyNativeProfileOpen({userID:target}),'unavailable');
 }finally{for(const [key,value] of Object.entries(old))if(value===undefined)delete globalThis[key];else globalThis[key]=value;}
});

