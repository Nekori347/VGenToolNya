const fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict');
const {build} = require('esbuild'), {chromium} = require('playwright');
const lane = path.resolve(__dirname, '../..');
const source = path.resolve(process.env.STAGE2_SOURCE || lane);
const nodePaths = process.env.STAGE2_REACT_MODULES ? [path.resolve(process.env.STAGE2_REACT_MODULES)] : [];
const code = `
import React from 'react';
import {createRoot} from 'react-dom/client';
import {flushSync} from 'react-dom';
import {localize,disposeLocale} from './localize';
import {installLocaleSourceReader} from './locale/native-source';
installLocaleSourceReader();
const h = React.createElement, raf = window.requestAnimationFrame.bind(window), timer = window.setTimeout.bind(window);
let frameRequests = 0, timerRequests = 0;
window.requestAnimationFrame = callback => {frameRequests++;return raf(callback)};
window.setTimeout = (callback,delay,...args) => {timerRequests++;return timer(callback,delay,...args)};
const browserFrames = async count => {while(count--)await new Promise(resolve=>raf(resolve))};
const pause = ms => new Promise(resolve=>timer(resolve,ms));
let state = {notifications:{activeCategory:'All',hasUnread:true,notifications:[]}};
const subscriptions = new Set(), events = [];
const store = {getState:()=>state,subscribe:fn=>{subscriptions.add(fn);return()=>subscriptions.delete(fn)}};
const publish = (next,other=false) => {
 state = other ? {...state,other:1} : {...state,notifications:{...state.notifications,notifications:next}};
 for(const fn of [...subscriptions])fn();
};
const revisions = ['fixed','custom','fixedAgain','customAgain'];
const model = (id,name) => ({
 activityCode:147,notificationID:id,created:'2026-12-28T00:00:00Z',
 users:[{userID:'A',displayName:'fixture artist'}],
 ...(name?{service:{serviceName:name,serviceID:'service-1'}}:{})
});
const values = Object.fromEntries(revisions.map(r=>[r,model('target',r.startsWith('custom')?'[Deleted Service]':null)]));
const control = model('control','Untouched service'), sameService = '[Deleted Service]';
function NativeCard({notification,controlCard=false}){
 const label = controlCard ? 'Untouched service' : sameService;
 return h('article',{id:controlCard?'control':'target',className:'Notification__Container-fixture'},
  h('div',{className:'textSection'},
   h('p',{className:'notificationTitle'},h(React.Fragment,null,h('span',{className:'bolded'},label),
    ' just opened up for commissions – send a request to fixture artist while you can!'),false),
   h('p',{className:'notificationDate notificationSubtitle'},'Dec 28')));
}
function Provider({store,children}){return children}
const root = createRoot(document.querySelector('main'));
const render = (revision,removed=false) => flushSync(()=>root.render(h(Provider,{store},
 removed ? null : [h(NativeCard,{key:'a',notification:values[revision]}),h(NativeCard,{key:'b',notification:control,controlCard:true})])));
let title, leaf, trustedPointer=false;
document.addEventListener('pointerover',event=>{if(event.target instanceof Element&&event.target.closest('#target'))trustedPointer=event.isTrusted});
document.addEventListener('nya-notice-locale-changed',e=>events.push(e.target.id));
const snapshot = () => {
 const el = document.querySelector('#target .notificationTitle'), c = el?.cloneNode(true), control = document.querySelector('#control .notificationTitle');
 for(const node of c?.querySelectorAll('[data-nya-i18n]')??[])node.remove();
 return {same:el===title,leaf:leaf?.isConnected,base:c?.textContent??null,
  hint:[...(el?.querySelectorAll('small[data-nya-i18n]')??[])].map(n=>n.textContent).join(' '),
  control:control?.textContent??null,subscriptions:subscriptions.size,events:[...events],
  frameRequests,timerRequests,trustedPointer,visibility:document.visibilityState};
};
const commit = revision => {
 const observer = new MutationObserver(()=>{});
 observer.observe(document.querySelector('#target'),{subtree:true,attributes:true,childList:true,characterData:true});
 render(revision);
 const records = observer.takeRecords().length;observer.disconnect();return records;
};
window.probe = {
 start(mode){publish([values.fixed,control]);render('fixed');localize(mode);
  title=document.querySelector('#target .notificationTitle');leaf=title.firstChild.firstChild},
 setMode:localize,snapshot,
 publish(revision){publish([values[revision],control])},
 toggleUnrelated(){publish(null,true)},
 append(){publish([...state.notifications.notifications,model('not-mounted','Other service')])},
 commit, browserFrames,pause,
 unmount(){render('fixed',true)},dispose:disposeLocale,
 background(state){Object.defineProperty(document,'visibilityState',{configurable:true,get:()=>state});document.dispatchEvent(new Event('visibilitychange'))}
};
`;
const deleted = '[已删除的服务]', literal = '[Deleted Service]';
const switched = (mode,s) => mode==='localized'?s.base?.includes(literal)&&!s.base.includes(deleted):mode==='bilingual'?s.base?.includes(literal)&&!s.hint.includes(deleted):s.base?.includes(literal)&&!s.hint;
const fixed = (mode,s) => mode==='localized'?s.base?.includes(deleted):mode==='bilingual'?s.base?.includes(literal)&&s.hint.includes(deleted):s.base?.includes(literal)&&!s.hint;
async function run(){
 const js = (await build({stdin:{contents:code,resolveDir:path.join(source,'src'),loader:'ts'},nodePaths,bundle:true,write:false,format:'iife',platform:'browser',define:{'process.env.NODE_ENV':'"production"','import.meta.env.DEV':'false'}})).outputFiles[0].text;
 const browser = await chromium.launch({headless:true,executablePath:process.env.VGEN_TEST_CHROME||process.env.STAGE2_CHROMIUM_EXECUTABLE});
 try{
  const context = await browser.newContext();
  let invalidRequests=0;
  await context.route('**/*',r=>r.request().url()==='https://vgen.co/fixture'?r.fulfill({contentType:'text/html',body:'<!doctype html><main></main>'}):(invalidRequests++,r.abort()));
  await context.routeWebSocket('**/*',w=>w.close());
  const result = {source,scope:'Isolated Chromium with real React committed tree; synthetic Redux rows of published VGen notification shape, no live site or account.',rows:{},invalidRequests,errors:[]};
  for(const mode of ['localized','bilingual','original']){
   const page=await context.newPage();page.on('pageerror',e=>result.errors.push(e.message));
   await page.goto('https://vgen.co/fixture');await page.addScriptTag({content:js});
   await page.evaluate(mode=>probe.start(mode),mode);await page.evaluate(()=>probe.pause(75));
   const snap=()=>page.evaluate(()=>probe.snapshot());
   const before=await snap();
   await page.evaluate(()=>probe.toggleUnrelated());await page.evaluate(()=>probe.pause(90));
   const idle=await snap();
   await page.evaluate(()=>probe.append());await page.evaluate(()=>probe.pause(90));const appended=await snap();
   await page.evaluate(()=>probe.publish('custom'));await page.evaluate(()=>probe.browserFrames(10));
   const beforeCommit=await snap();
   const nativeMutations=await page.evaluate(()=>probe.commit('custom'));
   await page.evaluate(()=>probe.pause(360));const after=await snap();
   await page.evaluate(()=>probe.publish('fixedAgain'));await page.evaluate(()=>probe.browserFrames(3));
   await page.evaluate(()=>probe.publish('customAgain'));await page.evaluate(()=>probe.browserFrames(4));
   const obsoleteMutations=await page.evaluate(()=>probe.commit('fixedAgain'));
   await page.evaluate(()=>probe.pause(125));const obsolete=await snap();
   const latestMutations=await page.evaluate(()=>probe.commit('customAgain'));
   await page.evaluate(()=>probe.pause(350));const latest=await snap();
   await page.evaluate(()=>{probe.publish('fixed');probe.unmount()});
   await page.evaluate(()=>probe.pause(100));const unmounted=await snap();
   result.rows[mode]={before,idle,appended,beforeCommit,nativeMutations,after,obsoleteMutations,obsolete,latestMutations,latest,unmounted};
   await page.close();
  }
  const long=await context.newPage();long.on('pageerror',e=>result.errors.push(e.message));
  await long.goto('https://vgen.co/fixture');await long.addScriptTag({content:js});
  const read=()=>long.evaluate(()=>probe.snapshot());
  await long.evaluate(()=>probe.start('localized'));await long.evaluate(()=>probe.pause(75));
  const initial=await read();
  const fastMutations=await long.evaluate(()=>{probe.publish('custom');return probe.commit('custom')});
  await long.evaluate(()=>probe.pause(100));const fast=await read();
  await long.evaluate(()=>{probe.publish('fixedAgain');probe.commit('fixedAgain')});await long.evaluate(()=>probe.pause(80));
  const reset=await read();
  await long.evaluate(()=>probe.publish('customAgain'));
  await long.evaluate(()=>probe.pause(850));const expired=await read();
  const expiredMutations=await long.evaluate(()=>probe.commit('customAgain'));
  await long.evaluate(()=>probe.pause(120));const afterExpiry=await read();
  await long.locator('#target').hover();await long.evaluate(()=>probe.pause(70));const interacted=await read();
  if(process.env.STAGE2_SCREENSHOTS==='1'&&process.env.STAGE2_REVIEW_OUT)
   await long.screenshot({path:path.join(path.dirname(process.env.STAGE2_REVIEW_OUT),'notice-delayed-recovered.png')});
  const cdp=await context.newCDPSession(long),front=await context.newPage();
  await front.goto('https://vgen.co/fixture');await front.bringToFront();
  const realVisibility=await long.evaluate(()=>document.visibilityState);
  const beforeFreeze=await read();await long.evaluate(()=>{probe.publish('fixed');setTimeout(()=>{window.freezeTicks=(window.freezeTicks||0)+1},160)});
  await cdp.send('Page.setWebLifecycleState',{state:'frozen'});
  await new Promise(resolve=>setTimeout(resolve,230));await cdp.send('Page.setWebLifecycleState',{state:'active'});
  await long.bringToFront();
  const freezeMutations=await long.evaluate(()=>probe.commit('fixed'));
  await long.evaluate(()=>probe.pause(350));const afterFreeze=await read();
  const freezeTicks=await long.evaluate(()=>window.freezeTicks||0);
  await front.close();await long.close();
  const longProof={initial,fastMutations,fast,reset,expired,expiredMutations,afterExpiry,interacted,
   realVisibility,beforeFreeze,freezeMutations,afterFreeze,freezeTicks};
  const page=await context.newPage();await page.goto('https://vgen.co/fixture');await page.addScriptTag({content:js});
  await page.evaluate(()=>probe.start('localized'));await page.evaluate(()=>probe.pause(75));
  const hidden=await page.evaluate(()=>{probe.background('hidden');probe.publish('custom');return probe.snapshot()});
  await page.evaluate(()=>probe.pause(800));
  const commitHidden=await page.evaluate(()=>probe.commit('custom'));
  await page.evaluate(()=>{probe.background('visible')});await page.evaluate(()=>probe.pause(140));
  const resumed=await page.evaluate(()=>probe.snapshot());
  await page.evaluate(()=>{probe.publish('fixed');probe.dispose()});await page.evaluate(()=>probe.pause(75));
  const disposed=await page.evaluate(()=>probe.snapshot());
  const proof={...result,long:longProof,background:{driver:'visibilitychange with controlled document visibility state',hidden,commitHidden,resumed,disposed},invalidRequests};
  if(process.env.STAGE2_REVIEW_OUT)fs.writeFileSync(process.env.STAGE2_REVIEW_OUT,JSON.stringify(proof,null,2)+'\n');
  const checks=[];
  assert.deepEqual(result.errors,[]);assert.equal(invalidRequests,0);
  for(const [mode,{before,idle,appended,nativeMutations,after,obsolete,obsoleteMutations,latest,latestMutations,unmounted}] of Object.entries(proof.rows)){
   checks.push([mode,'verified starting caption',fixed(mode,before)]);
   checks.push([mode,'idle and unrelated writes do not schedule a locale pass',idle.frameRequests===before.frameRequests&&idle.timerRequests===before.timerRequests&&idle.events.length===0]);
   checks.push([mode,'append-only notifications do not reprocess unchanged cards',appended.frameRequests===idle.frameRequests&&appended.timerRequests===idle.timerRequests&&appended.events.length===0]);
   checks.push([mode,'late same-node commit has no native mutation and protects literal',nativeMutations===0&&after.same&&after.leaf&&switched(mode,after)]);
   checks.push([mode,'superseded React commit cannot restore stale placeholder',obsoleteMutations===0&&switched(mode,obsolete)]);
   checks.push([mode,'latest commit can resume localized or bilingual fixed clause',latestMutations===0&&switched(mode,latest)&&(mode==='localized'?latest.base?.includes('刚开放委托'):mode==='bilingual'?latest.hint.includes('刚开放委托'):true)]);
   checks.push([mode,'unrelated control never invalidated after mount',latest.control===before.control&&latest.events.every(id=>id==='target')]);
   checks.push([mode,'teardown unsubscribes and releases detached nodes',unmounted.subscriptions===0&&!unmounted.leaf]);
  }
  checks.push(['background','visibility recovery revalidates before stale text survives',commitHidden===0&&switched('localized',resumed)&&resumed.base?.includes('刚开放委托')]);
  checks.push(['dispose','unsubscribe and cancel pending callbacks while root stays connected',disposed.subscriptions===0]);
  checks.push(['fast','zero native mutation and only one revalidation, no raw fallback',proof.long.fastMutations===0&&switched('localized',proof.long.fast)&&proof.long.fast.base.includes('刚开放委托')&&proof.long.fast.events.length===1]);
  checks.push(['bounded','held React commit safely falls back to original',fixed('localized',proof.long.reset)&&proof.long.expired.base?.includes('while you can!')&&proof.long.expired.hint==='']);
  checks.push(['bounded','commit after budget does not revive the old placeholder or continue scanning',proof.long.expiredMutations===0&&proof.long.afterExpiry.same&&proof.long.afterExpiry.base===proof.long.expired.base&&proof.long.afterExpiry.frameRequests===proof.long.expired.frameRequests&&proof.long.afterExpiry.timerRequests===proof.long.expired.timerRequests]);
  checks.push(['bounded','pointer entry resolves exact late committed model on demand',proof.long.interacted.trustedPointer&&proof.long.interacted.base?.includes('刚开放委托')&&switched('localized',proof.long.interacted)]);
  checks.push(['chromium-lifecycle','actual CDP freeze then resume can deliver pending same-DOM revision',proof.long.freezeMutations===0&&proof.long.freezeTicks===1&&fixed('localized',proof.long.afterFreeze)]);
  const failed=checks.filter(([, , pass])=>!pass);console.log(JSON.stringify({checks:checks.length,passed:checks.length-failed.length,failed,late:proof.rows.localized.after,background:proof.background.driver}));
  assert.deepEqual(failed,[]);
 }finally{await browser.close()}
}
run().catch(error=>{console.error(error);process.exitCode=1});

