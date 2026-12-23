/** Opt-in chrome-extension installation. All network and signature checks belong to the caller. */
export type FileProof = { bytes: number; sha256: string };
export type FileProofMap = Record<string, FileProof>;
export type InstallVersions = { from: string; to: string };
export type InstallJournal = {
 schema:1; phase:'writing'|'installed'|'rollback-needed'; versions:InstallVersions;
 current:FileProofMap; target:FileProofMap; backup:Map<string,Uint8Array>; touched:string[];
};
type Permission = 'granted'|'denied'|'prompt';
type InstallDir = FileSystemDirectoryHandle & {queryPermission(descriptor:{mode:'readwrite'}):Promise<Permission>};
type Dependencies = {
 loadJournal():Promise<InstallJournal|null>;
 saveJournal(value:InstallJournal|null):Promise<void>;
 probe(path:string,bytes:Uint8Array):Promise<boolean>;
 verifyRuntime?(expectedVersion:string):Promise<boolean>;
 commitInstallation?(version:string):Promise<void>;
 expectedExtensionId?:string;
 progress?(stage:string,finished:number,total:number):void;
};
const manifestPath='manifest.json';
const maxFile=32*1024*1024,maxTotal=128*1024*1024;
const clone=<T>(value:T):T=>structuredClone(value);
const code=(value:unknown)=>typeof value==='object'&&value!==null&&'name' in value?value.name:'';
const fail=(message:string):never=>{throw new Error(message)};
const claim=(map:FileProofMap,path:string)=>Object.hasOwn(map,path)?map[path]:undefined;
const equal=(a?:FileProof,b?:FileProof)=>!!a&&!!b&&a.bytes===b.bytes&&a.sha256===b.sha256;
const ordered=(a:string,b:string)=>a<b?-1:a>b?1:0;
const bytesOf=(a:Uint8Array):ArrayBuffer=>new Uint8Array(a).buffer;
const safePath=(path:string)=>{
 const parts=path.split('/');
 return path.length<=320&&parts.length<=12&&parts.every(p=>/^[A-Za-z0-9_][A-Za-z0-9_.-]{0,127}$/.test(p)&&!p.endsWith('.')&&!/^(?:CON|PRN|AUX|NUL|COM[0-9]|LPT[0-9])(?:\.|$)/i.test(p));
};
const versionParts=(version:string)=>{
 if(typeof version!=='string'||!/^(?:0|[1-9][0-9]{0,4})(?:\.(?:0|[1-9][0-9]{0,4})){0,3}$/.test(version))fail('update-install-version-invalid');
 const p=version.split('.').map(Number);if(p.some(n=>n>65535))fail('update-install-version-invalid');
 while(p.length<4)p.push(0);return p;
};
const later=(from:string,to:string)=>{
 const a=versionParts(from),b=versionParts(to);
 for(let i=0;i<4;i++)if(a[i]!==b[i])return b[i]>a[i];return false;
};
function validateProofs(current:FileProofMap,target?:FileProofMap){
 const paths=new Map<string,string>();
 for(const map of target?[current,target]:[current]){
  if(!map||typeof map!=='object'||Array.isArray(map))fail('update-install-list-invalid');
  const items=Object.entries(map);
  if(!items.length||items.length>1024||!Object.hasOwn(map,manifestPath))fail('update-install-list-invalid');
  let total=0;
  for(const [path,p] of items){
   if(!safePath(path)||!p||!Number.isSafeInteger(p.bytes)||p.bytes<0||p.bytes>maxFile||!/^[0-9a-f]{64}$/.test(p.sha256))fail('update-install-list-invalid');
   if(path===manifestPath&&(p.bytes<10||p.bytes>128*1024))fail('update-install-list-invalid');
   total+=p.bytes;const fold=path.toLowerCase();
   if(paths.has(fold)&&paths.get(fold)!==path)fail('update-install-path-conflict');
   paths.set(fold,path);
  }
  if(total>maxTotal)fail('update-install-list-invalid');
 }
 for(const name of paths.keys()){
  const parts=name.split('/');
  for(let i=1;i<parts.length;i++)if(paths.has(parts.slice(0,i).join('/')))fail('update-install-path-conflict');
 }
}
const sha=async(data:Uint8Array)=>{
 const digest=new Uint8Array(await crypto.subtle.digest('SHA-256',bytesOf(data)));
 return [...digest].map(b=>b.toString(16).padStart(2,'0')).join('');
};
const proofOK=async(data:Uint8Array,proof:FileProof)=>data.length===proof.bytes&&await sha(data)===proof.sha256;
async function manifestInfo(data:Uint8Array,expected?:string){
 let parsed: {version:string;manifest_version:number;key:string};
 try{ parsed=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(data)); }catch{ fail('update-install-manifest-invalid'); }
 if(!parsed||parsed.manifest_version!==3||typeof parsed.key!=='string'||parsed.key.length>8192||!/^[A-Za-z0-9+/]+={0,2}$/.test(parsed.key))fail('update-install-manifest-invalid');
 versionParts(parsed.version);
 if(expected!==undefined&&parsed.version!==expected)fail('update-install-version-mismatch');
 let key:Uint8Array;
 try{ key=Uint8Array.from(atob(parsed.key),c=>c.charCodeAt(0)); }catch{ fail('update-install-manifest-invalid'); }
 if(!key.length)fail('update-install-manifest-invalid');
 const id=(await sha(key)).slice(0,32).replace(/[0-9a-f]/g,h=>String.fromCharCode(97+Number.parseInt(h,16)));
 return {id,version:parsed.version};
}
async function ioPermission(dir:FileSystemDirectoryHandle){
 if(typeof (dir as InstallDir)?.queryPermission!=='function'||await (dir as InstallDir).queryPermission({mode:'readwrite'})!=='granted')fail('update-install-permission-required');
}
async function getParent(root:FileSystemDirectoryHandle,path:string,create=false){
 const steps=path.split('/'),name=steps.pop()!;
 try{
  for(const part of steps)root=await root.getDirectoryHandle(part,{create});
  return {root,name};
 }catch(e){if(!create&&code(e)==='NotFoundError')return null;throw e;}
}
async function entry(root:FileSystemDirectoryHandle,path:string){
 const where=await getParent(root,path);if(!where)return null;
 try{return await where.root.getFileHandle(where.name);}
 catch(e){if(code(e)==='NotFoundError')return null;throw e;}
}
async function getBytes(h:FileSystemFileHandle, expected?:number){
 const file=await h.getFile();
 if(file.size>maxFile||(expected!==undefined&&file.size!==expected))fail('update-install-file-mismatch');
 const bytes=new Uint8Array(await file.arrayBuffer());
 if(bytes.length!==file.size)fail('update-install-file-mismatch');
 return bytes;
}
async function checkFile(dir:FileSystemDirectoryHandle,path:string,proof:FileProof){
 const handle=await entry(dir,path);
 if(!handle)fail('update-install-file-missing');
 const bytes=await getBytes(handle,proof.bytes);
 if(!await proofOK(bytes,proof))fail('update-install-file-mismatch');
 return bytes;
}
async function put(handle:FileSystemFileHandle,data:Uint8Array){
 const transaction=await handle.createWritable({keepExistingData:false});
 try{await transaction.write(bytesOf(data));await transaction.close();}
 catch(e){try{await transaction.abort();}catch{}throw e;}
}
async function putAt(dir:FileSystemDirectoryHandle,path:string,data:Uint8Array,newPath=false,prior?:FileProof){
 const parent=await getParent(dir,path,true);
 // New file handles initially create empty files. Remove that exact handle if an
 // ordinary write fails before committing anything. An interrupted process may
 // leave an ambiguous placeholder; recovery deliberately will not delete it.
 if(newPath&&await entry(dir,path))fail('update-install-conflicts-with-existing-file');
 const handle=await parent.root.getFileHandle(parent.name,{create:!prior});
 if(prior&&!await proofOK(await getBytes(handle,prior.bytes),prior))fail('update-install-unexpected-change');
 try{await put(handle,data);}
 catch(e){
  if(newPath)try{
   const found=await entry(dir,path);
   if(found&&await found.isSameEntry(handle)&&(await found.getFile()).size===0)await deleteAt(dir,path);
  }catch{/* Let recovery preserve an ambiguous or inaccessible path. */}
  throw e;
 }
}
async function deleteAt(dir:FileSystemDirectoryHandle,path:string){
 const parent=await getParent(dir,path);if(parent)await parent.root.removeEntry(parent.name);
}

