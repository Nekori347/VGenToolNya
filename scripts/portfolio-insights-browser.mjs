// Isolated regression harness. Set VGEN_TEST_REACT to a test-only node_modules
// containing React + React DOM. The shipped extension has no React dependency.
import {chromium} from 'playwright';
import {build} from 'esbuild';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
const ext=path.resolve(process.argv[2]||'.output/chrome-mv3'),dest=process.env.VGEN_PRESET_SHOTS;
const site='https://vgen.co/creator/portfolio';
const html=`<!doctype html><html lang="en"><meta charset="utf-8"><style>
*{box-sizing:border-box}body{margin:0;background:#f7f7fa;color:#252339;font:15px system-ui}
.dark body{background:#252334;color:#fff;--theme-BLACK:#eee;--theme-BLACK-LIGHTEST-0:#424055}
main{max-width:1000px;margin:0 auto;padding:10px 16px}
.CreatorPageHeading__Heading{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap}
.CreatorPageHeading__Actions{display:flex;align-items:center;gap:10px}
.Button__ButtonElement{padding:10px 15px;border-radius:24px;border:none;font-weight:600}
.masonryContainer{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(180px,46%),1fr));gap:12px}
.showcaseContainer{position:relative;display:flex;height:166px;overflow:hidden;border-radius:16px;background:linear-gradient(150deg,#8cc2ba,#472e77)}
.topLeftBadges,.topRightBadges{position:absolute;top:8px;left:8px;border-radius:1rem;padding:3px 7px;background:#142135ca;color:white}
.topRightBadges{left:auto;right:8px}
.title{font-size:14px;line-height:20px;margin:5px 4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
</style><body><main class="portfolio__Container">
<div class="CreatorPageHeading__Heading"><h2>Portfolio</h2><div class="CreatorPageHeading__Actions">
<button class="Button__ButtonElement"><svg width="1" height="1"><path/></svg><span class="text">Reorder</span></button>
<button class="Button__ButtonElement"><svg width="1" height="1"><path/></svg><span class="text">New</span></button>
</div></div><div id="app"></div></main></body></html>`;
const siteJS=`
import React from 'react';
import {createRoot} from 'react-dom/client';
import {jsx} from 'react/jsx-runtime';
const h=React.createElement;
const rows=Array.from({length:88},(_,i)=>({showcaseID:'piece-'+i,userID:'artist',isDraft:i===2,viewCount:i===3?undefined:6000+i,likeCount:1200+i}));
const state={session:{userID:'artist'},showcaseOrdering:{body:{showcaseIDs:rows.map(r=>r.showcaseID)}},showcases:{showcases:rows}};
const listeners=new Set(),actions=window.actions=[];
const store={getState:()=>state,subscribe:fn=>{listeners.add(fn);return ()=>listeners.delete(fn)},dispatch:action=>{if(action.showcaseOrdering){state.showcaseOrdering.body=action.showcaseOrdering;render()}}};
let ids=state.showcaseOrdering.body.showcaseIDs.slice();
function api(url,{body,signal,skipAuthRefresh}){
 if(body){
  actions.push(JSON.stringify(body));
  if(window.holdSave)return new Promise(resolve=>{window.finishSave=()=>resolve({ok:true})});
  const from=ids.indexOf(body.showcaseID);ids.splice(body.targetIndex,0,body.showcaseID);
  ids.splice(from>=body.targetIndex?from+1:from,1);
 }
 return Promise.resolve({ok:true,body:{showcaseIDs:ids}});
}
const ordering={B:x=>({type:"SHOWCASE-ORDERING/SET",...x}),J:()=>({type:"SHOWCASE-ORDERING/CLEAR-ERROR"})};
let Grid;
const modules={191788:React,391398:{jsx},422276:{f:()=>store},997843:{f:()=>state.session.userID},442474:{f:api},863376:ordering};
const context={i:id=>modules[id],s:exp=>{Grid=exp[2]}};
window.TURBOPACK={push(entry){entry[2](context)}};
window.TURBOPACK.push(['https://assets.vgen.co/8d5ca76/_next/static/chunks/test.js',584631,ctx=>{
 const react=ctx.i(191788);
 const layout=react.forwardRef(({items,getDimensions,getExtraHeight,estimateSize,getItemKey,columnCount,scrollMargin,renderItem},ref)=>{
  const nativeContract='getVirtualItems() getTotalSize() .i(463044) .measure()';
  return h('div',{className:'masonryContainer',role:'list',ref},items.map(item=>h('div',{key:getItemKey(item),role:'listitem'},renderItem(item,{}))));
 });
 ctx.s(["f",0,layout],584631);
}]);
const app=createRoot(document.querySelector('#app'));
let start=0;
function render(){
 const items=state.showcaseOrdering.body.showcaseIDs.slice(start).map(id=>rows.find(row=>row.showcaseID===id));
 app.render(h(Grid,{className:'masonryContainer',items,getDimensions:()=>({width:240,height:200}),getItemKey:item=>item.showcaseID,
  renderItem:item=>h('div',{className:'showcaseListing',onClick:()=>window.opened=item.showcaseID},
   h('div',{className:'showcaseContainer',style:{background:'linear-gradient(135deg,hsl('+Number(item.showcaseID.slice(6))*38+' 65% 75%),#5c478b)'}},
    h('span',{className:'topLeftBadges'},item.isDraft?'Draft':'✓'),h('span',{className:'topRightBadges'},'2')),
   h('div',{className:'titleContainer'},h('p',{className:'title'},'Artwork '+item.showcaseID.slice(6),h('span',{className:'immersive-translate-target-wrapper'},'测试译文'))))}));
}
window.filterGrid=n=>{start=n;render()};
window.changeUser=userID=>{state.session.userID=userID;for(const fn of listeners)fn()};
render();
`;
const js=(await build({stdin:{contents:siteJS,resolveDir:process.cwd()},nodePaths:process.env.VGEN_TEST_REACT?[process.env.VGEN_TEST_REACT]:[],bundle:true,write:false,define:{'process.env.NODE_ENV':'"production"'}})).outputFiles[0].text;
const browser=await chromium.launchPersistentContext(await fs.mkdtemp(path.join(os.tmpdir(),'vg-insights-')),{headless:true,executablePath:process.env.VGEN_TEST_CHROME||chromium.executablePath(),viewport:{width:1024,height:735},args:['--disable-extensions-except='+ext,'--load-extension='+ext,'--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND']});
try{
 const unexpected=[];
 await browser.route(/^https?:/,r=>{
  if(r.request().url()===site)return r.fulfill({contentType:'text/html;charset=utf-8',body:html});
  if(r.request().url().includes('portfolio/'))unexpected.push(r.request().url());
  return r.abort();
 });
 const opts=await browser.newPage();
 await opts.goto('chrome-extension://bcnlejchifdbkmmbfgehcdoibdcmbnni/options.html');await opts.locator('[data-settings-shell]').waitFor();
 const page=await browser.newPage();page.setDefaultTimeout(4800);
 page.on('pageerror',err=>console.error(err.message));
 const shot=async name=>{if(dest){await fs.mkdir(dest,{recursive:true});await page.screenshot({path:path.join(dest,name+'.png')})}};
 const load=async()=>{await page.goto(site);await page.addScriptTag({content:js});await page.locator('[data-nya-order-main]').waitFor()};
 const pill=id=>page.locator('[data-nya-portfolio-tile="piece-'+id+'"] [data-nya-portfolio-stats]');
 const toggle=page.locator('[data-nya-stats-switch]');
 await load();await pill(0).waitFor();
 assert.equal(await pill(2).count(),0);assert.equal(await pill(3).count(),0);
 assert.equal(await pill(0).textContent(),'6K1.2K');
 const box=await pill(1).boundingBox();await page.mouse.click(box.x+4,box.y+5);
 assert.equal(await page.evaluate(()=>window.opened),'piece-1');
 const height=()=>page.locator('.masonryContainer').evaluate(e=>e.scrollHeight);
 const baseline=await height();
 await shot('stats-light');
 assert.ok((await toggle.boundingBox()).width>26);await toggle.click();await pill(0).waitFor({state:'detached'});assert.equal(await height(),baseline);
 assert.equal(await opts.evaluate(async()=> (await chrome.runtime.sendMessage({type:'load'})).value.portfolioStats),false);
 await load();assert.equal(await pill(0).count(),0);
 const save=key=>opts.evaluate(key=>chrome.runtime.sendMessage({type:'save-patch',config:{[key]:key==='portfolioStats'},featureChoice:key}),key);
 await save('portfolioStats');await pill(0).waitFor();
 await page.evaluate(()=>window.filterGrid(6));await pill(6).waitFor();assert.match(await pill(6).getAttribute('aria-label'),/6006/);
 await page.evaluate(()=>window.changeUser('next'));await pill(6).waitFor({state:'detached'});
 await page.evaluate(()=>{window.changeUser('artist');window.filterGrid(0);document.documentElement.classList.add('dark')});
 await save('blockPortfolioTitleTranslation');await pill(0).waitFor();
 await page.setViewportSize({width:380,height:700});await page.mouse.move(1,1);await page.waitForTimeout(180);await shot('stats-narrow-dark');
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
 const position=()=>toggle.evaluate(n=>{const r=n.getBoundingClientRect();return [r.left+scrollX,r.top+scrollY]});
 const mode=page.locator('[data-nya-order-main]');
 const narrow=await position();await mode.click();await page.locator('[data-nya-order-handle]').first().waitFor();
 assert.deepEqual(await position(),narrow);assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
 await shot('stats-narrow-order');await mode.click();
 await page.setViewportSize({width:1024,height:735});await page.evaluate(()=>window.holdSave=true);
 const normal=await position();await mode.click();await page.locator('[data-nya-order-handle]').first().waitFor();assert.deepEqual(await position(),normal);
 const begin=async()=>{
  await page.evaluate(()=>scrollTo(0,0));
  const grip=page.locator('[data-nya-order-handle="piece-0"]');
  await grip.hover();await page.mouse.down();await page.locator('[data-nya-order-ghost]').waitFor();
 };
 await begin();await page.mouse.move(365,657);await page.waitForTimeout(370);
 const slow=await page.evaluate(()=>scrollY);
 await page.mouse.move(365,732);await page.waitForTimeout(370);
 const fast=await page.evaluate(()=>scrollY)-slow;
 assert.ok(slow>0&&fast>slow*2,JSON.stringify({slow,fast}));
 await page.keyboard.press('Escape');await page.mouse.up();const stopped=await page.evaluate(()=>scrollY);
 await page.waitForTimeout(180);assert.equal(await page.evaluate(()=>scrollY),stopped);assert.deepEqual(await page.evaluate(()=>window.actions),[]);
 await begin();await page.mouse.move(360,723);await page.waitForTimeout(600);await page.mouse.move(360,541);await page.waitForTimeout(70);
 await page.mouse.up();await page.waitForFunction(()=>window.actions.length>0);
 await page.locator('[data-nya-order-save="saving"]').waitFor();assert.deepEqual(await position(),normal);
 await page.evaluate(()=>window.finishSave());
 const calls=await page.evaluate(()=>window.actions.map(JSON.parse));assert.equal(calls.length,1);assert.equal(calls[0].showcaseID,'piece-0');assert.ok(calls[0].targetIndex>8);
 assert.equal(await page.locator('[data-nya-order-ghost]').count(),0);
 assert.match(await pill(0).getAttribute('aria-label'),/6000/);
 assert.deepEqual(unexpected,[]);
 console.log(JSON.stringify({slow,fast,stopped,calls,stats:'click-through, persistence, settings, filter, account, dark + narrow, no remote reads'}));
}finally{await browser.close()}
