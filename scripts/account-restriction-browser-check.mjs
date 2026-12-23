import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {chromium} from 'playwright';
const dir=path.resolve(process.argv[2]||'.output/chrome-mv3');
const {id}=JSON.parse(await fs.readFile('extension-identity.json','utf8'));
const url='https://vgen.co/creator/commissions/services';
const profile=await fs.mkdtemp(path.join(process.cwd(),'.restriction-fixture-profile-'));
const en=['Your account is currently restricted','Your account has been restricted','All your services have been forced closed and you have been removed from Discovery until all your overdue commissions have been completed.','Go to Commissions','Close'];
const zh=['你的账号目前受到限制','你的账号已被限制','你的所有委托服务已被强制关闭，也已从「发现」页面移除。完成所有逾期委托后，限制才会解除。','前往委托','关闭'];
const html='<meta charset=utf-8><style>body{background:#1e202d;color:white;font:16px sans-serif;margin:20px}button,a{font:inherit} main>button{box-sizing:border-box;width:100%;padding:10px;background:#ef8185;color:black;border:0;border-radius:30px;text-align:left}.ReactModal__Content{box-sizing:border-box;width:min(100%,408px);padding:30px;margin:20px auto;background:#262737;border-radius:18px} footer{display:grid;justify-items:center;gap:12px}</style>'+
 '<div class="ArtistDashboardRestrictionsBanner__ParentContainer-fixture"><div class="ArtistDashboardRestrictionsBanner__Container-fixture vg__sc-5e853589-1"><div id="banner" class="AlertBar__Container-fixture overdueAlertBar"><div class="bar"><svg class="alertBarIcon" width="16" height="16"></svg><span>'+en[0]+'<font class="immersive-translate-target-wrapper">Foreign caption</font></span><svg class="alertBarIcon" width="16" height="16"></svg></div></div></div></div>'+
 '<main class="CommissionScreen__Container-fixture"><div class="overdueAlertBar"><div class="bar"><span id="unrelated-alert">'+en[0]+'</span></div></div><p data-user-content>'+en[0]+'</p></main>'+
 '<div id="unrelated" role="dialog"><h2>Unrelated dialog</h2><button>Close</button></div>'+
 '<template id="restriction"><section role="dialog" class="ReactModal__Content" id="restriction-dialog"><button id="icon" aria-label="Close"></button><h2 id="title">'+en[1]+'</h2><div id="body"><span>'+en[2]+'</span></div><footer><a id="go" href="#commissions">'+en[3]+'</a><button id="close">'+en[4]+'</button></footer></section></template>'+
 '<script>window.opens=0;window.closes=0;document.querySelector("#banner").onclick=()=>{window.opens++;document.body.append(document.querySelector("template").content.cloneNode(true));const d=document.querySelector("#restriction-dialog");d.querySelector("#close").onclick=()=>{window.closes++;d.remove()}};</script>';
