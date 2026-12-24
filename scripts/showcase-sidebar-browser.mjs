import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {chromium} from 'playwright';
const dir=path.resolve(process.argv[2]||'.output/chrome-mv3');
const {id}=JSON.parse(await fs.readFile('extension-identity.json','utf8'));
const url='https://vgen.co/creator/portfolio';
const profile=await fs.mkdtemp(path.join(process.cwd(),'.restriction-fixture-profile-'));
const html='<meta charset=utf-8><style>body{color:white;background:#171922;font:16px sans-serif}.serviceSideColumn{padding:18px;background:#272a35}select{width:100%;font:inherit;font-weight:bold;padding:8px}</style><main class="vg__sc-ab8eb32f-0"><div class="serviceSideColumn"><div class="alertInfoHeading"><p class="publishedDate">Unpublished draft</p></div><div class="draftSelect"><div class="selectWrapper"><select onchange="window.choice=this.value"><option value="true">Draft</option><option selected value="false">Publish</option></select></div></div></div><div data-user-content>Published<font class="immersive-translate-target-wrapper">caption</font></div></main>';
let ctx,browser,testConnection;
try{
 if(process.env.VGEN_TEST_CHROME){
  browser=await chromium.launch({headless:true,ignoreDefaultArgs:["--disable-extensions"],executablePath:process.env.VGEN_TEST_CHROME,args:['--enable-automation','--enable-unsafe-extension-debugging','--remote-debugging-port=0','--disable-background-networking']});
  const session=await browser.newBrowserCDPSession();
  assert.equal((await session.send('Extensions.loadUnpacked',{path:dir})).id,id);
  const cmd=(await session.send('Browser.getBrowserCommandLine')).arguments;
  const profileRoot=cmd.find(x=>x.startsWith('--user-data-dir=')).slice('--user-data-dir='.length);
  const [port,browserPath]=(await fs.readFile(path.join(profileRoot,'DevToolsActivePort'),'utf8')).trim().split(/\r?\n/);
  testConnection=await chromium.connectOverCDP('ws://127.0.0.1:'+port+browserPath);
  ctx=testConnection.contexts()[0];
 }else{
  ctx=await chromium.launchPersistentContext(profile,{headless:true,args:['--disable-extensions-except='+dir,'--load-extension='+dir,'--disable-background-networking']});
 }
 await ctx.route(/^https?:/,r=>r.request().url()===url?r.fulfill({body:html,contentType:'text/html; charset=utf-8'}):r.abort());
 const settings=await ctx.newPage(),page=await ctx.newPage();page.setDefaultTimeout(10000);await page.setViewportSize({width:390,height:850});
 await settings.goto('chrome-extension://'+id+'/options.html');
 const config=async displayMode=>settings.evaluate(async(displayMode)=>{
  const r=await chrome.runtime.sendMessage({type:'save-patch',config:{activeLocalePack:'builtin.zh-CN',displayMode}});
  assertResult(r);function assertResult(r){if(!r?.ok)throw new Error(r?.error||'settings save failed');}
 },displayMode);
 await config('localized');await page.goto(url);
 const check=async (sel,t)=>{try{await page.waitForFunction(([s,t])=>document.querySelector(s)?.textContent===t,[sel,t],{timeout:3500})}catch(err){console.error(sel,t,await page.locator('main').innerHTML());throw err}};
 const date='.publishedDate',option='option[value=false]',saved='Saved Dec 15, 2026 at 12:25am',prefix='保存于 2026年12月15日 ';
 const shot=async name=>page.locator('.serviceSideColumn').screenshot({path:'.browser-cache/034-proof/sidebar/'+name+'.png'});
 const foreign=()=>page.evaluate(()=>{for(const el of document.querySelectorAll('option[value=false],.publishedDate')){const f=document.createElement('font');f.className='immersive-translate-target-wrapper';f.textContent='caption';el.append(f)}});
 await check(option,'发布');await check(date,'未发布的草稿');
 await page.evaluate(s=>{document.querySelector('option[value=false]').firstChild.data='Published';document.querySelector('.publishedDate').firstChild.data=s},saved);
 await foreign();
 await check(option,'已发布');await check(date,prefix+'00:25');await check('option[value=true]','草稿');
 await check('[data-user-content]','Publishedcaption');await shot('localized');
 await foreign();await check(option,'已发布');await check(date,prefix+'00:25');
 assert.deepEqual(await page.locator('select').evaluate(e=>[e.value,e.selectedIndex]),['false',1]);
 await page.selectOption('select','true');assert.deepEqual(await page.locator('select').evaluate(e=>[window.choice,e.selectedIndex]),['true',0]);
 await page.selectOption('select','false');assert.equal(await page.evaluate(()=>window.choice),'false');
 await page.locator('select').evaluate(e=>e.size=2);await shot('options');await page.locator('select').evaluate(e=>e.size=1);
 await page.locator(date).evaluate((e,s)=>e.firstChild.data=s,saved.replace('am','pm'));await check(date,prefix+'12:25');
 await config('bilingual');await check(option,'Published');await page.locator('.serviceSideColumn').getByText('已发布',{exact:true}).waitFor();await shot('bilingual');
 await config('original');await check(date,saved.replace('am','pm'));await check(option,'Published');await shot('original');
 await config('localized');await check(option,'已发布');
 await page.evaluate(s=>{const old=document.querySelector('main');const next=document.createElement('main');next.className='ShowcaseModal__Container-test';next.innerHTML='<div class="serviceSideColumn"><div class="alertInfoHeading"><p class="publishedDate">'+s+'</p></div><div class="draftSelect"><select><option value="false">Published</option></select></div></div>';old.replaceWith(next)},saved);
 await check(date,prefix+'00:25');await check(option,'已发布');console.log('PASS');
}finally{if(browser)await browser.close();else if(ctx)await ctx.close();await fs.rm(profile,{recursive:true,force:true,maxRetries:4});}
