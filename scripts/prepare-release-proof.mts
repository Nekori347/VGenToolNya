
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import identity from '../extension-identity.json';
import {releaseTrustRoot} from '../src/release-install-trust-root';
import {releaseInstallPath,releaseInstallSHA,releaseSigningRepository,signedReleaseBytes,verifyReleaseProof,type ReleaseFileMap,type ReleaseSignedDescriptor} from '../src/release-install-proof';
import {parseVerifiedReleaseZip} from '../src/release-install-zip';
const get=(n:string)=>JSON.parse(n);
const args=process.argv.slice(2),verify=args[0]==='--verify';
if(verify)args.shift();
const source=path.resolve(args[0]||'.output/chrome-mv3'),dest=path.resolve(args[1]||'release-build');
assert.ok(args.length<=2);
assert.ok(releaseTrustRoot,'Recognized public signing root required');
const project=get(await fs.readFile('package.json','utf8')),build=get(await fs.readFile(path.join(source,'build-info.json'),'utf8'));
assert.ok(build.dirty===false&&/^[a-f0-9]{40}$/.test(build.commit),'Use the audited clean build');
assert.equal(build.commit,execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim());
assert.ok(['stable','beta'].includes(build.channel));
assert.equal(build.version,project.version);
assert.equal(build.manifestVersion,project.version.split('-')[0]+'.'+project.config.manifestBuild);
const files:ReleaseFileMap=Object.create(null);
const walk=async (directory:string,relative='')=>{
 for(const item of await fs.readdir(directory,{withFileTypes:true})){
  const name=relative+item.name,absolute=path.join(directory,item.name);
  assert.ok(releaseInstallPath(name),'Unexpected application path');
  if(item.isDirectory())await walk(absolute,name+'/');
  else{
   assert.ok(item.isFile()&&!item.isSymbolicLink(),'Only ordinary files may enter release proof');
   const blob=await fs.readFile(absolute);
   files[name]={bytes:blob.byteLength,sha256:await releaseInstallSHA(blob)};
  }
 }
};
await walk(source);
const version=project.version,tag='v'+version,stem='VGenToolNya-'+version,zipPath=path.join(dest,stem+'.zip'),zip=await fs.readFile(zipPath);
const zipProof={name:stem+'.zip',bytes:zip.byteLength,sha256:await releaseInstallSHA(zip)};
const match=await parseVerifiedReleaseZip(zip,files);
assert.equal(match.size,Object.keys(files).length);
const manifest=get(new TextDecoder().decode(match.get('manifest.json')));
assert.equal(manifest.key,identity.key);assert.equal(manifest.manifest_version,3);
assert.equal(manifest.version,build.manifestVersion);assert.equal(manifest.version_name,version);
const d:ReleaseSignedDescriptor={schema:1,keyId:releaseTrustRoot.keyId,repository:releaseSigningRepository,channel:build.channel,version,tag,
 manifestVersion:build.manifestVersion,extensionId:identity.id,commit:build.commit,zip:zipProof,files};
const expected=signedReleaseBytes(d),manifestOut=path.join(dest,stem+'.update.json');
if(verify){
 const bytes=await fs.readFile(manifestOut),sig=await fs.readFile(path.join(dest,stem+'.update.sig'));
 assert.deepEqual(new Uint8Array(bytes),expected);
 const authenticated=await verifyReleaseProof(bytes,sig,releaseTrustRoot,{tag,manifestVersion:build.manifestVersion,sha256:zipProof.sha256});
 assert.equal(authenticated.commit,build.commit);
}else{
 const written=await fs.open(manifestOut,'wx');
 try{await written.writeFile(expected)}finally{await written.close()}
}
console.log(JSON.stringify({tag,manifestVersion:build.manifestVersion,commit:build.commit,zipSHA256:zipProof.sha256,files:Object.keys(files).length,signatureVerified:verify}));
