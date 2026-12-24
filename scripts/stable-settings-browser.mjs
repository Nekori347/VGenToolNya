import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { chromium } from 'playwright';

const extension=path.resolve(process.argv[2]||'.output/chrome-mv3'),output=process.argv[3];
const strict=process.argv.includes('--verify');
const {id}=JSON.parse(await fs.readFile('extension-identity.json','utf8'));
const catalog=(await import('../locales/zh-CN.json',{with:{type:'json'}})).default.messages;
const word=id=>catalog['extension.'+id];
const routes=['general','general/packs','chat/list','chat/conversation','chat/input','chat/communication',
 'translation/regions','translation/preferences','translation/cache','notices','browse','currency','orders/customers',
 'orders/scope','orders/delivery','orders/review','orders/private','ai/models','ai/prompts','portfolio/browse','portfolio/publish',
 'clients','data/manage','data/diagnostics','about',
 ...['scope','delivery','review','private'].flatMap(kind=>['presets','points','prompt'].map(part=>'orders/'+kind+'/'+part)),
 ...['global','title','description','discovery','tags'].map(kind=>'portfolio/publish/'+kind)];
const profile=await fs.mkdtemp(path.join(os.tmpdir(),'vg-rc-settings-'));
const launch={headless:true,executablePath:process.env.VGEN_TEST_CHROME||chromium.executablePath(),
 viewport:{width:1180,height:800},args:['--disable-extensions-except='+extension,'--load-extension='+extension,'--disable-background-networking']};
