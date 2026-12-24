
import identity from '../../extension-identity.json';
import {createReleaseInstaller,type InstallJournal} from '../../src/release-install-fs';
import {autoPrepareSignedUpdate,getAutoPrepareProgress,getCurrentReleaseProof,getPreparedUpdate,grantReleaseDownloadAccess,hasReleaseDownloadAccess,hasReleaseTrustRoot,prepareSignedUpdate,recordManualUpdateRequired,releaseAutoDownloadKey,releaseRecords,updaterInstalled,validatePrepared} from '../../src/release-install-stage';
import type {ReleaseStatus} from '../../src/release-update-worker';
import {el} from '../../src/ui';
import {ui,uiNumber} from '../../src/locale/ui-language';
import {labelIcon} from '../../src/icons';
import {appendSettingsSwitch} from './settings-switch';
import {readReleaseRuntimeStatus} from '../../src/release-runtime-status';

const tr=(k:string,v:Record<string,string>={})=>ui('releaseInstall.'+k,v);
type Grant='granted'|'prompt'|'denied';
type InstallerDir=FileSystemDirectoryHandle&{
 queryPermission(o:{mode:'readwrite'}):Promise<Grant>;
 requestPermission(o:{mode:'readwrite'}):Promise<Grant>;
};
type WithPicker=Window&{showDirectoryPicker?:(o:{mode:'readwrite';id:string})=>Promise<InstallerDir>};
type Receipt={kind:'installed'|'restored';version:string};
type Recovery={phase:InstallJournal['phase'];versions:InstallJournal['versions']};
const topLevelOptions=()=>window.top===window&&location.protocol==='chrome-extension:'&&location.hostname===identity.id&&location.pathname==='/options.html'&&chrome.runtime.id===identity.id;
const allowEvent=(e:Event)=>e.isTrusted&&topLevelOptions();
const plainButton=(parent:HTMLElement,icon:string,text:string)=>{const b=el('button','',parent) as HTMLButtonElement;b.type='button';b.className='sf-release-check';labelIcon(b,icon,text);return b};
const errCode=(e:unknown)=>e instanceof Error?e.message:'';
const localIssue=(e:unknown)=>{
 const c=errCode(e);
 if(c==='download-permission')return 'downloadAccessNeeded';
 if(c==='manual-required-release')return 'manualRequired';
 if(c==='current-proof')return 'manualRequired';
 if(c==='update-install-file-missing'||c==='update-install-file-mismatch'||c==='update-install-not-loaded-directory'||c==='update-install-identity-mismatch'||c==='update-install-version-mismatch')return 'wrongDirectory';
 if(c==='update-install-permission-required')return 'reconnectRequired';
 if(c==='update-install-worker-unavailable')return 'workerNotReady';
 if(c==='update-install-conflicts-with-existing-file'||c==='update-install-unexpected-change')return 'localConflict';
 if(c==='update-install-in-progress'||c==='update-install-recovery-pending')return 'finishRecovery';
 return ['untrusted-release','asset-source','asset-size','asset-metadata'].includes(c)?'verificationFailed':'failed';
};
const readyPermission=async(dir:InstallerDir|undefined)=>{try{return !!dir&&await dir.queryPermission({mode:'readwrite'})==='granted'}catch{return false}};
async function checkLoadedProbe(path:string,expected:Uint8Array) {
 if(!topLevelOptions()||!/^vgentoolnya-install-check-[0-9a-f-]{36}\.txt$/.test(path))return false;
 try{
  const r=await fetch(chrome.runtime.getURL(path),{cache:'no-store',credentials:'omit',redirect:'error',signal:AbortSignal.timeout(4000)});
  if(!r.ok||r.redirected)return false;
  const b=new Uint8Array(await r.arrayBuffer());
  return b.length===expected.length&&expected.every((n,i)=>b[i]===n);
 }catch{return false}
}
export function mountReleaseInstaller(parent:HTMLElement){
 const area=el('section','',parent);area.className='sf-release-install';area.hidden=true;
 const noop={sync(_state:ReleaseStatus){},refresh(){}};
 if(!hasReleaseTrustRoot())return noop;
 el('h3',tr('heading'),area);
 if(!topLevelOptions()){
  el('p',tr('openFullDescription'),area).className='sf-note';
  const link=el('a',tr('openFull'),area) as HTMLAnchorElement;
  link.className='sf-about-link';link.href=chrome.runtime.getURL('options.html#about');link.target='_blank';link.rel='noopener';
  return {sync(v:ReleaseStatus){area.hidden=!v.supported},refresh(){}};
 }
 const picker=(window as WithPicker).showDirectoryPicker;
 if(typeof picker!=='function'){
  el('p',tr('browserFallback'),area).className='sf-note';
  return {sync(v:ReleaseStatus){area.hidden=!v.supported},refresh(){}};
 }
 const auto=appendSettingsSwitch(area,tr('autoDownload'),tr('autoDownloadHelp'));
 const hint=el('p',tr('hostScope'),area);hint.className='sf-note';
 const grantBar=el('div','',area);grantBar.className='sf-release-actions';
 const grant=plainButton(grantBar,'download',tr('grantDownload'));
 const select=plainButton(grantBar,'folder',tr('selectDirectory'));
 const connect=plainButton(grantBar,'refresh',tr('reconnect'));
 const info=el('span','',grantBar);info.className='sf-release-status';
 el('p',tr('manualFallback'),area).className='sf-note';
 const operations=el('div','',area);operations.className='sf-release-actions';
 const install=plainButton(operations,'download',tr('installNow'));
 const retry=plainButton(operations,'refresh',tr('retryDownload'));retry.hidden=true;
 const restore=plainButton(operations,'undo',tr('restore'));
 const reload=plainButton(operations,'refresh',tr('reload'));
 const status=el('p','',area);status.className='sf-release-status sf-release-install-status';status.setAttribute('role','status');status.setAttribute('aria-live','polite');
 const progress=el('progress','',area) as HTMLProgressElement;
 progress.hidden=true;progress.setAttribute('aria-label',tr('heading'));
 let latest:ReleaseStatus|undefined,dir:InstallerDir|undefined,authorized=false,access=false,busy=false,manualRequired=false,recovery:Recovery|null=null,epoch=0,actionFeedback=false;
 const message=(key:string,values:Record<string,string>={})=>{status.textContent=tr(key,values)};
 const feedback=(key:string,values:Record<string,string>={})=>{actionFeedback=true;message(key,values)};
 const step=(key:string,done?:number,total?:number)=>{
  message(key,done===undefined?{}:{done:uiNumber(done),total:uiNumber(total??0)});
  progress.hidden=!(total>0);progress.value=done??0;progress.max=total||1;
 };
 const deploy=createReleaseInstaller({
  loadJournal:async()=>await releaseRecords.get<InstallJournal>('journal')??null,
  saveJournal:v=>releaseRecords.set('journal',v),
  probe:checkLoadedProbe,
  expectedExtensionId:identity.id,
  verifyRuntime:async expected=>{
   try{
    const {manifestVersion,workerVersion}=await readReleaseRuntimeStatus();
    return manifestVersion===expected&&workerVersion===expected;
   }catch{return false}
  },
  commitInstallation:()=>releaseRecords.write([
   ['receipt',{kind:'installed',version:updaterInstalled().version} satisfies Receipt],
   ['prepared',undefined],['journal',undefined],['auto-progress',undefined],
  ]),
  progress:(name,done,total)=>step(name,total>0?done:undefined,total>0?total:undefined)
 });
 function paint(){
  area.hidden=!latest?.supported;
  grant.hidden=access;auto.input.disabled=busy||!access;
  hint.hidden=access;
  select.disabled=busy||(!access&&!recovery);
  labelIcon(select,'folder',tr(dir?'chooseAgain':'selectDirectory'));
  connect.hidden=!dir||authorized;connect.disabled=busy;
  info.textContent=tr(!dir?'noDirectory':authorized?'directoryReady':'reconnectRequired');
  install.hidden=!latest?.available||!!recovery||manualRequired;
  install.disabled=busy||!authorized||!access;
  retry.disabled=busy||!access;
  if(!latest?.available||recovery||manualRequired||!auto.input.checked)retry.hidden=true;
  restore.hidden=!recovery;restore.disabled=busy||!authorized;
  reload.hidden=recovery?.phase!=='installed';reload.disabled=busy||!authorized;
  grant.disabled=busy;
 }
 async function refresh(){
  const guard=++epoch;
  try{
   const [stored,permissions,config,session]=await Promise.all([
    releaseRecords.get<InstallerDir>('directory'),hasReleaseDownloadAccess(),chrome.storage.local.get(releaseAutoDownloadKey),deploy.inspectRecovery()
   ]);
   const isReady=await readyPermission(stored);
   if(guard!==epoch||busy||!area.isConnected)return;
   dir=stored;access=permissions;auto.input.checked=config[releaseAutoDownloadKey]===true;authorized=isReady;recovery=session;paint();
   if(recovery){
    const installed=updaterInstalled();
    if(isReady&&recovery.phase==='installed'&&installed.manifestVersion===recovery.versions.to){
     busy=true;paint();
     try{
      if(stored&&await deploy.complete(stored,installed.manifestVersion)){
       recovery=null;message('updated',{version:installed.version});
      }
     }catch(e){message(errCode(e)==='update-install-worker-unavailable'?'workerNotReady':'finishRecovery')}
     finally{busy=false;paint()}
    }else message(recovery.phase==='installed'?'reloadPending':'finishRecovery');
   }else if(latest?.available){
    const [source,download]=await Promise.all([getPreparedUpdate(latest.available),getAutoPrepareProgress(latest.available)]);
    if(guard!==epoch||busy)return;
    manualRequired=download?.state==='manual-required';paint();
    retry.hidden=manualRequired||!!source||download?.state!=='failed'||!access;
    if(manualRequired)message('manualRequired');
    else if(!actionFeedback){if(source)message('prepared');else if(download)message(download.state==='downloading'?'downloading':'autoDownloadFailed');else status.textContent='';}
   }else{
    const r=await releaseRecords.get<Receipt>('receipt');
    if(guard===epoch&&r&&!actionFeedback)message(r.kind==='installed'?'updated':'restored',{version:r.version});
   }
  }catch{if(guard===epoch)message('failed')}
 }
 function setBusy(value:boolean){busy=value;if(value){epoch++;actionFeedback=false}else progress.hidden=true;paint()}
 grant.onclick=async event=>{
  if(!allowEvent(event)||busy)return;
  setBusy(true);
  try{
   access=await grantReleaseDownloadAccess();
   feedback(access?'downloadAccessGranted':'downloadAccessNeeded');
  }finally{setBusy(false);void refresh()}
 };
 retry.onclick=async event=>{
  if(!allowEvent(event)||!latest?.available||retry.hidden||busy)return;
  actionFeedback=false;retry.hidden=true;message('downloading');
  await autoPrepareSignedUpdate(latest.available).catch(()=>{});void refresh();
 };
 auto.input.onchange=async event=>{
  if(!allowEvent(event)||busy||!access)return;
  const on=auto.input.checked;
  await chrome.storage.local.set({[releaseAutoDownloadKey]:on});
  actionFeedback=false;if(on&&latest?.available)void autoPrepareSignedUpdate(latest.available).catch(()=>{}).finally(()=>refresh());else void refresh();
 };
 select.onclick=async event=>{
  if(!allowEvent(event)||busy||(!access&&!recovery))return;
  setBusy(true);
  try{
   const selected=await picker.call(window,{mode:'readwrite',id:'vgentoolnya-install-directory'});
   if(recovery)await deploy.validateRecoveryDirectory(selected);
   else{
    const current=await getCurrentReleaseProof();
    await deploy.validateDirectory(selected,current.files,current.manifestVersion);
   }
   await releaseRecords.set('directory',selected);
   dir=selected;authorized=true;
   feedback('directoryReady');
  }catch(e){if(!(e instanceof DOMException&&e.name==='AbortError'))feedback(localIssue(e))}
  finally{setBusy(false)}
 };
 connect.onclick=async event=>{
  if(!allowEvent(event)||busy||!dir)return;
  setBusy(true);
  try{
   authorized=await dir.requestPermission({mode:'readwrite'})==='granted';
   feedback(authorized?'directoryReady':'reconnectRequired');
  }catch{feedback('reconnectRequired')}
  finally{setBusy(false);void refresh()}
 };
 install.onclick=async event=>{
  const target=latest?.available,directory=dir;
  if(!allowEvent(event)||busy||!directory||!target||recovery||manualRequired||!authorized||!access)return;
  setBusy(true);
  try{
   const current=await getCurrentReleaseProof();
   const next=await prepareSignedUpdate(target,{onStage:s=>step(s==='proof'?'verifyProof':s==='download'?'downloading':'verify')});
   const {d,files}=await validatePrepared(next,target);
   if(!topLevelOptions()||!await hasReleaseDownloadAccess())throw Error('download-permission');
   const result=await deploy.install(directory,current.files,d.files,files,{from:current.manifestVersion,to:d.manifestVersion});
   if(result.status==='installed'){
    message('reloading');
    chrome.runtime.reload();
    return;
   }
   feedback(result.status==='rolled-back'?'rolledBack':'finishRecovery');
  }catch(e){
   if(errCode(e)==='manual-required-release'){
    manualRequired=true;await recordManualUpdateRequired(target).catch(()=>{});
   }
   feedback(localIssue(e));
  }
  finally{setBusy(false);void refresh()}
 };
 restore.onclick=async event=>{
  if(!allowEvent(event)||busy||!dir||!recovery||!authorized)return;
  setBusy(true);
  try{
   const r=await deploy.restore(dir,updaterInstalled().manifestVersion);
   await releaseRecords.set('receipt',{kind:'restored',version:r.version} satisfies Receipt);
   await releaseRecords.set('prepared',undefined);
   if(updaterInstalled().manifestVersion!==r.version){
    message('restoreReloadPending',{version:r.version});chrome.runtime.reload();
   }else message('restored',{version:r.version});
  }catch(e){feedback(localIssue(e))}
  finally{setBusy(false);void refresh()}
 };
 reload.onclick=async event=>{
  if(!allowEvent(event)||busy||recovery?.phase!=='installed'||!dir||!authorized)return;
  setBusy(true);
  try{
   const journal=await releaseRecords.get<InstallJournal>('journal');
   if(!journal||journal.phase!=='installed')throw Error('update-storage');
   await deploy.validateDirectory(dir,journal.target,journal.versions.to);
   message('reloading');chrome.runtime.reload();
  }catch(e){feedback(localIssue(e))}
  finally{setBusy(false)}
 };
 return {sync(state:ReleaseStatus){if(latest?.available?.tag!==state.available?.tag||latest?.available?.sha256!==state.available?.sha256){actionFeedback=false;manualRequired=false;}latest=state;paint();if(!busy)void refresh()},refresh};
}
