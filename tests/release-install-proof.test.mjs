
import assert from 'node:assert/strict';
import {generateKeyPairSync,sign} from 'node:crypto';
import test from 'node:test';
import {releaseSignatureInput,signedReleaseBytes,verifyReleaseProof,requireUpdateTarget,releaseInstallPath,releaseManifestValuesEqual,releaseSigningRepository} from '../src/release-install-proof.ts';
const key=generateKeyPairSync('ec',{namedCurve:'prime256v1'});
const root={keyId:'test-p256-no-production',publicSpkiBase64:key.publicKey.export({format:'der',type:'spki'}).toString('base64')};
const files=Object.fromEntries(['manifest.json','build-info.json','options.html'].map(name=>[name,{bytes:1,sha256:'a'.repeat(64)}]));
const descriptor={schema:1,keyId:root.keyId,repository:releaseSigningRepository,channel:'stable',version:'0.3.1',tag:'v0.3.1',manifestVersion:'0.3.1.89',
 extensionId:'bcnlejchifdbkmmbfgehcdoibdcmbnni',commit:'b'.repeat(40),zip:{name:'VGenToolNya-0.3.1.zip',bytes:1,sha256:'c'.repeat(64)},files};
const expected={tag:descriptor.tag,manifestVersion:descriptor.manifestVersion,sha256:descriptor.zip.sha256};
const signature=(raw,k=key)=>sign('sha256',releaseSignatureInput(raw),{key:k.privateKey,dsaEncoding:'ieee-p1363'});
const auth=(d,e=undefined)=>{const raw=signedReleaseBytes(d);return verifyReleaseProof(raw,signature(raw),root,e)};
test('pinned P-256 verifies exact immutable source, ZIP and install inventory',async()=>{
 const d=await auth(descriptor,expected);
 assert.equal(d.commit,descriptor.commit);assert.deepEqual(Object.entries(d.files),Object.entries(files).sort());
 assert.equal(requireUpdateTarget(d,{channel:'stable',version:'0.3.0',manifestVersion:'0.3.0.88'}),d);
});
test('rejects changed digest, unrelated signing authorities, non-canonical bytes and non-release channels',async()=>{
 const raw=signedReleaseBytes(descriptor),sig=signature(raw),other=generateKeyPairSync('ec',{namedCurve:'prime256v1'});
 await assert.rejects(verifyReleaseProof(raw,sig,root,{...expected,sha256:'d'.repeat(64)}));
 await assert.rejects(verifyReleaseProof(raw,signature(raw,other),root,expected));
 await assert.rejects(verifyReleaseProof(raw.subarray(0,raw.length-1),sig,root,expected));
 const spaced=new TextEncoder().encode(JSON.stringify(descriptor,null,2));
 await assert.rejects(verifyReleaseProof(spaced,signature(spaced),root,expected));
 await assert.rejects(auth({...descriptor,repository:'elsewhere'}));
});
test('prevents cross-channel stable updates, identity mistakes and downgrade',async()=>{
 const d=await auth(descriptor);
 assert.throws(()=>requireUpdateTarget(d,{channel:'stable',version:'0.3.1',manifestVersion:'0.3.1.89'}));
 assert.throws(()=>requireUpdateTarget(d,{channel:'stable',version:'0.3.2',manifestVersion:'0.3.2.90'}));
 const beta=await auth({...descriptor,channel:'beta',version:'0.3.1-beta.1',tag:'v0.3.1-beta.1',zip:{...descriptor.zip,name:'VGenToolNya-0.3.1-beta.1.zip'}});
 assert.throws(()=>requireUpdateTarget(beta,{channel:'stable',version:'0.3.0',manifestVersion:'0.3.0.88'}));
 assert.equal(requireUpdateTarget(beta,{channel:'beta',version:'0.3.0-beta.3',manifestVersion:'0.3.0.87'}),beta);
 await assert.rejects(auth({...descriptor,extensionId:'a'.repeat(32)}));
 assert.equal(releaseInstallPath('about/avatar.jpg'),true);
 assert.equal(releaseInstallPath('docs/AUX.txt'),false);
});

test('Chrome manifest dictionary ordering passes, while actual access changes fail closed',()=>{
 const written=[{resources:['options.html','fonts/*'],matches:['https://vgen.co/*']}];
 const fromChrome=[{matches:['https://vgen.co/*'],resources:['options.html','fonts/*']}];
 assert.notEqual(JSON.stringify(written),JSON.stringify(fromChrome),'actual Chrome runtime shape');
 assert.equal(releaseManifestValuesEqual(written,fromChrome),true);
 assert.equal(releaseManifestValuesEqual(written,[{...fromChrome[0],matches:['<all_urls>']}]),false);
 assert.equal(releaseManifestValuesEqual(written,[{...fromChrome[0],resources:['options.html','fonts/*','private/*']}]),false);
 assert.equal(releaseManifestValuesEqual(written,[{...fromChrome[0],use_dynamic_url:true}]),false);
 assert.equal(releaseManifestValuesEqual(written,[{...fromChrome[0],resources:['fonts/*','options.html']}]),false);
});
