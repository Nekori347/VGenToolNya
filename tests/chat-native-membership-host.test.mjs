import assert from 'node:assert/strict';
import test from 'node:test';
import {applyNativeChatWrite} from '../src/native-chat-write.ts';

test('membership response cannot patch a superseded Redux store or another account',async()=>{
 const actor='sample-owner',other='sample-peer',cid='messaging:fixture';
 const responseAt='2026-12-11T00:00:00.000Z';
 const channel={cid,state:{membership:{user_id:actor},members:{[actor]:{user_id:actor},[other]:{user_id:other}}},getClient:()=>client,
  async unpin({user_id}){assert.equal(user_id,actor);store=makeStore();return {user_id:actor,pinned_at:null}}};
 const client={userID:actor,_hasConnectionID:()=>true,queryChannels:async()=>[channel],activeChannels:{[cid]:channel}};
 const makeStore=()=>({getState:()=>({session:{userID:actor},chat:{client}}),dispatch:()=>{}});
 let store=makeStore();
 const launcher={get __reactProps$fixture(){return {store}},parentElement:null};
 const previous={location:globalThis.location,window:globalThis.window,document:globalThis.document};
 const window={};window.top=window;
 Object.assign(globalThis,{location:{origin:'https://vgen.co'},window,document:{querySelector:selector=>selector.includes('ChatLauncher')?launcher:null}});
 try{
  channel.state.membership.pinned_at=responseAt;
  assert.equal(await applyNativeChatWrite({account:actor,cid,action:'pin',enabled:false}),null);
  assert.equal(channel.state.membership.pinned_at,responseAt);
  channel.unpin=async()=>({user_id:other,pinned_at:null});
  assert.equal(await applyNativeChatWrite({account:actor,cid,action:'pin',enabled:false}),null);
  assert.equal(channel.state.membership.pinned_at,responseAt);
  channel.unpin=async()=>({user_id:actor,user:{id:other},pinned_at:null});
  assert.equal(await applyNativeChatWrite({account:actor,cid,action:'pin',enabled:false}),null);
 }finally{Object.assign(globalThis,previous)}
});
