import assert from 'node:assert/strict';
import test from 'node:test';
import {createHash} from 'node:crypto';
import {verifyReleaseForIndex} from '../scripts/verify-release-index.mjs';

const build={version:'0.3.0-beta.2',manifestVersion:'0.3.0.86',channel:'beta',commit:'a'.repeat(40),dirty:false};
const data=Buffer.from('synthetic zip bytes'),sha=createHash('sha256').update(data).digest('hex');
const url='https://github.com/Nekori347/VGenToolNya/releases/download/v0.3.0-beta.2/VGenToolNya-0.3.0-beta.2.zip';
const cdn='https://release-assets.githubusercontent.com/download/fixture';
const previous={schema:1,stable:null,beta:{tag:'v0.3.0-beta.1',manifestVersion:'0.3.0.85',sha256:'0'.repeat(64)}};
function fixture(settings={}){
 const release={draft:false,prerelease:true,published_at:'2026-12-11',tag_name:'v0.3.0-beta.2',
  assets:[{name:'VGenToolNya-0.3.0-beta.2.zip',state:'uploaded',browser_download_url:url,digest:'sha256:'+sha,size:data.length,...settings.asset}],...settings.release};
 return async(target,options)=>{
  assert.equal(options.credentials,'omit');
  if(target.includes('/releases/tags/'))return Response.json(release);
  if(target.includes('/commits/tags/'))return Response.json({sha:settings.commit||build.commit});
  if(target===url)return new Response(null,{status:302,headers:{location:settings.destination||cdn}});
  assert.equal(target,cdn);return new Response(settings.body||data);
 };
}
test('index can advance only after a public matching tag and actual asset downloads with the expected digest',async()=>{
 assert.deepEqual(await verifyReleaseForIndex(build,data,previous,fixture()),{...previous,beta:{tag:'v0.3.0-beta.2',manifestVersion:'0.3.0.86',sha256:sha}});
 for(const [bad,reason] of [[{release:{draft:true}},/draft/],[{release:{prerelease:false}},/false !== true/],[{commit:'b'.repeat(40)},/tag/],
  [{asset:{digest:'sha256:'+'b'.repeat(64)}},/digest/],[{body:Buffer.alloc(data.length)},/differs/],[{destination:'https://example.invalid/archive'},/outside/]])
  await assert.rejects(verifyReleaseForIndex(build,data,previous,fixture(bad)),reason);
 await assert.rejects(verifyReleaseForIndex({...build,manifestVersion:'0.3.0.85'},data,previous,fixture()),/backwards/);
});
