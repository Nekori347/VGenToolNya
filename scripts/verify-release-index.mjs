import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {chooseRelease,parseReleaseIndex,releaseDownload,releaseDownloadName} from '../src/release-index.ts';

import {installAssetURLs} from '../src/release-install-download.ts';
import {verifyReleaseProof} from '../src/release-install-proof.ts';
import {parseVerifiedReleaseZip} from '../src/release-install-zip.ts';
import {releaseTrustRoot} from '../src/release-install-trust-root.ts';

const api='https://api.github.com/repos/Nekori347/VGenToolNya';
const assets=new Set(['github.com','release-assets.githubusercontent.com','objects.githubusercontent.com']);
const cap=28*1024*1024;
const sha=data=>createHash('sha256').update(data).digest('hex');
async function readBounded(response,max){
 if(!response.ok||!response.body)throw Error('Public download not available: HTTP '+response.status);
 if(Number(response.headers.get('content-length')||0)>max)throw Error('Response exceeds the allowed size');
 const reader=response.body.getReader(),chunks=[];let size=0;
 try{
  for(;;){
   const {done,value}=await reader.read();if(done)break;
   if((size+=value.byteLength)>max)throw Error('Response exceeds the allowed size');
   chunks.push(Buffer.from(value));
  }
 }finally{await reader.cancel().catch(()=>{});reader.releaseLock()}
 return Buffer.concat(chunks,size);
}
const request=(fetcher,url,accept)=>fetcher(url,{redirect:'manual',credentials:'omit',headers:{Accept:accept},signal:AbortSignal.timeout(20_000)});
async function json(fetcher,url){
 const result=await request(fetcher,url,'application/vnd.github+json');
 return JSON.parse((await readBounded(result,2*1024*1024)).toString('utf8'));
}

async function releaseBytes(fetcher,initial,limit){
 let url=initial;
 for(let redirect=0;redirect<=3;redirect++){
  const res=await request(fetcher,url,'application/octet-stream');
  if([301,302,303,307,308].includes(res.status)){
   const nextURL=new URL(res.headers.get('location')||'',url);
   if(nextURL.href===url||nextURL.protocol!=='https:'||!assets.has(nextURL.host)||nextURL.username||nextURL.password)
    throw Error('Release asset redirected outside GitHub');
   await res.body?.cancel().catch(()=>{});url=nextURL.href;continue;
  }
  return readBounded(res,limit);
 }
 throw Error('No downloadable release asset');
}
const needsSignature=version=>{
 const nums=version.split('-')[0].split('.').map(Number);
 return nums[0]>0||nums[1]>3||nums[1]===3&&nums[2]>=1;
};
function officialAsset(release,name,url){
 const list=Array.isArray(release.assets)?release.assets.filter(asset=>asset.name===name):[];
 assert.equal(list.length,1,'Expected one official release asset '+name);
 const [asset]=list;
 assert.equal(asset.state,'uploaded');assert.equal(asset.browser_download_url,url);
 return asset;
}

