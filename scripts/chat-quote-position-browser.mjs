import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {build} from 'esbuild';
import {chromium} from 'playwright';
const result=await build({stdin:{contents:`
 import {createChatAiDock} from './src/chat-ai-dock.ts';
 window.dock=createChatAiDock({
  config:()=>({enabled:window.aiEnabled!==false,autoBack:false,contextTurns:5}),
  getContext:()=>({account:'fixture',cid:'fixture'}),
  generate:async()=>({answer:'',reply:''}),
  back:async()=>'', openSettings:()=>{}
 }); window.dock.sync();
`,resolveDir:process.cwd()},bundle:true,write:false,format:'iife',logLevel:'silent'});
const browser=await chromium.launch({executablePath:process.env.VGEN_TEST_CHROME,headless:true});
try{
 const page=await browser.newPage({viewport:{width:820,height:400}});
 page.setDefaultTimeout(6500);
 await page.route('**/*',r=>r.request().url()==='https://vgen.co/fixture-chat-quote'?r.fulfill({contentType:'text/html',body:html}):r.abort());
 const buttons=()=>'<button id="pin" title="Pin">P</button><button id="reply" title="Reply">R</button><span><button id="emoji" data-testid="message-reaction-action" title="Reaction">E</button></span>';
 const row=(id,cls='',parent='')=>`<div class="str-chat__li ${parent}"><div class="str-chat__message ${cls}" id="${id}" data-message-id="${id}"><div class="str-chat__message-text">Test ${id}</div><div class="str-chat__message-options">${buttons()}</div></div></div>`;
 const html=`<!doctype html><style>body{background:#232431;color:white;font:15px Arial}
 html{--theme-GRAY-DARKER:#31313d;--theme-WHITE:#fbfafc}
 html[data-theme=dark]{--theme-GRAY-DARKER:#fbfafc;--theme-WHITE:#252531}
 html:not([data-theme=dark]) body{background:#f4f1f9;color:#252531}
 html:not([data-theme=dark]) .str-chat__message-text{background:#e5e1f2}
 .ChatModal__Container{width:min(700px,100%);margin-inline:auto;overflow:hidden} .bottomContentGroup{display:flex;width:100%;height:380px}.str-chat__channel{flex:1;min-width:0}.ChatModalInfoPanel__Container{width:200px}
 .str-chat__message{display:flex;align-items:center;gap:10px;padding:12px}.str-chat__message-text{padding:12px;background:#3b3b4a;border-radius:12px}
 .str-chat__message-options{display:flex;align-items:center;gap:2px}.str-chat__message-options button{width:27px;height:27px;color:#d0d1da;border-radius:7px;background:transparent;border:0}.str-chat__message-options button:hover{background:color-mix(in srgb,currentColor 10%,transparent)} .str-chat__list{overflow:hidden}
 #received .str-chat__message-options{margin-inline-start:auto;position:relative;left:30px} #sent .str-chat__message-options{margin-inline-start:auto;position:relative;right:30px}
 #sent,#parent,#rtl{flex-direction:row-reverse;justify-content:flex-start}
 #sent .str-chat__message-options{flex-direction:row-reverse}
 #parent .str-chat__message-options #reply{order:-3}
 #rtl .str-chat__message-options{direction:rtl}
 </style><main class="ChatModal__Container"><div class="bottomContentGroup"><section class="str-chat__channel"><div class="str-chat__list">
 ${row('received','str-chat__message--other')}${row('sent','str-chat__message--me')}${row('parent','','str-chat__li--me')}${row('rtl','str-chat__message--me')}
 </div></section><aside class="ChatModalInfoPanel__Container"></aside></div></main>`;
 await page.goto('https://vgen.co/fixture-chat-quote');
 const errors=[];page.on('pageerror',e=>errors.push(String(e)));
 await page.addScriptTag({content:result.outputFiles[0].text});
 const visual=async id=>page.locator(`#${id} .str-chat__message-options button`).evaluateAll(els=>els.map(e=>({name:e.id||'ai',x:e.getBoundingClientRect().left})).sort((a,b)=>a.x-b.x).map(({name})=>name));
 await page.locator('[data-nya-chat-ai-quote]').last().waitFor();
 assert.equal((await page.locator('main').boundingBox()).width,736);
 assert.deepEqual(await visual('received'),['pin','reply','emoji','ai']);
 assert.deepEqual(await visual('sent'),['ai','emoji','reply','pin']);
 assert.deepEqual(await visual('parent'),['ai','reply','pin','emoji']);
 assert.deepEqual(await visual('rtl'),['ai','emoji','reply','pin']);
 await fs.mkdir('.cache/feedback',{recursive:true});
 const quote=page.locator('#sent [data-nya-chat-ai-quote]');
 const color=async quote=>quote.locator('svg').evaluate(svg=>getComputedStyle(svg).stroke);
 const bg=async quote=>quote.evaluate(e=>getComputedStyle(e).backgroundColor);
 assert.equal(await color(quote),'rgb(78, 113, 17)');
 assert.equal(await bg(quote),'rgba(0, 0, 0, 0)');
 await quote.hover();
 const tipId=await quote.getAttribute('aria-describedby'),tip=page.locator('#'+tipId);
 const visualTip=()=>tip.evaluate(e=>({bg:getComputedStyle(e).backgroundColor,fg:getComputedStyle(e).color,arrow:getComputedStyle(e,'::after').clipPath,r:getComputedStyle(e).borderRadius}));
 assert.deepEqual(await visualTip(),{bg:'rgb(49, 49, 61)',fg:'rgb(251, 250, 252)',arrow:'polygon(0px 0px, 100% 0px, 50% 100%)',r:'8px'});
 await page.screenshot({path:'.cache/feedback/chat-quote-light.png'});
 await page.evaluate(()=>document.documentElement.dataset.theme='dark');
 await page.mouse.move(30,340);await quote.hover();
 assert.equal(await color(quote),'rgb(163, 206, 91)');
 assert.equal(await bg(quote),'rgb(23, 23, 28)');
 assert.equal(await quote.evaluate(e=>getComputedStyle(e).borderRadius),'50%');
 assert.equal(await visualTip().then(v=>v.bg),'rgb(251, 250, 252)');
 assert.equal(await visualTip().then(v=>v.fg),'rgb(37, 37, 49)');
 await page.screenshot({path:'.cache/feedback/chat-quote-dark.png'});
 assert.deepEqual(await visual('sent'),['ai','emoji','reply','pin']);
 await page.locator('#sent [data-nya-chat-ai-quote]').click();
 assert.equal(await page.locator('#sent [data-nya-chat-ai-quote]').getAttribute('aria-pressed'),'true');
 assert.equal(await page.locator('#received [data-nya-chat-ai-quote]').getAttribute('aria-pressed'),'false');
 assert.equal(await color(quote),'rgb(163, 206, 91)');
 await page.locator('#sent #emoji').hover();
 assert.equal(await page.locator('.nya-chat-action-tooltip:popover-open').count(),0);
 assert.equal(await quote.getAttribute('title'),null);
 await page.evaluate(()=>document.querySelector('#sent #emoji').focus());
 await page.keyboard.press('Tab');
 await quote.focus();await tip.waitFor();await page.keyboard.press('Escape');assert.equal(await tip.evaluate(e=>e.matches(':popover-open')),false);
 await page.setViewportSize({width:350,height:400});
 await page.waitForTimeout(280);
 assert.equal(await page.locator('[data-nya-chat-ai-widened]').count(),0);
 for(const id of ['received','sent']){const action=page.locator('#'+id+' [data-nya-chat-ai-quote]');await action.click({trial:true});}
 await page.locator('#received [data-nya-chat-ai-quote]').hover();
 const receivedTip=await page.locator('#received [data-nya-chat-ai-quote]').getAttribute('aria-describedby');
 assert.equal(await page.locator('#'+receivedTip+':popover-open').textContent(),'Quote to AI Chat Assistant');
 await page.screenshot({path:'.cache/feedback/chat-quote-narrow.png'});
 await page.setViewportSize({width:820,height:400});
 await page.evaluate(()=>{window.aiEnabled=false;window.dock.sync()});
 assert.equal(await page.locator('[data-nya-chat-ai-quote]').count(),0);
 assert.equal((await page.locator('main').boundingBox()).width,700);
 assert.deepEqual(errors,[]);
 console.log('Visual order (received, outgoing, parent-owned, RTL), original per-row quote verified');
}finally{await browser.close()}
