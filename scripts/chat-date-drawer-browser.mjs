import assert from 'node:assert/strict';
import path from 'node:path';
import fs from 'node:fs/promises';
import {chromium} from 'playwright';
const extension=path.resolve(process.argv[2]),out=process.env.VGEN_VISUAL_DIR;
const width=Number(process.env.VGEN_DRAWER_WIDTH||950), locale=process.env.VGEN_DRAWER_LOCALE||'builtin.zh-CN', mode=process.env.VGEN_DRAWER_THEME||'light';
const id='bcnlejchifdbkmmbfgehcdoibdcmbnni',url='https://vgen.co/fixture-native-membership';
const manifest=JSON.parse(await fs.readFile(path.join(extension,'manifest.json'),'utf8'));
assert.ok(manifest.permissions.includes('scripting'),'Use the isolated permission prototype');
const fixture=`<!doctype html><meta charset="utf-8"><style>
 body{font:15px sans-serif;color-scheme:${mode};background:;color:;--theme-WHITE:;--theme-BLACK:;--theme-BLACK-LIGHTEST-0:#ebe5f1;--theme-SUCCESS:#6d8e19}
 header{margin:16px 20px;display:flex;justify-content:flex-end}button{font:inherit}
 </style><div class="str-chat__channel" hidden></div><header><div class="ChatLauncher__OuterContainer-fixture"><button aria-label="Open messages" style="width:48px;height:42px"><svg class="chatIcon" width="18" height="18" viewBox="0 0 18 18"><circle cx="9" cy="9" r="7"/></svg></button></div></header><script>
 const subscribers=new Set(),reduxSubs=new Set(),changes=[],deductions=[];
 let opens=0,queries=0;const subscriberErrors=[];const account='sample-owner',now=Date.parse('2026-11-28T12:30:00Z');
 const self={user_id:account,user:{id:account,username:'fixture-owner'}};
 const state={session:{userID:account,moderation:{role:'BASIC'}},chat:{isModalOpen:false,isMinimized:false}};
 const client={userID:account,_hasConnectionID:()=>true,on:(type,fn)=>{const callback=typeof type==='function'?type:event=>{if(event.type===type)fn(event)};subscribers.add(callback);return {unsubscribe:()=>subscribers.delete(callback)}},
  queryChannels:async(query)=>{queries++;return Object.values(client.activeChannels).filter(ch=>{
   if(query.cid&&!query.cid.$in.includes(ch.cid))return false;
   if(query.members&&!query.members.$in.includes(account))return false;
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
  const membership={user_id:account,pinned_at:id==='first'?new Date(now).toISOString():null,archived_at:null};
  const c={cid,id,type:'messaging',data:{last_message_at:new Date(now).toISOString()},getClient:()=>client,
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
 channel('first','Fixture name with a very long identifier for pinned chat');channel('second','Second example with an equally long identifier');
 window.fixtureState=()=>({opens,changes,deductions,queries,subscriberErrors,channels:Object.fromEntries(Object.entries(client.activeChannels).map(([cid,c])=>[cid,c.state.membership]))});
 </script>`;
const c=await chromium.launchPersistentContext('',{headless:true,executablePath:process.env.VGEN_TEST_CHROME||chromium.executablePath(),
 viewport:{width,height:720},args:['--disable-extensions-except='+extension,'--load-extension='+extension]});
const wait=async(fn,reason)=>{for(let i=0;i<130;i++){const v=await fn();if(v)return v;await new Promise(r=>setTimeout(r,50));}throw Error('Timed out '+reason)};
try{
 await c.route(/^https?:/,r=>r.request().url()===url?r.fulfill({contentType:'text/html; charset=utf-8',body:fixture}):r.abort());
 const worker=c.serviceWorkers().find(w=>w.url().includes(id))??await c.waitForEvent('serviceworker');
 await worker.evaluate(()=>{
  globalThis.callEvidence=[];
  chrome.runtime.onMessage.addListener((msg,sender)=>{if(msg?.type==='native-chat-write')globalThis.callEvidence.push({input:msg.payload,frame:sender.frameId,documentId:sender.documentId,url:sender.url})});
  const execute=chrome.scripting.executeScript.bind(chrome.scripting);
  chrome.scripting.executeScript=async option=>{try{const r=await execute(option);globalThis.callEvidence.push({injection:r});return r}catch(error){globalThis.callEvidence.push({error:String(error)});throw error}};
 });
 const opts=await c.newPage();await opts.goto('chrome-extension://'+id+'/options.html');
 const saved=await opts.evaluate(({locale,mode})=>chrome.runtime.sendMessage({type:'save-patch',config:{chatListEnhanced:true,activeLocalePack:locale,theme:mode}}),{locale,mode});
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
 await wait(()=>drawer(function(){return this.querySelectorAll('.conversation[data-cid]').length===2}),'initial drawer');
 const metrics=await drawer(function(){
  return {locale:this.host.lang,theme:this.host.hasAttribute('data-dark')?'dark':'light',width:Math.round(this.host.getBoundingClientRect().width),
   rows:[...this.querySelectorAll('.conversation')].map(row=>{
    const time=row.querySelector('time'),bounds=time.getBoundingClientRect();
    const identity=row.querySelector('.identity'), info=row.querySelector('.conversation-info').getBoundingClientRect();
    const name=row.querySelector('.name'),range=new Range();range.selectNodeContents(time);
    return {pinned:row.hasAttribute('data-pinned'),label:time.textContent,rendered:Math.round(bounds.width),text:Math.ceil(range.getBoundingClientRect().width),
     cssWidth:time.clientWidth,contentWidth:time.scrollWidth,identity:Math.round(identity.getBoundingClientRect().width),nameWidth:Math.round(name.getBoundingClientRect().width),
     pinWidth:Math.round(row.querySelector('.conversation-pin')?.getBoundingClientRect().width||0),timeFitsRow:bounds.right<=info.right+1,
     inClient:bounds.left>=0&&bounds.right<=innerWidth};
   })};
 });
 console.log(JSON.stringify(metrics));
 assert.equal(metrics.theme,mode); assert.equal(metrics.rows.length,2);
 if(out){await fs.mkdir(out,{recursive:true});await page.screenshot({path:path.join(out,'drawer-date-'+mode+'-'+width+'-'+locale+'.png')})}
 assert.ok(metrics.rows.every(row=>row.contentWidth<=row.cssWidth+1&&row.timeFitsRow&&row.inClient&&row.nameWidth>=30),JSON.stringify(metrics));
 assert.ok(metrics.rows.some(row=>row.pinned&&row.pinWidth>=10),JSON.stringify(metrics));
}finally{await c.close()}
