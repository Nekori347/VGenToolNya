import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {createRequire} from 'node:module';
const [source,pkg,chrome,evidence]=process.argv.slice(2);
const {chromium}=createRequire(path.join(source,'package.json'))('playwright');
const id='bcnlejchifdbkmmbfgehcdoibdcmbnni',base='chrome-extension://'+id+'/';
const indexURL='https://raw.githubusercontent.com/Nekori347/VGenToolNya/main/updates.json';
const auto='releaseUpdateAutoV1',result='releaseUpdateScheduleV2',seen='releaseUpdateNoticesV1',lease='releaseUpdateNoticeLeaseV1',alarm='vgen-tool-nya-release-daily',legacyAlarm='vgen-tool-nya-release-retry';
const minute=60_000,day=1440*minute;
const target={tag:'v0.3.7',manifestVersion:'0.3.7.1',sha256:'a'.repeat(64)};
const manifest=JSON.parse(await fs.readFile(path.join(pkg,'manifest.json'),'utf8'));
const build=JSON.parse(await fs.readFile(path.join(pkg,'build-info.json'),'utf8'));
assert.equal(build.channel,'stable');assert.equal(manifest.version.split('.').slice(0,3).join('.'),'0.3.6');
await fs.mkdir(evidence,{recursive:true});
const tmp=await fs.realpath(os.tmpdir()),profile=await fs.mkdtemp(path.join(tmp,'vgen-update-core-'));
const facts={isolated:true,manifest:manifest.version,channel:build.channel,checks:{},blockedNetwork:0};
const tiny=ms=>new Promise(resolve=>setTimeout(resolve,ms));
async function until(fn,label,ms=15000){
 const end=Date.now()+ms;
 do{const value=await fn();if(value)return value;await tiny(75)}while(Date.now()<end);
 throw Error('Timed out: '+label);
}
let context,worker,options;
const configURL=base+'options.html#about';
const activeFixture='https://vgen.co/nyt-update-audit';
const notice='[data-nya-update-notice]';
const blank='<!doctype html><html lang="en"><title>Isolated VGen navigation sample</title><body><main><h1>Local fixture only</h1></main></body></html>';
async function launch(){
 context=await chromium.launchPersistentContext(profile,{headless:true,executablePath:chrome,locale:'en-US',viewport:{width:1080,height:820},
  args:['--disable-background-networking','--disable-sync','--host-resolver-rules=MAP * ~NOTFOUND','--disable-extensions-except='+pkg,'--load-extension='+pkg]});
 await context.route(/^https?:/,r=>{
  const q=r.request();if(q.method()==='GET'&&q.isNavigationRequest()&&q.url().startsWith(activeFixture))return r.fulfill({contentType:'text/html',body:blank});
  facts.blockedNetwork++;return r.abort();
 });
 await context.addInitScript(()=>{
  window.noticeAdded=0;
  new MutationObserver(changes=>{
   for(const change of changes)for(const node of change.addedNodes)if(node instanceof Element&&node.matches('[data-nya-update-notice]'))window.noticeAdded++;
  }).observe(document,{childList:true,subtree:true});
 });
 options=await context.newPage();await options.goto(configURL);
 worker=context.serviceWorkers().find(w=>w.url().startsWith(base))??await context.waitForEvent('serviceworker',{timeout:15000});
}
const ask=(type,more={})=>options.evaluate(async({type,more})=>{
 const answer=await chrome.runtime.sendMessage({type,...more});if(!answer?.ok)throw Error('RPC '+type);return answer.value;
},{type,more});
const status=()=>ask('release-update-status');
const local=key=>worker.evaluate(key=>chrome.storage.local.get(key).then(values=>values[key]),key);
const getAlarm=()=>worker.evaluate(key=>chrome.alarms.get(key),alarm);
const counts=()=>worker.evaluate(()=>({fetches:globalThis.fetchCount,events:globalThis.auditAlarm}));
const click=async()=>{
 const button=options.getByRole('button',{name:'Check for updates',exact:true});
 await button.click();await until(()=>button.isEnabled(),'manual check completed');return status();
};
async function emitAt(logical,number){
 await worker.evaluate(async ({logical,real,alarm})=>{
  globalThis.logicalNow=logical;
  await chrome.alarms.create(alarm,{when:real});
 },{logical,real:Date.now()+1250,alarm});
 await until(async()=>(await counts()).events>=number,'genuine MV3 alarm '+number,42_000);
 await tiny(350);await status();
}
async function exerciseReceiptFault(kind,patch){
 const tag='v0.3.'+patch;
 await worker.evaluate(async ({auto,result,lease,seen,tag,patch,kind})=>{
  const storage=chrome.storage.local;
  if(!globalThis.originalReceiptWrite){
   globalThis.originalReceiptWrite=storage.set.bind(storage);
   chrome.runtime.onMessage.addListener(msg=>{
    const audit=globalThis.receiptAudit;
    if(audit&&msg?.type==='release-update-notice-presented')audit.requests++;
   });
  }
  const write=globalThis.originalReceiptWrite,now=Date.now();
  await write({[auto]:false,[result]:{schema:2,lastAttemptAt:now,lastSuccessAt:now,nextCheckAt:now+86_400_000,
   lastValidIndex:{schema:1,stable:{tag,manifestVersion:'0.3.'+patch+'.1',sha256:'a'.repeat(64)},beta:null},failureCount:0}});
  const audit=globalThis.receiptAudit={requests:0,writes:0,committed:0,failures:0,liftCloseFault:false};
  storage.set=async data=>{
   if(!data[seen]?.includes(tag)||!(data[lease]?.presented===true||data[lease]===null))return write(data);
   audit.writes++;
   if(kind==='write-before'&&audit.writes===1){
    await new Promise(resolve=>{globalThis.releaseFailedWrite=resolve});
    audit.failures++;throw Error('Fixture: first ACK write did not reach storage');
   }
   if(kind==='close-before'&&!audit.liftCloseFault){
    audit.failures++;throw Error('Fixture: receipt not written before tab closes');
   }
   await write(data);audit.committed++;
   if(kind==='reply-after'&&audit.writes===1){
    await new Promise(resolve=>setTimeout(resolve,950));
    audit.failures++;throw Error('Fixture: first reply lost after committing the ACK');
   }
  };
  globalThis.fetch=async()=>{throw Error('No outbound fixture requests')};
 },{auto,result,lease,seen,tag,patch,kind});
 const read=()=>worker.evaluate(()=>globalThis.receiptAudit);
 const first=await context.newPage();
 await first.goto(activeFixture+'/'+kind+'/first');await first.bringToFront();
 await first.locator(notice).waitFor({state:'visible'});
 await first.screenshot({path:path.join(evidence,'notice-ack-'+kind+'.png')});
 assert.equal(await first.evaluate(()=>window.noticeAdded),1);
 await until(async()=>(await read()).writes>=1,kind+' first genuine presentation ACK');
 const reserved=await local(lease);
 assert.equal(reserved.tag,tag);
 if(kind==='close-before'){
  assert(!(await local(seen)).includes(tag));
  await first.close();
  await worker.evaluate(()=>{globalThis.receiptAudit.liftCloseFault=true});
 }
 const other=await context.newPage();
 await other.goto(activeFixture+'/'+kind+'/other');await other.bringToFront();
 if(kind==='write-before'){
  assert(!(await local(seen)).includes(tag));
  await worker.evaluate(()=>globalThis.releaseFailedWrite());
 }
 await tiny(1350);assert.equal(await other.evaluate(()=>window.noticeAdded),0);
 if(kind==='close-before')await other.locator(notice).waitFor({state:'visible',timeout:12_000});
 else await until(async()=>(await read()).requests>=2,kind+' receipt replay');
 await until(async()=>(await local(seen)).includes(tag)&&(await read()).failures>0,kind+' persisted confirmed receipt');
 const observed=await read();
 assert.equal(observed.committed,1);
 if(kind==='reply-after')assert.equal(observed.writes,1,'a successful write is not repeated after losing its reply');
 if(kind!=='close-before')await tiny(Math.max(50,reserved.expiresAt-Date.now()+350));
 const next=await other.evaluate(()=>window.noticeAdded);
 assert.equal(next,kind==='close-before'?1:0);
 await other.close();if(!first.isClosed())await first.close();
 return {originallyDisplayed:1,followingPageDisplayed:next,requests:observed.requests,writeAttempts:observed.writes,durableCommits:observed.committed,injectedFailures:observed.failures};
}
try{
 await launch();
 await ask('save-patch',{config:{theme:'light',activeLocalePack:'builtin.en-US'}});
 const panel=options.locator('.sf-release-update'),label=panel.locator(':scope > .sf-release-actions > .sf-release-status');
 await until(()=>panel.isVisible(),'About section');
 assert.equal(await label.innerText(),'Not checked yet');
 await ask('release-update-auto',{enabled:false});
 await worker.evaluate(async ({result,indexURL,alarm})=>{
  await chrome.storage.local.set({[result]:{schema:2,lastAttemptAt:Date.now(),lastSuccessAt:Date.now(),nextCheckAt:Date.now()+86_400_000,lastValidIndex:{schema:99},failureCount:0}});
  globalThis.nativeNow=Date.now;
  globalThis.logicalNow=Date.now();
  Date.now=()=>globalThis.logicalNow;
  globalThis.fetchCount=0;globalThis.auditAlarm=0;globalThis.offline=false;
  globalThis.fetch=async(input,init)=>{
   assertRequest(String(input)===indexURL&&init?.credentials==='omit'&&init?.redirect==='error');
   globalThis.fetchCount++;
   if(globalThis.offline)throw Error('Fixture unavailable');
   return Response.json({schema:1,stable:null,beta:null});
  };
  function assertRequest(ok){if(!ok)throw Error('Network blocked in fixture')}
  chrome.alarms.onAlarm.addListener(a=>{if(a.name===alarm)globalThis.auditAlarm++});
 },{result,indexURL,alarm});
 await options.reload();
 await until(async()=>await label.innerText()==='An updated check is needed','invalid cached index has its own label');
 assert.equal((await status()).state,'retrying');assert.equal((await status()).lastSuccessAt,0);
 assert.equal((await counts()).fetches,0);
 await options.screenshot({path:path.join(evidence,'corrupt-cache-about.png')});
 const manual=await click();
 assert.equal(manual.state,'current');
 assert.equal((await counts()).fetches,1);
 assert.equal(manual.auto,false);
 assert.equal(await getAlarm(),undefined);
 const start=manual.lastSuccessAt;
 await ask('release-update-auto',{enabled:true});
 await until(async()=>(await getAlarm())?.scheduledTime===start+day,'exact successful-check due time');
 const initialAlarm=await getAlarm();assert.equal(initialAlarm.periodInMinutes,undefined);
 await emitAt(start+day-2*minute,1);
 assert.equal((await counts()).fetches,1);
 assert.equal((await getAlarm()).scheduledTime,start+day);
 await emitAt(start+day,2);
 assert.equal((await counts()).fetches,2);
 assert.equal((await status()).lastSuccessAt,start+day);
 assert.equal((await getAlarm()).scheduledTime,start+2*day);
 assert.equal(await worker.evaluate(key=>chrome.alarms.get(key),legacyAlarm),undefined);
 facts.checks.schedule={actualEvents:2,earlyChecks:0,dueChecks:1,exactDue:true,oneShot:true};
 await worker.evaluate(()=>{globalThis.offline=true});
 const failed=await click();
 assert.equal(failed.state,'failed');assert.equal(failed.lastSuccessAt,start+day);
 assert.equal((await getAlarm()).scheduledTime,start+day+15*minute);
 facts.checks.cache={invalidInitial:'retrying',manualSuccess:'current',failedRetainedSuccess:true,retryMinutes:15};
 await ask('release-update-auto',{enabled:false});
 const seed=({result,target})=>{
  Date.now=globalThis.nativeNow;
  const now=Date.now();
  return chrome.storage.local.set({[result]:{schema:2,lastAttemptAt:now,lastSuccessAt:now,nextCheckAt:now+86_400_000,lastValidIndex:{schema:1,stable:target,beta:null},failureCount:0}});
 };
 await worker.evaluate(seed,{result,target});
 await worker.evaluate(lease=>{
  const storage=chrome.storage.local,set=storage.set.bind(storage);
  globalThis.pauseLease=true;globalThis.leaseSeeded=false;
  storage.set=async values=>{
   await set(values);
   if(globalThis.pauseLease&&values[lease]?.token){
    globalThis.pauseLease=false;globalThis.leaseSeeded=true;
    await new Promise(resolve=>{globalThis.unpauseLease=resolve});
   }
  };
 },lease);
 const tab=await context.newPage();
 await tab.goto(activeFixture+'/first');
 await tab.bringToFront();
 await until(()=>worker.evaluate(()=>globalThis.leaseSeeded),'real notice requested lease before render');
 assert.equal(await tab.evaluate(()=>window.noticeAdded),0);
 assert.equal(await local(seen),undefined);
 const reserved=await local(lease);assert.equal(reserved.tag,target.tag);
 await tab.goto(activeFixture+'/second'); // exact report: original document goes away mid-claim
 await tab.bringToFront();
 await worker.evaluate(()=>globalThis.unpauseLease());
 await until(()=>tab.locator(notice).isVisible(),'following document recovered unshown notice',12_000);
 await until(async()=>JSON.stringify(await local(seen))===JSON.stringify([target.tag]),'presented receipt persisted');
 assert.equal(await tab.evaluate(()=>window.noticeAdded),1);
 await tab.screenshot({path:path.join(evidence,'notice-recovered.png')});
 const another=await context.newPage();await another.goto(activeFixture+'/third');await another.bringToFront();
 await tiny(1350);assert.equal(await another.evaluate(()=>window.noticeAdded),0);
 assert.equal((await local(lease))?.presented,true);
 await context.close();
 await launch();
 const after=await context.newPage();await after.goto(activeFixture+'/restart');await after.bringToFront();
 await tiny(1400);assert.equal(await after.evaluate(()=>window.noticeAdded),0);
 assert.deepEqual(await local(seen),[target.tag]);
 facts.checks.notice={initialReservationWithoutSeen:true,afterNavigationDisplayed:1,presentedPersisted:true,followingTabDisplayed:0,afterRestartDisplayed:0};
 await after.close();
 facts.checks.receiptFaults={};
 for(const [kind,patch] of [['write-before',8],['reply-after',9],['close-before',10]]){
  facts.checks.receiptFaults[kind]=await exerciseReceiptFault(kind,patch);
 }
 facts.pass=true;
} catch(error){
 facts.error=String(error.stack??error);
 if(options)await options.screenshot({path:path.join(evidence,'failure.png')}).catch(()=>{});
 throw error;
} finally{
 await context?.close().catch(()=>{});
 await fs.writeFile(path.join(evidence,'update-core-browser-evidence.json'),JSON.stringify(facts,null,2)+'\n');
 console.log(JSON.stringify(facts,null,2));
 if(path.dirname(profile)===tmp&&path.basename(profile).startsWith('vgen-update-core-'))await fs.rm(profile,{recursive:true,force:true,maxRetries:4});
}