const ctx=await chromium.launchPersistentContext(profile,launch);
const start='chrome-extension://'+id+'/options.html';
const report={routes:{},settings:{},proof:{}};
if(output)await fs.mkdir(output,{recursive:true});
const shot=async(page,name)=>{if(output)await page.screenshot({path:path.join(output,name+'.png')})};
try{
 await ctx.route(/^https?:/,r=>r.abort());
 const page=await ctx.newPage();page.setDefaultTimeout(5000);
 const attachProbe=async()=>{
  await page.addInitScript(()=>{
   if(!globalThis.chrome?.storage?.onChanged||!chrome.runtime?.sendMessage)return;
   const roots=globalThis.__settingsRoots=new WeakMap(),attach=Element.prototype.attachShadow;
   Element.prototype.attachShadow=function(options){const root=attach.call(this,options);roots.set(this,root);return root};
   const store=chrome.storage.onChanged,originalAdd=store.addListener;
   const rpc=chrome.runtime.sendMessage;
   const tally=globalThis.__settingsTest={listeners:0,calls:{}};
   store.addListener=function(...args){tally.listeners++;return originalAdd.apply(this,args)};
   chrome.runtime.sendMessage=function(...args){
    if(args[0]?.type)tally.calls[args[0].type]=(tally.calls[args[0].type]||0)+1;
    return rpc.apply(this,args);
   };
  });
 };
 await attachProbe();
 await page.goto(start);
 const rpc=async(p,type,extras={})=>p.evaluate(async packet=>{const {value,ok,error}=await chrome.runtime.sendMessage(packet);if(!ok)throw Error(error);return value},{type,...extras});
 const other=await ctx.newPage();await other.goto(start);
 const save=patch=>rpc(other,'save-patch',{config:patch});
 await save({activeLocalePack:'builtin.zh-CN',theme:'light'});
 const nav=async(route)=>{
  await page.evaluate(r=>location.hash=r,route);
  if(/^portfolio\/publish\//.test(route)){
   await page.locator('.sf-resource-page:visible').waitFor();
  }else await page.locator('.sf-page:visible').waitFor();
  await page.waitForTimeout(120);
 };
 async function inventory(route){
  await nav(route);
  return page.locator('.sf-page:visible,.sf-resource-page:visible').evaluate(p=>{
   const relevant='button,a,input,textarea,select,[role=switch],[role=radio]';
   const normalize=text=>text.trim().replace(/\s+/g,' ');
   const structure=[];
   const visited=new Set();
   const rootNode=p.getRootNode();
   function collect(root){
    for(const e of root.querySelectorAll('*')){
     if(visited.has(e))continue;visited.add(e);
     const nested=e.shadowRoot??globalThis.__settingsRoots?.get(e);if(nested)collect(nested);
     if(!e.getClientRects().length||!e.matches(relevant))continue;
     const label=(e.getAttribute('aria-labelledby')||'').split(' ').map(x=>root.getElementById?.(x)?.textContent||rootNode.getElementById?.(x)?.textContent||'').join(' ');
     const detail=(e.getAttribute('aria-describedby')||'').split(' ').map(x=>root.getElementById?.(x)?.textContent||rootNode.getElementById?.(x)?.textContent||'').join(' ');
     structure.push({name:normalize(e.getAttribute('aria-label')||label.trim()||e.innerText||e.closest('label')?.textContent||e.getAttribute('placeholder')||''),description:normalize(detail),tag:e.tagName, role:e.getAttribute('role')||'',checked:e.getAttribute('aria-checked')??(e.type==='checkbox'?String(e.checked):null),disabled:e.matches(':disabled')||e.getAttribute('aria-disabled')==='true',href:e.tagName==='A'?e.getAttribute('href'):null,title:e.title||null});
    }
   }
   collect(p);
   return {route:p.getAttribute('data-route'),text:p.innerText,controls:structure};
  });
 }
 for(const route of routes){try{report.routes[route]=await inventory(route)}catch(error){console.error('Route failed:',route);throw error}}
 report.proof.routeCount=routes.length;
 report.proof.navigationIcons=await page.locator('#sf-categories a').evaluateAll(nodes=>nodes.map(a=>({href:a.getAttribute('href'),name:a.getAttribute('aria-label'),decorative:a.querySelector('svg')?.getAttribute('aria-hidden'),width:a.querySelector('svg')?.getAttribute('width')})));
 assert.equal(report.proof.navigationIcons.length,12);assert(report.proof.navigationIcons.every(n=>n.name&&n.decorative==='true'&&n.width==='16'));
 assert.equal(Object.keys(report.routes).length,routes.length);
 assert(report.routes['chat/list'].text.includes(word('options57.group.messageDrawer')));
 assert(report.routes.notices.text.includes(word('options57.group.drawer')));
 assert.notEqual(word('options57.group.messageDrawer'),word('options57.group.drawer'));
 const sw=key=>page.getByRole('switch',{name:word('options57.item.'+key),exact:true});
 const get=async input=>({checked:await input.isChecked(),enabled:await input.isEnabled()});
 const wait=async predicate=>{for(let i=0;i<32;i++){if(await predicate())return;await page.waitForTimeout(75)}throw Error('Timed out waiting for settings state')};
 await nav('chat/conversation');
 report.settings.readStart=Object.fromEntries(await Promise.all(['keepUnread','chatRead','showReadBadge','showSeen','chatJump'].map(async id=>[id,await get(sw(id))])));
 const set=async(input,value)=>{if(await input.isChecked()!==value)await input.click();await wait(async()=>await input.isChecked()===value)};
 await set(sw('keepUnread'),true);await set(sw('chatRead'),false);await wait(async()=>await sw('showReadBadge').isDisabled());
 assert(await sw('keepUnread').isChecked()&&await sw('keepUnread').isEnabled());
 assert(await sw('showSeen').isDisabled());
 await set(sw('chatRead'),true);await wait(async()=>await sw('showReadBadge').isEnabled());
 await nav('chat/list');await page.getByRole('link',{name:new RegExp(word('options57.item.manageRecords'))}).click();
 await wait(()=>page.locator('#message-records:focus').count());
 assert.equal(new URL(page.url()).hash,'#data/manage/records');
 await nav('browse');
 const browse=key=>page.getByRole('radiogroup',{name:word('options57.item.'+key),exact:true});
 assert.equal(await browse('browseCardInfo').locator('[aria-checked="true"]').getAttribute('data-value'),'always');
 assert.equal(await browse('browseServiceOpen').locator('[aria-checked="true"]').getAttribute('data-value'),'native');
 await browse('browseCardInfo').locator('[data-value=hover]').click();
 await browse('browseProductOpen').locator('[data-value=background]').click();
 await wait(async()=>{const cfg=await rpc(other,'load');return cfg.browseCardInfo==='hover'&&cfg.browseProductOpen==='background'&&cfg.browseServiceOpen==='native'});
 await page.reload();await browse('browseCardInfo').waitFor();
 assert.equal(await browse('browseCardInfo').locator('[aria-checked="true"]').getAttribute('data-value'),'hover');
 await shot(page,'07-zh-light-browsing');
 await nav('notices');const folds=await get(sw('foldNotificationLikes'));
 await set(sw('notificationDrawer'),false);await wait(async()=>await sw('foldNotificationLikes').isDisabled());
 assert(await sw('foldNotificationLikes').isChecked()===folds.checked);
 await set(sw('notificationDrawer'),true);await wait(async()=>await sw('foldNotificationLikes').isEnabled());
 await nav('portfolio/publish');
 const expected=await get(sw('autoCollapseDiscovery'));await set(sw('discovery'),false);
 assert((await get(sw('autoCollapseDiscovery'))).enabled&&expected.checked===(await sw('autoCollapseDiscovery').isChecked()));
 await set(sw('showcase'),false);await wait(async()=>await sw('autoCollapseDiscovery').isDisabled());
 assert(await sw('autoCollapseDiscovery').isChecked()===expected.checked);
 await nav('orders/review/points');
 await page.locator('a[href="#ai/models/review/points"]:visible').click();
 await wait(()=>page.locator('.sf-business-header-links a[href="#orders/review/points"]:visible').count());
 await page.locator('.sf-business-header-links a[href="#orders/review/points"]:visible').click();
 await wait(()=>page.locator('[data-business-resource="reviewAiTag"]:visible').count());
 await nav('chat/conversation');await page.reload();await sw('keepUnread').waitFor();
 assert(await sw('keepUnread').isChecked());
 await shot(page,'01-zh-light-dialogue');
 await nav('orders/review');
 const setup=await page.getByRole('switch',{name:word('optAi.enable'),exact:true}).first();await setup.waitFor();await wait(()=>setup.isEnabled());
 await set(setup,true);await wait(()=>page.getByText(word('optAi.permissionSetup'),{exact:true}).filter({visible:true}).count());
 await shot(page,'02-zh-light-ai-unconfigured');
 await nav('chat/communication');await page.getByRole('spinbutton').waitFor();
 await nav('translation/regions');await page.locator('[data-nya-translation-region="chat"]').waitFor();
 await nav('ai/models');await page.waitForTimeout(200);
 for(let i=0;i<3;i++){
  await save({activeLocalePack:'builtin.en-US'});
  await wait(()=>page.getByText('Service connection',{exact:true}).filter({visible:true}).count());
  await nav('chat/communication');await nav('translation/regions');await nav('orders/scope');await nav('orders/review');await nav('ai/models');
  await save({activeLocalePack:'builtin.zh-CN'});
  await wait(()=>page.getByText(word('optAi.connection'),{exact:true}).filter({visible:true}).count());
  await nav('chat/communication');await nav('translation/regions');await nav('orders/scope');await nav('orders/review');await nav('ai/models');
 }
 await page.waitForTimeout(250);
 const before=await page.evaluate(()=>structuredClone(globalThis.__settingsTest||{}));
 await rpc(other,'chat-ai-save',{settings:{contextTurns:7}});
 await rpc(other,'ai-review-save',{businessKind:'review',settings:{enabled:true}});
 await page.waitForTimeout(350);
 const after=await page.evaluate(()=>structuredClone(globalThis.__settingsTest||{}));
 report.proof.storage={before,after};
 if(strict){
  assert.equal(after.listeners,1,'Options owns one storage listener even across language rebuilds');
  assert.ok(after.calls['ai-service-status']-before.calls['ai-service-status']<=2,'Only the visible service settings re-read related storage');
  assert.equal(after.calls['chat-ai-status']-before.calls['chat-ai-status'],0,'Hidden communication settings do not re-read');
 }
 await nav('chat/communication');const turns=page.getByRole('spinbutton');await wait(async()=>await turns.inputValue()==='7');
 await save({theme:'dark',activeLocalePack:'builtin.en-US'});await page.setViewportSize({width:382,height:780});
 await wait(()=>page.locator('[data-settings-shell][data-dark]').count());
 await nav('chat/conversation');await shot(page,'03-en-dark-382-dialogue');
 await nav('orders/review');await shot(page,'04-en-dark-382-order');
 for(const route of ['general','chat/conversation','translation/regions','orders/review','data/manage','about']){
  await nav(route);
  assert(await page.evaluate(()=>document.documentElement.scrollWidth===document.documentElement.clientWidth),route+' scrolls horizontally');
 }
 report.proof.embeddedRoute='Separate production entry tested additionally through dev81-about-browser';
 if(output)await fs.writeFile(path.join(output,'settings-runtime-matrix.json'),JSON.stringify(report,null,2));
 console.log('PASS settings routes='+routes.length+', dependency transitions and saved state; storage tally '+JSON.stringify(after));
}finally{await ctx.close();await fs.rm(profile,{recursive:true,force:true,maxRetries:4})}
