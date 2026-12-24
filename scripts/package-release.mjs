import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import {deflateRawSync,inflateRawSync} from 'node:zlib';

const root=path.resolve(process.argv[2]||'.output/chrome-mv3');
const destination=path.resolve(process.argv[3]||'release-build');
const project=JSON.parse(await fs.readFile('package.json','utf8'));
const identity=JSON.parse(await fs.readFile('extension-identity.json','utf8'));
const fixed=new Set(['manifest.json','build-info.json','options.html','background-'+project.config.manifestBuild+'.js',
 'content-scripts/native.js','content-scripts/content.js','content-scripts/vsona.js','content-scripts/block-list.js','content-scripts/help-center.js',
 'fonts/NyaChallengeRoundSC-Bold.woff2','fonts/NyaChallengeRoundSC-OFL.txt',
 'fonts/NyaHelpSansSC-Bold.woff2','fonts/NyaHelpSansSC-Regular.woff2','fonts/NyaHelpSansSC-SemiBold.woff2','LICENSE-IconPark.txt',
 'LICENSE-Tabler.txt','LICENSE-FormatJS.txt','LICENSE-VGenToolNya.txt','third-party-notices.txt',
 'fonts/JetBrainsMono-OFL.txt','fonts/JetBrainsMono-Regular.woff2','fonts/Rajdhani-OFL.txt','fonts/Rajdhani-SemiBold.woff2',
 'fonts/Sarasa-OFL.txt','fonts/SarasaUiSC-Bold.woff2','fonts/SarasaUiSC-Regular.woff2','fonts/SarasaUiSC-SemiBold.woff2',
 'about/avatar.jpg','about/bilibili.png','about/github.svg','about/vgen.png',
 'icons/icon-16.png','icons/icon-32.png','icons/icon-48.png','icons/icon-128.png',
 '_locales/en/messages.json','_locales/zh_CN/messages.json','_locales/de/messages.json']);
const allowedOptions=/^chunks\/options-[a-zA-Z0-9_-]+\.js$/;
const packageFiles=new Map();
async function walk(directory,relative=''){
 for(const entry of await fs.readdir(directory,{withFileTypes:true})){
  const inFolder=relative+entry.name,full=path.join(directory,entry.name);
  if(entry.isDirectory())await walk(full,inFolder+'/');
  else if(entry.isFile()&&(fixed.has(inFolder)||allowedOptions.test(inFolder)))packageFiles.set(inFolder,await fs.readFile(full));
  else throw Error('Unexpected build file: '+inFolder);
 }
}
await walk(root);
assert.equal(packageFiles.size,fixed.size+1);
for(const name of fixed)assert.ok(packageFiles.has(name),name);
assert.equal([...packageFiles.keys()].filter(n=>allowedOptions.test(n)).length,1);
const text=name=>packageFiles.get(name).toString('utf8');
const manifest=JSON.parse(text('manifest.json')),build=JSON.parse(text('build-info.json'));
const expected=project.version.split('-')[0]+'.'+project.config.manifestBuild;
assert.equal(manifest.key,identity.key);
const actualID=[...createHash('sha256').update(Buffer.from(manifest.key,'base64')).digest().subarray(0,16)]
 .flatMap(byte=>[byte>>4,byte&15]).map(n=>String.fromCharCode(97+n)).join('');
