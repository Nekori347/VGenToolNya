import assert from 'node:assert/strict';
import path from 'node:path';
import os from 'node:os';
import fs from 'node:fs/promises';
import {chromium} from 'playwright';
const extension=path.resolve(process.argv[2]),out=process.env.VGEN_VISUAL_DIR;
const id='bcnlejchifdbkmmbfgehcdoibdcmbnni',url='https://vgen.co/fixture-native-membership';
const shape=process.env.VGEN_CHAT_SHAPE||'control';
assert.ok(['control','opener-renumber','archive-absent'].includes(shape),'Unknown native input shape');
const manifest=JSON.parse(await fs.readFile(path.join(extension,'manifest.json'),'utf8'));
assert.ok(manifest.permissions.includes('scripting'),'Use the isolated permission prototype');
const fixture=`<!doctype html><meta charset="utf-8"><style>
 body{font:15px sans-serif;background:#f5f1f9;color:#211e2b;--theme-WHITE:#fbf8fd;--theme-BLACK:#211e2b;--theme-BLACK-LIGHTEST-0:#ebe5f1;--theme-SUCCESS:#6d8e19}
 header{margin:16px 20px;display:flex;justify-content:flex-end}button{font:inherit}
 </style><div class="str-chat__channel" hidden></div><header><div class="ChatLauncher__OuterContainer-fixture"><button aria-label="Open messages" style="width:48px;height:42px"><svg class="chatIcon" width="18" height="18" viewBox="0 0 18 18"><circle cx="9" cy="9" r="7"/></svg></button></div></header><script>
 const subscribers=new Set(),reduxSubs=new Set(),changes=[],deductions=[];
 let opens=0,queries=0,readAttempts=0;const subscriberErrors=[];const account='sample-owner',now=Date.now();
 const self={user_id:account,user:{id:account,username:'fixture-owner'}};
 const state={session:{userID:account,moderation:{role:'BASIC'}},chat:{isModalOpen:false,isMinimized:false}};
 const client={userID:account,_hasConnectionID:()=>true,on:(type,fn)=>{const callback=typeof type==='function'?type:event=>{if(event.type===type)fn(event)};subscribers.add(callback);return {unsubscribe:()=>subscribers.delete(callback)}},
  queryChannels:async(query)=>{queries++;return Object.values(client.activeChannels).filter(ch=>{
   if(query.cid&&!query.cid.$in.includes(ch.cid))return false;
   if(query.members&&!query.members.$in.includes(account))return false;
   const name=query['member.user.name']?.$autocomplete;
   if(name&&!Object.values(ch.state.members).some(m=>m.user.name?.toLowerCase().includes(name.toLowerCase())))return false;
   if(typeof query.pinned==='boolean'&&!!ch.state.membership.pinned_at!==query.pinned)return false;
   if(typeof query.archived==='boolean'&&!!ch.state.membership.archived_at!==query.archived)return false;
   return true
  })},activeChannels:{}};
 state.chat.client=client;
 const store={getState:()=>state,dispatch:(action)=>{
  if(action.type==='minimize')state.chat.isMinimized=action.isMinimized;
  if(action.type==='deduction')deductions.push(action.totalDeduction);
  for(const f of reduxSubs)f();
 },subscribe:(fn)=>{reduxSubs.add(fn);return()=>reduxSubs.delete(fn)}};
 const button=document.querySelector('header button');
 button.__reactProps$fixture={store};
 const open=()=>{opens++;state.chat.isModalOpen=true};
 const modules=new Map([[274426,{f:open}],[490641,{f:(uid)=>({members:{$in:[uid]},archived:false})}],
  [880683,{U:{DISABLE_DEFAULT_CHAT_FILTERING_FOR_USERS:[]}}],[111406,{f:()=>true}],[812542,{e:5}],
  [595203,{j:state=>({type:'minimize',...state}),p:data=>({type:'deduction',...data})}]]);
 const runtime={c:new Map([...modules].map(([id,exports])=>[id,{exports}])),i:id=>modules.get(id)};
 window.TURBOPACK={push:(tuple)=>{if(typeof tuple[2]==='function')tuple[2](runtime);return Promise.resolve()}};
 function channel(id,name){
  const cid='messaging:'+id,other={id,user_id:id,user:{id,name,username:id}};
  const message={id:'message-'+id,type:'regular',text:'Fictional ' + name + ' message',created_at:new Date(now).toISOString(),user:other.user};
  const membership={user_id:account,pinned_at:null,archived_at:null};
  const c={cid,id,type:'messaging',data:{last_message_at:new Date(now).toISOString()},getClient:()=>client,
   async markRead(){readAttempts++;throw Error('The fixture must not mark any conversation read')},
   state:{membership,members:{[account]:self,[id]:other},messages:[message],latestMessages:[message],unreadCount:2}};
  const change=async(action,key,flag,options)=>{
   if(options?.user_id!==account)throw Error('Expected explicit membership actor');
   await new Promise(r=>setTimeout(r,25));
   changes.push([cid,action]);
   const response={...c.state.membership,[key]:flag?new Date().toISOString():null};
   if(action==='pin'){
    // An unrelated native member event arrives before the SDK returns the
    // raw member object. The HTTP path does not update channel.state.
    c.state.membership={...c.state.membership,unrelated:'kept'};
    return response;
   }
   if(!flag){
    // Stream removes null fields from its native event before assigning state.
    c.state.membership={...response};
    delete c.state.membership[key];
    queueMicrotask(()=>{for(const fn of subscribers)try{fn({type:'member.updated',member:c.state.membership,cid,channel:c})}catch(e){subscriberErrors.push(String(e))}});
    return {channel_member:response};
   }
   return response;
  };
  c.pin=opts=>change('pin','pinned_at',true,opts);c.unpin=opts=>change('unpin','pinned_at',false,opts);
  c.archive=opts=>change('archive','archived_at',true,opts);c.unarchive=opts=>change('unarchive','archived_at',false,opts);
  client.activeChannels[cid]=c;return c;
 }
 channel('first','First example');channel('second','Second example');
 window.fixtureState=()=>({opens,changes,deductions,queries,readAttempts,subscriberErrors,channels:Object.fromEntries(Object.entries(client.activeChannels).map(([cid,c])=>[cid,c.state.membership]))});
 </script>`;
