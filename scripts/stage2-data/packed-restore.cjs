const {chromium}=require('playwright'),fs=require('fs'),p=require('path'),assert=require('node:assert/strict');
const lane=p.resolve(__dirname,'../..'),ext=process.env.EXT_TEST_BUILD||p.join(lane,'.output','chrome-mv3'),id='bcnlejchifdbkmmbfgehcdoibdcmbnni';
const output=p.join(lane,'test-results','stage2-data');fs.mkdirSync(output,{recursive:true});
const profile=fs.mkdtempSync(p.join(output,'isolated-chromium-')),out={scope:'Offline headless packed Chrome, synthetic records, two actual options pages, no native account writes'};let ctx;
(async()=>{ctx=await chromium.launchPersistentContext(profile,{executablePath:process.env.VGEN_TEST_CHROME||chromium.executablePath(),headless:true,ignoreDefaultArgs:['--disable-extensions'],args:['--load-extension='+ext,'--disable-extensions-except='+ext,'--disable-background-networking','--no-first-run','--no-proxy-server','--host-resolver-rules=MAP * ~NOTFOUND']});
await ctx.route(/^https?:/,r=>r.abort());await ctx.routeWebSocket('**/*',w=>w.close());
const page=await ctx.newPage(),other=await ctx.newPage(),url='chrome-extension://'+id+'/options.html#data/manage';for(const t of [page,other]){t.setDefaultTimeout(6000);await t.goto(url)}
const cmd=(t,type,data={})=>t.evaluate(async([type,v])=>chrome.runtime.sendMessage({type,...v}),[type,data]);const ok=async(t,type,data={})=>{const r=await cmd(t,type,data);assert(r?.ok,JSON.stringify(r));return r.value};out.manifest=await page.evaluate(()=>chrome.runtime.getManifest().version);
const header={format:'VGenToolNya-user-data',schemaVersion:1},row={id:'good',kind:'tags',name:'A',note:'',text:'["tag"]'},bad={...row,text:'not-tags'};
const A={account:'fixture',cid:'A',conversation:'fixture-A',boundary:{id:'a',time:10}},B={...A,cid:'B',conversation:'fixture-B'};
const data=(theme,hidden)=>({...header,presets:[row],settings:{theme},hidden:[hidden]});
await ok(page,'data-restore',{backup:data('light',A)});const testFile=async(v)=>{await page.locator('[data-route^="data/manage"] input[type=file]').setInputFiles({name:'synthetic.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(v))});await page.waitForFunction(()=>document.querySelector('[data-settings-shell]')?.shadowRoot?.querySelector('.sf-status[data-error]')?.textContent?.length>0)};
for(const value of [{unrelated:'reject'},{...header,presets:[bad]},{...header,settings:{theme:'dark'},blockList:{format:'VGenToolNya-block-list',schemaVersion:1,identities:[]}}]){
 await testFile(value);assert.equal(await page.locator('#settings-import-title:visible').count(),0);
}
let before=await ok(other,'data-export');assert.equal(before.settings.theme,'light');assert.deepEqual(before.presets,[row]);
out.badChildrenAndUnknown={previewsOpened:0,theme:before.settings.theme,preservedPreset:before.presets[0].id};
const pack={manifest:{formatVersion:1,id:'community.audit',locale:'en-us',name:'fixture',version:'1.0.0',catalogRevision:2,direction:'ltr'},messages:{unknown:'drop'},layout:{future:{}},formats:{},typography:{},reference:{test:'x'.repeat(24000)}};
await ok(page,'locale-pack',{action:'install',pack});const single=(await ok(other,'data-export')).localePacks['community.audit'];await ok(page,'data-restore',{backup:{...header,localePacks:{'community.audit':pack}}});const full=(await ok(other,'data-export')).localePacks['community.audit'];assert.deepEqual(single,full);out.pack={equal:true,bytes:Buffer.byteLength(JSON.stringify(full)),locale:full.manifest.locale};
const owner={id:'contact',username:'A',userID:'id-A',note:'A note',noteOriginHandle:'a',noteOwnerID:'id-A',bindingRevision:'injected',bindingProof:{userID:'id-A'}};
await ok(page,'data-restore',{backup:{...header,clients:[owner]}});
const first=(await ok(other,'load')).clients[0];
assert.notEqual(first.bindingRevision,'injected');assert(!first.bindingProof);
const stale={items:[{id:first.id,before:first,after:{...first,note:'wrong target'}}]};
await ok(page,'data-restore',{backup:{...header,clients:[{...owner,username:'B'}]}});
const newest=(await ok(other,'load')).clients[0];assert.notEqual(first.bindingRevision,newest.bindingRevision);
assert(!(await cmd(other,'save-patch',{config:{},clientChanges:stale})).ok);
const exported=(await ok(other,'data-export')).clients[0];assert.equal(exported.username,'B');assert.equal(exported.note,'A note');assert.equal(exported.noteOwnerID,'id-A');assert(!exported.bindingRevision&&!exported.bindingProof);
await ok(page,'data-import-legacy',{text:JSON.stringify({settings:{autoCollapseDiscovery:true}})});
assert.equal((await ok(other,'load')).clients[0].bindingRevision,newest.bindingRevision);
await ok(page,'data-import-legacy',{text:JSON.stringify({clients:[{...owner,bindingRevision:first.bindingRevision}]})});
const legacy=(await ok(other,'load')).clients[0];assert(legacy.bindingRevision!==first.bindingRevision&&legacy.bindingRevision!==newest.bindingRevision&&!legacy.bindingProof);
out.contacts={freshGenerations:3,staleWriterRejected:true,proofNotExported:true,unchangedByUnrelatedLegacy:true,oldNoteRetained:true};
await ok(page,'save-patch',{config:{currencyMain:'USD',currencySecondary:'CNY'}});const fx=await ctx.newPage();await fx.goto(url.split('#')[0]+'#currency');const rate=fx.locator('.sf-fx-rate-sample');
await fx.waitForFunction(async()=>Boolean((await chrome.storage.local.get('displayExchangeRateCache')).displayExchangeRateCache?.retryAfter));assert(!await rate.isVisible());
await other.evaluate(()=>chrome.storage.local.set({displayExchangeRateCache:{table:{fetchedAt:Date.now(),quoteAt:Date.now(),rates:{USD:{CNY:7,EUR:.9},EUR:{CNY:7.75},CNY:{USD:1/7}}},retryAfter:0}}));await rate.waitFor({state:'visible'});out.fx={offlineWasHidden:true,samePageVisible:await rate.isVisible(),rate:await rate.innerText()};await fx.close();
const plan=await ok(page,'data-restore-preview',{backup:data('dark',B)});await ok(other,'save-patch',{config:{theme:'auto'}});const changed=await cmd(page,'data-restore',{backup:data('dark',B),expected:plan});assert(!changed.ok);out.stalePreview={rejected:true,preserved:(await ok(other,'data-export')).settings.theme};
await ok(page,'data-restore',{backup:data('light',A)});const cdp=await ctx.newCDPSession(page),versions=[];cdp.on('ServiceWorker.workerVersionUpdated',v=>versions.push(...v.versions));await cdp.send('ServiceWorker.enable');
for(const phase of ['prepared','hidden','local','done']){
 await ok(page,'data-restore',{backup:data('light',A)});
 const active=ctx.serviceWorkers().find(w=>w.url().startsWith('chrome-extension://'+id+'/'));assert(active);
 await active.evaluate(phase=>{const a=chrome.storage.local,original=a.set.bind(a);a.set=async function(update){const v=await original(update);if(update.userRestoreJournalV1?.phase===phase)await new Promise(()=>{});return v}},phase);
 await page.evaluate(backup=>{window.restorePending=chrome.runtime.sendMessage({type:'data-restore',backup}).catch(()=>null)},data('dark',B));
 await page.waitForFunction(async phase=>(await chrome.storage.local.get('userRestoreJournalV1')).userRestoreJournalV1?.phase===phase,phase,{timeout:5500});
 const version=[...versions].reverse().find(x=>x.scriptURL.startsWith('chrome-extension://'+id+'/')&&x.runningStatus==='running');assert(version);await cdp.send('ServiceWorker.stopWorker',{versionId:version.versionId});
 let recovered;for(let i=0;i<15&&!recovered;i++)try{recovered=await ok(other,'data-export')}catch{await new Promise(r=>setTimeout(r,150))}
 assert(recovered);const observed={phase,theme:recovered.settings.theme,hidden:recovered.hidden.map(x=>x.cid)};
 const old=observed.theme==='light'&&observed.hidden.join()==='A',newer=observed.theme==='dark'&&observed.hidden.join()==='B';assert(old||newer,JSON.stringify(observed));
 assert.equal(await other.evaluate(async()=>!!(await chrome.storage.local.get('userRestoreJournalV1')).userRestoreJournalV1),false);
 (out.workerStops??=[]).push({stopped:phase,theme:recovered.settings.theme,hidden:recovered.hidden[0].cid,journalRemoved:true});
}
console.log(JSON.stringify(out));})().catch(e=>{out.error=String(e.stack||e);process.exitCode=1;console.error(e)}).finally(async()=>{await ctx?.close();fs.writeFileSync(p.join(output,'packed-results.json'),JSON.stringify(out,null,2))});
