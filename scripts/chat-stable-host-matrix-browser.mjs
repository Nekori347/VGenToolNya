import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { build } from 'esbuild';
import { fileURLToPath } from 'node:url';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';

const browser=await chromium.launch({headless:true,executablePath:process.env.VGEN_TEST_CHROME||chromium.executablePath()});
const fixtureSource=await build({bundle:true,write:false,stdin:{resolveDir:fileURLToPath(new URL('../',import.meta.url)),contents:`
 import {ReadGate} from './src/read-gate.js';
 import {ChatNetworkHooks} from './src/network-hooks.js';
 import {StreamChatAdapter} from './src/stream-chat-adapter.js';
 import {createChatBridge} from './src/chat-bridge.ts';
 import {locateChatMessage} from './src/chat-native.ts';
 window.fixtureModules={ReadGate,ChatNetworkHooks,StreamChatAdapter,createChatBridge,locateChatMessage};
`}});
const streamURL='https://chat.stream-io-api.com/channels/messaging/shared/read';
const transport=process.env.VGEN_TEST_CHAT_TRANSPORT||'xhr';
const pageURL='https://vgen.co/fixture-stable-chat';
const actor='fixture-owner',partner='fixture-peer',cid='messaging:shared';
const msgs=[
 {id:'older',type:'regular',user:{id:partner},text:'older fixture needle',created_at:'2026-12-11T00:01:00Z'},
 {id:'later',type:'regular',user:{id:partner},text:'later fixture text',created_at:'2026-12-11T00:02:00Z'},
];
let wire=[],oldRead,latestEventSecond=0;
const contexts=[];
async function make(label,account){
 const context=await browser.newContext({viewport:{width:920,height:640},serviceWorkers:'block'});
 contexts.push(context);
 const page=await context.newPage();
 page.on('console',m=>{if(process.env.FIXTURE_DEBUG)console.log('console '+label,m.text())});
 await context.route(/^https?:/, async route=>{
  if(process.env.FIXTURE_DEBUG)console.log('route',label,route.request().method(),route.request().url());
  if(route.request().url()===pageURL)
   return route.fulfill({contentType:'text/html',body:`<!doctype html><style>.surface{width:460px}.str-chat__list{height:250px;overflow:auto}.str-chat__message{min-height:70px;background:#f3f3f7;margin:5px}.spacer{height:510px}.vgen-nya-read-marker{cursor:pointer;color:#372a71}[data-nya-chat-highlight]{outline:2px solid #6754a4}</style>
     <header><div class="ChatLauncher__OuterContainer-fixture"><button type="button"><svg class="chatIcon" width="16" height="16"></svg>Messages</button></div></header>
     <main></main>`});
  if(route.request().url()===streamURL&&route.request().method()==='OPTIONS')
   return route.fulfill({status:204,headers:{'access-control-allow-origin':'*','access-control-allow-methods':'POST','access-control-allow-headers':'content-type'}});
  if(route.request().url()===streamURL&&route.request().method()==='POST'){
   const body=route.request().postDataJSON();
   wire.push([label,body]);latestEventSecond++;
   const verb='notification.mark_read';
   const event={type:verb,cid,user:{id:account},last_read_message_id:body.message_id,created_at:'2026-12-11T00:03:0'+latestEventSecond+'Z'};
   oldRead=event;
   return route.fulfill({status:200,headers:{'access-control-allow-origin':'*'},json:{event}});
  }
  return route.abort();
 });
 await page.goto(pageURL);
 await page.addScriptTag({content:fixtureSource.outputFiles[0].text});
 await page.evaluate(({account,cid,msgs,streamURL,transport})=>{
  const {ReadGate,ChatNetworkHooks,StreamChatAdapter,createChatBridge,locateChatMessage}=window.fixtureModules;
  const main=document.querySelector('main'), gate=new ReadGate({enabled:true});
  const listeners=new Set(), client={userID:account,_hasConnectionID:()=>true,queryChannels:async()=>[channel],
   on(handler){listeners.add(handler);return {unsubscribe:()=>listeners.delete(handler)}}};
  const remote=account===msgs[0].user.id?'fixture-owner':'fixture-peer';
  const channel={cid,state:{read:{
   'fixture-owner':{last_read:'2026-12-11T00:00:00Z',unread_messages:1},
   'fixture-peer':{last_read:'2026-12-11T00:00:00Z',unread_messages:0},
  },members:{[account]:{user_id:account,user:{id:account}},[remote]:{user_id:remote,user:{id:remote}}},
   messages:[msgs[0]],latestMessages:[msgs[0]],unreadCount:1},getClient:()=>client,async markRead(data){
    if(transport==='xhr')return new Promise((resolve,reject)=>{
     const xhr=new XMLHttpRequest();
     xhr.open('POST',streamURL);xhr.setRequestHeader('content-type','application/json');
     xhr.onload=()=>{if(xhr.status===200)resolve(JSON.parse(xhr.responseText));else reject(Error('unexpected fixture HTTP status'))};
     xhr.onabort=()=>reject(new DOMException('Fixture read canceled','AbortError'));
     xhr.onerror=()=>reject(Error('fixture network error'));
     xhr.send(JSON.stringify(data));
    });
    const response=await fetch(streamURL,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(data)});
    return response.json();
   }};
  client.activeChannels={[cid]:channel};
  document.querySelector('button').__reactProps$fixture={store:{getState:()=>({session:{userID:account},chat:{client}})}};
  const bridge=createChatBridge(gate);
  bridge.onConnection(value=>gate.setAccount(value));
  if(bridge.client()!==client)throw Error('wrong SDK client');
  const hooks=new ChatNetworkHooks({windowObject:window,readGate:gate});
  hooks.configureRead(true);
  let adapter, list, host, jumps=[], opens=0, problems=[];
  const settings={keepUnread:true,showSeen:false,showReadBadge:true,showTimestamps:false};
  const refresh=()=>adapter?.refresh({settings,readGate:gate,onManualRead:(id,c)=>{
   const result=gate.manualRelease(id,data=>c.markRead(data));
   void result.operation?.catch(error=>problems.push(String(error)));
  }});
  gate.onChange=()=>queueMicrotask(refresh);
  const add=(parent,message)=>{
   const row=document.createElement('div');row.className='str-chat__message';
   row.__reactProps$fixture={message};
   row.innerHTML='<div class="str-chat__message-bubble"><div class="str-chat__message-text"></div></div>';
   row.querySelector('.str-chat__message-text').textContent=message.text;
   parent.append(row);return row;
  };
  let defer;
  const mount=(phase='first')=>{
   host=document.createElement('section');host.className='str-chat__channel surface';
   host.__reactProps$fixture={channel};
   list=document.createElement('div');list.className='str-chat__list';
   list.__reactProps$fixture={jumpToMessage:async id=>{
    jumps.push(id);
    if(defer)await new Promise(resolve=>{defer.resolve=resolve});
    mount('replacement');
    add(list,{id:'past',type:'regular',user:{id:remote},text:'past fixture needle',created_at:'2026-12-11T00:00:30Z'});
   }};
   const space=document.createElement('div');space.className='spacer';list.append(space);
   for(const msg of channel.state.messages)add(list,msg);
   list.append(space.cloneNode());
   host.append(list);main.replaceChildren(host);
   adapter=new StreamChatAdapter(host);
   refresh();
  };
  mount();
  const status=message=>gate.readStatus(channel,message).status;
  const autoRead=()=>void channel.markRead({}).catch(error=>{if(error.name!=='AbortError')problems.push(String(error))});
  const deliver=event=>{for(const listener of listeners)listener(event)};
  window.fixture={autoRead,deliver,statuses:()=>msgs.map(status),
    state:()=>({held:gate.pending.get(cid)?.length||0,busy:gate.confirmations.has(cid),jumps,opens,problems,scroll:list.scrollTop}),
    arrive:()=>{const msg=msgs[1];channel.state.messages.push(msg);channel.state.latestMessages.push(msg);add(list,msg);
     deliver({type:'message.new',cid,message:msg});refresh()},
    locate:(id,query,open=true,signal)=>locateChatMessage({account,cid,id,query,open},async target=>{
     if(target.account!==account||target.cid!==cid)throw Error('wrong open target');
     opens++;mount();return true;
    },signal),
    hide:()=>{host.hidden=true},detach:()=>{host.remove()},
    holdJump:()=>{defer={}},releaseJump:()=>defer.resolve(),
    cancelRead:()=>gate.cancelAll()
  };
 },{account,cid,msgs,streamURL,transport});
 return page;
}
const poll=async(fn,desc)=>{for(let i=0;i<120;i++){const result=await fn();if(result)return result;await new Promise(r=>setTimeout(r,40));}throw Error('Timed out: '+desc)};