const source=shape==='archive-absent'?fixture.replace(',p:data=>({type:',',ignored:data=>({type:'):
 shape==='opener-renumber'?fixture.replace('[274426,{f:open}]','[274427,{f:open}]'):fixture;
if(shape!=='control')assert.notEqual(source,fixture,'Expected exactly the intended native fixture variant');
const temp=await fs.realpath(os.tmpdir());
const testProfile=await fs.mkdtemp(path.join(temp,'vgen-chat-compat-'));
let c,networkWrites=0;
const wait=async(fn,reason)=>{for(let i=0;i<130;i++){const v=await fn();if(v)return v;await new Promise(r=>setTimeout(r,50));}throw Error('Timed out '+reason)};
try{
 c=await chromium.launchPersistentContext(testProfile,{headless:true,executablePath:process.env.VGEN_TEST_CHROME||chromium.executablePath(),
  viewport:{width:1120,height:760},args:['--host-resolver-rules=MAP * ~NOTFOUND','--disable-background-networking','--disable-sync',
   '--disable-extensions-except='+extension,'--load-extension='+extension]});
 await c.route(/^https?:/,r=>{
  if(!['GET','HEAD'].includes(r.request().method()))networkWrites++;
  return r.request().url()===url?r.fulfill({contentType:'text/html; charset=utf-8',body:source}):r.abort();
 });
 const worker=c.serviceWorkers().find(w=>w.url().includes(id))??await c.waitForEvent('serviceworker');
 await worker.evaluate(()=>{
  globalThis.callEvidence=[];
  chrome.runtime.onMessage.addListener((msg,sender)=>{if(msg?.type==='native-chat-write')globalThis.callEvidence.push({input:msg.payload,frame:sender.frameId,documentId:sender.documentId,url:sender.url})});
  const execute=chrome.scripting.executeScript.bind(chrome.scripting);
  chrome.scripting.executeScript=async option=>{try{const r=await execute(option);globalThis.callEvidence.push({injection:r});return r}catch(error){globalThis.callEvidence.push({error:String(error)});throw error}};
 });
 const opts=await c.newPage();await opts.goto('chrome-extension://'+id+'/options.html');
 const saved=await opts.evaluate(()=>chrome.runtime.sendMessage({type:'save-patch',config:{chatListEnhanced:true,activeLocalePack:'builtin.en-US'}}));
 assert.equal(saved.ok,true);
 const page=await c.newPage();await page.goto(url);await page.bringToFront();
 const dev=await c.newCDPSession(page);
 async function drawer(fn,args=[]){
  const {root}=await dev.send('DOM.getDocument',{depth:-1,pierce:true});
  const find=(node)=>{if(node.attributes?.includes('data-nya-messages-drawer')&&node.shadowRoots?.length)return node.shadowRoots[0];
   for(const n of [...node.children??[],...node.shadowRoots??[]]){const v=find(n);if(v)return v}};
  const shadow=find(root);if(!shadow)return;
  const {object}=await dev.send('DOM.resolveNode',{backendNodeId:shadow.backendNodeId});
  const {result}=await dev.send('Runtime.callFunctionOn',{objectId:object.objectId,functionDeclaration:fn.toString(),arguments:args.map(value=>({value})),returnByValue:true});
  return result.value;
 }
 async function click(selector,caption=''){
  const center=await wait(()=>drawer(function(selector,caption){
   const candidates=[...this.querySelectorAll(selector)];
   const el=candidates.find(e=>e.checkVisibility()&&(!caption||(e.getAttribute('aria-label')||e.textContent.trim())===caption));
   if(!el)return null;el.scrollIntoView({block:'nearest'});const b=el.getBoundingClientRect();return [b.x+b.width/2,b.y+b.height/2];
  },[selector,caption]),selector+' '+caption);
  await page.mouse.click(...center);
 }
 const state=()=>page.evaluate(()=>window.fixtureState());
 const operations=async n=>wait(async()=>{const v=await state();return v.changes.length===n?v:null},'native action '+n);
 await page.getByRole('button',{name:'Open messages'}).click();
 await wait(()=>drawer(function(){return this.querySelectorAll('.conversation[data-cid]').length===2}),'initial drawer has both conversations ('+shape+')');
 if(shape==='opener-renumber'){
  const before=await state();
  await click('input[type="search"]');
  await page.keyboard.type('First example');
  await wait(()=>drawer(function(){
   return this.querySelectorAll('.conversation[data-cid]').length===1&&!!this.querySelector('.conversation[data-cid="messaging:first"]');
  }),'native query returned matching conversation despite missing opener');
  await click('.conversation[data-cid="messaging:first"] .conversation-open');
  await wait(()=>drawer(function(){
   return [...this.querySelectorAll('[role="status"]')].some(n=>n.checkVisibility()&&n.textContent.includes('Could not open this conversation'));
  }),'visible native opener failure without dropping the list');
  const after=await state();
  assert(after.queries>before.queries,'Search used the native read API');
  assert.equal(after.opens,0,'An unverified opener must not run');
  assert.equal(after.readAttempts,0,'Opening failure must not issue an SDK read receipt');
  assert.deepEqual(after.changes,[],'No membership writes');
  assert.deepEqual(after.deductions,[],'No unread changes');
  assert.equal(networkWrites,0,'No HTTP state changes');
  assert.equal(await worker.evaluate(()=>globalThis.callEvidence.length),0,'No worker state changes');
  if(out){await fs.mkdir(out,{recursive:true});await page.screenshot({path:path.join(out,'chat-opener-renumber.png')})}
  console.log(JSON.stringify({shape,initialRows:2,searchRows:1,queries:after.queries,opens:after.opens,readAttempts:after.readAttempts,networkWrites}));
  process.exitCode=0;
 }else{
 await drawer(function(){globalThis.fixtureUI=[];this.addEventListener('click',event=>{const hit=event.composedPath().find(node=>node instanceof HTMLElement&&node.matches('button'));globalThis.fixtureUI.push({trusted:event.isTrusted,label:hit?.getAttribute('aria-label'),text:hit?.textContent,classes:hit?.className})},true);return true});
 const first='.conversation[data-cid="messaging:first"] .nya-chat-icon';
 await click(first);await click('.nya-chat-menu-item','Pin conversation');
 await operations(1).catch(async error=>{console.error('Initial native fixture action',await state(),await worker.evaluate(()=>globalThis.callEvidence),await page.evaluate(()=>globalThis.fixtureUI));throw error});
 await click(first);await click('.nya-chat-menu-item','Unpin conversation');
 await operations(2);
 if(shape==='archive-absent'){
  await click(first);
  const archiveOption=await drawer(function(){return [...this.querySelectorAll('button')].some(x=>x.checkVisibility()&&x.textContent.trim()==='Archive')});
  const after=await state();
  assert.equal(archiveOption,false);
  assert.deepEqual(after.changes.map(([,action])=>action),['pin','unpin']);
  assert.equal(after.opens,0);
  assert.equal(after.readAttempts,0);
  assert.deepEqual(after.deductions,[]);
  assert.equal(networkWrites,0);
  console.log(JSON.stringify({shape,initialRows:2,queries:after.queries,operations:['pin','unpin'],archiveOption,readAttempts:after.readAttempts,networkWrites}));
 }else{
 await click(first);await click('.nya-chat-menu-item','Archive');
 await click('dialog[open] button','Archive');
 await operations(3);
 await wait(()=>drawer(function(){return !this.querySelector('.conversation[data-cid="messaging:first"]')}),'archive removed from regular list');
 await click('.nya-chat-icon','Manage conversations');
 await click('.nya-chat-menu-item','VGen archive');
 await click(first);await click('.nya-chat-menu-item','Unarchive');
 await operations(4);
 const done=await wait(async()=>await worker.evaluate(()=>globalThis.callEvidence.filter(e=>e.injection||e.error).length)===4,'four trusted dispatch confirmations');assert.equal(done,true);
 const result=await state();
 assert.deepEqual(result.changes.map(([,action])=>action),['pin','unpin','archive','unarchive']);
 assert.equal(result.opens,0);
 assert.equal(result.channels['messaging:first'].unrelated,'kept');
 assert.equal(result.channels['messaging:first'].pinned_at,undefined);
 assert.equal(result.channels['messaging:first'].archived_at,undefined);
 assert.deepEqual(result.subscriberErrors,[]);
 assert.deepEqual(result.deductions.map(row=>row['messaging:first']),[2,0],JSON.stringify(await worker.evaluate(()=>globalThis.callEvidence)));
 if(out){await fs.mkdir(out,{recursive:true});await page.screenshot({path:path.join(out,'trusted-native-drawer.png')})}
 console.log('PASS original drawer with Chrome worker executeScript, exact membership id, pin/unpin/archive/unarchive, native unread deductions, no conversation opened.');
 }
 }
}finally{
 await c?.close();
 if(path.dirname(testProfile)===temp&&path.basename(testProfile).startsWith('vgen-chat-compat-'))
  await fs.rm(testProfile,{recursive:true,force:true,maxRetries:4});
}