/** Inspects only the previously authorized folder, without acquiring grants,
 * writing probes, fetching proof, or returning paths or file contents. */
export type AuthorizedInstallState={state:'permission'|'wrong-folder'|'incomplete'|'match'|'reload'|'older';version?:string};
export async function inspectAuthorizedInstall(
 dir:FileSystemDirectoryHandle&{queryPermission(descriptor:{mode:'read'}):Promise<Permission>},
 runningVersion:string,expectedId:string,
):Promise<AuthorizedInstallState>{
 try{if(await dir.queryPermission({mode:'read'})!=='granted')return {state:'permission'}}
 catch{return {state:'permission'}}
 try{
  const manifest=await entry(dir,manifestPath);
  if(!manifest)return {state:'wrong-folder'};
  if((await manifest.getFile()).size>128*1024)return {state:'incomplete'};
  const bytes=await getBytes(manifest);
  const {id,version}=await manifestInfo(bytes);
  if(id!==expectedId)return {state:'wrong-folder'};
  const m=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));
  const required=new Set<unknown>(['options.html','build-info.json',m.background?.service_worker]);
  for(const value of Object.values(m.icons??{}))required.add(value);
  for(const script of Array.isArray(m.content_scripts)?m.content_scripts:[]){
   for(const kind of ['js','css'])for(const value of Array.isArray(script?.[kind])?script[kind]:[])required.add(value);
  }
  for(const rule of Array.isArray(m.web_accessible_resources)?m.web_accessible_resources:[]){
   for(const value of Array.isArray(rule?.resources)?rule.resources:[])if(typeof value==='string'&&!value.includes('*'))required.add(value);
  }
  if(required.size>256)return {state:'incomplete',version};
  for(const path of required){
   if(typeof path!=='string'||!safePath(path))return {state:'incomplete',version};
   const file=await entry(dir,path);
   if(!file||(await file.getFile()).size===0)return {state:'incomplete',version};
  }
  const build=await entry(dir,'build-info.json');
  if(!build||(await build.getFile()).size>128*1024)return {state:'incomplete',version};
  const packed=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(await getBytes(build)));
  if(packed.manifestVersion!==version)return {state:'incomplete',version};
  return {state:runningVersion===version?'match':later(runningVersion,version)?'reload':'older',version};
 }catch(e){
  return {state:code(e)==='NotAllowedError'||code(e)==='SecurityError'?'permission':'incomplete'};
 }
}

