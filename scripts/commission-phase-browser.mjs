import assert from 'node:assert/strict';
import path from 'node:path';
import fs from 'node:fs/promises';
import {chromium} from 'playwright';
const dir=path.resolve(process.env.VGEN_FIXTURE_PACKAGE||'.output/chrome-mv3'),id='bcnlejchifdbkmmbfgehcdoibdcmbnni',url='https://vgen.co/creator/commissions';
const rows=[
 ['new',['To-decide','Shortlist'],['待决定','候选']],
 ['ready',['To-do'],['待办']],
 ['pending',['Waiting','Reminded'],['等待回复','已提醒']],
 ['wip',['Working'],['处理中']],
 ['custom',['To-do','Sketch check'],['To-do','Sketch check']],
];
const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;');
const html='<!doctype html><meta charset=utf-8><style>body{background:#20212d;color:#faf5fd;font:15px system-ui;margin:22px}.statusAndDropdownContainer{padding:7px;display:flex;align-items:center;gap:9px}.selectButton{display:flex;align-items:center;gap:7px;background:#f0eafe;color:#292438;border:0;border-radius:20px;padding:4px 13px;min-height:32px;height:auto}.dropdownMenu{margin-left:170px;color:white;padding:1px 12px}.dropdownMenu[hidden]{display:none}small{display:block}@media(max-width:350px){body{margin:12px}}</style><div class="CommissionModal__Container">'+rows.map(([name,labels])=>'<section class="statusAndDropdownContainer"><span>Order '+name+'</span><button class="selectButton" data-row="'+name+'"><span class="selectButtonLabel">'+escape(labels[0])+'</span><span aria-hidden="true">▾</span></button></section>').join('')+'</div><p id="outside">To-do</p>'+rows.map(([name,labels])=>'<div hidden id="menu-'+name+'" class="Dropdown__DropdownMenu dropdownMenu">'+labels.map(l=>'<button class="dropdownMenuItem">'+escape(l)+'</button>').join('')+'</div>').join('')+'<script>let rows='+JSON.stringify(rows)+';window.actions=0;for(let [name,labels] of rows){let b=document.querySelector("[data-row="+name+"]"),m=document.querySelector("#menu-"+name);const p={variant:"accent-4-lightest-2",disableMobileOverlay:true,dropdownPlacement:"bottom-start",dropdownOffsetRem:.75,label:labels[0],choices:labels.map(label=>({label,mobileLabel:"Move to "+label}))};for(let n of [b.firstChild,...m.children])n.__reactFiber$fixture={memoizedProps:{},return:{memoizedProps:p,return:{memoizedProps:{store:{subscribe(){},getState(){const seeds={"To-decide":["NEW","temp"],Shortlist:["NEW","temp2"],Waiting:["PENDING","temp4"],Reminded:["PENDING","temp5"],"To-do":["READY","temp3"],Working:["WIP","temp6"]};const phases=labels.map((label,i)=>({name:label,parentCommStatus:name==="custom"?"READY":seeds[label][0],phaseID:name==="custom"?"artist-"+i:seeds[label][1],sortIndex:i}));return {commission:{workflow:{phases},body:{phaseID:phases[0].phaseID}}}}}}}}};b.onclick=()=>{m.hidden=!m.hidden};m.addEventListener("click",()=>window.actions++)}</script>';
await fs.mkdir('.cache/feedback',{recursive:true});
const browser=await chromium.launch({headless:true,ignoreDefaultArgs:['--disable-extensions'],executablePath:process.env.VGEN_TEST_CHROME,args:['--enable-automation','--enable-unsafe-extension-debugging','--remote-debugging-port=0','--disable-background-networking']});
try{
 const session=await browser.newBrowserCDPSession();
 assert.equal((await session.send('Extensions.loadUnpacked',{path:dir})).id,id);
 const cmd=(await session.send('Browser.getBrowserCommandLine')).arguments;
 const profile=cmd.find(x=>x.startsWith('--user-data-dir=')).slice('--user-data-dir='.length);
 const [port,ws]=(await fs.readFile(path.join(profile,'DevToolsActivePort'),'utf8')).trim().split(/\r?\n/);
 const second=await chromium.connectOverCDP('ws://127.0.0.1:'+port+ws),ctx=second.contexts()[0];
 await ctx.route(/^https?:/,r=>r.request().url()===url?r.fulfill({body:html,contentType:'text/html; charset=utf-8'}):r.abort());
 const options=await ctx.newPage(),page=await ctx.newPage();page.on('pageerror',e=>console.log('PAGE',String(e)));page.setDefaultTimeout(8000);
 await options.goto('chrome-extension://'+id+'/options.html');
 for(const mode of ['localized','bilingual','original']){
  await options.evaluate(async displayMode=>{const r=await chrome.runtime.sendMessage({type:'save-patch',config:{activeLocalePack:'builtin.zh-CN',displayMode}});if(!r?.ok)throw Error('settings')},mode);
  await page.setViewportSize({width:320,height:540});await page.goto(url);
  await page.locator('[data-nya-language="'+({localized:'zh',bilingual:'bilingual',original:'en'}[mode])+'"]').first().waitFor({state:'attached'});
  await page.evaluate(()=>document.querySelectorAll(".statusAndDropdownContainer").forEach(e=>e.append(document.createComment("mounted"))));
  for(const [name,en,zh] of rows){
   const row=page.locator('[data-row="'+name+'"]');
   const expect=(i)=>mode==='localized'?zh[i]:mode==='bilingual'&&en[i]!==zh[i]?en[i]+zh[i]:en[i];
   const exact=(selector,t)=>page.waitForFunction(({selector,t})=>document.querySelector(selector)?.textContent===t,{selector,t}).catch(async e=>{console.error(mode,name,selector,JSON.stringify(t),JSON.stringify(await page.locator(selector).textContent()));throw e});
   await exact('[data-row="'+name+'"] .selectButtonLabel',expect(0));
   await row.click();
   for(let i=0;i<en.length;i++)await exact('#menu-'+name+' .dropdownMenuItem:nth-child('+(i+1)+')',expect(i));
   await page.locator('#menu-'+name+' .dropdownMenuItem').first().click();
   await row.click();
  }
  assert.equal(await page.locator('#outside').textContent(),'To-do');
  assert.equal(await page.evaluate(()=>window.actions),rows.length);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),320);
  await page.screenshot({path:'.cache/feedback/commission-phase-'+mode+'.png'});
 }
 console.log('PASS: native chooser + portal, four default sets, custom values and native handlers, three locale modes, 320px.');
}finally{await browser.close()}
