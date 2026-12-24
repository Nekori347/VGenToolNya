import {chromium} from 'playwright';import assert from 'node:assert/strict';import path from 'node:path';
const ext=path.resolve(process.env.EXT_TEST_BUILD||'.output/chrome-mv3'),id='bcnlejchifdbkmmbfgehcdoibdcmbnni',url='chrome-extension://'+id+'/options.html#clients';
const profileRoot=path.resolve('test-results/stage2-data/synthetic-contact-profile-'+Date.now()),chrome=process.env.VGEN_TEST_CHROME||chromium.executablePath();
const ctx=await chromium.launchPersistentContext(profileRoot,{headless:true,executablePath:chrome,args:['--load-extension='+ext,'--disable-extensions-except='+ext,'--disable-background-networking','--no-first-run','--no-proxy-server','--host-resolver-rules=MAP * ~NOTFOUND']});
const out={scope:'Packed MV3 genuine options, code/storage worker, two pages and trusted clicks; offline synthetic public profile response; no real account/native opens.'};
try{
 await ctx.route(/^https?:/,r=>r.abort());await ctx.routeWebSocket('**/*',s=>s.close());
 const p=await ctx.newPage(),observer=await ctx.newPage();p.setDefaultTimeout(8000);await observer.goto(url);await observer.evaluate(()=>chrome.runtime.sendMessage({type:'load'}));out.version=await observer.evaluate(()=>chrome.runtime.getManifest().version);
 const seed=async()=>observer.evaluate(async()=>{const s=await chrome.storage.local.get('userResources'),at=Date.now()-8*3600000,row={id:'fixture',username:'artist',bindingRevision:'r',userID:'old',note:'old note',noteOwnerID:'old'};
 await chrome.storage.local.set({userResources:{...s.userResources,clients:[row]},clientProfileCache:{fixture:{bindingProof:{row:'fixture',revision:'r',handle:'artist',userID:'old'},displayName:'stored public profile',profileFetchedAt:at,identityVerifiedAt:at}}});return at});
 const read=async()=>observer.evaluate(async()=>{const r=await chrome.runtime.sendMessage({type:'load'});if(!r.ok)throw Error('load failed');return r.value.clients.find(x=>x.id==='fixture')});
 for(const mode of ['failure','bulk','cancel','accept','canonicalSame','canonicalOther']){
  const at=await seed();await p.goto('about:blank');await p.goto(url);const row=p.locator('.vgt-manage-row');await row.waitFor();
  await p.evaluate(mode=>{const native=chrome.runtime.sendMessage.bind(chrome.runtime);chrome.runtime.sendMessage=(m,...args)=>m.type==='native'&&m.op==='profile'?
   Promise.resolve(mode==='failure'?{ok:false,error:'synthetic offline'}:{ok:true,value:{userID:mode==='canonicalSame'?'old':'replacement',username:mode.startsWith('canonical')?'canonical':'artist',profileFetchedAt:Date.now(),identityVerifiedAt:mode.startsWith('canonical')?undefined:Date.now(),displayName:'new profile'}}):native(m,...args)},mode);
  if(mode==='bulk'||mode==='failure'||mode==='canonicalOther')await p.locator('.vgt-dialog-body>div').first().locator('button').last().click();
  else{p.once('dialog',d=>mode==='accept'?d.accept():d.dismiss());await row.locator('[aria-haspopup]').click();await row.locator('[popover] button').nth(3).click()}
  let stable=false;for(let attempt=0;attempt<100;attempt++){stable=await observer.evaluate(async mode=>{const d=await chrome.storage.local.get(['userResources','clientProfileCache']);const u=d.userResources.clients[0],c=d.clientProfileCache[u.id];return mode==='failure'?!!c.profileRetryAt:mode==='accept'?u.userID==='replacement':u.bindingRevision!=='r'&&!c.bindingProof},mode);if(stable)break;await new Promise(r=>setTimeout(r,50))}assert(stable,'persistent storage did not reach '+mode);
  const live=await read(),exported=await observer.evaluate(()=>chrome.runtime.sendMessage({type:'data-export'}));const backup=exported.value.clients.find(c=>c.id==='fixture');
  assert.equal(backup.bindingProof,undefined);assert.equal(backup.identityVerifiedAt,undefined);assert.equal(backup.profileRetryAt,undefined);assert.equal(live.noteOwnerID,'old');assert.equal(live.note,'old note');
  if(mode==='failure'){assert.equal(live.profileFetchedAt,at);assert.equal(live.identityVerifiedAt,at);assert(live.profileRetryAt>Date.now());assert.equal(live.displayName,'stored public profile');assert.equal(live.bindingProof.userID,'old')}
  else if(mode==='accept'){assert.equal(live.userID,'replacement');assert.equal(live.bindingProof.userID,'replacement');assert(live.identityVerifiedAt>at)}
  else{assert.equal(live.userID,'old');assert(!live.bindingProof);assert(!live.identityVerifiedAt)}
  out[mode]={readBackUID:live.userID,verified:!!live.bindingProof,oldNotePreserved:live.noteOwnerID==='old',oldDisplayRetained:live.displayName==='stored public profile',clocksUnchanged:live.profileFetchedAt===at&&live.identityVerifiedAt===at,retryInFuture:!!(live.profileRetryAt>Date.now())};
 }console.log(JSON.stringify(out));}finally{await ctx.close()}

