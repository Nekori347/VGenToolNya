import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {chromium} from 'playwright';

const extension=path.resolve(process.argv[2]||'.output/chrome-mv3');
const temp=await fs.mkdtemp(path.join(os.tmpdir(),'vgen-filter-translation-'));
const profile='https://vgen.co/SyntheticArtist';
const creator='https://vgen.co/creator/commissions/services';
const visual=process.env.VGEN_VISUAL_DIR;
const source='Animated character sketch';
const fixture=(variant,dark)=>{
 const wrap=(inner)=>variant==='wrapped'?'<div class="neutral-layout">'+inner+'</div>':inner;
 const link='<a href="#gallery" id="category">'+source+'</a>';
 const label=variant==='wrapped'?'<span class="neutral-label">'+link+'</span>':link;
 const nativeMenu='<div class="filterMenu"><li class="filtersPrefix"><div class="chipContainer" translate="no">Rating</div></li>'+
   wrap('<ul class="filterMenuLinks"><li class="filterMenuLink">'+label+'</li><li class="filterMenuLink"><a href="#icons" translate="no">Icons</a></li><li class="filterMenuLink"><a href="#commission" translate="no">A long neighboring category label</a></li></ul>')+'</div>';
 return `<!doctype html><html lang="en" data-theme="${dark?'dark':'light'}"><meta charset="utf-8"><style>
 *{box-sizing:border-box}html{font:16px system-ui;background:#f5f3f7;color:#25222c}html[data-theme=dark]{background:#25222c;color:#f5f3f7}body{margin:16px}
 .scrollableContainer{max-width:780px}.filterMenu{display:flex;align-items:center;gap:8px;padding:4px 6px;border:1px solid #777;border-radius:8px;list-style:none}
 .filtersPrefix{display:flex;align-items:center;min-height:32px}.filterMenuLinks{min-width:0;display:flex;gap:6px;overflow-x:auto;list-style:none;margin:0;padding:0}
 .filterMenuLink{flex:none}.filterMenuLink a{background:#dedde7;border-radius:999px;color:inherit;display:inline-flex;align-items:center;height:32px;padding:0 12px;white-space:nowrap;text-decoration:none}
 [data-theme=dark] .filterMenuLink a{background:#454052}.filterMenuLink a:focus-visible{outline:1px solid #ad8afb}.neutral-layout{min-width:0}.neutral-label{display:contents}
 .immersive-translate-target-translation-block-wrapper{display:inline-block;margin-block:8px}
 #gallery,#icons,#commission{height:64px}
 </style><body><main class="ProfileScreen__Container-X"><section class="ServicesScreen__Container-X"><div class="scrollableContainer">
 ${wrap('<div class="FilterScrollTabs__Container-vg__sc-477693f9-0 ijJbaL">'+wrap('<div class="filterMenuContainer">'+wrap(nativeMenu)+'</div>')+'</div>')}
 </div><p id=calibration>This is a synthetic translation control sample. It always receives a simulated translation response.</p>
 <aside class="filterMenu"><ul class="filterMenuLinks"><li class="filterMenuLink"><a id="nearby" href="#nearby">Neighboring links are not a service category menu</a></li></ul></aside>
 <div id="gallery">Gallery</div><div id="icons">Icons</div><div id="commission">Commissions</div></section></main></body></html>`;
};
const ctx=await chromium.launchPersistentContext(path.join(temp,'profile'),{headless:true,
 executablePath:process.env.VGEN_TEST_CHROME||chromium.executablePath(),
 args:['--disable-extensions-except='+extension,'--load-extension='+extension,
 '--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND']});
