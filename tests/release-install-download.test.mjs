import assert from 'node:assert/strict';
import {test} from 'node:test';
import {downloadInstallAssets,downloadReleasePackage,downloadReleaseProof,installAssetURLs,ReleaseAssetError,releaseAssetLimits} from '../src/release-install-download.ts';

const release={tag:'v0.3.1',version:'0.3.1',manifestVersion:'0.3.1.89',sha256:'a'.repeat(64)};
const cdn='https://release-assets.githubusercontent.com/github-production-release-asset/1450872215/86ae4ea7-114c-436b-95f5-5d52e625e753?sig=omitted';
const stub=(response,props)=>{
 for(const [key,value] of Object.entries(props))Object.defineProperty(response,key,{value});
 return response;
};
const asset=(url,bytes,options={},props={})=>stub(new Response(bytes,options),{url,...props});
const check=code=>err=>err instanceof ReleaseAssetError&&err.code===code;

test('uses exact fixed release asset names and rejects ambiguous metadata',()=>{
 assert.deepEqual(installAssetURLs(release),{
  manifest:'https://github.com/Nekori347/VGenToolNya/releases/download/v0.3.1/VGenToolNya-0.3.1.update.json',
  signature:'https://github.com/Nekori347/VGenToolNya/releases/download/v0.3.1/VGenToolNya-0.3.1.update.sig',
  zip:'https://github.com/Nekori347/VGenToolNya/releases/download/v0.3.1/VGenToolNya-0.3.1.zip',
 });
 assert.equal(installAssetURLs({...release,tag:'v0.3.1-beta.1',version:'0.3.1-beta.1'}).zip.endsWith('VGenToolNya-0.3.1-beta.1.zip'),true);
 for(const change of [{tag:'v0.03.1'},{tag:'0.3.1'},{version:'0.3.0'},{tag:'v0.3.1-rc.1'},{tag:'v0.3.1/asset'},{manifestVersion:'0.3.0.89'},{manifestVersion:'0.3.1.65536'},{sha256:'a'}])
  assert.throws(()=>installAssetURLs({...release,...change}),check('asset-metadata'));
});

test('normal and pinned CDN transport, proof first and independent zip download',async t=>{
 const calls=[];
 t.mock.method(globalThis,'fetch',async (url,init)=>{
  calls.push(url);assert.equal(init.credentials,'omit');assert.equal(init.referrerPolicy,'no-referrer');
  assert.equal(init.cache,'no-store');assert.equal(init.redirect,'follow');assert.ok(init.signal instanceof AbortSignal);
  return asset(calls.length%2===1?url:cdn,Uint8Array.of(calls.length),{headers:{'Content-Length':'1'}});
 });
 assert.deepEqual(await downloadReleaseProof(release),{manifest:Uint8Array.of(1),signature:Uint8Array.of(2)});
 assert.equal(calls.length,2);
 assert.deepEqual(await downloadReleasePackage(release),Uint8Array.of(3));
 assert.deepEqual(await downloadInstallAssets(release),{manifest:Uint8Array.of(4),signature:Uint8Array.of(5),zip:Uint8Array.of(6)});
 const urls=installAssetURLs(release);
 assert.deepEqual(calls,[urls.manifest,urls.signature,urls.zip,urls.manifest,urls.signature,urls.zip]);
});

test('rejects untrusted final sources and inaccessible responses',async t=>{
 const queue=[
  asset('https://example.com/asset','x'),
  asset(cdn.replace('/1450872215/','/1450872216/'),'x'),
  asset(cdn.replace('https:','http:'),'x'),
  asset(installAssetURLs(release).zip,'x',{}, {type:'opaque'}),
  asset(installAssetURLs(release).zip,'x',{status:206}),
  asset(installAssetURLs(release).zip,'x',{headers:{'Content-Encoding':'gzip'}}),
 ];
 t.mock.method(globalThis,'fetch',async()=>queue.shift());
 for(let i=0;i<4;i++)await assert.rejects(downloadReleasePackage(release),check('asset-source'));
 for(let i=0;i<2;i++)await assert.rejects(downloadReleasePackage(release),check('asset-unavailable'));
});

test('enforces declared and streamed ceilings and rejects partial and empty bodies',async t=>{
 const url=installAssetURLs(release).manifest;
 let cancelled=false;
 const over=new ReadableStream({
  start(c){c.enqueue(new Uint8Array(releaseAssetLimits.manifest+1));},
  cancel(){cancelled=true;},
 });
 const queue=[
  asset(url,'x',{headers:{'Content-Length':String(releaseAssetLimits.manifest+1)}}),
  asset(url,'xy',{headers:{'Content-Length':'1'}}),
  asset(url,'x',{headers:{'Content-Length':'2'}}),
  asset(url,''),
  asset(url,over),
 ];
 t.mock.method(globalThis,'fetch',async()=>queue.shift());
 for(let i=0;i<5;i++)await assert.rejects(downloadReleaseProof(release),check('asset-size'));
 assert.equal(cancelled,true);
});

test('does not expose server failures or start a fetch after caller cancel',async t=>{
 let calls=0;
 t.mock.method(globalThis,'fetch',async()=>{calls++;throw Error('sensitive query');});
 await assert.rejects(downloadReleasePackage(release),err=>check('asset-network')(err)&&!err.message.includes('query'));
 const c=new AbortController();
 c.abort();
 await assert.rejects(downloadReleasePackage(release,c.signal),{name:'AbortError'});
 assert.equal(calls,1);
});
