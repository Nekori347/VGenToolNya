
import identity from '../extension-identity.json';
import {chooseRelease,parseReleaseIndex,releaseDownloadName,type ReleaseInfo} from './release-index';
import {parseVerifiedReleaseZip,releaseZipLimits} from './release-install-zip';

export const releaseSigningRepository='Nekori347/VGenToolNya';
export const releaseSigningContext='VGenToolNya signed update manifest v1\n';
const encoder=new TextEncoder(),decoder=new TextDecoder('utf-8',{fatal:true});
const hex=(s:unknown,n=64):s is string=>typeof s==='string'&&s.length===n&&/^[a-f0-9]+$/.test(s);
const reserved=/^(?:con|prn|aux|nul|com[0-9]|lpt[0-9])(?:\.|$)/i;
const bytesBound=(n:unknown,max:number):n is number=>typeof n==='number'&&Number.isSafeInteger(n)&&n>0&&n<=max;
const includesExactKeys=(fields:Record<string,unknown>,names:string[])=>Object.keys(fields).length===names.length&&names.every(n=>Object.hasOwn(fields,n));
const obj=(x:unknown):x is Record<string,unknown>=>!!x&&typeof x==='object'&&!Array.isArray(x);
export type ReleaseFileMap=Record<string,{bytes:number;sha256:string}>;
export type ReleaseSignedDescriptor={
 schema:1,keyId:string,repository:typeof releaseSigningRepository,channel:'stable'|'beta',version:string,tag:string,
 manifestVersion:string,extensionId:string,commit:string,zip:{name:string;bytes:number;sha256:string},files:ReleaseFileMap
};
export type ReleaseTrustRoot={keyId:string;publicSpkiBase64:string};
const bad=(code='untrusted-release'):never=>{throw Error(code)};

