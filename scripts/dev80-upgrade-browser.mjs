import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {chromium} from 'playwright';
const [oldBundle,newBundle]=process.argv.slice(2).map(x=>path.resolve(x));
const readVersion=async dir=>JSON.parse(await fs.readFile(path.join(dir,'manifest.json'),'utf8')).version;
const [oldVersion,newVersion]=await Promise.all([readVersion(oldBundle),readVersion(newBundle)]);
const {id}=JSON.parse(await fs.readFile('extension-identity.json','utf8'));
const pack=JSON.parse(await fs.readFile('locales/examples/VGenToolNya.de-DE.json','utf8'));
const dir=await fs.mkdtemp(path.join(os.tmpdir(),'vgn80-upgrade-')),install=path.join(dir,'extension');
const sourceProfile=path.join(dir,'profile');let profile=sourceProfile;
let ctx;
const rpc=(page,msg)=>page.evaluate(async p=>{const r=await Promise.race([chrome.runtime.sendMessage(p),new Promise((_,reject)=>setTimeout(()=>reject(Error('RPC timeout: '+p.type)),6000))]);if(!r.ok)throw Error(r.error);return r.value},msg);
async function launch(version){
 ctx=await chromium.launchPersistentContext(profile,{headless:true,executablePath:process.env.VGEN_TEST_CHROME||chromium.executablePath(),args:['--disable-extensions-except='+install,'--load-extension='+install,'--disable-background-networking']});
 await ctx.route(/^https?:/,r=>r.abort());
 const page=await ctx.newPage();await page.goto('chrome-extension://'+id+'/options.html#general');
 assert.deepEqual(await page.evaluate(()=>[chrome.runtime.id,chrome.runtime.getManifest().version]),[id,version]);
 return page;
}
try{
 await fs.cp(oldBundle,install,{recursive:true});let page=await launch(oldVersion);console.log('Old bundle loaded:',oldVersion);
 await rpc(page,{type:'data-restore',backup:{format:'VGenToolNya-user-data',schemaVersion:1,settings:{theme:'dark'},clients:[{id:'local-fixture-user',username:'fixture',note:'Local-only note'}],presets:[{id:'test-title',kind:'title',name:'Example',text:'Title to keep',note:'Keep the preset',schema:[]}]}});
 await rpc(page,{type:'save-patch',config:{chatLanguageReminder:true},featureChoice:'chatLanguageReminder'});
 const seed={aiServiceLocalV1:{provider:'deepseek',providers:{deepseek:{key:'synthetic-no-service',defaultModel:'example-writer',translationModel:'example-reader'}}},
  aiReviewLocalV1:{corePrompt:'Keep instructions',deliveryPrompt:'Existing custom prompt'},
  communicationTranslationsV1:{['a'.repeat(64)]:{surface:'chat',value:'Existing cache value',used:Date.now()}}};
 await page.evaluate(async ({pack,seed})=>{const data=await chrome.storage.local.get('userResources');await chrome.storage.local.set({...seed,userResources:{...data.userResources,localePacks:{...data.userResources?.localePacks,[pack.manifest.id]:pack}}})},{pack,seed});
 await rpc(page,{type:'save-patch',config:{activeLocalePack:pack.manifest.id,displayMode:'original',keepUnread:true},featureChoice:'keepUnread'});
 const old=await rpc(page,{type:'load'});assert.equal(old.activeLocalePack,pack.manifest.id);assert.equal(old.chatLanguageReminder,true);
 assert.equal(old.presets.length,1);assert.equal(old.clients.length,1);
 const snapshot=()=>page.evaluate(keys=>chrome.storage.local.get(keys),Object.keys(seed));
 const before=await snapshot();console.log('Old fixture saved');await ctx.close();ctx=undefined;
 await fs.rename(install,path.join(dir,'old-extension'));await fs.cp(newBundle,install,{recursive:true});
 // Keep the fixture's on-disk storage, with a clean MV3 test registration.
 profile=path.join(dir,'migration-profile');const data=path.join('Default','Local Extension Settings',id);
 await fs.mkdir(path.dirname(path.join(profile,data)),{recursive:true});
 await fs.cp(path.join(sourceProfile,data),path.join(profile,data),{recursive:true});
 async function verify(enabled){
  const now=await rpc(page,{type:'load'});console.log('Loaded preferences and resources, explicit flag:',enabled);
  for(const k of ['theme','keepUnread','clients','presets','localePacks','activeLocalePack','displayMode'])assert.deepEqual(now[k],old[k],k+' retained');
  assert.equal(now.chatLanguageReminder,enabled);assert.deepEqual(await snapshot(),before);console.log('Persisted raw AI/cache records match');
  await page.locator('[data-settings-shell][lang="de-DE"]').waitFor({timeout:8000});
 }
 page=await launch(newVersion);console.log('New bundle loaded from same folder:',newVersion,ctx.serviceWorkers().map(w=>w.url()));
 await verify(true);
 await rpc(page,{type:'save-patch',config:{chatLanguageReminder:false},featureChoice:'chatLanguageReminder'});
 await ctx.close();ctx=undefined;page=await launch(newVersion);await verify(false);
 console.log('PASS '+oldVersion+' to '+newVersion+', same ID/folder, old on-disk extension storage copied into fresh registration: active locale/display, presets, notes, prompts, model settings, cached translations and explicit flags survive restart.');
}finally{console.log('Closing Chrome only in fixture');await ctx?.close();if(path.dirname(dir)===os.tmpdir()&&path.basename(dir).startsWith('vgn80-upgrade-'))await fs.rm(dir,{recursive:true,force:true,maxRetries:4})}
