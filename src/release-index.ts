export const releaseRepository='https://github.com/Nekori347/VGenToolNya';
export const releaseIndexURL='https://raw.githubusercontent.com/Nekori347/VGenToolNya/main/updates.json';
export type ReleaseInfo={tag:string;manifestVersion:string;sha256:string};
export type ReleaseIndex={schema:1;stable:ReleaseInfo|null;beta:ReleaseInfo|null};

const semantic=/^v?(0|[1-9]\d{0,4})\.(0|[1-9]\d{0,4})\.(0|[1-9]\d{0,4})(?:-beta\.([1-9]\d{0,4}))?$/;
function version(s:string){
 const m=semantic.exec(s);
 return m?[Number(m[1]),Number(m[2]),Number(m[3]),m[4]?Number(m[4]):Infinity]:null;
}
function chromeVersion(s:string) {
 const parts=s.split('.');
 if(parts.length!==4||parts.some(x=>!/^(?:0|[1-9]\d{0,4})$/.test(x)||Number(x)>65535))return null;
 return parts.map(Number);
}
function compare(a:number[],b:number[]){
 for(let i=0;i<a.length;i++)if(a[i]!==b[i])return a[i]>b[i]?1:-1;
 return 0;
}
function entry(value:unknown,channel:'stable'|'beta'):ReleaseInfo|null {
 if(value===null)return null;
 if(!value||typeof value!=='object')throw Error('Invalid release metadata');
 const {tag,manifestVersion,sha256}=value as Record<string,unknown>;
 if(typeof tag!=='string'||!tag.startsWith('v')||typeof manifestVersion!=='string'||typeof sha256!=='string'||!/^[0-9a-f]{64}$/i.test(sha256))throw Error('Invalid release metadata');
 const v=version(tag),m=chromeVersion(manifestVersion);
 if(!v||!m||m.slice(0,3).some((n,i)=>n!==v[i])||((v[3]!==Infinity)!==(channel==='beta')))throw Error('Invalid release channel or version');
 return {tag,manifestVersion,sha256:sha256.toLowerCase()};
}
export function parseReleaseIndex(value:unknown):ReleaseIndex{
 if(!value||typeof value!=='object'||(value as ReleaseIndex).schema!==1)throw Error('Invalid release index schema');
 const data=value as ReleaseIndex;
 return {schema:1,stable:entry(data.stable,'stable'),beta:entry(data.beta,'beta')};
}
export function chooseRelease(index:ReleaseIndex|undefined,installed:{version:string;manifestVersion:string;channel:string}):ReleaseInfo|null{
 if(!index||!['stable','beta'].includes(installed.channel))return null;
 const local=version(installed.version),manifest=chromeVersion(installed.manifestVersion);
 if(!local||!manifest)return null;
 return [index.stable,...(installed.channel==='beta'?[index.beta]:[])]
  .filter((r):r is ReleaseInfo=>!!r&&compare(version(r.tag)!,local)>0&&compare(chromeVersion(r.manifestVersion)!,manifest)>0)
  .sort((a,b)=>compare(version(b.tag)!,version(a.tag)!))[0]??null;
}
export const releaseDownloadName=(entry:ReleaseInfo)=>'VGenToolNya-'+entry.tag.slice(1)+'.zip';
export const releasePage=(entry:ReleaseInfo)=>releaseRepository+'/releases/tag/'+entry.tag;
export const releaseDownload=(entry:ReleaseInfo)=>releaseRepository+'/releases/download/'+entry.tag+'/'+releaseDownloadName(entry);