export function releaseInstallPath(path:string){
 return path.length<=220&&path.length>0&&path.split('/').every(p=>/^[A-Za-z0-9_][A-Za-z0-9_.-]{0,79}$/.test(p)&&!p.endsWith('.')&&!reserved.test(p)&&p!=='__proto__');
}
export function signedReleaseBytes(descriptor:ReleaseSignedDescriptor){
 const d=descriptor;
 const files:ReleaseFileMap=Object.fromEntries(Object.entries(d.files).sort(([a],[b])=>a<b?-1:a>b?1:0).map(([path,file])=>[path,{bytes:file.bytes,sha256:file.sha256}]));
 return encoder.encode(JSON.stringify({schema:1,keyId:d.keyId,repository:d.repository,channel:d.channel,version:d.version,tag:d.tag,
 manifestVersion:d.manifestVersion,extensionId:d.extensionId,commit:d.commit,zip:{name:d.zip.name,bytes:d.zip.bytes,sha256:d.zip.sha256},files})+'\n');
}
export function releaseSignatureInput(raw:Uint8Array){
 const prefix=encoder.encode(releaseSigningContext),out=new Uint8Array(prefix.length+raw.length);
 out.set(prefix);out.set(raw,prefix.length);return out;
}
export async function releaseInstallSHA(bytes:Uint8Array) {
 const calculated=await crypto.subtle.digest('SHA-256',new Uint8Array(bytes));
 return Array.from(new Uint8Array(calculated),byte=>byte.toString(16).padStart(2,'0')).join('');
}
function validateDescriptor(input:unknown,root:ReleaseTrustRoot,expected?:ReleaseInfo):ReleaseSignedDescriptor{
 const keys=['schema','keyId','repository','channel','version','tag','manifestVersion','extensionId','commit','zip','files'];
 if(!obj(input)||!includesExactKeys(input,keys)||input.schema!==1||input.keyId!==root.keyId||input.repository!==releaseSigningRepository||
  (input.channel!=='stable'&&input.channel!=='beta')||typeof input.version!=='string'||input.tag!=='v'+input.version||
  input.extensionId!==identity.id||!hex(input.commit,40)||!obj(input.zip)||!obj(input.files))return bad();
 const channel=input.channel;
 const zip=input.zip;
 if(!includesExactKeys(zip,['name','bytes','sha256'])||!hex(zip.sha256)||!bytesBound(zip.bytes,releaseZipLimits.compressed))return bad();
 const entry={tag:input.tag,manifestVersion:input.manifestVersion,sha256:zip.sha256};
 let release:ReleaseInfo|null=null;try{release=parseReleaseIndex({schema:1,stable:null,beta:null,[channel]:entry})[channel]}catch{}
 if(!release||zip.name!==releaseDownloadName(release)||
  (expected&&(release.tag!==expected.tag||release.manifestVersion!==expected.manifestVersion||release.sha256!==expected.sha256)))return bad();
 const files:ReleaseFileMap=Object.create(null),dirCases=new Map<string,string>(),names=new Set<string>();
 let total=0;const entries=Object.entries(input.files);
 if(entries.length<3||entries.length>releaseZipLimits.entries)return bad();
 for(const [path,meta] of entries){
  if(!releaseInstallPath(path)||!obj(meta)||!includesExactKeys(meta,['bytes','sha256'])||!bytesBound(meta.bytes,releaseZipLimits.file)||!hex(meta.sha256))return bad();
  const folded=path.toLowerCase();
  if(names.has(folded)||dirCases.has(folded))return bad();
  for(let offset=path.indexOf('/');offset!==-1;offset=path.indexOf('/',offset+1)){
   const sub=path.slice(0,offset),key=sub.toLowerCase(),existing=dirCases.get(key);
   if(names.has(key)||existing!==undefined&&existing!==sub)return bad();
   dirCases.set(key,sub);
  }
  names.add(folded);total+=meta.bytes;if(total>releaseZipLimits.expanded)return bad();
  files[path]={bytes:meta.bytes,sha256:meta.sha256};
 }
 if(!files['manifest.json']||!files['build-info.json']||!files['options.html'])return bad();
 return {schema:1,keyId:root.keyId,repository:releaseSigningRepository,channel,version:input.version,tag:release.tag,
  manifestVersion:release.manifestVersion,extensionId:identity.id,commit:input.commit,zip:{name:zip.name,bytes:zip.bytes,sha256:zip.sha256},files};
}
export async function verifyReleaseProof(manifest:Uint8Array,signature:Uint8Array,root:ReleaseTrustRoot,expected?:ReleaseInfo){
 if(!root.publicSpkiBase64||!root.keyId||manifest.byteLength===0||manifest.byteLength>128*1024||signature.byteLength!==64)return bad();
 const raw=new Uint8Array(manifest);
 let key:CryptoKey;
 try{
  key=await crypto.subtle.importKey('spki',Uint8Array.from(atob(root.publicSpkiBase64),c=>c.charCodeAt(0)),{name:'ECDSA',namedCurve:'P-256'},false,['verify']);
  if(!await crypto.subtle.verify({name:'ECDSA',hash:'SHA-256'},key,new Uint8Array(signature),releaseSignatureInput(raw)))return bad();
 }catch{return bad()}
 let parsed:unknown;try{parsed=JSON.parse(decoder.decode(raw))}catch{return bad()}
 const d=validateDescriptor(parsed,root,expected),canonical=signedReleaseBytes(d);
 if(canonical.length!==raw.length||canonical.some((v,i)=>v!==raw[i]))return bad();
 return d;
}
type Installed={version:string;manifestVersion:string;channel:string};
export function requireUpdateTarget(d:ReleaseSignedDescriptor,installed:Installed){
 const entry={tag:d.tag,manifestVersion:d.manifestVersion,sha256:d.zip.sha256};
 const best=chooseRelease({schema:1,stable:null,beta:null,[d.channel]:entry},installed);
 if(best?.tag!==d.tag)return bad('not-newer-release');
 return d;
}
function readInstallJSON(data:Uint8Array|undefined){
 if(!data||data.byteLength>128*1024)return bad();
 try{const x=JSON.parse(decoder.decode(data));return obj(x)?x:bad()}catch{return bad()}
}
// Chromium builds getManifest() from dictionary values whose object keys may be
// reordered. Compare content, retaining exact key sets, array order and values.
export function releaseManifestValuesEqual(a:unknown,b:unknown):boolean{
 if(a===b)return true;
 if(Array.isArray(a)||Array.isArray(b))return Array.isArray(a)&&Array.isArray(b)&&a.length===b.length&&a.every((v,i)=>releaseManifestValuesEqual(v,b[i]));
 if(!obj(a)||!obj(b))return false;
 const keys=Object.keys(a);
 return keys.length===Object.keys(b).length&&keys.every(k=>Object.hasOwn(b,k)&&releaseManifestValuesEqual(a[k],b[k]));
}
const sameValue=(a:unknown,b:unknown)=>releaseManifestValuesEqual(a??null,b??null);
function subset(raw:unknown,allowed:unknown){
 if(raw===undefined)return true;
 return Array.isArray(raw)&&raw.every(p=>typeof p==='string'&&Array.isArray(allowed)&&allowed.includes(p));
}
function signedManifestSafety(files:Map<string,Uint8Array>,d:ReleaseSignedDescriptor,current:Record<string,unknown>){
 const m=readInstallJSON(files.get('manifest.json')),b=readInstallJSON(files.get('build-info.json'));
 if(m.manifest_version!==3||m.key!==identity.key||m.name!==current.name||m.version!==d.manifestVersion||m.version_name!==d.version||
  b.dirty!==false||b.commit!==d.commit||b.channel!==d.channel||b.version!==d.version||b.manifestVersion!==d.manifestVersion||
  Object.hasOwn(m,'externally_connectable')||Object.hasOwn(m,'update_url')||!sameValue(m.content_security_policy,current.content_security_policy)||
  !sameValue(m.options_ui,current.options_ui)||!sameValue(m.web_accessible_resources,current.web_accessible_resources))return bad('manual-required-release');
 for(const field of ['permissions','host_permissions','optional_permissions','optional_host_permissions']){
  if(!subset(m[field],current[field]))return bad('manual-required-release');
 }
 if(!obj(m.background)||typeof m.background.service_worker!=='string'||!files.has(m.background.service_worker))return bad();
 const records=(source:Record<string,unknown>)=>Array.isArray(source.content_scripts)?source.content_scripts:[];
 const matchFields=['matches','exclude_matches','include_globs','exclude_globs','all_frames','match_about_blank','match_origin_as_fallback','run_at','world'];
 for(const addition of records(m)){
  if(!obj(addition)||!records(current).some(existing=>obj(existing)&&matchFields.every(f=>sameValue(existing[f],addition[f]))))return bad('manual-required-release');
 }
}
export async function verifyInstallArchive(zip:Uint8Array,d:ReleaseSignedDescriptor,installed:Installed,currentManifest:Record<string,unknown>){
 requireUpdateTarget(d,installed);
 const snapshot=new Uint8Array(zip);
 if(snapshot.byteLength!==d.zip.bytes||await releaseInstallSHA(snapshot)!==d.zip.sha256)return bad();
 const files=await parseVerifiedReleaseZip(snapshot,d.files);
 signedManifestSafety(files,d,currentManifest);
 return files;
}