assert.equal(actualID,identity.id);
assert.equal(manifest.manifest_version,3);assert.equal(manifest.version,expected);assert.equal(manifest.version_name,project.version);
assert.deepEqual(manifest.options_ui,{open_in_tab:true,page:'options.html'});
assert.equal(manifest.default_locale,'en');assert.equal(manifest.description,'__MSG_extensionDescription__');
const iconSizes=[16,32,48,128];
assert.deepEqual(manifest.icons,Object.fromEntries(iconSizes.map(size=>[size,'icons/icon-'+size+'.png'])));
for(const size of iconSizes){
 const icon=packageFiles.get(manifest.icons[size]);
 assert.equal(icon.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
 assert.equal(icon.readUInt32BE(16),size);assert.equal(icon.readUInt32BE(20),size);assert.equal(icon[25],6,'Brand icon must preserve RGBA transparency');
}
for(const locale of ['en','zh_CN','de']){
 const description=JSON.parse(text('_locales/'+locale+'/messages.json')).extensionDescription?.message;
 assert.ok(typeof description==='string'&&description.length>0&&description.length<=132);
}
assert.equal(build.manifestVersion,expected);assert.equal(build.version,project.version);assert.equal(build.channel,project.config.channel);
assert.equal(build.dirty,false,'Release packages must come from an audited clean source revision');
assert.match(build.commit,/^[0-9a-f]{40}$/);
assert.deepEqual(manifest.permissions,['storage','alarms','scripting']);assert.deepEqual(manifest.optional_permissions,['downloads']);
assert.deepEqual(manifest.host_permissions,['https://vgen.co/*','https://api.vgen.co/*','https://vsona.vgen.co/*']);
assert.deepEqual(manifest.optional_host_permissions,['https://api.deepseek.com/*','https://api.openai.com/*','https://api.x.ai/*','https://dashscope.aliyuncs.com/*','https://github.com/*','https://release-assets.githubusercontent.com/*']);
for(const key of ['externally_connectable','update_url','nativeMessaging'])assert.ok(!Object.hasOwn(manifest,key),key);
for(const [f,bytes] of packageFiles)if(f.endsWith('.js'))assert.ok(!bytes.includes('sourceMappingURL='),f);
const crcTable=Uint32Array.from({length:256},(_,i)=>{for(let b=0;b<8;b++)i=(i&1)?(0xedb88320^(i>>>1)):(i>>>1);return i>>>0});
const crc32=bytes=>{let value=0xffffffff;for(const n of bytes)value=crcTable[(value^n)&255]^(value>>>8);return (value^0xffffffff)>>>0};
const bodies=[],central=[];let offset=0,centralSize=0;
for(const [rel,data] of [...packageFiles].sort(([a],[b])=>a<b?-1:a>b?1:0)){
 const name=Buffer.from('chrome-mv3/'+rel),compressed=deflateRawSync(data,{level:9}),hash=crc32(data);
 assert.deepEqual(inflateRawSync(compressed),data);
 const local=Buffer.alloc(30),remote=Buffer.alloc(46);
 local.writeUInt32LE(0x04034b50);local.writeUInt16LE(20,4);local.writeUInt16LE(8,8);local.writeUInt16LE(33,12);
 local.writeUInt32LE(hash,14);local.writeUInt32LE(compressed.length,18);local.writeUInt32LE(data.length,22);local.writeUInt16LE(name.length,26);
 remote.writeUInt32LE(0x02014b50);remote.writeUInt16LE(20,4);remote.writeUInt16LE(20,6);remote.writeUInt16LE(8,10);remote.writeUInt16LE(33,14);
 remote.writeUInt32LE(hash,16);remote.writeUInt32LE(compressed.length,20);remote.writeUInt32LE(data.length,24);remote.writeUInt16LE(name.length,28);remote.writeUInt32LE(offset,42);
 bodies.push(local,name,compressed);central.push(remote,name);offset+=local.length+name.length+compressed.length;centralSize+=remote.length+name.length;
}
const end=Buffer.alloc(22);end.writeUInt32LE(0x06054b50);end.writeUInt16LE(packageFiles.size,8);end.writeUInt16LE(packageFiles.size,10);
end.writeUInt32LE(centralSize,12);end.writeUInt32LE(offset,16);
const archive=Buffer.concat([...bodies,...central,end]);
const digest=createHash('sha256').update(archive).digest('hex');
const filename='VGenToolNya-'+project.version+'.zip';
await fs.mkdir(destination,{recursive:true});
await fs.writeFile(path.join(destination,filename),archive);
await fs.writeFile(path.join(destination,'SHA256SUMS.txt'),digest+'  '+filename+'\n');
console.log(JSON.stringify({filename,files:packageFiles.size,digest,commit:build.commit,id:actualID,manifest:manifest.version}));
