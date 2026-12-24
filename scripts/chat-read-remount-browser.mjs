import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {transform} from 'esbuild';
import {readFile} from 'node:fs/promises';
const file=await readFile(new URL('../src/stream-chat-adapter.js',import.meta.url),'utf8');
const adapter=await transform(file+'\nwindow.FixtureAdapter=StreamChatAdapter;', {format:'iife'});
const browser=await chromium.launch({headless:true,executablePath:process.env.VGEN_TEST_CHROME||chromium.executablePath()});
try{
 const page=await browser.newPage();
 await page.setContent('<main class="str-chat__channel"><div class="str-chat__message"><div class="str-chat__message-bubble">Fixture message</div><button id="native-action">Native action</button></div></main>');
 await page.addScriptTag({content:adapter.code});
 await page.evaluate(()=>{
  const root=document.querySelector('main'), row=root.firstElementChild;
  const message={id:'fixture-message',created_at:'2026-12-11T06:00:00Z'};
  const client={userID:'fixture-owner'}, refs=[];
  const make=()=>({cid:'messaging:fixture',state:{latestMessages:[message]},getClient:()=>client});
  const settings={keepUnread:true,showSeen:false,showReadBadge:true,showTimestamps:false};
  const readGate={rememberMessage:()=>{},observeLatest:()=>{},confirmations:new Set(),readStatus:()=>({direction:'incoming',status:'unread'})};
  const instance=new window.FixtureAdapter(root);
  let nativeClicks=0;document.querySelector('#native-action').onclick=()=>nativeClicks++;
  root.__reactProps$fixture={channel:make()};
  row.__reactProps$fixture={message};
  window.fixture={
   calls:[],native:()=>nativeClicks,remount:()=>{root.__reactProps$fixture.channel=make()},
   replaceBubble:()=>{const next=document.createElement('div');next.className='str-chat__message-bubble';next.textContent='Fixture remount';row.prepend(next)},
   refresh:()=>instance.refresh({settings,readGate,onManualRead:(cid,ch)=>window.fixture.calls.push([cid,ch===root.__reactProps$fixture.channel])})
  };
  window.fixture.refresh();
  window.fixture.remount();
 });
 const marker=page.locator('.vgen-nya-read-marker');
 await marker.evaluate(el=>el.click());
 await marker.click();
 assert.deepEqual(await page.evaluate(()=>window.fixture.calls),[],'stale host and synthetic click must not read');
 await page.evaluate(()=>window.fixture.refresh());
 await marker.click();
 assert.deepEqual(await page.evaluate(()=>window.fixture.calls),[['messaging:fixture',true]],'identical paint must use replacement channel');
 await page.evaluate(()=>{window.fixture.replaceBubble();window.fixture.refresh()});
 assert.equal(await page.locator('.str-chat__message-bubble').first().locator('.vgen-nya-read-marker').count(),1);
 await page.locator('#native-action').click();
 assert.equal(await page.evaluate(()=>window.fixture.native()),1);
 console.log('PASS isolated trusted read marker: stale SDK remount blocked, repaint rebinds, bubble remount reparents, native button works.');
}finally{await browser.close()}
