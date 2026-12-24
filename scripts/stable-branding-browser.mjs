import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {chromium} from 'playwright';

const extension=path.resolve(process.argv[2]||'.output/chrome-mv3');
const output=process.argv[3];
const {id}=JSON.parse(await fs.readFile('extension-identity.json','utf8'));
const manifest=JSON.parse(await fs.readFile(path.join(extension,'manifest.json'),'utf8'));
const expected={
 en:'Browser enhancements for VGen, including localization, commission tools, AI assistance, and content translation.',
 zh_CN:'面向 VGen 的浏览器增强工具，提供界面本地化、委托辅助、AI 沟通和内容翻译。',
 de:'Browser-Erweiterung für VGen mit lokalisierter Oberfläche, Auftragswerkzeugen, KI-Assistenz und Inhaltsübersetzung.'
};
assert.equal(manifest.default_locale,'en');
assert.equal(manifest.description,'__MSG_extensionDescription__');
assert.deepEqual(Object.keys(manifest.icons),['16','32','48','128']);
for(const [locale,description] of Object.entries(expected)){
 const translations=JSON.parse(await fs.readFile(path.join(extension,'_locales',locale,'messages.json'),'utf8'));
 assert.equal(translations.extensionDescription.message,description);
}
if(output)await fs.mkdir(output,{recursive:true});
const snapshot=async(page,name)=>{if(output)await page.screenshot({path:path.join(output,name+'.png')})};
const observed=[];
for(const [locale,language] of [['en-US','en'],['zh-CN','zh_CN'],['de-DE','de']]){
 const profile=await fs.mkdtemp(path.join(os.tmpdir(),'vgn-native-brand-'));
 const context=await chromium.launchPersistentContext(profile,{
  headless:true,locale,executablePath:process.env.VGEN_TEST_CHROME||chromium.executablePath(),
  viewport:{width:1180,height:820},colorScheme:'light',
  args:['--lang='+locale,'--accept-lang='+locale,'--disable-extensions-except='+extension,'--load-extension='+extension,'--disable-background-networking'],
 });
 try{
  await context.route(/^https?:/,r=>r.abort());
  const manager=await context.newPage();await manager.goto('chrome://extensions/');
  const item=manager.locator('extensions-item').filter({hasText:'VGenToolNya'});
  await item.waitFor();
  const found=await item.evaluate(e=>({description:e.data.description,icon:e.data.iconUrl,version:e.data.version}));
  assert.equal(found.description,expected[language],locale+' in the native Chrome manager');assert.equal(found.version,'0.3.0');
  const itemIcon=item.locator('img').first();await itemIcon.waitFor({state:'attached'});
  assert.ok(await itemIcon.evaluate(async image=>{await image.decode();return image.naturalWidth>0}));
  await snapshot(manager,'manager-'+locale+'-light');
  const page=await context.newPage();await page.goto('chrome-extension://'+id+'/options.html#about');
  const logo=page.locator('.sf-about-product-logo');
  await logo.waitFor();
  const app=await page.evaluate(()=>({locale:chrome.i18n.getUILanguage(),description:chrome.i18n.getMessage('extensionDescription'),version:chrome.runtime.getManifest().version}));
  assert.equal(app.description,found.description);assert.equal(app.version,manifest.version);
  assert.deepEqual(await logo.evaluate(async image=>{await image.decode();return [image.alt,image.naturalWidth,image.naturalHeight,image.getBoundingClientRect().width]}),['',128,128,48]);
  assert.equal(await page.locator('.sf-product img').evaluate(async image=>{await image.decode();return image.naturalWidth}),32);
  assert.equal(await page.evaluate(()=>document.querySelector('link[rel=icon]')?.getAttribute('href')),'/icons/icon-32.png');
  await snapshot(page,'about-'+locale+'-light');
  if(locale==='en-US'){
   const patched=await page.evaluate(()=>chrome.runtime.sendMessage({type:'save-patch',config:{theme:'dark',activeLocalePack:'builtin.en-US'}}));
   assert.ok(patched.ok);
   await page.setViewportSize({width:382,height:780});
   await page.locator('[data-settings-shell][data-dark]').waitFor();
   await logo.waitFor();
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),382);
   await snapshot(page,'about-en-dark-382');
   await manager.emulateMedia({colorScheme:'dark'});await manager.reload();await item.waitFor();
   await snapshot(manager,'manager-en-dark');
   await page.evaluate(()=>location.hash='chat/input');
   const catalog=(await import('../locales/en-US.json',{with:{type:'json'}})).default.messages;
   await page.getByText(catalog['extension.options57.desc.chatLanguageReminder'],{exact:true}).waitFor();
   await page.getByText(catalog['extension.options57.languageNote'],{exact:true}).waitFor();
  }
  assert.match(found.icon,/^data:image\/png;base64,/);
  observed.push({locale,appLocale:app.locale,description:found.description,iconDigest:createHash('sha256').update(Buffer.from(found.icon.split(',')[1],'base64')).digest('hex')});
 }finally{await context.close();await fs.rm(profile,{recursive:true,force:true,maxRetries:4})}
}
console.log(JSON.stringify({result:'PASS Chrome management and Settings logo/description/language warning',observed},null,2));
