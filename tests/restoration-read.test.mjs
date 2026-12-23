import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ChatNetworkHooks } from '../src/network-hooks.js';
import { ReadGate } from '../src/read-gate.js';
import { configWithDefaults } from '../src/core.ts';

test('新安装保持未读关闭，保留显式旧配置', () => {
 assert.equal(configWithDefaults().keepUnread,false);
 assert.equal(configWithDefaults({keepUnread:true}).keepUnread,true);
});

test('启动前保护全局和单会话回执，普通请求直接通过', async () => {
 const sent=[];
 const windowObject={fetch:async input=>{sent.push(typeof input==='string'?input:input.url);return {ok:true}}};
 const gate=new ReadGate({enabled:true});
 const hooks=new ChatNetworkHooks({windowObject,readGate:gate});
 hooks.configureRead(true);
 const bulk='https://chat.stream-io-api.com/channels/read';
 const one='https://chat.stream-io-api.com/channels/messaging/fixture/read';
 const held=windowObject.fetch(bulk,{method:'POST'});
 const direct=windowObject.fetch(new Request(one,{method:'POST',body:'{"message_id":"m1"}'}));
 await windowObject.fetch('https://api.vgen.co/orders');
 assert.deepEqual(sent,['https://api.vgen.co/orders']);
 assert.equal(gate.pending.has('@all'),true);
 gate.observeLatest('messaging:fixture',{id:'m1'});
 await new Promise(resolve=>setImmediate(resolve));
 gate.manualRelease('messaging:fixture');
 await direct;
 assert.deepEqual(sent,['https://api.vgen.co/orders',one]);
 gate.configure({enabled:false,resumeStartup:true});
 await held;
 assert.equal(sent.at(-1),bulk);
});

test('取消表态不能释放已读，添加失败也不能释放', async () => {
 const gate=new ReadGate({enabled:true});
 const cid='messaging:fixture';gate.observeLatest(cid,{id:'m1',created_at:'2026-11-26T12:00:00Z'});
 let released=0;
 const pending=gate.interceptRead({cid,body:{message_id:'m1'},perform:()=>++released});
 let ok=true;
 const windowObject={fetch:async()=>({ok}),location:{href:'https://vgen.co/'}};
 new ChatNetworkHooks({windowObject,readGate:gate}).configureRead(true);
 const url='https://chat.stream-io-api.com/messages/m1/reaction';
 await windowObject.fetch(url+'/like',{method:'DELETE'});
 assert.equal(released,0);
 ok=false;await windowObject.fetch(url,{method:'POST'});
 assert.equal(released,0);
 ok=true;await windowObject.fetch(url,{method:'POST'});
 await pending;
 assert.equal(released,1);
});

test('加载较旧消息不能后退，旧回复和子线程不会释放回执', async () => {
 const gate=new ReadGate({enabled:true});
 const cid='messaging:fixture';
 gate.observeLatest(cid,{id:'new',created_at:'2026-11-26T12:15:00Z'});
 gate.observeLatest(cid,{id:'old',created_at:'2026-11-26T12:14:00Z'});
 assert.equal(gate.latest.get(cid).id,'new');
 let released=0;
 const pending=gate.interceptRead({cid,body:{message_id:'new'},perform:()=>++released});
 gate.confirmReply(cid,{id:'old',created_at:'2026-11-26T12:14:00Z'});
 gate.confirmReply(cid,{id:'thread',parent_id:'new',created_at:'2026-11-26T12:16:00Z'});
 assert.equal(released,0);
 gate.manualRelease(cid);
 await pending;
 assert.equal(released,1);
});

test('远端回执清理旧拦截且不覆盖更新消息，真实标为未读可以回退', async () => {
 const gate=new ReadGate({enabled:true});
 const cid='messaging:fixture';
 const old={id:'old',created_at:'2026-12-02T12:00:00Z',user:{id:'peer'}};
 const next={...old,id:'next',created_at:'2026-12-02T12:01:00Z'};
 const channel={cid,state:{read:{},messages:[old,next]},getClient:()=>({userID:'self'})};
 gate.observeLatest(cid,old);
 const held=gate.interceptRead({cid,perform:()=>assert.fail('automatic read escaped')});
 const cleared=assert.rejects(held,{name:'AbortError'});
 gate.observeLatest(cid,next);
 gate.observeReadEvent(channel,{type:'notification.mark_read',user:{id:'self'},last_read_message_id:'old',created_at:'2026-12-02T12:02:00Z'});
 await cleared;
 assert.equal(gate.readStatus(channel,old).status,'read');
 assert.equal(gate.readStatus(channel,next).status,'unread');
 gate.observeReadEvent(channel,{type:'notification.mark_unread',user:{id:'self'},first_unread_message_id:'old',last_read:'2026-12-02T11:59:00Z',created_at:'2026-12-02T12:03:00Z'});
 assert.equal(gate.readStatus(channel,old).status,'unread');
});