try{
 await ctx.route(/^https?:/,route=>{
  const u=new URL(route.request().url()),base=u.origin+u.pathname;
  if((base===profile||base===creator)&&u.searchParams.has('fixture')){
   const mode=u.searchParams.get('fixture');
   return route.fulfill({contentType:'text/html;charset=utf-8',body:fixture(mode,mode==='wrapped')});
  }
  return route.abort();
 });
 const page=ctx.pages()[0];const results=[];
 const translator='font.immersive-translate-target-wrapper';
 const sourceMarker='data-nya-tag-bilingual', outputMarker='data-nya-tag-translation', trackMarker='data-nya-tag-track';
 async function snapshot(id='category'){
  return page.locator('#'+id).evaluate((a,{translator,sourceMarker,outputMarker,trackMarker})=>{
    const t=a.querySelector(translator), track=a.closest('.filterMenu');
    const box=n=>{const r=n?.getBoundingClientRect();return r?[r.left,r.top,r.right,r.bottom,r.height]:null};
    const text=[...a.childNodes].find(n=>n.nodeType===Node.TEXT_NODE&&n.data.trim());
    const r=text&&document.createRange();r?.selectNodeContents(text);
    const original=r?.getBoundingClientRect(),translation=t?.getBoundingClientRect();
    return {recognized:a.hasAttribute(sourceMarker),translated:!!t?.hasAttribute(outputMarker),track:track.hasAttribute(trackMarker),
      anchor:box(a),output:box(t),leadingBreak:t?.firstElementChild?.matches('br')?getComputedStyle(t.firstElementChild).display:null,native:!!text&&text.data.trim(),outLine:translation?.top??null,
      origBottom:original?.bottom??null,overflow:document.documentElement.scrollWidth-innerWidth,
      centerDelta:Math.abs((a.getBoundingClientRect().top+a.getBoundingClientRect().bottom-track.getBoundingClientRect().top-track.getBoundingClientRect().bottom)/2)};
   },{translator,sourceMarker,outputMarker,trackMarker});
 }
 async function capture(key){
   if(!visual)return;
   await fs.mkdir(visual,{recursive:true});await page.screenshot({path:path.join(visual,key+'.png')});
 }
 for(const test of [
  {base:profile,variant:'original',width:1120},
  {base:profile,variant:'wrapped',width:382},
  {base:creator,variant:'wrapped',width:1120},
 ]){
   await page.setViewportSize({width:test.width,height:530});
   await page.goto(test.base+'?fixture='+test.variant);
   await page.bringToFront();
   await page.waitForFunction(()=>[...document.querySelectorAll('style[data-nya]')].some(s=>s.textContent.includes('data-nya-tag-track')),{},{timeout:6000});
   // Program 1.35.4's successful dual-mode output was observed with a mocked
   // translator. Reproduce its native Text + paired FONT here without the vendor
   // runtime or network so this host-compatibility regression is deterministic.
   await page.evaluate(withSeparator=>{
    for(const id of ['category','nearby']){
     const out=document.createElement('font');out.className='notranslate immersive-translate-target-wrapper';
     out.setAttribute('translate','no');out.lang='zh-CN';
     const inner=document.createElement('font');inner.className='immersive-translate-target-inner';
     if(withSeparator){
      const paragraph=document.createElement('font');paragraph.className='immersive-translate-target-translation-block-wrapper';
      out.append(document.createElement('br'),paragraph);paragraph.append(inner);
     }else out.append(inner);
     inner.textContent='\u6d4b\u8bd5\u8bd1\u6587\uff1a\u52a8\u753b\u89d2\u8272\u8349\u56fe';
     document.getElementById(id).append(out);
    }
   },test.variant==='wrapped');
   if(test.variant==='original'||process.env.VGEN_EXPECT_WRAP_FIX!=='0')await page.locator('#category[data-nya-tag-bilingual]').waitFor({timeout:3000});
   else await page.waitForTimeout(250);
   const both=await snapshot(),nearby=await snapshot('nearby');
   const prefix=test.base===profile?'public':'creator';
   const label=prefix+'-'+test.variant+'-'+test.width;
   await capture(label+'-dual');
   assert.equal(nearby.recognized,false,'unrelated same-shape navigation remains native');
   if(test.variant==='wrapped')assert.notEqual(nearby.leadingBreak,'none');
   assert.equal(both.native,source);
   const recognized=both.recognized&&both.translated&&both.track&&both.outLine>=both.origBottom-1&&both.centerDelta<=5&&both.overflow===0&&both.output[4]<=20&&(!both.leadingBreak||both.leadingBreak==='none');
   results.push({case:label,recognized,...both});
   if(test.variant==='original'||process.env.VGEN_EXPECT_WRAP_FIX!=='0')assert.ok(recognized,`${label}: ${JSON.stringify(both)}`);
   else assert.equal(both.recognized,false,'Beta 2 should show the compatibility gap');
   if(test.width<400){
    const list=page.locator('.scrollableContainer .filterMenuLinks');
    const rect=await list.boundingBox();
    await page.mouse.move(rect.x+rect.width/2,rect.y+rect.height/2);
    await page.mouse.wheel(220,0);
    await page.waitForFunction(()=>document.querySelector('.scrollableContainer .filterMenuLinks').scrollLeft>50);
    await capture(label+'-scrolled');
    await list.evaluate(e=>{e.scrollLeft=0});
   }
   await page.locator('#category').focus();await page.keyboard.press('Enter');assert.equal(new URL(page.url()).hash,'#gallery');
   if(test.variant!=='wrapped'||process.env.VGEN_EXPECT_WRAP_FIX==='0')continue;
   // Replace the host link (same native ID and href); qualify the actual translated
   // node on its new owner rather than hanging onto the detached old category.
   await page.locator('#category').evaluate(a=>{
    const updated=a.cloneNode(true);updated.removeAttribute('data-nya-tag-bilingual');
    updated.querySelectorAll('[data-nya-tag-translation]').forEach(n=>n.removeAttribute('data-nya-tag-translation'));
    a.replaceWith(updated);
   });
   await page.locator('#category[data-nya-tag-bilingual]').waitFor();
   assert.ok((await snapshot()).recognized);
   // Translation-only also keeps the native one-line flow; this layout needs
   // a real, still-visible original line.
   await page.locator('#category').evaluate(a=>[...a.childNodes].filter(n=>n.nodeType===Node.TEXT_NODE).forEach(n=>n.remove()));
   await page.waitForFunction(()=>!document.querySelector('#category').hasAttribute('data-nya-tag-bilingual'));
   const onlyTranslation=await snapshot();
   assert.equal(onlyTranslation.track,false);
   assert.equal(onlyTranslation.anchor[4],32);
   await page.locator('#category').evaluate((a,source)=>a.prepend(document.createTextNode(source)),source);
   await page.locator('#category[data-nya-tag-bilingual]').waitFor();
   // Source only must restore the native one-line height and remove the track lease.
   await page.locator('#category').evaluate((a,translator)=>a.querySelectorAll(translator).forEach(n=>n.remove()),translator);
   await page.waitForFunction(()=>!document.querySelector('#category').hasAttribute('data-nya-tag-bilingual'));
   const reverted=await snapshot();
   assert.equal(reverted.track,false);
   assert.equal(reverted.anchor[4],32);
   await capture(label+'-source-only');
 }
 console.log(JSON.stringify({result:'PASS',translatorFixture:'Immersive Translate 1.35.4 output shape',syntheticOnly:true,results},null,2));
}finally{await ctx.close();await fs.rm(temp,{recursive:true,force:true,maxRetries:3,retryDelay:100})}
