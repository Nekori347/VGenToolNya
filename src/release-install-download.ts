import {releaseRepository} from './release-index';

export type InstallRelease={tag:string;version?:string;manifestVersion:string;sha256:string};
export type InstallProofAssets={manifest:Uint8Array<ArrayBuffer>;signature:Uint8Array<ArrayBuffer>};
export type InstallAssets=InstallProofAssets&{zip:Uint8Array<ArrayBuffer>};
export const releaseInstallOrigins=['https://github.com/*','https://release-assets.githubusercontent.com/*'] as const;
export const releaseAssetLimits={manifest:192*1024,signature:8*1024,zip:32*1024*1024} as const;

const canonicalTag=/^v(0|[1-9]\d{0,4})\.(0|[1-9]\d{0,4})\.(0|[1-9]\d{0,4})(?:-beta\.([1-9]\d{0,4}))?$/;
const chromeVersion=/^(0|[1-9]\d{0,4})\.(0|[1-9]\d{0,4})\.(0|[1-9]\d{0,4})\.(0|[1-9]\d{0,4})$/;
// GitHub's signed release-asset CDN uses this canonical ID for Nekori347/VGenToolNya.
const releaseCDNPath=/^\/github-production-release-asset\/1450872215\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export class ReleaseAssetError extends Error {
 constructor(readonly code:'asset-metadata'|'asset-network'|'asset-source'|'asset-unavailable'|'asset-size'){
  super(code);this.name='ReleaseAssetError';
 }
}

export function installAssetURLs(release:InstallRelease){
 const tag=typeof release?.tag==='string'&&canonicalTag.exec(release.tag);
 const manifest=typeof release?.manifestVersion==='string'&&chromeVersion.exec(release.manifestVersion);
 if(!tag||!manifest||!manifest.slice(1).every(p=>Number(p)<=65535)||tag.slice(1,4).join('.')!==manifest.slice(1,4).join('.')||
    (release.version!==undefined&&release.version!==release.tag.slice(1))||
    typeof release.sha256!=='string'||!/^[0-9a-f]{64}$/i.test(release.sha256))throw new ReleaseAssetError('asset-metadata');
 const stem=releaseRepository+'/releases/download/'+release.tag+'/VGenToolNya-'+release.tag.slice(1);
 return {manifest:stem+'.update.json',signature:stem+'.update.sig',zip:stem+'.zip'};
}

function isPinnedResponse(requested:string,finalURL:string){
 if(finalURL===requested)return true;
 try{
  const url=new URL(finalURL);
  return url.origin==='https://release-assets.githubusercontent.com'&&!url.username&&!url.password&&!url.hash&&releaseCDNPath.test(url.pathname);
 }catch{return false;}
}

type AssetKind=keyof typeof releaseAssetLimits;
async function obtain(url:string,kind:AssetKind,outer?:AbortSignal):Promise<Uint8Array<ArrayBuffer>>{
 const timer=AbortSignal.timeout(kind==='zip'?120_000:30_000);
 outer?.throwIfAborted();
 const signal=outer?AbortSignal.any([outer,timer]):timer;
 let res:Response;
 try{
  res=await fetch(url,{credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store',redirect:'follow',signal});
 }catch{
  outer?.throwIfAborted();throw new ReleaseAssetError('asset-network');
 }
 const limit=releaseAssetLimits[kind];
 let reader:ReadableStreamDefaultReader<Uint8Array>|undefined;
 try{
  if(res.type==='opaque'||res.type==='opaqueredirect'||!isPinnedResponse(url,res.url))throw new ReleaseAssetError('asset-source');
  if(res.status!==200||!res.body)throw new ReleaseAssetError('asset-unavailable');
  const rawLength=res.headers.get('Content-Length');
  const encoding=res.headers.get('Content-Encoding');
  if(encoding!==null&&encoding.toLowerCase()!=='identity')throw new ReleaseAssetError('asset-unavailable');
  const expected=rawLength===null?null:Number(rawLength);
  if(expected!==null&&(!/^[0-9]+$/.test(rawLength!)||!Number.isSafeInteger(expected)||expected<=0||expected>limit))
   throw new ReleaseAssetError('asset-size');
  reader=res.body.getReader();
  let data=new Uint8Array(expected??Math.min(limit,4096)),length=0;
  for(;;){
   signal.throwIfAborted();
   const {done,value}=await reader.read();
   if(done)break;
   if(!value.byteLength)continue;
   const nextSize=length+value.byteLength;
   if(nextSize>limit||(expected!==null&&nextSize>expected))throw new ReleaseAssetError('asset-size');
   if(nextSize>data.byteLength){
    const grown=new Uint8Array(Math.min(limit,Math.max(nextSize,data.byteLength*2)));
    grown.set(data);data=grown;
   }
   data.set(value,length);length=nextSize;
  }
  signal.throwIfAborted();
  if(!length||(expected!==null&&length!==expected))throw new ReleaseAssetError('asset-size');
  return length===data.byteLength?data:data.slice(0,length);
 }catch(error){
  try{void(reader?reader.cancel():res.body?.cancel())?.catch(()=>{});}catch{/* best effort */}
  outer?.throwIfAborted();
  if(error instanceof ReleaseAssetError)throw error;
  throw new ReleaseAssetError('asset-network');
 }finally{reader?.releaseLock();}
}

export async function downloadReleaseProof(release:InstallRelease,signal?:AbortSignal):Promise<InstallProofAssets>{
 const urls=installAssetURLs(release);
 const manifest=await obtain(urls.manifest,'manifest',signal);
 const signature=await obtain(urls.signature,'signature',signal);
 return {manifest,signature};
}

export function downloadReleasePackage(release:InstallRelease,signal?:AbortSignal){
 return obtain(installAssetURLs(release).zip,'zip',signal);
}

export async function downloadInstallAssets(release:InstallRelease,signal?:AbortSignal):Promise<InstallAssets>{
 const proof=await downloadReleaseProof(release,signal);
 const zip=await downloadReleasePackage(release,signal);
 return {...proof,zip};
}
