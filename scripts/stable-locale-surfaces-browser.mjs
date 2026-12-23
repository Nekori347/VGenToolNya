import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {chromium} from 'playwright';

const dir=path.resolve(process.argv[2]||'.output/chrome-mv3');
const {id}=JSON.parse(await fs.readFile('extension-identity.json','utf8'));
const de=JSON.parse(await fs.readFile('locales/examples/VGenToolNya.de-DE.json','utf8'));
const fixtureURL='https://vgen.co/locale-ui-fixture';
const html=`<!doctype html><meta charset="utf-8">
  <main data-request-form-screen-item class="FileLinkUploadField__Container-test">
    <div class="References__Container-test"><button class="downloadAllButton">Download All</button></div>
  </main><script>
  const field=document.querySelector('main'),refs=field.firstElementChild,button=refs.firstElementChild;
  const uploads=['Fixture A.png','Fixture B.png'].map(originalFileName=>({
   type:'FILE',originalFileName,url:'https://storage.vgen.co/uploads/'+encodeURIComponent(originalFileName),
   extraIdentifiers:{reference:true,party:'client',commissionID:'fixture-order'}
  }));
  field.__reactFiber$fixture={memoizedProps:{uploads,store:{getState:()=>({commission:{
   body:{commissionID:'fixture-order',clientUserID:'fixture-id'},clientUser:{username:'fixture-user',userID:'fixture-id'}
  }}),subscribe(){}}}};
  refs.__reactFiber$fixture={memoizedProps:{references:uploads},return:field.__reactFiber$fixture};
  button.__reactFiber$fixture={memoizedProps:{},return:refs.__reactFiber$fixture};
  window.nativeClicks=0;button.onclick=()=>window.nativeClicks++;
  </script>`;
const output=process.env.VGEN_VISUAL_DIR;
const profile=await fs.mkdtemp(path.join(process.cwd(),'.stable-locale-profile-'));
const ctx=await chromium.launchPersistentContext(profile,{
 headless:true,executablePath:process.env.VGEN_TEST_CHROME||chromium.executablePath(),
 viewport:{width:1110,height:795},args:['--disable-extensions-except='+dir,'--load-extension='+dir,'--disable-background-networking'],
});
try{
 const accidental=[];
 await ctx.route(/^https?:/,r=>{if(r.request().url()===fixtureURL)return r.fulfill({contentType:'text/html; charset=utf-8',body:html});accidental.push(r.request().url());return r.abort()});
 const page=await ctx.newPage(),site=await ctx.newPage();
 page.setDefaultTimeout(9000);site.setDefaultTimeout(9000);
 const settings='chrome-extension://'+id+'/options.html';
 await page.goto(settings+'#clients');
 const rpc=async(type,input)=>page.evaluate(async msg=>{const r=await chrome.runtime.sendMessage(msg);if(!r?.ok)throw Error(r?.error);return r.value},{type,...input});
 const shot=async(surface,name)=>{if(output){await fs.mkdir(output,{recursive:true});await surface.screenshot({path:path.join(output,name+'.png')})}};
 await rpc('data-restore',{backup:{format:'VGenToolNya-user-data',schemaVersion:1,settings:{theme:'light',activeLocalePack:'builtin.en-US',displayMode:'localized'},
  clients:[{id:'locale-client',username:'fixture-user',note:'Nicht übersetzen: Name alone · メモ'}],presets:[]}});
 const row=page.locator('.vgt-manage-row');
 await row.getByRole('link',{name:'Original ID: @fixture-user'}).waitFor();
 await row.getByRole('button',{name:'User actions'}).click();await row.getByRole('menu',{name:'User actions'}).waitFor();
 await shot(page,'01-en-light-client-menu');
 const worker=ctx.serviceWorkers()[0]||await ctx.waitForEvent('serviceworker');
 // Prevent permissions and downloads in any host fixture. Every actual request is tested against this mock denial.
 await worker.evaluate(()=>{globalThis.fixtureRequests=0;chrome.permissions.request=async()=>{globalThis.fixtureRequests++;return false}});
 await site.goto(fixtureURL);
 const download=site.locator('.downloadAllButton'),toast=site.locator('[data-vgentoolnya="attachment-download"]');
 await download.click();
 await toast.getByText('Click the same button again to use VGen’s download.').waitFor();
 assert.equal(await toast.getAttribute('lang'),'en-US');
 assert.equal(await site.evaluate(()=>window.nativeClicks),0);
 await shot(site,'02-en-light-attachment-fallback');
 await download.click();assert.equal(await site.evaluate(()=>window.nativeClicks),1);
 await rpc('locale-pack',{action:'install',pack:de});
 await rpc('save-patch',{config:{theme:'dark',activeLocalePack:de.manifest.id,displayMode:'original'}});
 await page.setViewportSize({width:382,height:780});
 await site.setViewportSize({width:382,height:780});
 await page.locator('[data-settings-shell][data-dark]').waitFor();
 await row.getByRole('link',{name:'Ursprüngliche ID: @fixture-user'}).waitFor();
 assert.equal(await row.locator('input.vgt-note-input').inputValue(),'Nicht übersetzen: Name alone · メモ');
 await row.getByRole('button',{name:'Benutzeraktionen'}).click();
 await row.getByRole('menu',{name:'Benutzeraktionen'}).waitFor();
 await shot(page,'03-de-dark-narrow-client-menu');
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),382);
 await site.reload();
 await download.click();
 await toast.getByText(de.messages['extension.attachmentBatch.fallback']).waitFor();
 assert.equal(await toast.getAttribute('lang'),'de-DE');
 assert.equal(await toast.getAttribute('role'),'status');
 await shot(site,'04-de-narrow-attachment-fallback-original-site');
 assert.equal(await worker.evaluate(()=>globalThis.fixtureRequests),2);
 assert.equal(await site.evaluate(()=>window.nativeClicks),0);
 assert.ok(!accidental.some(url=>url.includes('/uploads/')),JSON.stringify(accidental));
 console.log('PASS Chrome en light and de dark 382: original ID, localized menu/ARIA, unchanged mixed-language user note, localized attachment fallback independently of original/translated site mode; no downloads or network access.');
}finally{await ctx.close();await fs.rm(profile,{recursive:true,force:true,maxRetries:4})}