let localLock=false;
async function locked<T>(work:()=>Promise<T>):Promise<T>{
 const locks=globalThis.navigator?.locks;
 if(locks)return locks.request('vgentoolnya.release-install.v1',{ifAvailable:true},async lock=>{
  if(!lock)fail('update-install-in-progress');return work();
 });
 // A browser without a shared lock must not risk concurrent disk writes.
 if(typeof chrome!=='undefined'&&chrome.runtime?.id)fail('update-install-lock-unavailable');
 if(localLock)fail('update-install-in-progress');localLock=true;
 try{return await work();}finally{localLock=false;}
}

export function createReleaseInstaller(deps:Dependencies){
 const step=(stage:string,n:number,total:number)=>{try{deps.progress?.(stage,n,total);}catch{}};
 const activeRuntime=()=>typeof chrome!=='undefined'&&chrome.runtime?.id?chrome.runtime:undefined;
 const checkId=(id:string)=>{const expected=deps.expectedExtensionId??activeRuntime()?.id;if(expected&&id!==expected)fail('update-install-identity-mismatch');};
 const checkRuntimeVersion=(expected:string|undefined)=>{const active=activeRuntime()?.getManifest().version;if(active&&expected!==undefined&&active!==expected)fail('update-install-version-mismatch');return expected??active;};
 async function loadedProbe(dir:FileSystemDirectoryHandle){
  await ioPermission(dir);
  const path='vgentoolnya-install-check-'+crypto.randomUUID()+'.txt';
  if(await entry(dir,path))fail('update-install-probe-conflict');
  const nonce=crypto.getRandomValues(new Uint8Array(32));
  let h:FileSystemFileHandle|undefined;
  try{
   h=await dir.getFileHandle(path,{create:true});await put(h,nonce);
   if(!await deps.probe(path,nonce))fail('update-install-not-loaded-directory');
  }finally{
   if(h){
    const found=await entry(dir,path);
    if(!found||!await found.isSameEntry(h))fail('update-install-probe-changed');
    await dir.removeEntry(path);
   }
  }
 }
 async function scanCurrent(dir:FileSystemDirectoryHandle,current:FileProofMap,version?:string,report=false){
  const files=new Map<string,Uint8Array>();const names=Object.keys(current).sort(ordered);
  const manifest=await checkFile(dir,manifestPath,current[manifestPath]);
  const info=await manifestInfo(manifest,version);checkId(info.id);
  files.set(manifestPath,manifest);
  if(report)step('validate',1,names.length);
  for(const n of names)if(n!==manifestPath){files.set(n,await checkFile(dir,n,current[n]));if(report)step('validate',files.size,names.length);}
  return {info,files};
 }
 async function validateDirectory(dir:FileSystemDirectoryHandle,current:FileProofMap,version?:string,verifyLoaded=true){
  validateProofs(current);if(verifyLoaded)await ioPermission(dir);
  const {info}=await scanCurrent(dir,current,version);if(verifyLoaded)await loadedProbe(dir);
  return info;
 }
 async function recoveryState(dir:FileSystemDirectoryHandle,journal:InstallJournal,runtimeVersion?:string){
  validateProofs(journal.current,journal.target);
  if(journal.schema!==1||!later(journal.versions.from,journal.versions.to)||!Array.isArray(journal.touched))fail('update-install-journal-invalid');
  if(runtimeVersion!==undefined&&runtimeVersion!==journal.versions.from&&runtimeVersion!==journal.versions.to)fail('update-install-version-mismatch');
  const expectedOld=journal.current[manifestPath], expectedNew=journal.target[manifestPath];
  const h=await entry(dir,manifestPath);
  if(!h)fail('update-install-manifest-invalid');
  const live=await getBytes(h);
  let diskVersion:string;
  if(await proofOK(live,expectedOld))diskVersion=journal.versions.from;
  else if(await proofOK(live,expectedNew))diskVersion=journal.versions.to;
  else fail('update-install-manifest-invalid');
  const m=await manifestInfo(live,diskVersion);checkId(m.id);
  for(const [name,old] of Object.entries(journal.current)){
   const backup=journal.backup.get(name);
   if(!backup||!await proofOK(backup,old))fail('update-install-backup-invalid');
  }
  if((await manifestInfo(journal.backup.get(manifestPath)!,journal.versions.from)).id!==m.id)fail('update-install-identity-mismatch');
  const touched=new Set(journal.touched);
  const names=[...new Set([...Object.keys(journal.current),...Object.keys(journal.target)])];
  if([...touched].some(n=>!names.includes(n)))fail('update-install-journal-invalid');
  for(const n of names){
   const old=claim(journal.current,n), next=claim(journal.target,n);
   const f=await entry(dir,n);
   if(!f){
    if(old&&(!touched.has(n)||next))fail('update-install-unexpected-change');
    continue;
   }
   const bytes=await getBytes(f);
   if(old&&await proofOK(bytes,old))continue;
   if(touched.has(n)&&next&&await proofOK(bytes,next))continue;
   fail('update-install-unexpected-change');
  }
  return {diskVersion,names};
 }
 async function rollback(dir:FileSystemDirectoryHandle,journal:InstallJournal,runtimeVersion:string|undefined,checkLoaded:boolean){
  await ioPermission(dir);
  const {names}=await recoveryState(dir,journal,runtimeVersion);
  if(checkLoaded)await loadedProbe(dir);
  const oldNames=names.filter(n=>n!==manifestPath&&claim(journal.current,n)).sort(ordered).concat(manifestPath);
  let done=0;step('restore',done,names.length);
  for(const name of oldNames){
   const old=journal.current[name],next=claim(journal.target,name);
   const h=await entry(dir,name);
   if(h&&await proofOK(await getBytes(h),old)){step('restore',++done,names.length);continue;}
   if(!journal.touched.includes(name))fail('update-install-unexpected-change');
   if(h&&(!next||!await proofOK(await getBytes(h),next)))fail('update-install-unexpected-change');
   await putAt(dir,name,journal.backup.get(name)!,!h,h?next:undefined);await checkFile(dir,name,old);
   step('restore',++done,names.length);
  }
  for(const name of names.filter(n=>!claim(journal.current,n))){
   if(await entry(dir,name)){
    if(!journal.touched.includes(name))fail('update-install-unexpected-change');
    await checkFile(dir,name,journal.target[name]);await deleteAt(dir,name);
   }
   step('restore',++done,names.length);
  }
  await scanCurrent(dir,journal.current,journal.versions.from);
  await deps.saveJournal(null);
  return {status:'restored' as const,version:journal.versions.from};
 }
 async function install(dir:FileSystemDirectoryHandle,current:FileProofMap,target:FileProofMap,packageFiles:Map<string,Uint8Array>,versions:InstallVersions){
  return locked(async()=>{
   await ioPermission(dir);
   if(await deps.loadJournal())fail('update-install-recovery-pending');
   current=clone(current);target=clone(target);versions=clone(versions);
   validateProofs(current,target);
   if(!later(versions.from,versions.to))fail('update-install-not-newer');
   checkRuntimeVersion(versions.from);
   if(packageFiles.size!==Object.keys(target).length)fail('update-install-package-invalid');
   const files=new Map<string,Uint8Array>();
   for(const [name,p] of Object.entries(target)){
    const pbytes=packageFiles.get(name);
    if(!(pbytes instanceof Uint8Array)||pbytes.length!==p.bytes)fail('update-install-package-invalid');
    const bytes=new Uint8Array(pbytes);
    if(!await proofOK(bytes,p))fail('update-install-package-invalid');files.set(name,bytes);
   }
   const next=await manifestInfo(files.get(manifestPath)!,versions.to);checkId(next.id);
   step('validate',0,Object.keys(current).length);
   const {info,files:backup}=await scanCurrent(dir,current,versions.from,true);
   if(info.id!==next.id)fail('update-install-identity-mismatch');
   for(const name of files.keys())if(!claim(current,name)&&await entry(dir,name))fail('update-install-conflicts-with-existing-file');
   await loadedProbe(dir);
   const journal:InstallJournal={schema:1,phase:'writing',versions,current,target,backup,touched:[]};
   await deps.saveJournal(clone(journal)); // Backup is durable before any managed mutation.
   const changes=Object.keys(target).filter(n=>!equal(claim(current,n),target[n]));
   const obsolete=Object.keys(current).filter(n=>!claim(target,n)).sort(ordered);
   let done=0;const total=changes.length+obsolete.length;
   step('write',done,total);
   const arm=async(path:string)=>{journal.touched.push(path);await deps.saveJournal(clone(journal));};
   try{
    for(const n of changes.filter(n=>n!==manifestPath).sort(ordered).concat(manifestPath)){
     const old=claim(current,n);
     if(old)await checkFile(dir,n,old);else if(await entry(dir,n))fail('update-install-conflicts-with-existing-file');
     await arm(n);
     await putAt(dir,n,files.get(n)!,!old,old);await checkFile(dir,n,target[n]);
     step('write',++done,total);
    }
    await scanCurrent(dir,target,versions.to);
    for(const n of obsolete){await checkFile(dir,n,current[n]);await arm(n);await deleteAt(dir,n);step('write',++done,total);}
    for(const n of obsolete)if(await entry(dir,n))fail('update-install-unexpected-change');
    journal.phase='installed';await deps.saveJournal(clone(journal));
    return {status:'installed' as const,version:versions.to};
   }catch(error){
    journal.phase='rollback-needed';
    try{await deps.saveJournal(clone(journal));}catch{/* Last durable touched list remains. */}
    try{await rollback(dir,journal,versions.from,false);}
    catch{return {status:'recovery-required' as const,version:versions.from,error};}
    return {status:'rolled-back' as const,version:versions.from,error};
   }
  });
 }
 async function inspectRecovery(dir?:FileSystemDirectoryHandle){
  const journal=await deps.loadJournal();if(!journal)return null;
  const base={phase:journal.phase,versions:clone(journal.versions)};
  if(!dir)return base;
  try{return {...base,diskVersion:(await recoveryState(dir,journal)).diskVersion};}
  catch{return {...base,diskVersion:null};}
 }
 async function validateRecoveryDirectory(dir:FileSystemDirectoryHandle){
  return locked(async()=>{
   await ioPermission(dir);
   const journal=await deps.loadJournal();if(!journal)fail('update-install-no-recovery');
   const state=await recoveryState(dir,journal,activeRuntime()?.getManifest().version);
   await loadedProbe(dir);
   return state.diskVersion;
  });
 }
 async function restore(dir:FileSystemDirectoryHandle,runtimeVersion?:string){
  return locked(async()=>{const journal=await deps.loadJournal();if(!journal)fail('update-install-no-recovery');return rollback(dir,journal,checkRuntimeVersion(runtimeVersion),true);});
 }
 async function complete(dir:FileSystemDirectoryHandle,runtimeVersion:string){
  return locked(async()=>{
   const journal=await deps.loadJournal();if(!journal)return false;
   if(journal.phase!=='installed'||runtimeVersion!==journal.versions.to)return false;
   checkRuntimeVersion(runtimeVersion);
   await validateDirectory(dir,journal.target,runtimeVersion);
   for(const n of Object.keys(journal.current))if(!claim(journal.target,n)&&await entry(dir,n))fail('update-install-unexpected-change');
   // A successful write and a matching manifest do not prove the replacement
   // worker actually started; retain the journal until the worker replies.
   if(deps.verifyRuntime&&!await deps.verifyRuntime(runtimeVersion))fail('update-install-worker-unavailable');
   if(deps.commitInstallation)await deps.commitInstallation(runtimeVersion);
   else await deps.saveJournal(null);
   return true;
  });
 }
 return {validateDirectory,install,inspectRecovery,validateRecoveryDirectory,restore,complete};
}
