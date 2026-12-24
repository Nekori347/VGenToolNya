// Isolated MV3 smoke test of CreatorSidebar. No external routes or real clipboard.
import {chromium} from 'playwright';
import path from 'node:path';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
// Mock clipboard BEFORE the extension runs, in its own isolated JS world.
const ext=path.resolve('.cache/profile-copy-fixture');
await fs.cp(path.resolve('.output/chrome-mv3'),ext,{recursive:true});
const mf=path.join(ext,'manifest.json'),manifest=JSON.parse(await fs.readFile(mf,'utf8'));
const target=manifest.content_scripts.find(e=>e.js.includes('content-scripts/content.js'));
assert(target && (!target.world || target.world==='ISOLATED'));
target.js.unshift('mock-copy.js');
await fs.writeFile(path.join(ext,'mock-copy.js'),`Object.defineProperty(navigator,'clipboard',{value:{writeText:async s=>{
 if(document.body.dataset.fail)throw Error();
 document.dispatchEvent(new CustomEvent('test-portfolio',{detail:s}));
}}});`);
await fs.writeFile(mf,JSON.stringify(manifest));
const browser=await chromium.launchPersistentContext('',{executablePath:process.env.VGEN_TEST_CHROME,headless:true,viewport:{width:1200,height:520},args:['--load-extension='+ext,'--disable-extensions-except='+ext,'--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND']});
const url='https://vgen.co/creator/overview';
const html=`<!doctype html><html><meta charset="utf-8"><style>
body{font-family:serif;--theme-WHITE:white;--theme-BLACK:#101210;--theme-BLACK-LIGHTEST-0:#f0f1f2;--theme-BLACK-LIGHTEST-1:#e4e5e6;margin:0}
body.dark{--theme-WHITE:#343339;--theme-BLACK:#fff;--theme-BLACK-LIGHTEST-0:#353437;--theme-BLACK-LIGHTEST-1:#515054;background:#1d1c20}
aside{display:grid;padding:54px 22px 22px;width:max-content}
.upper{width:15.75rem}.buttons{display:flex;align-items:center;justify-content:space-between;width:100%}
.left{width:15rem;flex-shrink:1;flex-basis:15rem;margin-right:.5rem;text-decoration:none}
.profileLinkButton{font:bold 14px/1.1 sans-serif;display:flex;align-items:center;justify-content:center;height:2.25rem;width:100%;border-radius:2rem;background:#2f3440;color:#fff;gap:5px}
.dark .profileLinkButton{background:#eee9fa;color:#141113}.buttonLink:hover .profileLinkButton{background:#9da8d3}.buttonLink:active .profileLinkButton{background:#8a99c5}
.spacer{width:1rem}.right{flex-shrink:0;height:2.25rem;width:2.25rem;padding:0;border:0;display:grid;place-items:center;background:var(--theme-BLACK-LIGHTEST-0);color:var(--theme-BLACK);border-radius:2rem}.right:hover{background:var(--theme-BLACK-LIGHTEST-1)}
</style>
<aside class="vg__sc-2e1ee798-0"><div class="upper"><div class="buttons"><a class="left buttonLink" href="/Example_Name" target="_blank"><span class="profileLinkButton"><span class="spacer"></span><span class="text">Go to my profile</span><span>↗</span></span></a><button class="right" onclick="navigator.clipboard.writeText(this.parentElement.querySelector('.left').href)"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/></svg></button></div></div></aside>
<script>window.results=[];document.addEventListener("test-portfolio",e=>results.push(e.detail));Object.defineProperty(navigator,'clipboard',{value:{writeText:async s=>{if(window.fail)throw Error();results.push(s)}}});</script></html>`;
try{
 await browser.route(/^https?:/,r=>r.request().url()===url?r.fulfill({contentType:'text/html',body:html}):r.abort());
 const opts=await browser.newPage(),page=await browser.newPage();page.setDefaultTimeout(4200);
 await opts.goto('chrome-extension://bcnlejchifdbkmmbfgehcdoibdcmbnni/options.html#orders/scope');await opts.locator('[data-settings-shell]').waitFor();
 const prefs=async patch=>{await opts.evaluate(async patch=>{const result=await chrome.runtime.sendMessage({type:'save-patch',config:patch,...('userInfoCopy' in patch?{featureChoice:'userInfoCopy'}:{})});if(!result?.ok)throw Error('settings')},patch);await page.waitForTimeout(420)};
 await prefs({userInfoCopy:true,displayMode:'localized',activeLocalePack:'builtin.zh-CN'});
 page.on('pageerror',e=>console.log('PAGE',String(e)));page.on('console',x=>x.type()==='error'&&console.log('CONSOLE',x.text()));await page.goto(url);
 const open=page.locator('[data-nya-portfolio-open]'),native=page.locator('button.right'),extra=page.locator('[data-nya-portfolio-copy]'),screen=page.locator('aside');
 await extra.waitFor().catch(async e=>{console.log(await page.locator('.buttons').innerHTML());throw e});await page.waitForTimeout(350);
 assert.equal(await open.getAttribute('href'),'https://vgen.co/Example_Name/portfolio');
 assert.equal(await open.getAttribute('target'),'_blank');
 assert.equal(await open.getAttribute('rel'),'noopener');
 const readFace=target=>target.evaluate(el=>{const s=getComputedStyle(el.querySelector('.profileLinkButton'));return [s.backgroundColor,s.color,s.backgroundImage]});
 const original=page.locator('a.left:not([data-nya-portfolio-open])');
 const palette=async()=>{await page.mouse.move(0,0);assert.deepEqual(await readFace(open),await readFace(original));await original.hover();const hover=await readFace(original);await open.hover();assert.deepEqual(await readFace(open),hover);await page.mouse.down();const active=await readFace(open);await page.mouse.move(0,0);await page.mouse.up();await original.hover();await page.mouse.down();assert.deepEqual(await readFace(original),active);await page.mouse.move(0,0);await page.mouse.up()};
 const snap=async name=>{const a=await native.boundingBox(),b=await extra.boundingBox(),c=await page.locator('a.left:not([data-nya-portfolio-open]) > .profileLinkButton').boundingBox();
 assert.equal(a.height,c.height);assert.equal(a.height,b.height);assert.equal(a.x+a.width,b.x);assert.equal(a.y,b.y);
 const entry=await open.boundingBox();assert.equal(entry.x,c.x+c.width);assert.equal(entry.height,c.height);assert.equal(entry.y,c.y);
 assert(await page.locator('.buttons').evaluate(el=>el.scrollWidth<=el.clientWidth));
 await screen.screenshot({path:'.cache/feedback/profile-'+name+'.png'});console.log(name,await extra.getAttribute('aria-label'),a,b)};
 const cdp=await browser.newCDPSession(page);await cdp.send('DOM.enable');await cdp.send('CSS.enable');
 const checkFont=async (control,name,chinese=true)=>{
  await control.hover();const tip=page.locator('[role=tooltip]:popover-open');await tip.waitFor();
  const styles=await tip.evaluate(async el=>{await document.fonts.ready;return [el.lang,getComputedStyle(el).fontFamily]});
  const {root}=await cdp.send('DOM.getDocument');const {nodeId}=await cdp.send('DOM.querySelector',{nodeId:root.nodeId,selector:'[role=tooltip]:popover-open'});
  const {fonts}=await cdp.send('CSS.getPlatformFontsForNode',{nodeId});
  console.log(name,styles,fonts.map(x=>[x.familyName,x.glyphCount,x.isCustomFont]));
  if(chinese){assert.equal(styles[0],'zh-CN');assert.match(styles[1],/Nya Sarasa/);assert(fonts.length&&fonts.every(x=>x.isCustomFont&&/Sarasa|更纱/i.test(x.familyName)))}
  else{assert.equal(styles[0],'en-US');assert.match(styles[1],/system-ui/)}
  await page.screenshot({clip:{x:0,y:0,width:410,height:112},path:'.cache/feedback/font-'+name+'.png'});
 };
 await palette();await snap('light');await checkFont(extra,'light');await checkFont(native,'home');
 await native.click();await page.keyboard.press('Tab');assert(await extra.evaluate(el=>el===document.activeElement));await page.keyboard.press('Enter');await page.waitForTimeout(80);
 assert.deepEqual(await page.evaluate(()=>results),['https://vgen.co/Example_Name','https://vgen.co/Example_Name/portfolio']);
 await page.evaluate(()=>{document.querySelector('.left').href='/Artist-2/?query=strip#remove';document.body.classList.add('dark');document.querySelector('.upper').style.width='17.25rem'});
 await extra.click();assert.equal(await page.evaluate(()=>results.at(-1)),'https://vgen.co/Artist-2/portfolio');
 await page.mouse.move(430,215);await page.evaluate(()=>document.activeElement.blur());await page.waitForTimeout(1350);
 await checkFont(extra,'dark');await prefs({displayMode:'original',activeLocalePack:'builtin.en-US'});await palette();await snap('dark');await checkFont(extra,'english',false);
 await page.evaluate(()=>document.body.dataset.fail='1');await extra.click();await page.waitForTimeout(80);assert.equal(await extra.getAttribute('aria-label'),'Copy failed');
 await prefs({userInfoCopy:false});await extra.waitFor({state:'detached'});assert.equal(await extra.count(),0);assert.equal(await native.getAttribute('aria-label'),null);assert.equal(await native.getAttribute('aria-describedby'),null);assert.equal(await page.locator('.buttons [role=tooltip]').count(),0);
 await prefs({userInfoCopy:true});await extra.waitFor();
 await page.evaluate(()=>document.querySelector('.left').href='/creator/portfolio');await extra.waitFor({state:'detached'});
 await page.evaluate(()=>document.querySelector('.upper').outerHTML=document.querySelector('.upper').outerHTML.replace('/creator/portfolio','/Fresh'));
 await extra.waitFor();assert.equal(await extra.count(),1);
 await page.evaluate(()=>document.querySelector('.left').href='https://other.example/Artist');await extra.waitFor({state:'detached'});
 await page.evaluate(()=>document.querySelector('.left').href='/Restored');await extra.waitFor();
 console.log('native preserved, Enter, pointer, tooltip, failure, preference, remount, route guards PASS');
}finally{await browser.close()}
