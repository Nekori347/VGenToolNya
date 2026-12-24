import assert from 'node:assert/strict';
import test from 'node:test';
import {parseReleaseIndex,chooseRelease,releaseDownload,releasePage} from '../src/release-index.ts';

const sha256='a'.repeat(64);
const rel=(tag,manifestVersion)=>({tag,manifestVersion,sha256});
const build=(version,manifestVersion,channel)=>({version,manifestVersion,channel});
test('Beta follows higher beta/stable; stable and store do not enroll in beta',()=>{
 const stable=rel('v0.3.0','0.3.0.86'),beta=rel('v0.3.0-beta.2','0.3.0.87');
 const data=parseReleaseIndex({schema:1,stable,beta});
 assert.deepEqual(chooseRelease(data,build('0.3.0-beta.1','0.3.0.85','beta')),stable);
 assert.equal(chooseRelease(data,build('0.3.0','0.3.0.86','stable')),null);
 assert.equal(chooseRelease(data,build('0.3.0-beta.1','0.3.0.85','store')),null);
 assert.equal(chooseRelease(data,build('0.3.0-beta.1','0.3.0.85','dev')),null);
 const next=parseReleaseIndex({schema:1,stable,beta:rel('v0.3.1-beta.2','0.3.1.1')});
 assert.equal(chooseRelease(next,build('0.3.0-beta.1','0.3.0.85','beta')).tag,'v0.3.1-beta.2');
 assert.equal(chooseRelease(next,build('0.3.0','0.3.0.86','stable')),null);
});
test('both versions must advance; unknown schema and incomplete or conflicting metadata are rejected',()=>{
 const data=parseReleaseIndex({schema:1,stable:null,beta:rel('v0.3.0-beta.2','0.3.0.85')});
 assert.equal(chooseRelease(data,build('0.3.0-beta.1','0.3.0.85','beta')),null);
 assert.equal(chooseRelease(data,build('0.3.0-beta.2','0.3.0.84','beta')),null);
 assert.throws(()=>parseReleaseIndex({schema:1,stable:rel('v0.3.0-beta.1','0.3.0.85'),beta:null}));
 assert.throws(()=>parseReleaseIndex({schema:1,stable:null,beta:rel('v0.3.0-beta.1','0.3.1.0')}));
 assert.throws(()=>parseReleaseIndex({schema:2,stable:null,beta:null}));
 assert.throws(()=>parseReleaseIndex({schema:1,stable:null}));
 assert.throws(()=>parseReleaseIndex({schema:1,stable:null,beta:{tag:'v0.3.0-beta.1',manifestVersion:'0.3.0.85',sha256:'missing'}}));
});
test('links are derived only from the verified tag and exact project repository',()=>{
 const data=parseReleaseIndex({schema:1,stable:null,beta:{...rel('v0.3.0-beta.1','0.3.0.85'),filename:'other.zip',url:'https://example.invalid/'}});
 assert.equal(releasePage(data.beta),'https://github.com/Nekori347/VGenToolNya/releases/tag/v0.3.0-beta.1');
 assert.equal(releaseDownload(data.beta),'https://github.com/Nekori347/VGenToolNya/releases/download/v0.3.0-beta.1/VGenToolNya-0.3.0-beta.1.zip');
 assert.equal(Object.hasOwn(data.beta,'url'),false);
});
