// Production extension + a local ReviewScreen DOM contract. No real account or translator.
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import path from 'node:path';
import {build} from 'esbuild';
const ext=path.resolve('.output/chrome-mv3');
const browser=await chromium.launchPersistentContext('',{executablePath:process.env.VGEN_TEST_CHROME,headless:true,viewport:{width:780,height:755},args:['--load-extension='+ext,'--disable-extensions-except='+ext,'--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND']});
const card=(incoming)=>'<section class="vg__sc-95584d9d-1"><div class="finishedReviewBlock privateNote '+(incoming?'reversed':'')+'"><div class="reviewWithResponseBlock"><div class="reviewBlock"><span class="information">Private note</span><pre class="privateNoteText">Sample text for an isolated review.</pre></div></div><div class="avatarSpacing"></div></div></section>';
const html=`<!doctype html><html><meta charset="utf-8"><style>body{font:16px sans-serif;padding:8px}body.dark{background:#25262a;color:white}.reviewBlock{display:flex;flex-direction:column;max-width:520px}.privateNoteText{border:1px solid #999;border-radius:12px;padding:14px;white-space:pre-wrap;font:inherit;line-height:1.5;overflow-wrap:anywhere}.immersive-translate-target-wrapper{display:block;color:#658a87}</style><header class="Navbar__Container"></header><main class="CommissionModal__Container"><div class="vg__sc-95584d9d-0">${card(true)}${card(false)}</div><aside class="commissionSideColumn"><textarea>Other editable note</textarea><pre class="privateNoteText">Not a review</pre></aside></main><script>
window.user='actor';window.attach=()=>{for(const el of document.querySelectorAll('header,main,pre'))el.__reactProps$test={children:el.textContent,store:{getState:()=>({session:{userID:window.user}})}}};attach();
</script></html>`;
const errors=[];
try{
 await browser.route(/^https?:/,r=>r.request().url().startsWith('https://vgen.co/fixture-')?r.fulfill({contentType:'text/html',body:html}):r.abort());
 const opts=await browser.newPage();opts.setDefaultTimeout(4000);
 await opts.goto('chrome-extension://bcnlejchifdbkmmbfgehcdoibdcmbnni/options.html#translation/regions/private');await opts.locator('[data-settings-shell]').waitFor();
 const page=await browser.newPage();page.setDefaultTimeout(3800);
 page.on('pageerror',e=>errors.push(e.message));
 const delay=()=>page.waitForTimeout(340);
 const button=page.locator('[data-nya-order-translate]'),projection=page.locator('[data-nya-order-projection]');
 const region=opts.locator('[data-nya-translation-region="private"]');
 const mode=async m=>{await region.locator('[data-mode="'+m+'"]').click();await delay()};
 for(const actor of ['artist','client']){
  await page.goto('https://vgen.co/fixture-'+actor);await button.waitFor();
  assert.equal(await button.count(),1);assert.equal(await page.locator('.reversed [data-nya-order-translate]').count(),1);
  await button.click();await page.locator('[data-nya-order-status]').waitFor();assert.equal(await projection.count(),0);
  await page.evaluate(()=>{const el=document.createElement('span');el.className='immersive-translate-target-wrapper';el.textContent='Page translator fixture';document.body.append(el)});
  await delay();assert.equal(await projection.count(),0);await button.click();await projection.waitFor();
  await projection.evaluate(el=>el.insertAdjacentHTML('beforeend','<span class="immersive-translate-target-wrapper">模拟译文</span>'));await delay();
  assert.equal(await page.locator('.reversed .privateNoteText:visible').count(),1);
  const width=actor==='artist'?780:320;
  await page.setViewportSize({width,height:660});await page.evaluate(d=>document.body.classList.toggle('dark',d),actor==='client');await delay();
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await page.locator('.reversed').screenshot({path:'.cache/feedback/note-'+actor+'.png'});
  await page.locator('.reversed pre').evaluate(el=>el.insertAdjacentHTML('beforeend','<span class="immersive-translate-target-wrapper">Already translated</span>'));await delay();
  assert.equal(await projection.count(),0);assert(await button.isDisabled());
  await page.evaluate(()=>{document.querySelector('.reversed pre').outerHTML='<pre class="privateNoteText">A second note.</pre>';attach()});await delay();assert(await button.isEnabled());assert.equal(await button.count(),1);
  await mode('off');assert.equal(await button.count(),0);await mode('immersive');await button.waitFor();
  await page.evaluate(()=>{document.querySelector('.reversed').classList.remove('reversed')});await delay();assert.equal(await button.count(),0);
  await page.evaluate(()=>{window.user='';document.querySelector('.privateNote').classList.add('reversed')});await delay();assert.equal(await button.count(),0);
  console.log(actor,'manual, layout, duplicate, remount, off/on, own, signed out PASS');
 }
 // Inject the real AI renderer with a local stub, never a real service or key.
 const js=(await build({stdin:{resolveDir:process.cwd(),contents:`import {createAiTranslationSurfaces} from './src/ai-translation-surfaces';window.start=createAiTranslationSurfaces;`},bundle:true,write:false,format:'iife'})).outputFiles[0].text;
 await mode('off');await page.goto('https://vgen.co/fixture-ai');await page.addScriptTag({content:js});
 await page.evaluate(()=>{window.calls=[];window.config={translate:{private:'ai'},ready:false,autoTranslateSurfaces:{private:false},targetLanguage:'zh-CN'};window.app=start({account:()=>window.user,config:()=>config,translate:async x=>{if(x.cacheOnly)return null;calls.push([x.surface,x.region,x.automatic]);return 'Fixture translation'}});app.sync()});
 const ai=page.locator('[data-nya-ai-translation="private"]');
 await delay();assert.equal(await ai.count(),0);
 await page.evaluate(()=>{config.ready=true;app.sync()});await ai.waitFor();assert.equal(await ai.count(),1);assert.deepEqual(await page.evaluate(()=>calls),[]);
 await ai.click({position:{x:18,y:10}});await delay();assert.deepEqual(await page.evaluate(()=>calls),[['private','private-note',false]]);
 await page.evaluate(()=>{config.autoTranslateSurfaces.private=true;document.querySelector('.reversed pre').textContent='Another sample.';app.sync()});await delay();
 assert.deepEqual(await page.evaluate(()=>calls),[['private','private-note',false],['private','private-note',true]]);
 await page.evaluate(()=>{user='';app.sync()});await delay();assert.equal(await ai.count(),0);assert.deepEqual(errors,[]);console.log('AI renderer synthetic guarded manual, automatic, account reset PASS');
}finally{await browser.close()}
