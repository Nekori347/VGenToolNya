import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {chromium} from 'playwright';
const dir=path.resolve(process.argv[2]||'.output/chrome-mv3');
const {id}=JSON.parse(await fs.readFile('extension-identity.json','utf8'));
const url='https://vgen.co/creator/commissions';
const profile=await fs.mkdtemp(path.join(process.cwd(),'.restriction-fixture-profile-'));
const en=['Your account is currently restricted','Your account has been restricted','All your services have been forced closed and you have been removed from Discovery until all your overdue commissions have been completed.','Go to Commissions','Close'];
const zh=['你的账号目前受到限制','你的账号已被限制','你的所有委托服务已被强制关闭，也已从「发现」页面移除。完成所有逾期委托后，限制才会解除。','前往委托','关闭'];
const html='<meta charset=utf-8><style>body{background:#1e202d;color:white;font:16px sans-serif;margin:20px}button,a{font:inherit} main>button{box-sizing:border-box;width:100%;padding:10px;background:#ef8185;color:black;border:0;border-radius:30px;text-align:left}.ReactModal__Content{box-sizing:border-box;width:min(100%,408px);padding:30px;margin:20px auto;background:#262737;border-radius:18px} footer{display:grid;justify-items:center;gap:12px}</style>'+
 '<div class="ArtistDashboardRestrictionsBanner__ParentContainer-fixture"><div class="ArtistDashboardRestrictionsBanner__Container-fixture vg__sc-5e853589-1"><div id="banner" class="AlertBar__Container-fixture overdueAlertBar"><div class="bar"><svg class="alertBarIcon" width="16" height="16"></svg><span>'+en[0]+'<font class="immersive-translate-target-wrapper">Foreign caption</font></span><svg class="alertBarIcon" width="16" height="16"></svg></div></div></div></div>'+
 '<main class="CommissionScreen__Container-fixture"><div class="overdueAlertBar"><div class="bar"><span id="unrelated-alert">'+en[0]+'</span></div></div><p data-user-content>'+en[0]+'</p></main>'+
 '<div id="unrelated" role="dialog"><h2>Unrelated dialog</h2><button>Close</button></div>'+
 '<template id="restriction"><section role="dialog" class="ReactModal__Content" id="restriction-dialog"><button id="icon" aria-label="Close"></button><h2 id="title">'+en[1]+'</h2><div id="body"><span>'+en[2]+'</span></div><footer><a id="go" href="#commissions">'+en[3]+'</a><button id="close">'+en[4]+'</button></footer></section></template>'+
 '<script>window.opens=0;window.closes=0;document.querySelector("#banner").onclick=()=>{window.opens++;document.body.append(document.querySelector("template").content.cloneNode(true));const d=document.querySelector("#restriction-dialog");d.querySelector("#close").onclick=()=>{window.closes++;d.remove()}};</script>';
const original='Cannot open/waitlist services when restricted.',localized='账号受限期间，无法开放接单或开启候补。';
async function checkError(page,mode){
 await page.evaluate(value=>{
  const host=document.createElement('div');host.setAttribute('role','alert');host.className='notistack-MuiContent-error';
  host.style.cssText='background:#b82432;color:white;display:flex;padding:12px;border-radius:6px';
  host.innerHTML='<div id="notistack-snackbar" style="display:flex;align-items:center"><svg width="16" height="16" viewBox="0 0 16 16"><circle cx="8" cy="8" r="6" fill="white"/></svg></div>';
  host.firstChild.append(value);document.body.prepend(host);
  const user=document.createElement('p');user.id='usertext';user.textContent=value;document.body.append(user);
 },original);
 const toast=page.locator('#notistack-snackbar');
 await page.waitForFunction(({mode,original,localized})=>{
  const el=document.querySelector('#notistack-snackbar');
  return el.textContent===(mode==='localized'?localized:mode==='original'?original:original+localized);
 },{mode,original,localized});
 assert.equal(await page.locator('#usertext').textContent(),original);
 assert.equal(await toast.locator('svg').count(),1);
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),390);
 await page.locator('.notistack-MuiContent-error').screenshot({path:'toast-'+mode+'.png'});
}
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
 const targets=['#banner span','#title','#body span','#go','#close'];
 const exact=async(sel,value)=>page.waitForFunction(({sel,value})=>document.querySelector(sel)?.textContent===value,{sel,value});
 await exact(targets[0],zh[0]);
 assert.equal(await page.locator('#banner .immersive-translate-target-wrapper').count(),0);
 assert.equal(await page.locator('#banner svg').count(),2);
 assert.equal(await page.locator('#unrelated-alert').textContent(),en[0]);
 await page.locator('#banner').click();
 for(let i=1;i<targets.length;i++)await exact(targets[i],zh[i]);
 assert.equal(await page.locator('#icon').getAttribute('aria-label'),'关闭');
 assert.equal(await page.locator('[data-user-content]').textContent(),en[0]);
 assert.equal(await page.locator('#unrelated button').textContent(),'Close');
 assert.equal(await page.locator('#go').getAttribute('href'),'#commissions');
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),390);
 await checkError(page,'localized');await page.screenshot({path:'restriction-localized-fixture.png'});
 await page.locator('#close').click();assert.equal(await page.evaluate(()=>window.closes),1);
 await config('bilingual');await page.reload();await page.locator('#banner').click();
 for(let i=0;i<targets.length;i++){
  const slot=page.locator(targets[i]);await slot.getByText(zh[i],{exact:true}).waitFor();
  assert.equal(await slot.locator('[data-nya-i18n]').count(),1);
  assert.equal(await slot.evaluate(el=>Array.from(el.childNodes).filter(n=>n.nodeType===3).map(n=>n.textContent).join('')),en[i]);
 }
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),390);
 await checkError(page,'bilingual');await page.screenshot({path:'restriction-bilingual-fixture.png'});
 await config('original');await page.reload();await page.locator('#banner').click();
 await exact(targets[0],en[0]+'Foreign caption');
 for(let i=1;i<targets.length;i++)await exact(targets[i],en[i]);
 assert.equal(await page.locator('#restriction-dialog [data-nya-i18n]').count(),0);
 await checkError(page,'original');console.log('PASS: Simplified Chinese, bilingual, original; dynamic dialog; original links/clicks and unrelated user text; no overflow at 390 px.');
}finally{if(browser)await browser.close();else if(ctx)await ctx.close();await fs.rm(profile,{recursive:true,force:true,maxRetries:4});}