/** Anonymous live checks before updating the local index; never publishes anything. */
export async function verifyReleaseForIndex(build,archive,indexValue,fetcher=fetch){
 assert.ok(Buffer.isBuffer(archive)&&archive.length>0&&archive.length<=cap,'Missing or oversized release ZIP');
 assert.ok(build&&build.dirty===false&&/^[a-f0-9]{40}$/.test(build.commit),'Build must come from the audited clean commit');
 assert.ok(['stable','beta'].includes(build.channel),'Only releases can enter the index');
 const channel=build.channel,next={tag:'v'+build.version,manifestVersion:build.manifestVersion,sha256:sha(archive)};
 assert.deepEqual(parseReleaseIndex({schema:1,stable:null,beta:null,[channel]:next})[channel],next);
 const index=parseReleaseIndex(indexValue),older=index[channel];
 if(older&&!chooseRelease(parseReleaseIndex({schema:1,stable:null,beta:null,[channel]:next}),
  {version:older.tag,manifestVersion:older.manifestVersion,channel}))assert.deepEqual(older,next,'The update channel cannot move backwards');
 const [release,commit]=await Promise.all([json(fetcher,api+'/releases/tags/'+next.tag),json(fetcher,api+'/commits/tags/'+next.tag)]);
 assert.equal(release.tag_name,next.tag);assert.equal(release.draft,false,'A draft does not reach users');
 assert.equal(release.prerelease,channel==='beta');assert.ok(Number.isFinite(Date.parse(release.published_at)),'The release is not public');
 assert.equal(commit.sha,build.commit,'The published tag does not identify this build source');

 const zipURL=releaseDownload(next),asset=officialAsset(release,releaseDownloadName(next),zipURL);
 assert.equal(asset.size,archive.length,'Published size differs');
 if(asset.digest)assert.equal(asset.digest.toLowerCase(),'sha256:'+next.sha256,'Published asset digest differs');
 const binary=await releaseBytes(fetcher,zipURL,cap);
 assert.equal(binary.length,archive.length);assert.equal(sha(binary),next.sha256,'Downloaded ZIP differs');
 if(needsSignature(build.version)){
  assert.ok(releaseTrustRoot,'Signed releases require a fixed production authority');
  const names=installAssetURLs(next);
  const m=officialAsset(release,names.manifest.split('/').at(-1),names.manifest),s=officialAsset(release,names.signature.split('/').at(-1),names.signature);
  assert.ok(m.size>0&&m.size<=128*1024&&s.size===64,'Published signature asset size differs');
  const [raw,signature]=await Promise.all([releaseBytes(fetcher,names.manifest,128*1024),releaseBytes(fetcher,names.signature,64)]);
  assert.equal(raw.length,m.size);assert.equal(signature.length,s.size);
  if(m.digest)assert.equal(m.digest.toLowerCase(),'sha256:'+sha(raw));
  if(s.digest)assert.equal(s.digest.toLowerCase(),'sha256:'+sha(signature));
  const d=await verifyReleaseProof(raw,signature,releaseTrustRoot,next);
  assert.equal(d.commit,build.commit);assert.equal(d.channel,build.channel);
  assert.equal(d.zip.bytes,binary.length);
  await parseVerifiedReleaseZip(binary,d.files);
 }
 return {...index,[channel]:next};

}

async function cli(){
 const args=process.argv.slice(2);
 assert.ok(args.length<=1&&args.every(x=>x==='--write'),'Usage: npm run release:verify-index -- [--write]');
 const build=JSON.parse(await fs.readFile('.output/chrome-mv3/build-info.json','utf8'));
 const expected=parseReleaseIndex({schema:1,beta:null,stable:null,[build.channel]:{
   tag:'v'+build.version,manifestVersion:build.manifestVersion,sha256:'0'.repeat(64)}})[build.channel];
 assert.ok(expected);
 const filename=releaseDownloadName(expected),archive=await fs.readFile(path.join('release-build',filename));
 const checksum=(await fs.readFile('release-build/SHA256SUMS.txt','utf8')).trim();
 assert.equal(checksum,sha(archive)+'  '+filename,'Local checksum is not from this package');
 const original=await fs.readFile('updates.json','utf8');
 const index=await verifyReleaseForIndex(build,archive,JSON.parse(original));
 const result=JSON.stringify(index,null,2)+'\n';
 if(args.includes('--write')){
  assert.equal(await fs.readFile('updates.json','utf8'),original,'The index changed during verification');
  const tmp='updates.json.'+process.pid+'.tmp';
  const file=await fs.open(tmp,'wx');
  try{try{await file.writeFile(result)}finally{await file.close()}await fs.rename(tmp,'updates.json')}
  catch(e){await fs.unlink(tmp).catch(()=>{});throw e}
 }
 console.log(result.trim());
}
if(process.argv[1]&&import.meta.url===pathToFileURL(path.resolve(process.argv[1])).href)
 await cli();
