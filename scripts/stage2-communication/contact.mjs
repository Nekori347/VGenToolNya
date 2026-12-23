import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {build} from 'esbuild';
import {chromium} from 'playwright';
import {fileURLToPath} from 'node:url';
const prefix=fileURLToPath(new URL('./',import.meta.url));
const bundled=await build({stdin:{resolveDir:process.cwd(),contents:`
import {clientManager,ClientsPanel} from './src/clients';
import {configWithDefaults} from './src/core';
import {parseNativeProfileOpen} from './src/trusted-native-profile-runner';
import {ChatStorage} from './src/chat-storage';
import {createConversationLists} from './src/conversation-lists';
const observed=window.audit={requests:[],chosen:[],commits:[]};
const cfg=window.cfg=configWithDefaults({clients:[{id:'roster-row',username:'fixture_A',userID:'synthetic-stable-A',displayName:'Original A',note:'original-note',profileFetchedAt:Date.now(),createdAt:new Date().toISOString()}]});
window.chrome={runtime:{sendMessage:async m=>{observed.requests.push(m.type);if(m.type==='native'&&m.op==='profile')return {ok:true,value:{username:m.value.username,userID:'synthetic-stable-B',profileFetchedAt:Date.now()}};if(m.type==='native-profile-chat-open'){observed.chosen.push({payload:m.payload,parsed:parseNativeProfileOpen(m.payload)});return {ok:true,value:'opened'}}return {ok:true,value:null}}}};
window.redraw=clientManager(document.querySelector('main'),cfg,async()=>{if(window.rejectSave)throw Error('synthetic storage failure');observed.commits.push(structuredClone(cfg.clients))},()=>new Promise(resolve=>window.profileDone=resolve));
const p=window.panel=new ClientsPanel(cfg,async()=>{},async(op)=>op==='communication-context'?{account:'owner'}:Promise.reject(Error('unexpected read')),()=>{});
window.searchStore=new ChatStorage();window.makeLists=createConversationLists;window.mount=()=>p.sync();`
},bundle:true,write:false,format:'iife',define:{'import.meta.env.DEV':'false'},logLevel:'silent'});
const browser=await chromium.launch({executablePath:process.env.VGEN_TEST_CHROME||'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',headless:true,args:['--disable-background-networking','--disable-component-update']});
const out={source:'0.3.7.141 isolated synthetic browser, bundled production modules; identity capture stops before transport',runs:{}};
try{
 const ctx=await browser.newContext();const page=await ctx.newPage();page.setDefaultTimeout(7000);
 await page.route('**/*',r=>r.request().url()==='https://example.test/audit'?r.fulfill({contentType:'text/html',body:'<!doctype html><main></main><aside data-nya-sidebar></aside>'}):r.abort());
 await page.goto('https://example.test/audit');await page.addScriptTag({content:bundled.outputFiles[0].text});
 const row=page.locator('.vgt-manage-row');const menu=row.locator('button[aria-haspopup]'); const openMenu=async()=>{await menu.click()};
 const menuBtn=async (pat)=>{const buttons=row.locator('[popover] button');const labels=await buttons.evaluateAll(x=>x.map(b=>b.getAttribute('aria-label')||b.title||b.textContent));const i=labels.findIndex(x=>pat.test(x));assert.notEqual(i,-1,JSON.stringify(labels));await buttons.nth(i).click()};
 await openMenu();await row.locator('[popover]').evaluate(e=>window.refreshMenu=e);await menuBtn(/刷新|Refresh/i);await page.waitForFunction(()=>typeof window.profileDone==='function');
 const edit=async()=>{if(!await row.locator('[popover]').evaluate(x=>x.matches(':popover-open')))await openMenu();await menuBtn(/编辑|Edit/i)};
 await edit();await page.locator('.vgt-url-input').fill('fixture_B');await page.locator('dialog .vgt-primary').click();await page.waitForFunction(()=>!document.querySelector('dialog').open);
 await page.evaluate(()=>window.mount());const chat=page.locator('button.vgt-avatar-chat');await chat.click();const wrong=await page.evaluate(()=>({chosen:audit.chosen.at(-1),row:cfg.clients[0],label:panel.root.querySelector('.vgt-avatar-chat').getAttribute('aria-label')}));out.runs.renameClick=wrong;
 assert.match(wrong.label,/fixture_B/);assert.equal(wrong.chosen.parsed.userID,'synthetic-stable-B');assert.equal(wrong.chosen.parsed.expectedAccount,'owner');assert.equal(await page.evaluate(()=>panel.root.querySelector('.vgt-client-hint').textContent),'');assert.equal(wrong.row.username,'fixture_B');
 await page.evaluate(()=>window.profileDone({username:'fixture_A',userID:'synthetic-stable-A',displayName:'late A'}));await page.waitForFunction(()=>refreshMenu.querySelector('.error'));assert.equal(await page.evaluate(()=>cfg.clients[0].username),'fixture_B');assert.equal(await page.evaluate(()=>cfg.clients[0].note),'original-note');
 console.log(JSON.stringify({scope:'Production settings and sidebar with trusted DOM clicks; synthetic identities, save and worker transport; live read/open NOT performed.',clicked:wrong.chosen.parsed,oldNoteIsOnlyVisibleInSettings:true,lateRefreshRejected:true}));}
finally{await browser.close()}
