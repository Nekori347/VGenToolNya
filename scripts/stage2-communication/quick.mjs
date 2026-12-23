import assert from 'node:assert/strict';
import fs from 'node:fs/promises';import {build} from 'esbuild';import {chromium} from 'playwright';
const b=await build({stdin:{resolveDir:process.cwd(),contents:`import {fillNativeText} from './src/native-textarea';import {createQuickPhrases} from './src/chat-quick-phrases';import {installClientReviewSignals} from './src/client-review-signals';Object.assign(window,{fillNativeText,createQuickPhrases,installClientReviewSignals});`},bundle:true,write:false,format:'iife',define:{'import.meta.env.DEV':'false'},logLevel:'silent'});
const browser=await chromium.launch({executablePath:process.env.VGEN_TEST_CHROME||'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',headless:true,args:['--disable-background-networking','--disable-component-update']});
const out={scope:'Real .141 production components, Chromium pointer/focus, synthetic provisioned page, no requests to VGen or AI.'};
try{
const ctx=await browser.newContext();await ctx.route(/^https?:/,r=>r.abort());const p=await ctx.newPage();p.setDefaultTimeout(4000);
await p.setContent('<main></main>');await p.addScriptTag({content:b.outputFiles[0].text});
await p.evaluate(()=>{
 const a=Element.prototype.attachShadow;Element.prototype.attachShadow=function(...args){const x=a.apply(this,args);if(this.hasAttribute('data-nya-phrase-host'))window.shadow=x;return x};
 document.querySelector('main').innerHTML='<section class="str-chat__channel" data-nya-chat-cid="valid-owner" data-nya-comm-active style="position:fixed;top:380px;left:80px;width:450px"><div class="str-chat__message-input"><div class="str-chat__message-textarea-with-emoji-picker"><div class="str-chat__message-textarea-emoji-picker"><button class="str-chat__emoji-picker-button" style="width:26px;height:26px"><svg width="16" height="16"></svg></button></div></div><textarea maxlength="4" class="str-chat__message-textarea" data-testid="message-input"></textarea></div></section>';
 window.state={cid:'valid-owner',account:'actorA'};window.phrase='123456789';
 window.qp=createQuickPhrases({context:async()=>{if(window.gate)await new Promise(r=>window.release=r);const surface=document.querySelector('.str-chat__channel');surface.toggleAttribute('data-nya-comm-active',!!state.cid);surface.dataset.nyaChatCid=state.cid;return {...state}},enabled:()=>true,items:()=>[{kind:'chat',id:'id',text:phrase,name:'sample'}],save:async()=>{}});qp.sync();window.events=[];document.querySelector('textarea').addEventListener('input',e=>events.push([e.inputType,e.target.value]));
});
const open=()=>p.locator('[data-nya-phrase-trigger]').click();const choose=async()=>{const pt=await p.evaluate(()=>{const box=shadow.querySelector('.phrase-row').getBoundingClientRect();return [box.left+box.width/2,box.top+box.height/2]});await p.mouse.click(...pt)};
const ta=p.locator('textarea[data-testid=message-input]');const report=[];
await open();await choose();await p.waitForFunction(()=>!!shadow.querySelector('.phrase-copy-fallback'));
assert.equal(await ta.inputValue(),'');assert.equal(await p.evaluate(()=>events.length),0);report.push('maxlength=4 rejected 9; zero input; copy-only phrase visible');
const close=()=>p.keyboard.press('Escape');
await close();await ta.evaluate(e=>{e.value='ab';e.maxLength=4;e.setSelectionRange(1,1);window.phrase='中文'});
await open();await choose();assert.equal(await ta.inputValue(),'a中文b');assert.equal(await ta.evaluate(e=>e.selectionStart),3);report.push('selection replacement exact capacity; Chinese input once; caret 3');
for(const key of ['cid','account']){
 await ta.fill('ab');await open();await p.evaluate(k=>state[k]+='B',key);await choose();assert.equal(await ta.inputValue(),'ab');await close();report.push(key+' changed: untouched');
}
await p.evaluate(()=>state.cid='');await open();await choose();assert.equal(await ta.inputValue(),'ab');await close();report.push('both empty CID rejected');
await p.evaluate(()=>state.cid='current');await open();await p.evaluate(()=>window.gate=true);await choose();await p.waitForFunction(()=>typeof window.release==='function');await ta.evaluate(e=>{e.value='user';window.gate=false;window.release()});await p.waitForFunction(()=>!!shadow.querySelector('.phrase-copy-fallback'));assert.equal(await ta.inputValue(),'user');await close();report.push('intervening manual draft preserved');
await ta.fill('');await open();await ta.evaluate(e=>e.dispatchEvent(new CompositionEvent('compositionstart',{bubbles:true})));await choose();assert.equal(await ta.inputValue(),'');await ta.evaluate(e=>e.dispatchEvent(new CompositionEvent('compositionend',{bubbles:true})));await close();report.push('active IME composition preserved');
await ta.fill('');await open();await p.evaluate(()=>document.querySelector('textarea[data-testid]').replaceWith(document.querySelector('textarea[data-testid]').cloneNode()));await choose();assert.equal(await ta.inputValue(),'');report.push('editor generation replacement: untouched');
console.log(JSON.stringify(report));
}finally{await browser.close()}
