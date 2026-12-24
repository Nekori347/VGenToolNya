import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import {test} from 'node:test';
import {deflateRawSync} from 'node:zlib';
import {parseVerifiedReleaseZip,releaseZipLimits} from '../src/release-install-zip.ts';

const checksum=bytes=>{
 let n=0xffffffff;
 for(const byte of bytes){n^=byte;for(let i=0;i<8;i++)n=(n>>>1)^((n&1)?0xedb88320:0)}
 return (n^0xffffffff)>>>0;
};
const expectedOf=list=>Object.fromEntries(list.map(([name,data])=>[name,{bytes:Buffer.byteLength(data),sha256:createHash('sha256').update(data).digest('hex')}]));
function zip(entries){
 const heads=[],bodies=[];
 let offset=0,centralSize=0;
 for(const [name,text,opt={}] of entries){
  const label=Buffer.from(name),plain=Buffer.from(text),method=opt.method??8;
  const compressed=method===8?deflateRawSync(plain):plain,crc=checksum(plain),bytes=opt.bytes??plain.length;
  const local=Buffer.alloc(30),central=Buffer.alloc(46);
  local.writeUInt32LE(0x04034b50);local.writeUInt16LE(20,4);
  local.writeUInt16LE(opt.flags??0,6);local.writeUInt16LE(method,8);
  local.writeUInt32LE(crc,14);local.writeUInt32LE(compressed.length,18);local.writeUInt32LE(bytes,22);local.writeUInt16LE(label.length,26);
  central.writeUInt32LE(0x02014b50);central.writeUInt16LE(20,4);central.writeUInt16LE(20,6);
  central.writeUInt16LE(opt.flags??0,8);central.writeUInt16LE(method,10);
  central.writeUInt32LE(crc,16);central.writeUInt32LE(compressed.length,20);central.writeUInt32LE(bytes,24);central.writeUInt16LE(label.length,28);
  central.writeUInt32LE(opt.attr??0,38);central.writeUInt32LE(offset,42);
  bodies.push(local,label,compressed);heads.push(central,label);offset+=local.length+label.length+compressed.length;centralSize+=central.length+label.length;
 }
 const tail=Buffer.alloc(22);
 tail.writeUInt32LE(0x06054b50);tail.writeUInt16LE(entries.length,8);tail.writeUInt16LE(entries.length,10);
 tail.writeUInt32LE(centralSize,12);tail.writeUInt32LE(offset,16);return Buffer.concat([...bodies,...heads,tail]);
}
const fixture=[['manifest.json','{"manifest_version":3}'],['chunks/options-a.js','console.log("fixture");']];
const archiveOf=files=>files.map(([p,t,o])=>['chrome-mv3/'+p,t,o]);

test('verifies deflate and stored install files and ignores fixed root notes',async()=>{
 const archive=zip([['README.md','Install notes',{method:0}],...archiveOf(fixture.map(([f,b],i)=>[f,b,{method:i===0?0:8}]))]);
 const files=await parseVerifiedReleaseZip(archive,expectedOf(fixture));
 assert.deepEqual([...files].map(([n,b])=>[n,Buffer.from(b).toString()]),fixture);
});

test('rejects incomplete inventories and changed signed digests',async()=>{
 const base=archiveOf(fixture);
 await assert.rejects(parseVerifiedReleaseZip(zip(base.slice(0,1)),expectedOf(fixture)),/missing install files/);
 await assert.rejects(parseVerifiedReleaseZip(zip([...base,['chrome-mv3/extra.bin','ignore?']]),expectedOf(fixture)),/signed file list/);
 await assert.rejects(parseVerifiedReleaseZip(zip([...base,['unexpected.txt','other']]),expectedOf(fixture)),/archive root/);
 const invalid=expectedOf(fixture);invalid['manifest.json'].sha256='0'.repeat(64);
 await assert.rejects(parseVerifiedReleaseZip(zip(base),invalid),/SHA-256/);
});

test('only accepts unambiguous, installer safe paths and regular files',async()=>{
 const base=archiveOf(fixture);
 for(const name of ['chrome-mv3/../notes.txt','chrome-mv3/COM1.txt','chrome-mv3/alpha.','chrome-mv3/a\\b','/notes.txt','chrome-mv3/x/']){
  await assert.rejects(parseVerifiedReleaseZip(zip([...base,[name,'invalid']]),expectedOf(fixture)),/entry path/);
 }
 await assert.rejects(parseVerifiedReleaseZip(zip([...base,base[0]]),expectedOf(fixture)),/duplicate/);
 await assert.rejects(parseVerifiedReleaseZip(zip([...base,['chrome-mv3/Manifest.json','invalid']]),expectedOf(fixture)),/duplicate/);
 const mixed=[['chunks','test'],['chunks/options.js','test']];
 await assert.rejects(parseVerifiedReleaseZip(zip(archiveOf(mixed)),expectedOf(mixed)),/conflicting/);
 for(const metadata of [{flags:1},{flags:8},{method:9},{attr:0x10},{attr:0xa1ff0000}]){
  const entries=[base[0],[base[1][0],base[1][1],metadata]];
  await assert.rejects(parseVerifiedReleaseZip(zip(entries),expectedOf(fixture)),/metadata/);
 }
});

test('validates exact ZIP boundaries, metadata agreement, CRC and expansion limits',async()=>{
 const archive=zip(archiveOf(fixture));
 await assert.rejects(parseVerifiedReleaseZip(archive.subarray(0,archive.length-1),expectedOf(fixture)),/end record/);
 const changed=Buffer.from(archive);changed[30]^=1;
 await assert.rejects(parseVerifiedReleaseZip(changed,expectedOf(fixture)),/paths differ/);
 const stored=zip([['chrome-mv3/test.txt','content',{method:0}]]);stored[30+Buffer.byteLength('chrome-mv3/test.txt')]^=1;
 await assert.rejects(parseVerifiedReleaseZip(stored,expectedOf([['test.txt','content']])),/CRC/);
 const bounded=zip([['chrome-mv3/test.txt','long expanded content',{bytes:1}]]);
 await assert.rejects(parseVerifiedReleaseZip(bounded,expectedOf([['test.txt','x']])),/expansion/);
 const huge=expectedOf(fixture);huge['manifest.json'].bytes=releaseZipLimits.file+1;
 await assert.rejects(parseVerifiedReleaseZip(archive,huge),/signed file record/);
});

const real=process.env.VGEN_PUBLISHED_ZIP,expectedDir=process.env.VGEN_EXPECTED_DIR;
test('published ZIP exactly equals independently extracted release files',{skip:!real||!expectedDir},async()=>{
 const ref=await Promise.all((await fs.readdir(expectedDir,{recursive:true,withFileTypes:true})).filter(e=>e.isFile()).map(async e=>{
  const absolute=path.join(e.parentPath,e.name);
  return [path.relative(expectedDir,absolute).split(path.sep).join('/'),await fs.readFile(absolute)];
 }));
 const result=await parseVerifiedReleaseZip(await fs.readFile(real),expectedOf(ref));
 assert.equal(result.size,ref.length);
 for(const [name,bytes] of ref)assert.deepEqual(Buffer.from(result.get(name)),bytes);
});
