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
#app button:not([data-nya-order-handle]),.SelectShowcasesMobileControls__Container button{padding:6px 10px;border-radius:16px;border:0;cursor:pointer;font-weight:600}
#app .selectButton.selected{background:#b8ff26}
.ShowcasesScreenHeader__AdminFiltersRow{margin:8px 0}
.SelectShowcasesDesktopControls__Container,.actionButtonsInner,.SelectShowcasesMobileControls__Container{display:flex;align-items:center;gap:8px;margin-bottom:6px}
.SelectShowcasesMobileControls__Container{display:none;background:#302f42;color:white;position:fixed;bottom:0;left:0;right:0;padding:10px;justify-content:space-between;z-index:10}
.bulkActionIcon{display:block;width:24px;height:24px;border:2px solid #fff;border-radius:5px;cursor:pointer}.topRightBadges:has(.bulkActionIcon){padding:0;border-radius:5px}
.bulkActionIcon[aria-checked=true]{background:#b8ff26;border-color:#b8ff26}
.bulkActionIcon[aria-checked=true]::after{content:'';display:block;margin:4px;width:10px;height:6px;border:solid #17151d;border-width:0 0 3px 3px;transform:rotate(-45deg)}
@media(max-width:680px){.SelectShowcasesMobileControls__Container{display:flex}.SelectShowcasesDesktopControls__Container{display:none}}
.mixed [role=listitem]:nth-child(3n) .showcaseContainer{height:128px}.mixed [role=listitem]:nth-child(4n) .showcaseContainer{height:185px}</style><body><main class="portfolio__Container">
<div class="CreatorPageHeading__Heading"><h2>Portfolio</h2><div class="CreatorPageHeading__Actions">
<button class="Button__ButtonElement"><svg width="1" height="1"><path/></svg><span class="text">Reorder</span></button>
<button class="Button__ButtonElement"><svg width="1" height="1"><path/></svg><span class="text">New</span></button>
</div></div><div id="app"></div></main></body></html>`;
const siteJS=`
import React from 'react';
import {createPortal} from 'react-dom';
import {createRoot} from 'react-dom/client';
import {jsx} from 'react/jsx-runtime';
const h=React.createElement;
const rows=Array.from({length:88},(_,i)=>({showcaseID:'piece-'+i,userID:'artist',isDraft:i===2,viewCount:i===3?undefined:6000+i,likeCount:1200+i}));
const state={session:{userID:'artist'},showcaseOrdering:{body:{showcaseIDs:rows.map(r=>r.showcaseID)}},showcases:{showcases:rows}};
const listeners=new Set(),actions=window.actions=[];
const store={getState:()=>state,subscribe:fn=>{listeners.add(fn);return ()=>listeners.delete(fn)},dispatch:action=>{if(action.showcaseOrdering){state.showcaseOrdering.body=action.showcaseOrdering;render()}}};
let ids=state.showcaseOrdering.body.showcaseIDs.slice();
window.serverOrder=()=>ids.slice();async function api(url,{body,signal,skipAuthRefresh}){
 if(body){
  actions.push(JSON.stringify(body));
  if(window.delay)await new Promise(r=>setTimeout(r,window.delay));if(window.failAt===actions.length)return {ok:false};if(window.holdSave)return new Promise(resolve=>{window.finishSave=()=>resolve({ok:true})});
  const from=ids.indexOf(body.showcaseID);ids.splice(body.targetIndex,0,body.showcaseID);
  ids.splice(from>=body.targetIndex?from+1:from,1);
 }
 return Promise.resolve({ok:true,body:{showcaseIDs:ids}});
}
const ordering={B:x=>({type:"SHOWCASE-ORDERING/SET",...x}),J:()=>({type:"SHOWCASE-ORDERING/CLEAR-ERROR"})};
const NativeContext=React.createContext(null);let Grid;
const modules={330674:{_:()=>React.useContext(NativeContext),m:NativeContext},191788:React,391398:{jsx},422276:{f:()=>store},997843:{f:()=>state.session.userID},442474:{f:api},863376:ordering};
const context={i:id=>modules[id],s:exp=>{Grid=exp[2]}};
window.TURBOPACK={push(entry){if(entry[1][0]===584631)entry[1][1](context)}};
window.TURBOPACK.push(['https://assets.vgen.co/8946390/_next/static/chunks/order.js',[576536,a=>{
 throw Error("Must never run the native proof");
}]]);
window.TURBOPACK.push(['https://assets.vgen.co/8946390/_next/static/chunks/test.js',[584631,ctx=>{
 const react=ctx.i(191788);
 const layout=react.forwardRef(({items,getDimensions,getExtraHeight,estimateSize,getItemKey,columnCount,scrollMargin,renderItem},ref)=>{
  const nativeContract='getVirtualItems() getTotalSize() .i(463044) .measure()';
  if(window.lanes){
   const ends=[0,0,0],width=304;
   const cards=items.map(item=>{
    const i=ends.indexOf(Math.min(...ends)),top=ends[i],height=168+(Number(item.showcaseID.slice(6))%3)*44;
    ends[i]+=height+65;
    return h('div',{key:getItemKey(item),role:'listitem',style:{position:'absolute',left:i*324,top,width,height:height+52,'--media':height+'px'}},renderItem(item,{}));
   });
   return h('div',{className:'masonryContainer',role:'list',ref,style:{position:'relative',height:Math.max(...ends)}},cards);
  }
  return h('div',{className:'masonryContainer',role:'list',ref},items.map(item=>h('div',{key:getItemKey(item),role:'listitem'},renderItem(item,{}))));
 });
 ctx.s(["f",0,layout],584631);
}]]);
const app=createRoot(document.querySelector('#app'));
let start=0;

window.bulkCalls=0;
function Portfolio({items}){
 const [isSelecting,setMode]=React.useState(false),[selected,set]=React.useState(new Map());
 const selectedShowcases=rows.filter(item=>selected.get(item.showcaseID)),count=selectedShowcases.length;
 const value={isSelecting,selectedShowcases,totalSelectedShowcases:count,areAllShowcasesSelected:count===rows.length,
  toggleIsSelecting:()=>setMode(x=>!x),deselectAllShowcases:()=>set(new Map()),
  selectAllShowcases:()=>set(new Map(rows.map(item=>[item.showcaseID,true]))),
  toggleIsShowcaseSelected:id=>set(m=>new Map(m).set(id,!m.get(id))),
  isShowcaseSelected:id=>!!selected.get(id)};
 const reset=React.useRef(false);
 React.useEffect(()=>{if(reset.current&&!isSelecting)value.deselectAllShowcases();reset.current=isSelecting},[isSelecting]);
 const business=text=>h('button',{className:'bulk',onClick:()=>window.bulkCalls++},text);
 const all=mobile=>h('button',{className:'all',onClick:!mobile&&value.areAllShowcasesSelected?value.deselectAllShowcases:value.selectAllShowcases},!mobile&&value.areAllShowcasesSelected?'Deselect all':'Select all');
 const counter=h('span',{className:'counter'},count+' selected');
 return h(NativeContext.Provider,{value},
  h('div',{className:'ShowcasesScreenHeader__AdminFiltersRow SelectViewToggle__Container'},h('button',{className:'selectButton'+(isSelecting?' selected':''),onClick:value.toggleIsSelecting},'Select')),
  isSelecting&&h('div',{className:'SelectShowcasesDesktopControls__Container'},counter,h('div',{className:'actionButtonsInner'},all(false),...['Change status','Edit tags','Edit discovery tags','Edit characters','Mark as sensitive'].map(business))),
  isSelecting&&createPortal(h('div',{className:'SelectShowcasesMobileControls__Container'},counter,h('div',{},all(true),business('Manage selection'))),document.body),
  h(Grid,{className:'masonryContainer',items,getDimensions:()=>({width:240,height:200}),getItemKey:item=>item.showcaseID,
  renderItem:item=>h('div',{className:'showcaseListing',onClick:()=>isSelecting?value.toggleIsShowcaseSelected(item.showcaseID):window.opened=item.showcaseID},
   h('div',{className:'showcaseContainer',style:{height:window.lanes?'var(--media)':undefined,background:'linear-gradient(135deg,hsl('+Number(item.showcaseID.slice(6))*38+' 65% 75%),#5c478b)'}},
    h('img',{className:'showcaseMedia',alt:'',style:{width:'100%',height:'100%',objectFit:'cover'},src:'data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160"><rect fill="hsl('+Number(item.showcaseID.slice(6))*37+',42%,62%)" width="160" height="160"/><circle fill="#ffffff38" cx="75" cy="100" r="72"/><text text-anchor="middle" fill="white" font-family="system-ui" font-size="46" x="80" y="100">'+item.showcaseID.slice(6)+'</text></svg>')}),
    h('span',{className:'topLeftBadges'},item.isDraft?'Draft':'?'),h('span',{className:'topRightBadges'},isSelecting?h('svg',{className:'bulkActionIcon','aria-checked':value.isShowcaseSelected(item.showcaseID),'data-id':item.showcaseID},h('rect',{width:20,height:20,fill:'red'})):'2')),
   h('div',{className:'titleContainer'},h('p',{className:'title'},'Artwork '+item.showcaseID.slice(6),h('span',{className:'immersive-translate-target-wrapper'},'\u6d4b\u8bd5\u8bd1\u6587'))))}));
}
function render(){
 const items=state.showcaseOrdering.body.showcaseIDs.slice(start).map(id=>rows.find(row=>row.showcaseID===id));
 app.render(h(Portfolio,{items}));
}
window.filterGrid=n=>{start=n;render()};
window.changeUser=userID=>{state.session.userID=userID;for(const fn of listeners)fn()};
render();
`;
const js=(await build({stdin:{contents:siteJS,resolveDir:process.cwd()},nodePaths:process.env.VGEN_TEST_REACT?[process.env.VGEN_TEST_REACT]:[],bundle:true,write:false,define:{'process.env.NODE_ENV':'"production"'}})).outputFiles[0].text.replace('throw Error("Must never run the native proof");','throw Error("Must never run the native proof");a.i(442474);a.i(863376);return ["ReorderShowcasesModal",a("/discoverability/portfolio/showcase-ordering/move",{body:{showcaseID:x,targetIndex:b},method:"POST"})]');
const browser=await chromium.launchPersistentContext('',{headless:true,executablePath:process.env.VGEN_TEST_CHROME||chromium.executablePath(),viewport:{width:1024,height:735},args:['--disable-extensions-except='+ext,'--load-extension='+ext,'--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND']});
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
 assert.match(await pill(0).textContent(),/^(6K1[.]2K|60001200)$/);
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
 await page.evaluate(()=>window.filterGrid(6));await pill(6).waitFor();assert.match(await pill(6).getAttribute('aria-label'),/6,?006/);
 await page.evaluate(()=>window.changeUser('next'));await pill(6).waitFor({state:'detached'});
 await page.evaluate(()=>{window.changeUser('artist');window.filterGrid(0);document.documentElement.classList.add('dark')});
 await save('blockPortfolioTitleTranslation');await pill(0).waitFor();
 await page.setViewportSize({width:380,height:700});await page.mouse.move(1,1);await page.waitForTimeout(180);await shot('stats-narrow-dark');
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
 const position=()=>toggle.evaluate(n=>{const r=n.getBoundingClientRect();return [r.left+scrollX,r.top+scrollY]});
 const mode=page.locator('[data-nya-order-main]');
 const narrow=await position();const native=page.locator('.selectButton'),counter=page.locator('.counter:visible'),all=page.locator('button.all:visible');
 await page.evaluate(()=>{const overlay=document.createElement('div');overlay.setAttribute('role','dialog');overlay.id='bulk-modal';document.body.append(overlay)});
 await mode.click();assert(!await page.locator('[data-nya-order-handle]').count());
 await page.locator('#bulk-modal').evaluate(x=>x.remove());await native.click();
 await page.locator('.bulkActionIcon').first().click();assert.equal(await counter.textContent(),'1 selected');assert.equal(await page.locator('.bulk:visible').count(),1);
 await mode.click();await page.locator('[data-nya-order-handle]').first().waitFor();assert(await native.isDisabled());assert.equal(await counter.textContent(),'0 selected');
 assert.equal(await page.locator('[data-nya-order-select],[data-nya-order-clear],[data-nya-order-pill],.bulk:visible').count(),0);
 await all.click();assert.equal(await counter.textContent(),'88 selected');await page.locator('[data-nya-order-reset]:visible').click();assert.equal(await counter.textContent(),'0 selected');
 await page.evaluate(()=>document.querySelectorAll('.bulk').forEach(b=>b.click()));assert.equal(await page.evaluate(()=>window.bulkCalls),0);
 assert.deepEqual(await position(),narrow);assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
 const dot=n=>page.locator('.bulkActionIcon[data-id="piece-'+n+'"]'),handle=n=>page.locator('[data-nya-order-handle="piece-'+n+'"]');
 const ghost=page.locator('[data-nya-order-ghost]');
 const order=()=>page.evaluate(()=>Array.from(document.querySelectorAll('.masonryContainer [data-nya-order-card]'),e=>e.dataset.nyaOrderCard));
 const press=async n=>{await handle(n).hover();const b=await handle(n).boundingBox();await page.mouse.down();assert(!await ghost.count());await page.mouse.move(b.x+b.width/2+7,b.y+b.height/2);await ghost.waitFor()};
 const release=async()=>{await page.mouse.up();await ghost.waitFor({state:'detached'});await page.waitForTimeout(240)};
 await dot(0).click();await dot(2).click();
 assert.equal(await counter.textContent(),'2 selected');assert.equal(await ghost.count(),0);
 const verifyGrips=async()=>assert(await page.evaluate(()=>Array.from(document.querySelectorAll('[data-nya-order-card]')).every(el=>{
  const p=el.querySelector('[data-nya-order-handle]').getBoundingClientRect(),r=el.getBoundingClientRect();
  return Math.abs(p.left+p.width/2-r.left-r.width/2)<1&&Array.from(el.querySelectorAll('.topLeftBadges,.topRightBadges')).every(n=>{
   const b=n.getBoundingClientRect();return b.right<=p.left||b.left>=p.right||p.top>=b.bottom;
  });
 })));
 await verifyGrips();await shot('multi-narrow');
 await page.setViewportSize({width:320,height:700});await page.waitForTimeout(200);await verifyGrips();await shot('multi-small');
 await page.setViewportSize({width:380,height:700});await page.waitForTimeout(200);
 await page.evaluate(()=>window.filterGrid(5));await dot(0).waitFor({state:'detached'});await page.evaluate(()=>window.filterGrid(0));await dot(0).waitFor();
 assert.equal(await dot(0).getAttribute('aria-checked'),'true');
 await page.keyboard.press('Escape');assert.equal(await counter.textContent(),'0 selected');
 await page.setViewportSize({width:1024,height:735});
 await page.evaluate(()=>document.documentElement.classList.remove('dark'));
 await dot(0).click();await page.locator('[data-nya-order-card="piece-2"] .title').click({modifiers:['Control']});
 await dot(4).click({modifiers:['Shift']});
 assert.equal(await counter.textContent(),'4 selected');
 await verifyGrips();await shot('multi-light');await handle(1).click();assert.equal(await counter.textContent(),'4 selected');await press(1);assert.equal(await counter.textContent(),'1 selected');assert(!(await order()).includes('piece-1'));assert.equal(await ghost.locator('[data-nya-order-quantity]').count(),0);
 await page.keyboard.press('Escape');await page.mouse.up();assert.equal(await counter.textContent(),'4 selected');
 const assertCollected=async(ids,expectedThumbs)=>{
  const visible=await order();assert(!ids.some(id=>visible.includes(id)));
  assert.equal(await ghost.count(),1);assert.equal(await ghost.locator('[data-nya-order-thumb]').count(),expectedThumbs);
  assert.equal(await ghost.locator('img,video,iframe').count(),0);
  assert.equal(await ghost.locator('[data-nya-order-quantity]').textContent(),String.fromCharCode(215)+ids.length);
 };
 await press(0);await assertCollected(['piece-0','piece-2','piece-3','piece-4'],4);await page.mouse.move(350,731);await page.waitForTimeout(1100);
 assert((await page.evaluate(()=>scrollY))>735);assert.equal(await ghost.locator('[data-nya-order-quantity]').textContent(),'×4');
 await shot('multi-scroll');await page.keyboard.press('Escape');await page.mouse.up();
 assert.deepEqual(await page.evaluate(()=>window.actions),[]);
 await page.evaluate(()=>scrollTo(0,0));await page.waitForTimeout(250);await all.click();assert.equal(await counter.textContent(),'88 selected');await all.click();assert.equal(await counter.textContent(),'0 selected');
 const allIds=await order();
 await all.click();await press(5);await assertCollected(allIds,5);assert.equal((await order()).length,0);
 await page.mouse.move(455,382);await page.waitForTimeout(180);await shot('native-all');
 assert.equal(await ghost.locator('[data-nya-order-remaining]').textContent(),'+83');
 assert.equal(await page.locator('[data-nya-order-insertion]:visible').count(),0);await release();assert.deepEqual(await order(),allIds);
 await press(5);await page.keyboard.press('Escape');await page.mouse.up();assert.deepEqual(await order(),allIds);await all.click();
 await page.evaluate(()=>{document.body.classList.add('mixed')});
 const group=['piece-0','piece-2','piece-3'];
 await dot(0).click();await dot(2).click();await dot(3).click();
 await page.evaluate(()=>window.filterGrid(3));await dot(0).waitFor({state:'detached'});await press(3);await assertCollected(group,2);
 assert.equal(await ghost.locator('[data-nya-order-remaining]').textContent(),'+2');
 await page.evaluate(()=>window.filterGrid(0));await page.waitForTimeout(260);await assertCollected(group,2);
 await page.mouse.move(392,298);await page.waitForTimeout(200);
 await page.mouse.move(12,100);await page.waitForTimeout(150);assert.equal(await page.locator('[data-nya-order-insertion]:visible').count(),0);await release();
 assert.deepEqual(await order(),allIds);assert.equal(await page.evaluate(()=>window.actions.length),0);await page.keyboard.press('Escape');
 const dragTo=async(source,target,after)=>{
  await press(source);await page.waitForTimeout(250);
  await assertCollected(group,3);const projected=await order();assert.deepEqual(projected,(await page.evaluate(()=>window.serverOrder())).filter(id=>!group.includes(id)));
  const box=await page.locator('[data-nya-order-card="piece-'+target+'"]').boundingBox();
  await page.mouse.move(box.x+box.width*(after ? .72 : .28),box.y+box.height*(after ? .7 : .28));await page.waitForTimeout(240);
  assert.deepEqual(await order(),projected);assert.equal(await page.locator('[data-nya-order-insertion]:visible').count(),1);assert.equal(await page.evaluate(()=>window.actions.length),0);
 };
 await dot(3).click();await dot(2).click();await dot(0).click();await dragTo(2,7,true);
 const marker=page.locator('[data-nya-order-insertion]:visible');
 const seam=async()=>[await marker.getAttribute('data-nya-order-insertion'),await marker.boundingBox()];
 const initialSlot=await seam();assert.equal(initialSlot[0],'5');
 for(const n of [7,8,7,8]){
  const r=await handle(n).evaluate(el=>el.parentElement.getBoundingClientRect().toJSON());
  await page.mouse.move(r.x+(n===7?r.width-3:3),r.y+r.height*.45);await page.waitForTimeout(75);
  assert.deepEqual(await seam(),initialSlot);
 }
 console.log('Stable seam',initialSlot);await shot('multi-preview');
 const preview=await order();preview.splice(5,0,...group);assert.equal(await ghost.locator('canvas').count(),3);
 await page.evaluate(()=>window.delay=160);await page.mouse.up();await page.waitForFunction(()=>window.actions.length>0);
 assert(await mode.isDisabled());await all.click();assert.equal(await counter.textContent(),'3 selected');await page.waitForFunction(()=>window.actions.length===3);await page.waitForTimeout(340);
 assert.deepEqual(await order(),preview);assert.equal(await counter.textContent(),'3 selected');
 await page.evaluate(()=>{window.actions.length=0;window.delay=0});await dragTo(0,1,false);await release();
 assert.deepEqual((await order()).slice(0,3),group);
 assert.equal(await page.evaluate(()=>window.actions.length),3);
 for(const fail of [1,2]){
  await page.evaluate(n=>{window.failAt=n;window.actions.length=0},fail);
  await dragTo(0,8,true);await release();assert.equal(await page.evaluate(()=>window.actions.length),fail);
  assert.deepEqual(await order(),await page.evaluate(()=>window.serverOrder()));
  assert.equal(await page.locator('[data-nya-order-save]').getAttribute('data-nya-order-save'),'failed');
  if(fail===2){await shot('multi-partial');assert.match(await page.locator('[data-nya-order-status]').textContent(),/部分|Partially/i)}
 }
 await mode.click();assert(!await counter.count());await native.click();assert.equal(await counter.textContent(),'0 selected');assert.equal(await page.locator('.bulk:visible').count(),5);await page.locator('.bulk:visible').first().click();assert.equal(await page.evaluate(()=>window.bulkCalls),1);await native.click();await mode.click();assert.equal(await counter.textContent(),'0 selected');
 await dot(0).click();
 await page.evaluate(()=>{window.changeUser('other');window.filterGrid(0)});await handle(0).waitFor({state:'detached'});assert(!await counter.count());
 await page.evaluate(()=>{window.changeUser('artist');window.filterGrid(0)});await mode.click();await handle(0).waitFor();
 assert.equal(await counter.textContent(),'0 selected');await dot(2).click();
 await page.evaluate(()=>{history.pushState({},'', '/creator/services');window.filterGrid(0)});await mode.waitFor({state:'detached'});assert(!await counter.count());
 assert.equal(await page.locator('html[data-nya-order-selecting]').count(),0);
 await page.evaluate(()=>{history.pushState({},'', '/creator/portfolio');window.filterGrid(0)});await mode.click();await handle(0).waitFor();
 assert.equal(await counter.textContent(),'0 selected');assert(await native.isDisabled());
 await page.evaluate(()=>{window.listCalls=0;document.querySelector('[data-nya-order-native]').onclick=()=>window.listCalls++});await page.locator('[data-nya-order-list]').click();assert.equal(await page.evaluate(()=>window.listCalls),1);
 await load();await page.setViewportSize({width:1024,height:860});
 await page.evaluate(()=>{window.lanes=true;window.filterGrid(0)});await mode.click();await handle(0).waitFor();
 await dot(0).click();await page.locator('[data-nya-order-card="piece-3"] .showcaseMedia').click();
 assert.equal(await counter.textContent(),'2 selected');
 assert.equal(await dot(0).evaluate(x=>getComputedStyle(x).borderRadius),'50%');
 assert.equal(await dot(0).locator('rect').evaluate(x=>getComputedStyle(x).display),'none');
 await press(1);await page.waitForTimeout(250);
 const laneBox=n=>handle(n).evaluate(el=>el.parentElement.getBoundingClientRect().toJSON());
 const a=await laneBox(0),b=await laneBox(2);assert.notEqual(a.height,b.height);
 const rects=[];
 for(const offset of [-7,-2,0,2,7,13,20,25,18,12,2,-2,25]){
  await page.mouse.move(a.right+offset,a.top+95);await page.waitForTimeout(40);
  rects.push(await seam());assert.deepEqual(rects.at(-1),rects[0]);assert.equal(rects[0][0],'1');
 }
 console.log('13 positions: stable 3-lane mixed heights',a.height,b.height,rects[0]);await shot('seam-three-columns');
 await page.mouse.move(b.left+25,b.top+80);await page.waitForTimeout(100);await release();
 assert.equal(await page.evaluate(()=>window.actions.length),0);
 await press(1);await page.waitForTimeout(250);
 await page.mouse.move(b.right-4,b.top+145);await page.waitForTimeout(90);assert.equal((await seam())[0],'2');
 await release();assert.deepEqual((await order()).slice(0,4),['piece-0','piece-2','piece-1','piece-3']);assert.equal(await counter.textContent(),'1 selected');
 assert.equal(await dot(1).getAttribute('aria-checked'),'true');assert.equal(await page.evaluate(()=>window.actions.length),1);
 await shot('single-success');await mode.click();await native.click();
 assert.notEqual(await dot(0).evaluate(x=>getComputedStyle(x).borderRadius),'50%');
 assert.notEqual(await dot(0).locator('rect').evaluate(x=>getComputedStyle(x).display),'none');
 await load();await page.setViewportSize({width:380,height:700});await mode.click();await handle(0).waitFor();
 console.log('multiselect passed');
 await shot('stats-narrow-order');await mode.click();
 await page.setViewportSize({width:1024,height:735});await page.evaluate(()=>window.holdSave=true);
 const normal=await position();await mode.click();await page.locator('[data-nya-order-handle]').first().waitFor();assert.deepEqual(await position(),normal);
 const begin=async()=>{
  await page.evaluate(()=>scrollTo(0,0));
  const grip=page.locator('[data-nya-order-handle="piece-0"]');
  await grip.hover();const b=await grip.boundingBox();await page.mouse.down();await page.mouse.move(b.x+b.width/2+7,b.y+b.height/2);await page.locator('[data-nya-order-ghost]').waitFor();
 };
 await begin();await page.mouse.move(365,657);await page.waitForTimeout(370);
 const slow=await page.evaluate(()=>scrollY);
 await page.mouse.move(365,732);await page.waitForTimeout(370);
 const fast=await page.evaluate(()=>scrollY)-slow;
 assert.ok(slow>0&&fast>slow*2,JSON.stringify({slow,fast}));
 await page.keyboard.press('Escape');await page.mouse.up();const stopped=await page.evaluate(()=>scrollY);
 await page.waitForTimeout(180);assert.equal(await page.evaluate(()=>scrollY),stopped);assert.deepEqual(await page.evaluate(()=>window.actions),[]);
 await begin();await page.mouse.move(360,723);await page.waitForTimeout(600);await page.mouse.move(360,541);await page.waitForTimeout(70);
 await shot("stats-drag-preview");await page.mouse.up();await page.waitForFunction(()=>window.actions.length>0);
 await page.locator('[data-nya-order-save="saving"]').waitFor();assert.deepEqual(await position(),normal);
 await page.evaluate(()=>window.finishSave());
 const calls=await page.evaluate(()=>window.actions.map(JSON.parse));assert.equal(calls.length,1);assert.equal(calls[0].showcaseID,'piece-0');assert.ok(calls[0].targetIndex>8);
 assert.equal(await page.locator('[data-nya-order-ghost]').count(),0);
 assert.match(await pill(0).getAttribute('aria-label'),/6,?000/);
 assert.deepEqual(unexpected,[]);
 console.log(JSON.stringify({slow,fast,stopped,calls,stats:'click-through, persistence, settings, filter, account, dark + narrow, no remote reads'}));
}finally{await browser.close()}
