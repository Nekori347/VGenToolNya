import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import {chromium} from 'playwright';
import {translationIdentity} from '../src/communication-translation-cache.ts';
const [older,newer]=process.argv.slice(2).map(pathArg=>path.resolve(pathArg));
const id='bcnlejchifdbkmmbfgehcdoibdcmbnni',origin='chrome-extension://'+id;
const site='https://vgen.co/beta-data-fixture',prefix='nya-beta2-data-';
const work=await fs.mkdtemp(path.join(os.tmpdir(),prefix)),profile=path.join(work,'profile'),install=path.join(work,'extension');
const evidence=process.env.VGEN_VISUAL_DIR;
const fakeSite='<!doctype html><meta charset="utf-8"><header class="Navbar__Fixture">Anonymous VGen test fixture</header>'+
 '<script>window.fixtureAccount="fixture-account-a";document.querySelector("header").__reactProps$fixture={store:{getState:()=>({session:{userID:window.fixtureAccount}})}};</script>';
const version=async dir=>JSON.parse(await fs.readFile(path.join(dir,'manifest.json'),'utf8')).version;
const release=async dir=>JSON.parse(await fs.readFile(path.join(dir,'manifest.json'),'utf8')).version_name;
const rpc=async(p,type,extra={})=>{
 const data=await p.evaluate(input=>chrome.runtime.sendMessage(input),{type,...extra});
 if(!data?.ok)throw Error(type+': '+data?.error);return data.value;
};
async function poll(fn,why){for(let i=0;i<100;i++){const r=await fn();if(r)return r;await new Promise(r=>setTimeout(r,70))}throw Error('Timeout: '+why)}
async function photo(p,name){if(evidence){await fs.mkdir(evidence,{recursive:true});await p.screenshot({path:path.join(evidence,name+'.png')});}}
let c,requests=[];
async function launch(){
 c=await chromium.launchPersistentContext(profile,{headless:true,acceptDownloads:true,viewport:{width:1120,height:880},executablePath:process.env.VGEN_TEST_CHROME||chromium.executablePath(),
  args:['--disable-extensions-except='+install,'--load-extension='+install,'--disable-background-networking']});
 await c.route(/^https?:/,route=>{
  if(route.request().url()===site)return route.fulfill({status:200,body:fakeSite,contentType:'text/html'});
  requests.push(new URL(route.request().url()).hostname);return route.abort();
 });
}
async function open(route='data/manage'){
 const p=await c.newPage();await p.goto(origin+'/options.html#'+route);return p;
}
async function syntheticSite(){
 const p=await c.newPage(),session=await c.newCDPSession(p);let isolated;
 session.on('Runtime.executionContextCreated',({context})=>{
  if(context.origin===origin||context.name==='VGenToolNya')isolated=context.id;
 });
 await session.send('Runtime.enable');await p.goto(site);
 await poll(()=>isolated,'isolated content world registered');
 async function lookup(account,text,locale='en-US'){
  const args={type:'chat-ai-run',id:crypto.randomUUID(),action:'translate',input:{account,region:'fixture-region',surface:'chat',text,locale,cacheOnly:true}};
  const response=await session.send('Runtime.evaluate',{contextId:isolated,expression:'chrome.runtime.sendMessage('+JSON.stringify(args)+')',awaitPromise:true,returnByValue:true});
  if(response.exceptionDetails||!response.result.value?.ok)throw Error('Translation lookup failed: '+JSON.stringify(response.result.value??response.exceptionDetails));
  return response.result.value.value;
 }
 return {page:p,lookup};
}
try{
 await fs.cp(older,install,{recursive:true});await launch();
 let p=await open();assert.equal(await p.evaluate(()=>chrome.runtime.getManifest().version),await version(older));
 await rpc(p,'save-patch',{config:{theme:'dark',activeLocalePack:'builtin.en-US'}});
 await rpc(p,'data-restore',{backup:{format:'VGenToolNya-user-data',schemaVersion:1,settings:{theme:'dark',activeLocalePack:'builtin.en-US'},
  clients:[{id:'fixture-client',username:'fixtureuser',note:'A synthetic note'}],
  presets:[{id:'fixture-preset',kind:'title',name:'Preset sample',text:'Only fabricated content',note:'',schema:[]}]}});
 const a=await translationIdentity('fixture-account-a','fixture-region','chat','input A','en-US');
 const b=await translationIdentity('fixture-account-b','fixture-region','chat','input A','en-US');
 const bNext=await translationIdentity('fixture-account-b','fixture-region','chat','input B','en-US');
 const lang=await translationIdentity('fixture-account-a','fixture-region','chat','input A','de-DE');
 const priorVersion=await release(older),nextVersion=await release(newer);
 // On Beta 2 or later, prove that an already claimed IndexedDB record (not only
 // a record from the legacy storage list) survives the same-folder update.
 const warm=priorVersion==='0.3.0-beta.1'?null:await translationIdentity('fixture-account-c','fixture-region','chat','warm before upgrade','en-US');
 await p.evaluate(legacy=>chrome.storage.local.set({
   aiServiceLocalV1:{provider:'deepseek',providers:{deepseek:{key:'SYNTHETIC-OLD-KEY',defaultModel:'fixture-base-model',translationModel:'fixture-translator'}}},
   aiReviewLocalV1:{corePrompt:'Synthetic core preference',reviewPrompt:'Synthetic review style',business:{review:{enabled:true,autoGenerate:false,autoTranslate:false},delivery:{enabled:true,autoTranslate:true}},grants:{}},
   chatAiLocalV1:{prefs:{enabled:true,contextTurns:16,prompt:'Synthetic chat style',translationPrompt:'Synthetic glossary',translate:{chat:'ai'},autoTranslate:{chat:false},autoBack:false},grants:{}},
   communicationTranslationsV1:Object.fromEntries(legacy.map(([key,value])=>[key,{surface:'chat',value,used:Date.now()}])),
 }),[[a.key,'translation A'],[b.key,'translation other account'],[bNext.key,'another previously translated line'],[lang.key,'translation changed language'],...(warm?[[warm.key,'pre-upgrade IndexedDB']]:[])]);
 if(warm){
  const before=await syntheticSite();
  assert.equal(await before.lookup('fixture-account-c','warm before upgrade'),'pre-upgrade IndexedDB');
  await before.page.close();
 }
 const manager=await c.newPage();await manager.goto('chrome://extensions/');
 const dev=manager.locator('extensions-toolbar #devMode');await dev.waitFor();
 if(!await dev.evaluate(e=>e.checked))await dev.click();
 const item=manager.locator('extensions-item').filter({hasText:'VGenToolNya'});
 const reload=item.locator('#dev-reload-button');await reload.waitFor();
 await fs.cp(newer,install,{recursive:true,force:true});await reload.click();
 await poll(async()=>await item.evaluate((e,version)=>e.data?.state==='ENABLED'&&e.data?.version===version,nextVersion),'real Chrome accepted '+nextVersion+' Reload');
 p=await open();assert.deepEqual(await p.evaluate(()=>[chrome.runtime.id,chrome.runtime.getManifest().version]),[id,await version(newer)]);
 const config=await rpc(p,'load');assert.equal(config.clients[0].note,'A synthetic note');assert.equal(config.presets[0].id,'fixture-preset');
 await photo(p,'01-data-dark');
 const download=p.waitForEvent('download');await p.getByRole('button',{name:'Export backup',exact:true}).click();
 const file=await download;
 assert.equal(file.suggestedFilename(),'VGenToolNya-data.json');
 const saved=JSON.parse(await fs.readFile(await file.path(),'utf8'));
 assert.equal(saved.ai.writing.corePrompt,'Synthetic core preference');
 assert.equal(saved.ai.communication.translationPrompt,'Synthetic glossary');
 assert.equal(saved.ai.service.models.deepseek.defaultModel,'fixture-base-model');
 assert.doesNotMatch(JSON.stringify(saved),/SYNTHETIC-OLD-KEY|translation A|translation other account|"grants"|"catalog"/);
 const fixture=await syntheticSite();
 if(warm)assert.equal(await fixture.lookup('fixture-account-c','warm before upgrade'),'pre-upgrade IndexedDB');
 const cache=await open('translation/cache');
 await cache.getByText(/Unassigned translations are not included in this account/).waitFor();
 assert.equal(await cache.locator('[data-cache-key="chat"]').isEnabled(),true,'Legacy-only current account can choose to clear');
 await cache.getByLabel('Manage cache for').selectOption('all');
 await cache.getByText(/Unassigned translations kept from the previous version: 4/).waitFor();
 assert.equal(await fixture.lookup('fixture-account-a','input A'),'translation A');
 assert.equal(await fixture.lookup('fixture-account-b','input A'),'translation other account');
 assert.equal(await fixture.lookup('different-account','input A'),null);
 assert.equal(await fixture.lookup('fixture-account-a','different source'),null);
 await cache.getByLabel('Manage cache for').selectOption('current');
 await poll(async()=>/1/.test((await cache.locator('[data-nya-cache-total]').textContent())||''),'one claimed entry for active account');
 await photo(cache,'02-account-cache-dark');
 // Move from the real settings confirmation to a stable account-scoped clear.
 await cache.locator('[data-cache-key="chat"]').click();
 await cache.locator('.sf-ai-actions .sf-primary').click();
 await cache.getByText('Cached translations cleared.').waitFor();
 assert.equal(await fixture.lookup('fixture-account-a','input A'),null);
 assert.equal(await fixture.lookup('fixture-account-b','input A'),'translation other account');
 assert.equal(await fixture.lookup('fixture-account-b','input B'),'another previously translated line');
 const incoming=structuredClone(saved);
 incoming.ai.service.models.deepseek.defaultModel='imported-model';
 incoming.ai.writing.corePrompt='Edited synthetic core prompt';
 incoming.ai.writing.deliveryPrompt='Edited synthetic delivery prompt';
 incoming.ai.writing.business.review.autoGenerate=true;
 incoming.ai.communication.contextTurns=6;
 incoming.ai.communication.autoTranslate.chat=true;
 incoming.ai.communication.autoTranslateChat=true;
 incoming.ai.communication.autoBack=true;
 incoming.ai.communication.prompt='Imported synthetic chat guide';
 incoming.ai.communication.translationPrompt='Imported synthetic glossary';
 const importPath=path.join(work,'import-synthetic.json');await fs.writeFile(importPath,JSON.stringify(incoming));
 const openChat=await open('chat/communication');
 const openPrompt=await open('ai/prompts');
 const openModels=await open('ai/models');
 const openDelivery=await open('orders/delivery/prompt');
 const openTranslation=await open('translation/preferences');
 await openChat.locator('input[type="number"]').waitFor();
 await p.locator('input[type="file"]').setInputFiles(importPath);
 const dialog=p.getByRole('dialog');
 await dialog.getByText(/AI provider and models, behavior preferences, and prompts/).waitFor();
 await photo(p,'03-import-confirmation-dark');
 await dialog.getByRole('button',{name:'Import backup',exact:true}).click();
 await dialog.waitFor({state:'hidden'});
 await poll(async()=>await openChat.locator('input[type="number"]').inputValue()==='6','already-open Chat settings updated');
 const text=async(p,expected)=>poll(()=>p.locator('textarea').first().inputValue().then(v=>v===expected),'visible prompt refreshed: '+expected);
 await text(openChat,'Imported synthetic chat guide');
 await text(openPrompt,'Edited synthetic core prompt');
 await text(openDelivery,'Edited synthetic delivery prompt');
 await text(openTranslation,'Imported synthetic glossary');
 await openModels.getByText('imported-model',{exact:true}).first().waitFor();
 const after=await rpc(p,'data-export');
 assert.equal(after.ai.communication.autoTranslate.chat,false);
 assert.equal(after.ai.communication.autoBack,false);
 assert.equal(after.ai.writing.business.review.autoGenerate,false);
 assert.equal((await p.evaluate(()=>chrome.storage.local.get(['aiServiceLocalV1']))).aiServiceLocalV1.providers.deepseek.key,'SYNTHETIC-OLD-KEY');
 p.once('dialog',async d=>{assert.match(d.message(),/general and AI behavior preferences/);await d.accept()});
 await p.getByRole('button',{name:'Restore defaults',exact:true}).click();
 await poll(async()=>await openChat.locator('input[type="number"]').inputValue()==='10','reset visibly refreshes already-open Chat settings');
 await text(openPrompt,'Edited synthetic core prompt');
 await text(openDelivery,'Edited synthetic delivery prompt');
 await text(openTranslation,'Imported synthetic glossary');
 assert.equal((await rpc(p,'load')).presets.length,1);
 await rpc(p,'save-patch',{config:{theme:'light',activeLocalePack:'builtin.en-US'}});
 await c.close();c=undefined;await launch();
 p=await open();
 assert.equal((await rpc(p,'load')).clients[0].note,'A synthetic note');
 const reopened=await rpc(p,'data-export');
 assert.equal(reopened.ai.service.models.deepseek.defaultModel,'imported-model');
 assert.equal(reopened.ai.writing.corePrompt,'Edited synthetic core prompt');
 assert.equal(reopened.ai.communication.contextTurns,10);
 assert.equal(await p.evaluate(async()=>Object.hasOwn(await chrome.storage.local.get('communicationTranslationsV1'),'communicationTranslationsV1')),false);
 const cacheAgain=await open('translation/cache');await cacheAgain.setViewportSize({width:382,height:800});
 await cacheAgain.getByLabel('Manage cache for').selectOption('all');
 await cacheAgain.getByText(/Unassigned translations kept from the previous version: 1/).waitFor();
 assert.equal(await cacheAgain.evaluate(()=>document.documentElement.scrollWidth),382);
 await photo(cacheAgain,'04-cache-narrow-light');
 assert.ok(!requests.some(host=>host==='api.deepseek.com'||host==='api.openai.com'));
 console.log('PASS actual Chrome '+priorVersion+' -> '+nextVersion+' on same folder/ID, visible cross-tab backup import/reset, no credentials/consents export, migration by exact ID and account scope, restart retained data and no AI calls.');
}finally{
 await c?.close();
 if(path.dirname(work)===os.tmpdir()&&path.basename(work).startsWith(prefix))await fs.rm(work,{force:true,recursive:true,maxRetries:4});
}
