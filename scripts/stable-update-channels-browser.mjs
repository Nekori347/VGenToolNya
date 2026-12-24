import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {chromium} from 'playwright';

const [beta1,beta2,beta3,stable,zip,flag]=process.argv.slice(2);
assert.ok(beta1&&beta2&&beta3&&stable&&zip,'Pass three previous packages, stable extension path, stable ZIP, [--live]');
const live=flag==='--live', {id}=JSON.parse(await fs.readFile('extension-identity.json','utf8'));
const read=async p=>JSON.parse(await fs.readFile(path.join(p,'manifest.json'),'utf8'));
const manifest=await read(stable),lastBeta=await read(beta3);
const sha256=createHash('sha256').update(await fs.readFile(zip)).digest('hex');
const stableRecord={tag:'v'+manifest.version_name,manifestVersion:manifest.version,sha256};
const index='https://raw.githubusercontent.com/Nekori347/VGenToolNya/main/updates.json';
const link='https://github.com/Nekori347/VGenToolNya/releases/download/'+stableRecord.tag+'/VGenToolNya-'+manifest.version_name+'.zip';
const ordinary={schema:1,stable:stableRecord,beta:{tag:'v'+lastBeta.version_name,manifestVersion:lastBeta.version,sha256:'b'.repeat(64)}};
const future={...ordinary,beta:{tag:'v0.3.1-beta.1',manifestVersion:'0.3.1.1',sha256:'f'.repeat(64)}};
const proof=[];
for(const directory of [beta1,beta2,beta3,stable]){
 const ext=path.resolve(directory),version=await read(ext),isBeta=version.version_name.includes('-beta.');
 const ctx=await chromium.launchPersistentContext('',{
  headless:true,executablePath:process.env.VGEN_TEST_CHROME||chromium.executablePath(),
  ...(live&&process.env.VGEN_READONLY_PROXY?{proxy:{server:process.env.VGEN_READONLY_PROXY}}:{}),
  args:['--disable-extensions-except='+ext,'--load-extension='+ext,'--disable-background-networking']
 });
 try{
  await ctx.route(/^https?:/,r=>r.request().url()===index&&live?r.continue():r.abort());
  const w=ctx.serviceWorkers().find(sw=>sw.url().includes(id))??await ctx.waitForEvent('serviceworker');
  await w.evaluate(({index,fixture,live})=>{
   const fetchNative=globalThis.fetch.bind(globalThis);
   globalThis.stableProof=[];
   globalThis.fetch=async(url,init)=>{
    if(String(url)!==index)throw Error('Outside update index in isolated fixture');
    const response=live?await fetchNative(url,init):Response.json(fixture);
    globalThis.stableProof.push({status:response.status,credentials:init?.credentials,method:init?.method||'GET'});
    return response;
   };
  },{index,fixture:isBeta?ordinary:future,live});
  const page=await ctx.newPage();await page.goto('chrome-extension://'+id+'/options.html#about');
  const update=page.locator('.sf-release-update');
  await update.waitFor();
  await update.locator('button.sf-release-check').click();
  await update.locator('button.sf-release-check:not(:disabled)').waitFor();
  const {ok,value}=await page.evaluate(()=>chrome.runtime.sendMessage({type:'release-update-status'}));
  assert.ok(ok);assert.deepEqual(await page.evaluate(()=>[chrome.runtime.getManifest().version,chrome.runtime.id]),[version.version,id]);
  assert.equal(value.state,isBeta?'available':'current',version.version_name);
  if(isBeta){
   assert.deepEqual(value.available,stableRecord);
   await update.locator('a[href="'+link+'"]').waitFor();
  }else{
   assert.equal(value.available,null);assert.equal(await update.locator('a[href*="/releases/download/"]').filter({visible:true}).count(),0);
  }
  const counted=await w.evaluate(()=>globalThis.stableProof);
  assert.deepEqual(counted,[{status:200,credentials:'omit',method:'GET'}]);
  proof.push({version:version.version,display:version.version_name,state:value.state,available:value.available,traffic:counted});
 }finally{await ctx.close()}
}
console.log(JSON.stringify({live,stableIgnoresNewerBeta:!live,proof},null,2));
