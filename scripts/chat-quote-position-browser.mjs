import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {build} from 'esbuild';
import {chromium} from 'playwright';
const result=await build({stdin:{contents:`
 import {createChatAiDock} from './src/chat-ai-dock.ts';
 window.dock=createChatAiDock({
  config:()=>({enabled:true,autoBack:false,contextTurns:5}),
  getContext:()=>({account:'fixture',cid:'fixture'}),
  generate:async()=>({answer:'',reply:''}),
  back:async()=>'', openSettings:()=>{}
 }); window.dock.sync();
`,resolveDir:process.cwd()},bundle:true,write:false,format:'iife',logLevel:'silent'});
const browser=await chromium.launch({executablePath:process.env.VGEN_TEST_CHROME,headless:true});
try{
 const page=await browser.newPage({viewport:{width:820,height:400}});
 await page.route('**/*',r=>r.abort());
 const buttons=()=>'<button id="pin" title="Pin">P</button><button id="reply" title="Reply">R</button><span><button id="emoji" data-testid="message-reaction-action" title="Reaction">E</button></span>';
 const row=(id,cls='',parent='')=>`<div class="str-chat__li ${parent}"><div class="str-chat__message ${cls}" id="${id}" data-message-id="${id}"><div class="str-chat__message-text">Test ${id}</div><div class="str-chat__message-options">${buttons()}</div></div></div>`;
 await page.setContent(`<style>body{background:#232431;color:white;font:15px Arial}
 .bottomContentGroup{display:flex;width:100%;height:380px}.str-chat__channel{flex:1;min-width:0}.ChatModalInfoPanel__Container{width:200px}
 .str-chat__message{display:flex;align-items:center;gap:10px;padding:12px}.str-chat__message-text{padding:12px;background:#3b3b4a;border-radius:12px}
 .str-chat__message-options{display:flex;align-items:center;gap:2px}.str-chat__message-options button{width:27px;height:27px}
 #sent,#parent,#rtl{flex-direction:row-reverse;justify-content:flex-start}
 #sent .str-chat__message-options{flex-direction:row-reverse}
 #parent .str-chat__message-options #reply{order:-3}
 #rtl .str-chat__message-options{direction:rtl}
 </style><main class="ChatModal__Container"><div class="bottomContentGroup"><section class="str-chat__channel"><div class="str-chat__list">
 ${row('received','str-chat__message--other')}${row('sent','str-chat__message--me')}${row('parent','','str-chat__li--me')}${row('rtl','str-chat__message--me')}
 </div></section><aside class="ChatModalInfoPanel__Container"></aside></div></main>`);
 const errors=[];page.on('pageerror',e=>errors.push(String(e)));
 await page.addScriptTag({content:result.outputFiles[0].text});
 const visual=async id=>page.locator(`#${id} .str-chat__message-options button`).evaluateAll(els=>els.map(e=>({name:e.id||'ai',x:e.getBoundingClientRect().left})).sort((a,b)=>a.x-b.x).map(({name})=>name));
 await page.locator('[data-nya-chat-ai-quote]').last().waitFor();
 assert.deepEqual(await visual('received'),['pin','reply','emoji','ai']);
 assert.deepEqual(await visual('sent'),['ai','emoji','reply','pin']);
 assert.deepEqual(await visual('parent'),['ai','reply','pin','emoji']);
 assert.deepEqual(await visual('rtl'),['ai','emoji','reply','pin']);
 await fs.mkdir('.cache/feedback',{recursive:true});
 await page.screenshot({path:'.cache/feedback/chat-quote-position.png'});
 await page.locator('#sent [data-nya-chat-ai-quote]').click();
 assert.equal(await page.locator('#sent [data-nya-chat-ai-quote]').getAttribute('aria-pressed'),'true');
 assert.equal(await page.locator('#received [data-nya-chat-ai-quote]').getAttribute('aria-pressed'),'false');
 assert.deepEqual(errors,[]);
 console.log('Visual order (received, outgoing, parent-owned, RTL), original per-row quote verified');
}finally{await browser.close()}
