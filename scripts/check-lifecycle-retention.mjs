// Test-only diagnostics: only numeric counts cross the browser boundary; never ship them.
import fs from 'node:fs';import path from 'node:path';import os from 'node:os';import assert from 'node:assert/strict';import {execFileSync} from 'node:child_process';import {build} from 'esbuild';import {chromium} from 'playwright';
const root=process.cwd(),ref=process.argv[2]||'candidate',source=p=>ref==='stable'?execFileSync('git',['show','d2474622f0ac44696eeb711e26ab52b632397dc0:'+p],{encoding:'utf8'}):fs.readFileSync(p,'utf8');
const instrumentation = [
'postMessage; window.probe = {localize,disposeLocale, count(){return {attrs:attributes.size,empty:[...attributes.values()].filter(m=>!m.size).length,emoji:emojiRoots.size,styles:shadowStyles.size,instances:instances.size, texts:texts.size,leases:notificationLeases.size}},',
'editor(ed){adoptEditor(ed,{id:"showcase-description",roots:".descriptionEditor",source:"Nekori QA",slots:[]})},',
'multiple(){const e=document.createElement("input");e.setAttribute("placeholder","Search");e.setAttribute("title","Search");document.body.append(e);const i={root:e,adapter:{id:"emoji-picker",roots:".never",slots:[]},nodes:new Set(),attributes:new Set()};const slot={selector:":scope",messageId:"emoji.search",expected:"Search",layout:"plain",attributes:["placeholder","title"]};attributeSlot(e,i,slot);const initial=attributes.get(e)?.size;releaseAttribute(e,"title");const surviving=attributes.get(e)?.size,sibling=e.getAttribute("placeholder");e.setAttribute("placeholder","Visitor edit");releaseAttribute(e,"placeholder");const r={initial,surviving,sibling,empty:attributes.has(e),restoredTitle:e.title,preservedLiveValue:e.placeholder};e.remove();return r;}}'
].join('\n');
const bundled = ref==='native'?null:(await build({stdin:{contents:source('src/localize.ts')+'\n'+instrumentation,resolveDir:path.join(root,'src'),sourcefile:'localize.ts',loader:'ts'},bundle:true,format:'iife',write:false,platform:'browser',define:{__BUILD_INFO__:'{}'}})).outputFiles[0].text;
const options={headless:true,...(process.env.CHROMIUM_EXE?{executablePath:process.env.CHROMIUM_EXE}:{})};
const b=await chromium.launch(options);
try{
 const page=await b.newPage(),session=await page.context().newCDPSession(page);await page.route('**/*',route=>route.fulfill({contentType:'text/html',body:'<!doctype html><html><head></head><body><main></main></body></html>'})); await page.goto('http://localhost/lifecycle');
 if(bundled){await page.addScriptTag({content:bundled});await page.evaluate(()=>probe.localize('localized'));}
 const settle=()=>page.evaluate(()=>new Promise(r=>setTimeout(r,28)));
 const action=kind=>page.evaluate(kind=>{const m=document.querySelector('main'),host=document.createElement(kind==='editor'?'div':'em-emoji-picker'),r=host.attachShadow({mode:'open'});if(kind==='full')r.innerHTML='<section id="root" data-emoji-set="native"><label class="search"><input placeholder="Search"></label></section>';if(kind==='editor')r.innerHTML='<section class="descriptionEditor"><span class="labelContainer">Description</span></section>';m.append(host);if(kind==='editor'&&window.probe)probe.editor(r.firstElementChild);},kind);
 const metric=async kind=>{await session.send('HeapProfiler.collectGarbage');const counts=await session.send('Memory.getDOMCounters'),heap=await session.send('Runtime.getHeapUsage');return {kind,...counts,heap:heap.usedSize,refs:await page.evaluate(()=>window.probe?.count()??null)}};
 const rows=[await metric('base')];let functional;
 if(bundled){
 await action('full');await settle();functional={};for(const mode of ['localized','original','bilingual','localized']){await page.evaluate(m=>probe.localize(m),mode);await settle();if(mode==="bilingual")functional.bilingualHint=await page.evaluate(()=>document.querySelector("em-emoji-picker").shadowRoot.querySelector("[data-nya-placeholder]")?.textContent??"");functional[mode]=await page.evaluate(()=>document.querySelector('em-emoji-picker').shadowRoot.querySelector('input').placeholder);}
 await page.evaluate(()=>document.querySelector('main').replaceChildren());await settle();
 }
 for(const kind of ['empty','full','editor']){for(let block=0;block<3;block++){for(let i=0;i<4;i++){await action(kind);await settle();await page.evaluate(()=>document.querySelector('main').replaceChildren());await settle();}rows.push(await metric(kind+':'+((block+1)*4)));}}
 const multi=bundled?await page.evaluate(()=>probe.multiple()):null;
 if(bundled){await page.evaluate(()=>probe.disposeLocale());await settle();await page.evaluate(()=>probe.localize('localized'));await action('full');await settle();functional.restarted=await page.evaluate(()=>document.querySelector('em-emoji-picker').shadowRoot.querySelector('input').placeholder);await page.evaluate(()=>{document.querySelector('main').replaceChildren();probe.disposeLocale()});await settle();rows.push(await metric('teardown'))}
 const result={ref,scope:'Instrumented source, isolated Chromium fixture; not live VGen, no authentication or remote traffic',functional,multi,rows};
 fs.writeFileSync(path.join(root,'evidence','lifecycle-'+ref+'.json'),JSON.stringify(result,null,2));console.log(JSON.stringify(result));if(bundled){assert.notEqual(functional.localized,'Search');assert.equal(functional.original,'Search');assert.equal(functional.bilingual,'Search');assert.equal(functional.bilingualHint,functional.localized);assert.equal(functional.restarted,functional.localized);assert.deepEqual([multi.initial,multi.surviving,multi.empty,multi.restoredTitle,multi.preservedLiveValue],[2,1,false,'Search','Visitor edit']);for(const r of rows.filter(r=>r.kind!=='base'))assert.deepEqual([r.refs.attrs,r.refs.emoji,r.refs.styles],[0,0,0],r.kind);}
}finally{await b.close()}