try{
 const left=await make('reader',actor),right=await make('sender',partner);
 await left.evaluate(()=>window.fixture.autoRead());
 await poll(()=>left.evaluate(()=>window.fixture.state().held===1),'native automatic read held');
 assert.deepEqual(wire,[]);
 assert.deepEqual(await left.evaluate(()=>window.fixture.statuses()),['unread','unread']);
 assert.deepEqual(await right.evaluate(()=>window.fixture.statuses()),['unread','unread']);
 await left.locator('.vgen-nya-read-marker').evaluate(el=>el.click());
 assert.deepEqual(wire,[],'script click must not escape the gate');

 await left.locator('.vgen-nya-read-marker').click();
 await poll(()=>left.evaluate(()=>!window.fixture.state().busy&&window.fixture.statuses()[0]==='read'),'reader confirmation').catch(async error=>{console.error('reader',await left.evaluate(()=>window.fixture.state()),'wire',wire);throw error});
 assert.deepEqual(wire,[['reader',{message_id:'older'}]]);
 assert.deepEqual(await right.evaluate(()=>window.fixture.statuses()),['unread','unread'],'other end receives no receipt before its realtime event');
 await right.evaluate(event=>window.fixture.deliver({...event,type:'message.read'}),oldRead);
 assert.deepEqual(await right.evaluate(()=>window.fixture.statuses()),['read','unread']);
 await left.evaluate(()=>window.fixture.arrive());
 await right.evaluate(()=>window.fixture.arrive());
 assert.deepEqual(await left.evaluate(()=>window.fixture.statuses()),['read','unread']);
 await right.evaluate(event=>window.fixture.deliver({...event,type:'message.read',cid:'messaging:different'}),oldRead);
 assert.deepEqual(await right.evaluate(()=>window.fixture.statuses()),['read','unread']);
 await left.locator('.vgen-nya-read-marker[data-status=unread]').click();
 await poll(()=>left.evaluate(()=>!window.fixture.state().busy&&window.fixture.statuses()[1]==='read'),'second boundary');
 await right.evaluate(event=>window.fixture.deliver({...event,type:'message.read'}),oldRead);
 assert.deepEqual(await right.evaluate(()=>window.fixture.statuses()),['read','read']);
 assert.deepEqual(wire,[['reader',{message_id:'older'}],['reader',{message_id:'later'}]]);
 assert.deepEqual(await left.evaluate(()=>window.fixture.state().problems),[]);
 assert.deepEqual(await right.evaluate(()=>window.fixture.state().problems),[]);

 assert.equal(await left.evaluate(()=>window.fixture.locate('older','fixture needle')),true);
 assert.equal(await left.locator('[data-nya-chat-highlight] .str-chat__message-text').innerText(), 'older fixture needle');
 assert.ok(await left.evaluate(()=>window.fixture.state().scroll>0));
 await left.evaluate(()=>window.fixture.detach());
 assert.equal(await left.evaluate(()=>window.fixture.locate('older','needle',false)),false);
 assert.equal(await left.evaluate(()=>window.fixture.locate('past','needle')),true);
 assert.equal(await left.locator('[data-nya-chat-highlight] .str-chat__message-text').innerText(), 'past fixture needle');
 assert.deepEqual(await left.evaluate(()=>({opens:window.fixture.state().opens,jumps:window.fixture.state().jumps})),{opens:1,jumps:['past']});
 assert.deepEqual(wire,[['reader',{message_id:'older'}],['reader',{message_id:'later'}]],'history navigation must not send reads');
 if(process.env.VGEN_VISUAL_DIR){await mkdir(process.env.VGEN_VISUAL_DIR,{recursive:true});await left.screenshot({path:path.join(process.env.VGEN_VISUAL_DIR,'chat-history-located.png')});}
 await left.evaluate(()=>{
  const ctl=new AbortController();window.fixture.holdJump();
  window.fixture.cut=()=>ctl.abort();
  window.fixture.canceled=window.fixture.locate('missing','needle',true,ctl.signal);
 });
 await poll(()=>left.evaluate(()=>window.fixture.state().jumps.includes('missing')),'native pagination started');
 await left.evaluate(()=>{window.fixture.cut();window.fixture.releaseJump()});
 assert.equal(await left.evaluate(()=>window.fixture.canceled),false);
 assert.equal(await left.locator('[data-nya-chat-highlight]').count(),0,'aborted navigation cannot repaint the remounted chat');
 assert.deepEqual(wire,[['reader',{message_id:'older'}],['reader',{message_id:'later'}]]);
 console.log('PASS '+transport+' two independent Chromium endpoints: zero auto-read traffic, trusted one-boundary release, realtime remote receipts, old/new isolation, separate CID; history locate visible/existing and native jump/remount; no additional reads');
}finally{await browser.close()}