test('手动已读发送一次显式边界，失败可重试，旧查询及另一个会话不能覆盖', async () => {
 const gate=new ReadGate({enabled:true});
 gate.setAccount('self');
 const cid='messaging:fixture', other='messaging:other';
 const old={id:'old',created_at:'2026-12-02T12:00:00Z',user:{id:'peer'}};
 const next={...old,id:'next',created_at:'2026-12-02T12:01:00Z'};
 const channel={cid,state:{read:{self:{last_read:'2026-12-02T11:59:00Z'}},messages:[old,next]},getClient:()=>({userID:'self'})};
 const requests=[];
 let complete;
 let ok=false;
 const url=id=>'https://chat.stream-io-api.com/channels/messaging/'+id+'/read';
 const windowObject={fetch:async(input,init)=>{
  requests.push([input,JSON.parse(init.body).message_id]);
  return {ok};
 }};
 new ChatNetworkHooks({windowObject,readGate:gate}).configureRead(true);
 const read=data=>windowObject.fetch(url('fixture'),{method:'POST',body:JSON.stringify(data)}).then(result=>{
  if(!result.ok)throw Error('rejected');
  return new Promise(resolve=>complete=resolve);
 });
 gate.observeLatest(cid,old);
 await assert.rejects(gate.manualRelease(cid,read).operation,/rejected/);
 assert.equal(gate.confirmations.has(cid),false);
 assert.equal(gate.readStatus(channel,old).status,'unread');
 ok=true;
 const oldRevision=gate.revision;
 const automatic=assert.rejects(windowObject.fetch(url('other'),{method:'POST',body:'{"message_id":"old"}'}),{name:'AbortError'});
 const ownAutomatic=assert.rejects(windowObject.fetch(url('fixture'),{method:'POST',body:'{}'}),{name:'AbortError'});
 const handling=gate.manualRelease(cid,read);
 assert.equal(gate.manualRelease(cid,read).operation,undefined);
 await new Promise(resolve=>setImmediate(resolve));
 gate.observeLatest(cid,next,true);
 complete({duration:'1ms'});
 await handling.operation;
 await ownAutomatic;
 assert.deepEqual(requests,[[url('fixture'),'old'],[url('fixture'),'old']]);
 assert.equal(gate.pending.has(other),true);
 gate.observeQuery({channel:{cid},read:[{user:{id:'self'},last_read:'2026-12-02T11:59:00Z',unread_messages:1}]},oldRevision,'self');
 assert.equal(gate.readStatus(channel,old).status,'read');
 assert.equal(gate.readStatus(channel,next).status,'unread');
 assert.equal(gate.unread(channel),true);
 gate.cancelAll();
 await automatic;
});

test('表态开关只放行成功添加，其他端表态本身不会改变阅读边界', async () => {
 const cid='messaging:fixture', gate=new ReadGate({enabled:true});
 const message={id:'current',created_at:'2026-12-02T12:00:00Z',user:{id:'peer'}};
 gate.observeLatest(cid,message);
 let writes=0, ok=true;
 const windowObject={fetch:async()=>({ok})};
 new ChatNetworkHooks({windowObject,readGate:gate,onConfirmedReaction:()=>writes++}).configureRead(true);
 const url='https://chat.stream-io-api.com/messages/current/reaction';
 gate.configure({enabled:false});
 await windowObject.fetch(url,{method:'POST'});
 gate.configure({enabled:true});
 await windowObject.fetch(url+'/like',{method:'DELETE'});
 ok=false;await windowObject.fetch(url,{method:'POST'});
 assert.equal(writes,0);
 ok=true;await windowObject.fetch(url,{method:'POST'});
 assert.equal(writes,1);
});

test('native XHR send returns undefined without throwing after a trusted read is permitted', async () => {
 const gate=new ReadGate({enabled:true}), cid='messaging:fixture';
 const message={id:'fixture-target',type:'regular',created_at:'2026-12-11T00:00:01Z',user:{id:'peer'}};
 const sent=[];
 gate.setAccount('self');
 gate.observeLatest(cid,message);
 class NativeXHR extends EventTarget {
  open(){}
  send(body){sent.push(JSON.parse(body));queueMicrotask(()=>this.dispatchEvent(new Event('load')))}
  abort(){}
 }
 const windowObject={XMLHttpRequest:NativeXHR};
 new ChatNetworkHooks({windowObject,readGate:gate}).configureRead(true);
 const runRead=(data)=>new Promise((resolve,reject)=>{
  const xhr=new windowObject.XMLHttpRequest();
  xhr.open('POST','https://chat.stream-io-api.com/channels/messaging/fixture/read');
  xhr.addEventListener('load',()=>resolve({duration:'fixture'}));
  xhr.addEventListener('abort',()=>reject(new DOMException('held request canceled','AbortError')));
  xhr.send(JSON.stringify(data));
 });
 const automatic=assert.rejects(runRead({}),{name:'AbortError'});
 assert.deepEqual(sent,[]);
 await gate.manualRelease(cid,runRead).operation;
 await automatic;
 assert.deepEqual(sent,[{message_id:'fixture-target'}]);
 assert.equal(gate.confirmations.has(cid),false);
});
