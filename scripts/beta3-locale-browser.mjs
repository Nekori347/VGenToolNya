import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { chromium } from 'playwright';
import { translationIdentity } from '../src/communication-translation-cache.ts';

const extension=path.resolve(process.argv[2]||'.output/chrome-mv3');
const {id}=JSON.parse(await fs.readFile('extension-identity.json','utf8'));
const url='chrome-extension://'+id+'/options.html';
const output=process.env.VGEN_VISUAL_DIR;
const profile=await fs.mkdtemp(path.join(process.cwd(),'.locale-browser-profile-'));
const ctx=await chromium.launchPersistentContext(profile,{
 headless:true,executablePath:process.env.VGEN_TEST_CHROME||chromium.executablePath(),
 viewport:{width:1180,height:820},args:['--disable-extensions-except='+extension,'--load-extension='+extension,'--disable-background-networking'],
});
const requests=[];
const messages=async file=>JSON.parse(await fs.readFile(file,'utf8')).messages;
const en=await messages('locales/en-US.json');
const de=await messages('locales/examples/VGenToolNya.de-DE.json');
try{
 await ctx.route(/^https?:/,r=>{requests.push(r.request().url());return r.abort()});
 const page=await ctx.newPage();page.setDefaultTimeout(8000);await page.goto(url);
 const rpc=(type,extras)=>page.evaluate(async m=>{const r=await chrome.runtime.sendMessage(m);if(!r?.ok)throw Error(r?.error);return r.value},{type,...extras});
 const open=async hash=>{await page.evaluate(h=>location.hash=h,hash)};
 const text=(message)=>page.getByText(message,{exact:true});
 const shot=async filename=>{if(output){await fs.mkdir(output,{recursive:true});await page.screenshot({path:path.join(output,filename+'.png')})}};
 const expectText=(catalog,key,values={})=>text((catalog['extension.'+key]??en['extension.'+key]).replace(/\{(\w+)\}/g,(_,name)=>values[name])).filter({visible:true}).first().waitFor();
 const narrowBounds=async()=>{
  const [width,scroll]=await page.evaluate(()=>[document.documentElement.clientWidth,document.documentElement.scrollWidth]);
  assert.equal(width,382);assert.equal(scroll,width);
 };
 await rpc('save-patch',{config:{theme:'light',activeLocalePack:'builtin.en-US'}});
 await open('translation/regions');
 await expectText(en,'optTrans.targetHelp',{language:'American English'});
 await expectText(en,'optTrans.region.chat');
 assert.equal(await page.locator('[data-nya-translation-region]').count(),8);
 assert.equal(await page.locator('[data-nya-translation-region="chat"] button[data-mode="immersive"]').getAttribute('aria-checked'),'true');
 await shot('01-en-light-regions');
 await open('chat/communication');
 await expectText(en,'optTrans.chatLanguageHelp',{language:'American English'});
 await expectText(en,'optTrans.chatBackHelp');
 await shot('02-en-light-chat');
 await open('ai/models');await expectText(en,'optAi.connection');await expectText(en,'optAi.unconfigured');
 await open('general/packs');
 const chooser=page.waitForEvent('filechooser');await page.getByRole('button',{name:en['extension.language.import'],exact:true}).click();
 await (await chooser).setFiles('locales/examples/VGenToolNya.de-DE.json');
 await page.getByRole('button',{name:en['extension.common.install'],exact:true}).click();
 await expectText(en,'language.installedResult');
 await rpc('save-patch',{config:{theme:'dark',activeLocalePack:'community.de-DE.demo'}});
 await page.setViewportSize({width:382,height:780});
 await page.locator('[data-settings-shell][data-dark]').waitFor();
 await open('translation/regions');
 const language=new Intl.DisplayNames(['de-DE'],{type:'language'}).of('de-DE');
 await expectText(de,'optTrans.targetHelp',{language});await narrowBounds();
 const distinctDE=async key=>{
  const id='extension.'+key;
  assert.ok(de[id]&&de[id]!==en[id],key+' must not fall back to English');
  await expectText(de,key);
  assert.equal(await text(en[id]).filter({visible:true}).count(),0,key+' still displayed in English');
 };
 for(const area of ['chat','scope','delivery','review','private','background','profile','service']){
  for(const part of ['region','desc'])await distinctDE('optTrans.'+part+'.'+area);
 }
 for(const key of ['options57.item.orderAutoTranslateAnswers','options57.desc.orderAutoTranslateAnswers','optTrans.service'])await distinctDE(key);
 await shot('03-de-dark-382-regions');
 await page.locator('[data-nya-translation-region="background"]').scrollIntoViewIfNeeded();
 await shot('03b-de-dark-382-regions-lower');
 await open('chat/communication');await expectText(de,'optTrans.chatLanguageHelp',{language});await expectText(de,'optTrans.chatBackHelp');
 for(const key of ['options57.intro.chat','options57.tabs.list','options57.tabs.conversation','options57.tabs.input','optTrans.chatHelp','optTrans.chatContext','optTrans.chatContextHelp','optTrans.chatPrompt'])await distinctDE(key);
 await narrowBounds();await shot('04-de-dark-382-chat');
 await open('ai/models');await expectText(de,'optAi.connection');
 for(const key of ['options57.intro.ai','optAi.address','optAi.keyLabel','optAi.disclosure','optAi.models','optAi.refresh','optAi.catalogHelp','optAi.modelHelp','optAi.translationModelHelp'])await distinctDE(key);
 await narrowBounds();await shot('05-de-dark-382-service');
 // Seed one synthetic legacy entry, then verify the actual cache settings UI formats the byte size.
 const identity=await translationIdentity('fixture-account','fixture-region','chat','synthetic input','de-DE');
 await page.evaluate(key=>chrome.storage.local.set({communicationTranslationsV1:{[key]:{surface:'chat',value:'x'.repeat(1536),used:Date.now()}}}),identity.key);
 await open('translation/cache');
 await page.getByLabel(de['extension.optTrans.cacheScope']??en['extension.optTrans.cacheScope']).selectOption('all');
 await page.locator('[data-nya-cache-total]').filter({hasText:/\d,\d KB/}).waitFor().catch(async error=>{console.error(await page.locator('[data-nya-cache-total]').textContent());throw error});
 await narrowBounds();await shot('06-de-dark-382-cache');
 assert.deepEqual(requests,[],'These settings checks should not make network requests');
 console.log('PASS isolated Chrome: English/light and imported Deutsch/dark/382; eight regions, separate language hints, AI service status, German decimal separator, no horizontal page scroll or network traffic.');
}finally{await ctx.close();await fs.rm(profile,{recursive:true,force:true,maxRetries:4})}
