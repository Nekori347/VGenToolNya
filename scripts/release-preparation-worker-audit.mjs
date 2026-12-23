// Isolated Chromium worker; published signed assets are supplied by the operator, never fetched online.
// node scripts/release-preparation-worker-audit.mjs <archive-dir> <chrome> <new-evidence-dir>
import fs from 'node:fs/promises';import path from 'node:path';import assert from 'node:assert/strict';import {fileURLToPath} from 'node:url';import {build} from 'esbuild';import {chromium} from 'playwright';
const root=path.dirname(path.dirname(fileURLToPath(import.meta.url))),[archive,chrome,evidence]=process.argv.slice(2);
const slot=path.resolve(evidence,'extension'),old=path.join(archive,'0.3.3'),from='0.3.3',to='0.3.5',target=(JSON.parse(await fs.readFile(path.join(archive,'index.json'),'utf8'))).stable;
const meta=JSON.parse(await fs.readFile(path.join(old,'manifest.json'),'utf8')),buildinfo=JSON.parse(await fs.readFile(path.join(old,'build-info.json'),'utf8'));
await fs.mkdir(evidence,{recursive:false});await fs.cp(old,slot,{recursive:true});await fs.mkdir(path.join(slot,'fixture'));
for(const v of [to,from])for(const ext of ['.zip','.update.sig','.update.json']){const filename='VGenToolNya-'+v+ext;await fs.copyFile(path.join(archive,filename),path.join(slot,'fixture',filename));}
await build({stdin:{contents:`import * as stage from './src/release-install-stage';import {verifyReleaseProof} from './src/release-install-proof';import {releaseTrustRoot} from './src/release-install-trust-root';import {createReleaseInstaller} from './src/release-install-fs';import {parseVerifiedReleaseZip} from './src/release-install-zip';chrome.runtime.onMessage.addListener((m,s,respond)=>{if(m==='wake-b7')respond('ok')});globalThis.auditB7={...stage,verifyReleaseProof,releaseTrustRoot,createReleaseInstaller,parseVerifiedReleaseZip};`,resolveDir:root,loader:'ts'},bundle:true,platform:'browser',format:'iife',define:{__BUILD_INFO__:JSON.stringify(buildinfo)},outfile:path.join(slot,meta.background.service_worker)});
await fs.writeFile(path.join(slot,'probe.html'),'<!doctype html><title>Isolated B7 audit</title>');
const profile=path.resolve(evidence,'profile');const ctx=await chromium.launchPersistentContext(profile,{executablePath:chrome,headless:true,ignoreDefaultArgs:['--disable-extensions'],args:['--load-extension='+slot,'--disable-extensions-except='+slot,'--disable-background-networking','--no-first-run','--host-resolver-rules=MAP * ~NOTFOUND']});
try{
 const page=await ctx.newPage();await page.goto('chrome-extension://bcnlejchifdbkmmbfgehcdoibdcmbnni/probe.html');await page.evaluate(()=>chrome.runtime.sendMessage('wake-b7'));
 const worker=ctx.serviceWorkers()[0]??await ctx.waitForEvent('serviceworker',{timeout:12000});
 const data=await worker.evaluate(async({target,to,from})=>{
  const A=globalThis.auditB7,ok=(v,m)=>{if(!v)throw Error(m)},wait=()=>new Promise(r=>setTimeout(r,15)),key=A.releaseAutoDownloadKey,results=[];
  const fixtureFetch=globalThis.fetch.bind(globalThis),nativeGrants=await chrome.permissions.getAll(),listeners=new Set(),stages=[];
  let calls=[],effective=true,paused=false,signal;
  const fixture=async filename=>new Uint8Array(await (await fixtureFetch(chrome.runtime.getURL('fixture/'+filename))).arrayBuffer());
  // Signed bytes, WebCrypto, storage events, IndexedDB, Web Locks and service worker are real;
  // the server, optional origin grant transitions, dialog and loaded-directory echo are fixtures.
  chrome.permissions.contains=async p=>Boolean(p.origins?.length===2&&effective);
  chrome.permissions.onRemoved.addListener=fn=>listeners.add(fn);
  chrome.permissions.onRemoved.removeListener=fn=>listeners.delete(fn);
  const fire=removed=>listeners.forEach(fn=>fn(removed));
  globalThis.fetch=async(url,opts)=>{const canonical='https://github.com/Nekori347/VGenToolNya/releases/download/v'+to+'/VGenToolNya-'+to;ok(url.startsWith(canonical),'unexpected URL');const suffix=url.slice(canonical.length);ok(['.zip','.update.sig','.update.json'].includes(suffix),'unexpected asset');calls.push(suffix);
   if(paused){signal=opts.signal;while(paused&&!signal.aborted)await wait();signal.throwIfAborted()}
   const bytes=await fixture('VGenToolNya-'+to+suffix),res=new Response(bytes,{headers:{'content-length':String(bytes.length)}});Object.defineProperty(res,'url',{value:url});return res;};
  for(const automatic of [false,true])for(const action of ['unrelated-writes','downloads','other-origin','covered-origin','disable','delete','revoke-github','revoke-cdn','clean']){
   await A.releaseRecords.set('prepared',undefined);await chrome.storage.local.set({[key]:true,keep:'no-change'});await wait();
   calls=[];effective=true;paused=true;signal=null;
   const result=(automatic?A.autoPrepareSignedUpdate(target):A.prepareSignedUpdate(target,{onStage:s=>stages.push(s)})).then(()=>({ok:true}),e=>({ok:false,error:String(e.message)}));let i=0;while(!signal&&i++<200)await wait();ok(signal,'no pending fetch '+action);
   if(action==='unrelated-writes')for(let i=0;i<3;i++)await chrome.storage.local.set({fxCache:{at:i},settings:{language:'custom',value:i}});
   if(action==='disable')await chrome.storage.local.set({[key]:false});
   if(action==='delete')await chrome.storage.local.remove(key);
   if(action==='downloads')fire({permissions:['downloads']});
   if(action==='other-origin')fire({origins:['https://api.openai.com/*']});
   if(action==='covered-origin')fire({origins:['https://github.com/*']});
   if(action.startsWith('revoke-')){effective=false;fire({origins:[action==='revoke-cdn'?'https://release-assets.githubusercontent.com/*':'https://github.com/*']})}
   await wait();paused=false;const res=await result,record=await A.getPreparedUpdate(target),expected=!action.startsWith('revoke-')&&!(automatic&&['disable','delete'].includes(action));
   ok(res.ok===expected&&Boolean(record)===expected,JSON.stringify({automatic,action,res,record:!!record}));ok(calls.length===(expected?3:1),'unexpected repeats');ok(listeners.size===0,'leaked listener');
   let files=0;if(record)files=(await A.validatePrepared(record,target)).files.size;
   results.push({automatic,action,...res,requests:[...calls],files});
  }
  // Exercise an actual in-place transaction on OPFS, outside all real installs & authenticated profiles.
  const bytes=(v,ext)=>fixture('VGenToolNya-'+v+ext),oldProof=await A.verifyReleaseProof(await bytes(from,'.update.json'),await bytes(from,'.update.sig'),A.releaseTrustRoot),oldFiles=await A.parseVerifiedReleaseZip(await bytes(from,'.zip'),oldProof.files);
  const seed=await (await navigator.storage.getDirectory()).getDirectoryHandle('isolated-install',{create:true});
  async function entry(name,create=false){const parts=name.split('/');let d=seed;for(const p of parts.slice(0,-1))d=await d.getDirectoryHandle(p,{create});return d.getFileHandle(parts.at(-1),{create});}
  async function read(name){return new Uint8Array(await (await (await entry(name)).getFile()).arrayBuffer());}
  async function write(n,bytes){const file=await entry(n,true),w=await file.createWritable();await w.write(bytes);await w.close();}
  for(const [n,b] of oldFiles)await write(n,b);await write('fixture-user-note.txt',new TextEncoder().encode('keep-fixture'));await chrome.storage.local.set({preUpgradeSetting:'preserve'});
  const hashes=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b))).map(x=>x.toString(16).padStart(2,'0')).join('');
  Object.defineProperty(seed,'queryPermission',{value:async()=> 'granted'});
  const installer=A.createReleaseInstaller({loadJournal:async()=>await A.releaseRecords.get('journal')??null,saveJournal:v=>A.releaseRecords.set('journal',v),probe:async(p,b)=>await hashes(await read(p))===await hashes(b),expectedExtensionId:chrome.runtime.id});
  const {d,files}=await A.validatePrepared(await A.getPreparedUpdate(target),target);
  const ret=await installer.install(seed,oldProof.files,d.files,files,{from:oldProof.manifestVersion,to:d.manifestVersion});
  let verified=0;for(const [n,hash] of Object.entries(d.files)){ok(await hashes(await read(n))===hash.sha256,'wrong installed bytes '+n);verified++;}
  const j=await A.releaseRecords.get('journal');ok(new TextDecoder().decode(await read('fixture-user-note.txt'))==='keep-fixture','lost extra');ok((await chrome.storage.local.get('preUpgradeSetting')).preUpgradeSetting==='preserve','lost settings');
  return {scope:'Current preparation/installation modules in an isolated Chromium MV3 worker with previously published signed .33/.35 bytes; permission events and HTTP are fixture boundaries, disk is real origin-private FS, not the user installed directory; not a reload test.',from:oldProof.manifestVersion,to:d.manifestVersion,nativeGrants,results,stages,install:{verified,ret,journal:j?.phase,extraPreserved:true,settingPreserved:true}};
 },{target,to,from});await fs.writeFile(path.join(evidence,'results.json'),JSON.stringify(data,null,2));assert.equal(data.results.length,18);console.log(JSON.stringify({matrix:data.results.length,install:data.install}));
}finally{await ctx.close()}