const original='Cannot open/waitlist services when restricted.',localized='账号受限，无法开放接单或开启候补。';
async function checkService(page,mode){
 const label=page.locator('#service-msg');
 await page.evaluate(({original})=>{
  const service=document.createElement('section');
  service.className='ServiceModal__Container-fixture vg__sc-a3d4c988-0';
  service.innerHTML=`<style>.serviceSideColumn{background:#fff;box-sizing:border-box;padding:14px;border-radius:16px;color:#272436;max-width:350px;line-height:1.4;font:15px system-ui}.serviceSideColumn select{font:inherit;width:100%;display:block;padding:7px 12px;border-radius:12px;margin-top:9px}.serviceSideColumn .topContents{display:flex;align-items:center;background:#ffedf0;color:#b61735;border-radius:12px;margin-top:10px;padding:10px;gap:9px;font-size:14px}.serviceSideColumn button{color:inherit;border:none;background:none;cursor:pointer}.serviceSideColumn .contentContainer{min-width:0;flex:1}</style>
   <aside class="serviceSideColumn" id="serviceSideColumn">$25 <button>+ 折扣</button>
    <div class="Alert__Container-fixture vg__sc-e18d11e1-0"><div class="topContents">
     <div class="iconContainer">⚠</div><div class="contentContainer"><div class="messageContainer"><div class="message" id="service-msg"></div><div class="secondaryMessage"></div></div></div>
     <div class="iconContainer"><button class="close" aria-label="Dismiss">×</button></div></div></div>
    <select><option>其他</option></select><select style="background:#b8ff26"><option value="OPEN">开放</option></select>
   </aside><div class="message" data-user-content></div>`;
  service.querySelector('[data-user-content]').textContent=original;
  service.querySelector('.close').onclick=()=>service.querySelector('.topContents').remove();
  document.body.prepend(service);
 },{original});
 const inject=async text=>label.evaluate((el,t)=>{el.replaceChildren(t);const extra=document.createElement('font');extra.className='immersive-translate-target-wrapper';extra.textContent='Third party';el.append(extra)},text);
 const verify=async(en,zh)=>{await inject(en);await page.waitForFunction(v=>document.querySelector('#service-msg').textContent===v,mode==='localized'?zh:mode==='original'?en+'Third party':en+zh)};
 await verify(original,localized);
 assert.equal(await page.locator('.serviceSideColumn select').last().inputValue(),'OPEN');
 assert.equal(await page.locator('.ServiceModal__Container-fixture [data-user-content]').textContent(),original);
 await page.locator('#serviceSideColumn').screenshot({path:'.cache/feedback/service-'+mode+'.png'});
 if(mode==='localized'){
  for(const [k,en,zh] of [["name","Your service must have a name.","请填写服务名称。"],["basePrice","Your service must have a base price.","请设置服务基础价格。"],["type","Your service must have a type.","请选择服务类型。"],["communication","Your service must have a communication style.","请选择沟通方式。"],["requestForm","Your service must have an associated request form.","请为服务关联委托申请表。"],["category","Your service must have an associated search category.","请为服务关联搜索分类。"],["terms","Your service must have an associated terms of service policy.","请为服务关联服务条款。"],["workflow","Your service must have an associated workflow.","请为服务关联工作流程。"],["sensitive","You must specify what type of sensitive content this is.","请选择敏感内容类型。"],["media","You must include at least one media sample to represent this service.","请至少添加一个展示这项服务的媒体样例。"],["dates","You must specify the estimated start and guaranteed delivery dates.","请设置预计开始日期和保证交付日期。"],["dateOrder","The guaranteed delivery date must be the same or after the estimated start date.","保证交付日期不能早于预计开始日期。"],["unknown","An unknown error occurred","发生未知错误。"],["load","Failed to load. Please try again later.","加载失败，请稍后重试。"],["term","Your service name contains a prohibited term: \"{term}\". To prevent being flagged by payment processors, change it to something like \"Spicy\".","服务名称含有禁用词「{term}」。为避免触发支付平台的审核，请改用「Spicy」等说法。"],["minimum","Your service price must be more than {amount} {currency}.","服务价格必须高于 {amount} {currency}。"]]){
   const fill=t=>t.replace('{amount}','$5.00').replace('{currency}','USD').replace('{term}','Example');
   await verify(fill(en),fill(zh));
  }
  await inject('Arbitrary server message.');await page.waitForTimeout(130);
  assert.equal(await label.textContent(),'Arbitrary server message.Third party');
  await verify(original,localized);
 }
 if(mode==='localized'){
  await page.evaluate(()=>{
   const screen=document.createElement('div');screen.className='ServicesScreen__Container-fixture';
   const child=document.querySelector('#serviceSideColumn .Alert__Container-fixture').cloneNode(true);
   child.querySelector('.message').id='screen-msg';
   child.querySelector('.message').replaceChildren('');
   screen.append(child);document.body.append(screen);
  });
  for(const [k,en,zh] of [["folderSave","Failed to save service category, please try again later.","服务文件夹保存失败，请稍后重试。"],["folderDelete","Failed to delete service category, please try again later.","服务文件夹删除失败，请稍后重试。"]]){
   await page.locator('#screen-msg').evaluate((n,v)=>n.textContent=v,en);
   await page.waitForFunction(value=>document.querySelector('#screen-msg').textContent===value,zh);
  }
 }
 await page.locator('#serviceSideColumn .close').click();assert.equal(await label.count(),0);
}

async function checkError(page,mode){
 await checkService(page,mode);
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
 await page.locator('.notistack-MuiContent-error').screenshot({path:'.cache/feedback/toast-'+mode+'.png'});
}
await fs.mkdir('.cache/feedback',{recursive:true});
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
 await checkError(page,'localized');await page.screenshot({path:'.cache/feedback/restriction-localized-fixture.png'});
 await page.locator('#close').click();assert.equal(await page.evaluate(()=>window.closes),1);
 await config('bilingual');await page.reload();await page.locator('#banner').click();
 for(let i=0;i<targets.length;i++){
  const slot=page.locator(targets[i]);await slot.getByText(zh[i],{exact:true}).waitFor();
  assert.equal(await slot.locator('[data-nya-i18n]').count(),1);
  assert.equal(await slot.evaluate(el=>Array.from(el.childNodes).filter(n=>n.nodeType===3).map(n=>n.textContent).join('')),en[i]);
 }
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),390);
 await checkError(page,'bilingual');await page.screenshot({path:'.cache/feedback/restriction-bilingual-fixture.png'});
 await config('original');await page.reload();await page.locator('#banner').click();
 await exact(targets[0],en[0]+'Foreign caption');
 for(let i=1;i<targets.length;i++)await exact(targets[i],en[i]);
 assert.equal(await page.locator('#restriction-dialog [data-nya-i18n]').count(),0);
 await checkError(page,'original');console.log('PASS: Simplified Chinese, bilingual, original; dynamic dialog; original links/clicks and unrelated user text; no overflow at 390 px.');
}finally{if(browser)await browser.close();else if(ctx)await ctx.close();await fs.rm(profile,{recursive:true,force:true,maxRetries:4});}
