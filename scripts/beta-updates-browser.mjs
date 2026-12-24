import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {chromium} from 'playwright';
const ext=path.resolve(process.argv[2]||'.output/chrome-mv3'),evidence=process.env.VGEN_VISUAL_DIR;
const {id}=JSON.parse(await fs.readFile('extension-identity.json','utf8'));
const version=JSON.parse(await fs.readFile(path.join(ext,'manifest.json'),'utf8'));
const fixture='https://raw.githubusercontent.com/Nekori347/VGenToolNya/main/updates.json';
const project='https://github.com/Nekori347/VGenToolNya';
const context=await chromium.launchPersistentContext('',{headless:true,executablePath:process.env.VGEN_TEST_CHROME||chromium.executablePath(),viewport:{width:1120,height:900},
 args:['--disable-extensions-except='+ext,'--load-extension='+ext,'--disable-background-networking']});
const rpc=(page,msg)=>page.evaluate(async p=>{const r=await chrome.runtime.sendMessage(p);if(!r?.ok)throw Error(r?.error);return r.value},msg);
const wait=async(fn)=>{for(let i=0;i<140;i++){const v=await fn();if(v)return v;await new Promise(r=>setTimeout(r,60))}throw Error('Browser result timed out')};
const save=(p,msg)=>rpc(p,{type:'save-patch',config:msg});
const pic=async(p,name)=>{if(evidence){await fs.mkdir(evidence,{recursive:true});await p.screenshot({path:path.join(evidence,name+'.png')})}};
const sha256='b'.repeat(64);
const [base,pre]=version.version_name.split('-beta.'),build=Number(version.version.split('.').at(-1));
const current={schema:1,beta:{tag:'v'+version.version_name,manifestVersion:version.version,sha256},stable:null};
const next={schema:1,beta:{tag:'v'+base+'-beta.'+(Number(pre)+1),manifestVersion:base+'.'+(build+1),sha256},stable:{tag:'v'+base,manifestVersion:base+'.'+(build+2),sha256}};
const alarm='vgen-tool-nya-release-daily';
try{
 const used=[];await context.route(/^https?:/,r=>{
  if(r.request().url()==='https://raw.githubusercontent.com/Nekori347/VGenToolNya/main/public/about/avatar.jpg')return r.abort();
  used.push(r.request().url());
  if(r.request().url()===project+'/releases/download/v0.3.0/VGenToolNya-0.3.0.zip'&&r.request().isNavigationRequest())
   return r.fulfill({contentType:'text/html',body:'<!doctype html><title>Official update location fixture</title>'});
  return r.abort();
 });
 const worker=context.serviceWorkers().find(w=>w.url().includes(id))??await context.waitForEvent('serviceworker');
 await worker.evaluate(({fixture,current})=>{
  globalThis.releaseCalls=[];globalThis.releaseResponse=current;
  globalThis.fetch=async(url,opts={})=>{
   if(url!==fixture)throw Error('Network disabled in fixture');
   globalThis.releaseCalls.push({url,credentials:opts.credentials,redirect:opts.redirect,referrer:opts.referrerPolicy});
   if(globalThis.releaseResponse==='offline')throw new TypeError('Network disconnected in fixture');
   if(globalThis.releaseResponse==='http')return new Response('',{status:503});
   return Response.json(globalThis.releaseResponse);
  };
 },{fixture,current});
 const p=await context.newPage();await p.goto('chrome-extension://'+id+'/options.html#about');
 const section=p.locator('.sf-release-update'),status=section.locator(':scope > .sf-release-actions > .sf-release-status'),check=new RegExp('检查更新');
 const automatic=()=>section.getByRole('switch',{name:'自动检查更新',exact:true});
 await section.waitFor();assert.match(version.version_name,/^0\.3\.0-beta\.[1-9]\d*$/);
 assert.equal(await automatic().isChecked(),true);
 const registered=await wait(()=>worker.evaluate(n=>chrome.alarms.get(n),alarm));
 const single=registered.periodInMinutes===undefined;
 if(!single)assert.equal(registered.periodInMinutes,1440); // Older archived beta builds only.
 assert.ok(registered.scheduledTime-Date.now()>10*60*1000);
 assert.deepEqual(await worker.evaluate(()=>globalThis.releaseCalls),[]);
 await section.getByRole('button',{name:check}).click();
 await status.getByText('已是当前渠道的最新版',{exact:true}).waitFor();
 assert.equal(await section.getByRole('link',{name:'下载更新'}).count(),0);
 await p.reload();await section.waitFor();assert.equal((await worker.evaluate(()=>globalThis.releaseCalls)).length,1);
 await worker.evaluate(next=>{globalThis.releaseResponse=next},next);
 await section.getByRole('button',{name:check}).click();
 await status.getByText('有新版本 0.3.0',{exact:true}).waitFor();
 assert.equal(await p.locator('a[href="#about"]').getAttribute('data-available-update'),'');
 const download=section.getByRole('link',{name:'下载更新',exact:true}),log=section.getByRole('link',{name:'更新日志',exact:true});
 assert.equal(await log.getAttribute('href'),project+'/releases/tag/v0.3.0');
 assert.equal(await download.getAttribute('href'),project+'/releases/download/v0.3.0/VGenToolNya-0.3.0.zip');
 assert.deepEqual(used,[],'metadata check does not fetch a release package');
 await pic(p,'01-beta-update-zh-light');
 const tab=context.waitForEvent('page');await download.click();const popup=await tab;await popup.waitForLoadState('domcontentloaded');
 assert.equal(popup.url(),project+'/releases/download/v0.3.0/VGenToolNya-0.3.0.zip');await popup.close();
 assert.equal(used.length,1);
 await worker.evaluate(()=>{globalThis.releaseResponse='offline'});
 await section.getByRole('button',{name:check}).click();
 await status.getByText('暂时无法检查，请稍后重试',{exact:true}).waitFor();
 assert.equal(await download.isVisible(),true);
 await automatic().setChecked(false);
 await wait(async()=>!(await worker.evaluate(n=>chrome.alarms.get(n),alarm)));
 await p.reload();await section.waitFor();assert.equal(await automatic().isChecked(),false);
 await worker.evaluate(next=>{globalThis.releaseResponse=next},next);
 await section.getByRole('button',{name:check}).click();await status.getByText('有新版本 0.3.0',{exact:true}).waitFor();
 await automatic().setChecked(true);
 await wait(()=>worker.evaluate(n=>chrome.alarms.get(n),alarm));
 // Fire the real Chrome event with an old cached timestamp and no open UI click.
 await worker.evaluate(async ({name,single})=>{
  const key=single?'releaseUpdateScheduleV2':'releaseUpdateResultV1',data=await chrome.storage.local.get(key),at=Date.now()-25*60*60*1000;
  if(single)Object.assign(data[key],{lastAttemptAt:at,lastSuccessAt:at,nextCheckAt:at+24*60*60*1000});
  else data[key].at=at;
  await chrome.storage.local.set(data);
  await chrome.alarms.create(name,{when:Date.now()+800,...(single?{}:{periodInMinutes:1440})});
 },{name:alarm,single});
 await wait(async()=>(await worker.evaluate(()=>globalThis.releaseCalls.length))===5);
 const result=await rpc(p,{type:'release-update-status'});assert.equal(result.available.tag,'v0.3.0');
 const traffic=await worker.evaluate(()=>globalThis.releaseCalls);
 assert.ok(traffic.every(row=>row.url===fixture&&row.credentials==='omit'&&row.redirect==='error'&&row.referrer==='no-referrer'));
 await save(p,{theme:'dark',activeLocalePack:'builtin.en-US'});
 await p.getByRole('heading',{name:'About the extension',exact:true}).waitFor();
 await p.setViewportSize({width:382,height:820});
 await section.getByText('Version 0.3.0 is available',{exact:true}).waitFor();
 assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),382);
 await pic(p,'02-beta-update-en-narrow-dark');
 console.log('PASS Beta update UI: CORS public index only, Beta to stable, current/offline cache, exact release link, no background package download, persisted toggle, real Chrome 24 h alarm, 382px and themes.');
}finally{await context.close()}
