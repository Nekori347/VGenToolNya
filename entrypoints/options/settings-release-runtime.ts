import identity from '../../extension-identity.json';
import {inspectAuthorizedInstall} from '../../src/release-install-fs';
import {releaseRecords} from '../../src/release-install-stage';
import {readReleaseRuntimeStatus} from '../../src/release-runtime-status';
import {labelIcon} from '../../src/icons';
import {ui,uiNumber} from '../../src/locale/ui-language';
import {el} from '../../src/ui';

const tr=(key:string,values:Record<string,string>={})=>ui('releaseRuntime.'+key,values);
type Directory=Parameters<typeof inspectAuthorizedInstall>[0];

export function mountReleaseRuntimeDiagnostics(parent:HTMLElement){
 // Do not enumerate browser tabs or inspect the local installation from a
 // settings iframe embedded in a site.
 const full=window.top===window&&location.protocol==='chrome-extension:'&&location.hostname===identity.id&&location.pathname==='/options.html';
 const area=el('section','',parent);area.className='sf-release-install';
 el('h3',tr('heading'),area);
 const manual=el('p',tr('safeManual'),area);manual.className='sf-note';
 if(!full){
  const link=el('a',tr('openFull'),area) as HTMLAnchorElement;
  link.className='sf-about-link';link.href=chrome.runtime.getURL('options.html#about');link.target='_blank';link.rel='noopener';
  return {refresh(){}};
 }
 const check=el('button','',area) as HTMLButtonElement;
 check.className='sf-release-check';check.type='button';labelIcon(check,'refresh',tr('check'));
 const result=el('div','',area);result.className='sf-release-runtime-results';result.setAttribute('aria-live','polite');
 let epoch=0;
 const append=(key:string,values?:Record<string,string>)=>{el('p',tr(key,values),result).className='sf-note'};
 async function refresh(){
  const n=++epoch,running=chrome.runtime.getManifest().version;
  check.disabled=true;result.replaceChildren();append('checking');
  const [worker,directory]=await Promise.allSettled([
   readReleaseRuntimeStatus(true),
   releaseRecords.get<Directory>('directory').then(dir=>dir?inspectAuthorizedInstall(dir,running,identity.id):null),
  ]);
  if(n!==epoch||!area.isConnected)return;
  result.replaceChildren();check.disabled=false;
  if(worker.status==='fulfilled'){
   const {manifestVersion,workerVersion,pages}=worker.value;
   if(manifestVersion===workerVersion&&workerVersion===running)append('runtimeReady',{version:running});
   else append('workerDifferent',{extension:running,worker:workerVersion});
   if(pages?.different)append('pagesDifferent',{count:uiNumber(pages.different)});
   if(pages?.unavailable)append('pagesUnavailable',{count:uiNumber(pages.unavailable)});
   if(pages?.active&&!pages.different&&!pages.unavailable)append('pagesReady',{count:uiNumber(pages.active)});
   if(pages&&!pages.active&&!pages.different&&!pages.unavailable)append('pagesNone');
  }else append('workerUnavailable');
  append('helpNotChecked');
  if(directory.status==='rejected')append('directoryPermission');
  else if(!directory.value)append('directoryNone');
  else{
   const key={permission:'directoryPermission','wrong-folder':'directoryWrong',incomplete:'directoryIncomplete',match:'directoryMatch',reload:'directoryReload',older:'directoryOlder'}[directory.value.state];
   append(key,{version:directory.value.version??''});
  }
 }
 check.onclick=event=>{if(event.isTrusted)void refresh()};
 return {refresh};
}
