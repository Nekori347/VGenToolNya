import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {chromium} from 'playwright';
const [older,newer]=process.argv.slice(2).map(x=>path.resolve(x));
const id='bcnlejchifdbkmmbfgehcdoibdcmbnni';
const work=await fs.mkdtemp(path.join(os.tmpdir(),'vgn-beta-reload-')),profile=path.join(work,'profile'),install=path.join(work,'extension');
let c;
const optional=async m=>JSON.parse(await fs.readFile(path.join(m,'manifest.json'),'utf8')).version;
const oldVersion=await optional(older),newVersion=await optional(newer);
const base='chrome-extension://'+id+'/options.html#about';
const rpc=(p,msg)=>p.evaluate(async input=>{
 const value=await Promise.race([chrome.runtime.sendMessage(input),new Promise((_,r)=>setTimeout(()=>r(Error('RPC '+input.type+' timed out')),8000))]);
 if(!value?.ok)throw Error(value?.error);return value.value;
},msg);
async function launch(){
 c=await chromium.launchPersistentContext(profile,{headless:true,executablePath:process.env.VGEN_TEST_CHROME||chromium.executablePath(),
 args:['--disable-extensions-except='+install,'--load-extension='+install,'--disable-background-networking']});
 await c.route(/^https?:/,r=>r.abort());
}
async function open(version){
 const p=await c.newPage();await p.goto(base);
 assert.deepEqual(await p.evaluate(()=>[chrome.runtime.id,chrome.runtime.getManifest().version]),[id,version]);return p;
}
try{
 await fs.cp(older,install,{recursive:true});await launch();
 let p=await open(oldVersion);
 await rpc(p,{type:'save-patch',config:{theme:'dark',keepUnread:true},featureChoice:'keepUnread'});
 await rpc(p,{type:'data-restore',backup:{format:'VGenToolNya-user-data',schemaVersion:1,settings:{theme:'dark'},clients:[{id:'release-sample-client',username:'fixture',note:'Local synthetic note'}],presets:[{id:'release-sample-preset',kind:'title',name:'Fixture title',text:'A local preset',note:'A local note',schema:[]}]}});
 const keys=['aiServiceLocalV1','aiReviewLocalV1','communicationTranslationsV1'];
 await p.evaluate(()=>chrome.storage.local.set({aiServiceLocalV1:{provider:'deepseek',providers:{deepseek:{key:'fixture-not-real',defaultModel:'local-model'}}},aiReviewLocalV1:{corePrompt:'Local instruction'},communicationTranslationsV1:{['a'.repeat(64)]:{surface:'chat',value:'Local sample cache',used:Date.now()}}}));
 const before=await rpc(p,{type:'load'}),raw=await p.evaluate(k=>chrome.storage.local.get(k),keys);
 // The only loaded Chrome profile and extension directory are the fixture paths.
 const manager=await c.newPage();await manager.goto('chrome://extensions/');
 const devMode=manager.locator('extensions-toolbar #devMode');
 await devMode.waitFor({timeout:6000});
 if(!await devMode.evaluate(e=>e.checked))await devMode.click();
 await manager.waitForTimeout(180);
 const item=manager.locator('extensions-item').filter({hasText:'VGenToolNya'});
 await item.waitFor({timeout:8000});
 const reload=item.locator('#dev-reload-button');
 await reload.waitFor({timeout:8000});
 await fs.cp(newer,install,{recursive:true,force:true});
 await reload.click();
 await manager.waitForTimeout(650);
 console.log('Isolated manager state',await item.evaluate(e=>({extensionVersion:e.data?.version,enabled:e.data?.state,disableReasons:e.data?.disableReasons,label:e.shadowRoot?.textContent?.trim().slice(0,160)})));
 p=await open(newVersion);
 async function verify(){
  const after=await rpc(p,{type:'load'});
  for(const k of ['theme','keepUnread','presets','clients','localePacks'])assert.deepEqual(after[k],before[k],k);
  assert.deepEqual(await p.evaluate(k=>chrome.storage.local.get(k),keys),raw);
  const permissions=await p.evaluate(()=>chrome.permissions.getAll());
  assert.ok(permissions.permissions.includes('scripting'));
 }
 await verify();
 await c.close();c=undefined;await launch();
 p=await open(newVersion);await verify();
 console.log('PASS actual Extensions UI Reload and restart, same original isolated profile/folder and ID, new scripting permission, settings, data and AI records retained.');
}finally{await c?.close();if(path.dirname(work)===os.tmpdir()&&path.basename(work).startsWith('vgn-beta-reload-'))await fs.rm(work,{recursive:true,force:true,maxRetries:4})}
