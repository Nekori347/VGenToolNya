import {buildInfo} from './build-info';
import {detachExtensionListener} from './extension-lifecycle';

export const releaseRuntimeStatusMessage='release-runtime-status';
export const releasePageVersionMessage='release-runtime-page-version';
const validVersion=(value:unknown):value is string=>typeof value==='string'&&/^(?:0|[1-9][0-9]{0,4})(?:\.(?:0|[1-9][0-9]{0,4})){3}$/.test(value);
type Pages={active:number;different:number;unavailable:number};
export type ReleaseRuntimeStatus={manifestVersion:string;workerVersion:string;pages?:Pages};

/** The compiled value describes the code actually running, not just Chrome's current manifest. */
export const bundledReleaseVersion=()=>buildInfo.manifestVersion;
export function registerReleasePageVersion(ctx:{onInvalidated(dispose:()=>void):unknown}){
 const listener:Parameters<typeof chrome.runtime.onMessage.addListener>[0]=(msg,sender,reply)=>{
  if(msg?.type!==releasePageVersionMessage||sender.id!==chrome.runtime.id)return;
  reply({manifestVersion:bundledReleaseVersion()});
 };
 chrome.runtime.onMessage.addListener(listener);
 ctx.onInvalidated(()=>detachExtensionListener(()=>chrome.runtime.onMessage.removeListener(listener)));
}
export async function currentReleaseRuntimeStatus(includePages:boolean):Promise<ReleaseRuntimeStatus>{
 const manifestVersion=chrome.runtime.getManifest().version,workerVersion=bundledReleaseVersion();
 if(!includePages)return {manifestVersion,workerVersion};
 const pages:Pages={active:0,different:0,unavailable:0};
 // Diagnostics only use existing approved host permissions. Help declarative
 // matches do not allow the worker to query Help tabs by URL in Chrome.
 const tabs=await chrome.tabs.query({url:['https://vgen.co/*','https://vsona.vgen.co/*']});
 await Promise.all(tabs.filter(tab=>!tab.discarded&&typeof tab.id==='number').map(async tab=>{
  let timeout:ReturnType<typeof setTimeout>|undefined;
  try{
   const response=await Promise.race([
    chrome.tabs.sendMessage<{type:string},{manifestVersion?:unknown}>(tab.id!,{type:releasePageVersionMessage},{frameId:0}),
    new Promise<null>(ok=>{timeout=setTimeout(()=>ok(null),2000);}),
   ]);
   if(!validVersion(response?.manifestVersion))pages.unavailable++;
   else if(response.manifestVersion===manifestVersion)pages.active++;
   else pages.different++;
  }catch{pages.unavailable++}
  finally{clearTimeout(timeout)}
 }));
 return {manifestVersion,workerVersion,pages};
}
export async function readReleaseRuntimeStatus(includePages=false):Promise<ReleaseRuntimeStatus>{
 let timeout:ReturnType<typeof setTimeout>|undefined;
 try{
  const response=await Promise.race([
   chrome.runtime.sendMessage({type:releaseRuntimeStatusMessage,includePages}),
   new Promise<never>((_,reject)=>{timeout=setTimeout(()=>reject(Error('update-install-worker-unavailable')),4500);}),
  ]);
  const result=response?.value;
  if(!response?.ok||!validVersion(result?.manifestVersion)||!validVersion(result?.workerVersion))throw Error('update-install-worker-unavailable');
  if(includePages&&(!result.pages||!['active','different','unavailable'].every(k=>Number.isSafeInteger(result.pages[k])&&result.pages[k]>=0)))throw Error('update-install-worker-unavailable');
  return result;
 }finally{clearTimeout(timeout)}
}
