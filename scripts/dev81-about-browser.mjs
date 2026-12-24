import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {chromium} from 'playwright';

const extension=path.resolve(process.argv[2]||'Demo/VGenToolNya-Chrome');
const {id}=JSON.parse(await fs.readFile('extension-identity.json','utf8'));
const url='chrome-extension://'+id+'/options.html';
const version=JSON.parse(await fs.readFile(path.join(extension,'manifest.json'),'utf8'));
const evidence=process.env.VGEN_VISUAL_DIR;
const platforms=['https://space.bilibili.com/17409970','https://vgen.co/Nekori_Net','https://github.com/Nekori347'];
const project='https://github.com/Nekori347/VGenToolNya', outbound=[...platforms,project+'/issues',project];
const requested=[];
const avatarURL='https://raw.githubusercontent.com/Nekori347/VGenToolNya/main/public/about/avatar.jpg';
const ctx=await chromium.launchPersistentContext('',{headless:true,executablePath:process.env.VGEN_TEST_CHROME||chromium.executablePath(),
 viewport:{width:1180,height:820},args:['--disable-extensions-except='+extension,'--load-extension='+extension]});
const rpc=(page,msg)=>page.evaluate(async m=>{const r=await chrome.runtime.sendMessage(m);if(!r?.ok)throw Error(r?.error);return r.value},msg);
const snapshot=async(page,name)=>{if(!evidence)return;await fs.mkdir(evidence,{recursive:true});await page.screenshot({path:path.join(evidence,name+'.png')})};
try{
 await ctx.route(/^https?:/,r=>{
  const link=r.request().url();requested.push(link);
  if(outbound.includes(link)&&r.request().isNavigationRequest())return r.fulfill({contentType:'text/html; charset=utf-8',body:'<!doctype html><title>Verified destination fixture</title>'});
  return r.abort();
 });
 const page=await ctx.newPage();
 await page.goto(url);
 await rpc(page,{type:'save-patch',config:{theme:'light',activeLocalePack:'builtin.zh-CN'}});
 assert.equal(await page.locator('.sf-sidebar nav a').last().getAttribute('href'),'#about');
 await page.locator('a[href="#about"]').click();
 await page.getByRole('heading',{name:'关于插件',exact:true}).waitFor();
 const view=page.locator('.sf-about');
 await view.locator('img').evaluateAll(images=>Promise.all(images.map(i=>i.decode())));
 await page.locator('.sf-about-brand-github').evaluate(logo=>new Promise((resolve,reject)=>{
  const value=getComputedStyle(logo).maskImage;const img=new Image();img.onload=resolve;img.onerror=reject;img.src=value.slice(5,-2);
 }));
 assert.equal(await view.locator('.sf-about-version').innerText(),version.version_name);
 assert.deepEqual(await view.locator('.sf-about-identity h2').allTextContents(),['Nekori_Net',version.name]);
 assert.equal(await view.locator('.sf-about-identity button').count(),0);
 assert.equal(await view.locator('img').evaluateAll(images=>images.every(i=>i.naturalWidth&&i.src.startsWith('chrome-extension:'))),true);
 const publicLinks=view.locator('.sf-about-avatar-link,.sf-about-platforms a,.sf-about-issues,.sf-about-repository');
 const packedLinks=await publicLinks.evaluateAll(links=>links.map(a=>[a.href,a.target,a.rel]));
 assert.deepEqual(packedLinks,[[platforms[0],'_blank','noopener noreferrer'],...outbound.map(link=>[link,'_blank','noopener noreferrer'])]);
 assert.equal(await view.getByText('非 VGen 官方插件',{exact:true}).isVisible(),true);
 await page.waitForFunction(async()=>!!(await chrome.storage.local.get('aboutAvatarV1')).aboutAvatarV1?.checkedAt);
 assert.deepEqual(requested,[avatarURL],'About only requests the approved avatar resource');
 await snapshot(page,'01-standalone-zh-light');
 for(let i=0;i<packedLinks.length;i++){
  const hit=ctx.waitForEvent('page');await publicLinks.nth(i).click();const popup=await hit;
  await popup.waitForLoadState('domcontentloaded');assert.equal(popup.url(),packedLinks[i][0]);assert.equal(await popup.evaluate(()=>window.opener===null),true);
  await popup.close();
 }
 await rpc(page,{type:'save-patch',config:{theme:'dark',activeLocalePack:'builtin.en-US'}});
 await page.getByRole('heading',{name:'About the extension',exact:true}).waitFor();
 await page.locator('[data-settings-shell][data-dark]').waitFor();
 assert.equal(await view.getByText('An unofficial extension for VGen.',{exact:true}).isVisible(),true);
 await snapshot(page,'02-standalone-en-dark');
 const de=JSON.parse(await fs.readFile('locales/examples/VGenToolNya.de-DE.json','utf8'));
 await page.evaluate(async pack=>{const r=await chrome.storage.local.get('userResources');await chrome.storage.local.set({userResources:{...r.userResources,localePacks:{...r.userResources?.localePacks,[pack.manifest.id]:pack}}})},de);
 await rpc(page,{type:'save-patch',config:{activeLocalePack:de.manifest.id}});
 await page.getByRole('heading',{name:'Über die Erweiterung',exact:true}).waitFor();
 await page.setViewportSize({width:382,height:720});
 const bounds=await view.locator('a').evaluateAll(links=>links.map(l=>[l.getBoundingClientRect().left,l.getBoundingClientRect().right]));
 assert.ok(bounds.every(([left,right])=>left>=0&&right<=382),JSON.stringify(bounds));
 const centers=await view.locator('.sf-about-issues > svg').evaluateAll(icons=>icons.map(icon=>{const r=icon.getBoundingClientRect();return r.top+r.height/2}));assert.equal(centers.length,2);assert.ok(Math.abs(centers[0]-centers[1])<=1,'feedback icons share a center line on the narrow menu');
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),382);
 assert.equal(await view.getByText('Projekt-Repository',{exact:true}).isVisible(),true);
 await snapshot(page,'03-standalone-de-382-dark');
 assert.deepEqual(requested,[avatarURL,...packedLinks.map(([link])=>link)],'only the avatar and explicit outbound navigation');
 console.log('PASS dev.81: shared settings route, zh/en/de, light/dark, 382px bounds, local fallback and fixed avatar URL, six link clicks and exact manifest version.');
 if(process.argv.includes('--live')){
  await ctx.unroute(/^https?:/);
  await page.evaluate(()=>chrome.storage.local.remove('aboutAvatarV1'));
  await rpc(page,{type:'save-patch',config:{theme:'light',activeLocalePack:'builtin.zh-CN'}});
  const embedded=await ctx.newPage();
  await embedded.goto(platforms[1],{waitUntil:'domcontentloaded',timeout:20000});
  await embedded.locator('[data-nya-controls] .settings-trigger').click({timeout:12000});
  const settings=embedded.frameLocator('[data-nya-settings-window] iframe');
  await settings.locator('a[href="#about"]').click({timeout:7000});
  await settings.getByRole('heading',{name:'关于插件',exact:true}).waitFor({timeout:7000});
  await settings.locator('.sf-about-avatar[src^="data:image/jpeg;base64,"]').waitFor({timeout:10000});
  await settings.locator('.sf-about-avatar').evaluate(i=>i.decode());
  assert.equal(await settings.locator('.sf-about-version').innerText(),version.version_name);
  assert.equal(await settings.locator('.sf-about-issues').getAttribute('href'),project+'/issues');
  await snapshot(embedded,'05-real-public-profile-settings');
  console.log('PASS actual VGen visitor profile via its settings gear (read-only)');
 }
}finally{await ctx.close()}
