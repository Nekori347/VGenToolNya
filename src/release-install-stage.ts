import {createIDBConnection} from './idb-connection';

import {buildInfo} from './build-info';
import {releaseTrustRoot} from './release-install-trust-root';
import {downloadReleaseProof,downloadReleasePackage,releaseInstallOrigins} from './release-install-download';
import {requireUpdateTarget,verifyReleaseProof,verifyInstallArchive,type ReleaseSignedDescriptor} from './release-install-proof';
import type {ReleaseInfo} from './release-index';

export const releaseAutoDownloadKey='releasePrepareAutoV1';
export const releasePrepareEvent='release-update-prepared-state';
export type SignedEnvelope={manifest:Uint8Array;signature:Uint8Array};
export type PreparedUpdate=SignedEnvelope&{zip:Uint8Array;release:ReleaseInfo;preparedAt:number};
const connection=createIDBConnection(()=>indexedDB.open('vgentoolnya-signed-updates',1),d=>d.createObjectStore('state'),undefined,'update-storage');
type RecordKey='directory'|'current-proof'|'prepared'|'journal'|'receipt'|'auto-progress';
export const releaseRecords={
 async get<T>(key:RecordKey):Promise<T|undefined>{
  const t=await connection.transaction('state','readonly');
  return new Promise((resolve,reject)=>{
   const r=t.objectStore('state').get(key);
   t.oncomplete=()=>resolve(r.result);
   t.onerror=t.onabort=()=>reject(Error('update-storage'));
  });
 },
 async set(key:RecordKey,value:unknown){
  return this.write([[key,value]]);
 },
 async write(entries:readonly (readonly [RecordKey,unknown])[]){
  const t=await connection.transaction('state','readwrite',{durability:'strict'});
  return new Promise<void>((resolve,reject)=>{
   const store=t.objectStore('state');
   t.oncomplete=()=>resolve();
   t.onerror=t.onabort=()=>reject(Error('update-storage'));
   try{
    for(const [key,value] of entries)if(value===undefined||value===null)store.delete(key);else store.put(value,key);
   }catch{t.abort();reject(Error('update-storage'))}
  });
 }
};
export function hasReleaseTrustRoot(){return !!releaseTrustRoot}
export function updaterInstalled(){
 return {version:buildInfo.version,manifestVersion:chrome.runtime.getManifest().version,channel:buildInfo.channel};
}
export function sameRelease(a:ReleaseInfo,b:ReleaseInfo){
 return a.tag===b.tag&&a.manifestVersion===b.manifestVersion&&a.sha256===b.sha256;
}
export async function hasReleaseDownloadAccess(){
 try{return !!chrome.permissions&&await chrome.permissions.contains({origins:[...releaseInstallOrigins]})}catch{return false}
}
export async function grantReleaseDownloadAccess(){
 try{return !!chrome.permissions&&await chrome.permissions.request({origins:[...releaseInstallOrigins]})}catch{return false}
}
export async function getPreparedUpdate(target:ReleaseInfo){
 const record=await releaseRecords.get<PreparedUpdate>('prepared');
 return record&&sameRelease(record.release,target)?record:undefined;
}
async function proofFor(envelope:SignedEnvelope,target?:ReleaseInfo){
 if(!releaseTrustRoot)throw Error('untrusted-release');
 return verifyReleaseProof(envelope.manifest,envelope.signature,releaseTrustRoot,target);
}
export async function getCurrentReleaseProof():Promise<ReleaseSignedDescriptor>{
 const installed=updaterInstalled();
 const verify=async (packet:SignedEnvelope)=>{
  const p=await proofFor(packet);
  if(p.tag!=='v'+installed.version||p.manifestVersion!==installed.manifestVersion||p.commit!==buildInfo.commit||p.channel!==installed.channel)throw Error('current-proof');
  return p;
 };
 const cached=await releaseRecords.get<SignedEnvelope>('current-proof');
 if(cached)try{return await verify(cached)}catch{}
 if(!await hasReleaseDownloadAccess())throw Error('download-permission');
 const signal=AbortSignal.timeout(30_000);
 const from=await downloadReleaseProof({tag:'v'+installed.version,manifestVersion:installed.manifestVersion,sha256:'0'.repeat(64)},signal);
 const p=await verify(from);
 await releaseRecords.set('current-proof',from);
 return p;
}
export async function validatePrepared(record:PreparedUpdate,target:ReleaseInfo){
 if(!sameRelease(record.release,target))throw Error('untrusted-release');
 const d=await proofFor(record,target);
 const files=await verifyInstallArchive(record.zip,d,updaterInstalled(),chrome.runtime.getManifest() as unknown as Record<string,unknown>);
 return {d,files};
}
export async function prepareSignedUpdate(target:ReleaseInfo,prepareOptions:{automatic?:boolean;onStage?:(stage:'proof'|'download'|'verify')=>void}={}){
 if(!hasReleaseTrustRoot())throw Error('untrusted-release');
 if(!navigator.locks)throw Error('unsupported-browser');
 const work=async()=>{
  const old=await getPreparedUpdate(target);
  if(old)try{await validatePrepared(old,target);return old}catch{await releaseRecords.set('prepared',undefined)}
  const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),80_000);
  // A removed optional permission need not revoke either update origin (and
  // a broader grant can still cover one). Chrome is authoritative after removal.
  const revoke=(removed:chrome.permissions.Permissions)=>{
   if(removed.origins?.length)void hasReleaseDownloadAccess().then(granted=>{if(!granted)ctl.abort(Error('download-permission'))});
  };
  const disable=(changes:Record<string,chrome.storage.StorageChange>,area:string)=>{
   if(area==='local'&&Object.hasOwn(changes,releaseAutoDownloadKey)&&changes[releaseAutoDownloadKey].newValue!==true)ctl.abort(Error('download-disabled'));
  };
  const requireActiveDependencies=async()=>{
   ctl.signal.throwIfAborted();
   if(!await hasReleaseDownloadAccess())throw Error('download-permission');
   if(prepareOptions.automatic&&(await chrome.storage.local.get(releaseAutoDownloadKey))[releaseAutoDownloadKey]!==true)throw Error('download-disabled');
   ctl.signal.throwIfAborted();
  };
  chrome.permissions.onRemoved.addListener(revoke);
  if(prepareOptions.automatic)chrome.storage.onChanged.addListener(disable);
  try{
   // An automatic request can have waited for a manual preparation's lock.
   await requireActiveDependencies();
   prepareOptions.onStage?.('proof');
   const envelope=await downloadReleaseProof(target,ctl.signal),d=await proofFor(envelope,target);
   requireUpdateTarget(d,updaterInstalled());
   prepareOptions.onStage?.('download');
   const zip=await downloadReleasePackage(target,ctl.signal);
   prepareOptions.onStage?.('verify');
   await verifyInstallArchive(zip,d,updaterInstalled(),chrome.runtime.getManifest() as unknown as Record<string,unknown>);
   await requireActiveDependencies();
   const next={...envelope,zip,release:target,preparedAt:Date.now()};
   await releaseRecords.set('prepared',next);
   void chrome.runtime.sendMessage({type:releasePrepareEvent}).catch(()=>{});
   return next;
  }finally{
   clearTimeout(timer);chrome.permissions.onRemoved.removeListener(revoke);chrome.storage.onChanged.removeListener(disable);
  }
 };
 return navigator.locks.request('vgtn-release-download',{mode:'exclusive'},work);
}
export type AutoPrepareProgress={target:ReleaseInfo;state:'downloading'|'failed'|'manual-required';at:number;installed?:string};
let autoPreparation:Promise<PreparedUpdate|undefined>|undefined;
export async function getAutoPrepareProgress(target:ReleaseInfo){
 const value=await releaseRecords.get<AutoPrepareProgress>('auto-progress');
 if(!value||!sameRelease(value.target,target))return undefined;
 if(value.state==='manual-required')return value.installed===updaterInstalled().manifestVersion?value:undefined;
 if(!(await chrome.storage.local.get(releaseAutoDownloadKey))[releaseAutoDownloadKey])return undefined;
 return value.state==='downloading'&&Date.now()-value.at>120_000?{...value,state:'failed' as const}:value;
}
export async function recordManualUpdateRequired(target:ReleaseInfo){
 return announceProgress({target,state:'manual-required',at:Date.now(),installed:updaterInstalled().manifestVersion});
}
async function announceProgress(value?:AutoPrepareProgress){
 await releaseRecords.set('auto-progress',value);
 void chrome.runtime.sendMessage({type:releasePrepareEvent}).catch(()=>{});
}
export async function autoPrepareSignedUpdate(available:ReleaseInfo|null){
 if(!available||!hasReleaseTrustRoot()||(await chrome.storage.local.get(releaseAutoDownloadKey))[releaseAutoDownloadKey]!==true||!await hasReleaseDownloadAccess())return;
 if(autoPreparation)return autoPreparation;
 const target=available;
 const job=(async()=>{
  try{
   if((await getAutoPrepareProgress(target))?.state==='manual-required')return;
   const existing=await getPreparedUpdate(target);
   if(existing)try{await validatePrepared(existing,target);return existing}catch{/* Re-fetch invalid local cached data. */}
   await announceProgress({target,state:'downloading',at:Date.now()});
   const saved=await prepareSignedUpdate(target,{automatic:true});
   await announceProgress();return saved;
  }catch(e){
   if(e instanceof Error&&e.message==='manual-required-release')await recordManualUpdateRequired(target).catch(()=>{});
   else await announceProgress({target,state:'failed',at:Date.now()}).catch(()=>{});
   throw e
  }
 })().finally(()=>{if(autoPreparation===job)autoPreparation=undefined});
 autoPreparation=job;return job;
}
