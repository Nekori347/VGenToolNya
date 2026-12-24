/** Small, strict ZIP reader for the release publisher's format. No disk writes. */
export const releaseZipLimits=Object.freeze({compressed:32*1024**2,expanded:96*1024**2,file:16*1024**2,rootNote:64*1024,entries:512,name:240});
type ExpectedFile={bytes:number;sha256:string};
type Entry={name:string;path:string|null;method:number;compressed:number;bytes:number;crc:number;start:number;offset:number};
const prefix='chrome-mv3/';
const rootNotes=new Set(['README.md','README.en.md','VERSION.txt']);
const reserved=/^(?:con|prn|aux|nul|com[0-9]|lpt[0-9])(?:\.|$)/i;
const crcTable=Uint32Array.from({length:256},(_,n)=>{
 for(let i=0;i<8;i++)n=n&1?0xedb88320^n>>>1:n>>>1;
 return n>>>0;
});
function crc32(bytes:Uint8Array){
 let crc=0xffffffff;
 for(const byte of bytes)crc=crcTable[(crc^byte)&255]^(crc>>>8);
 return (crc^0xffffffff)>>>0;
}
function fail(reason:string):never{throw Error('Invalid release ZIP: '+reason)}
function safeName(name:string){
 return name.length>0&&name.length<=releaseZipLimits.name&&name.split('/').every(part=>
  /^[A-Za-z0-9_][A-Za-z0-9_.-]{0,79}$/.test(part)&&!part.endsWith('.')&&!reserved.test(part));
}
function claim(name:string,files:Set<string>,dirs:Map<string,string>){
 const key=name.toLowerCase();
 if(files.has(key)||dirs.has(key))fail('duplicate or conflicting path');
 for(let i=name.indexOf('/');i>=0;i=name.indexOf('/',i+1)){
  const dir=name.slice(0,i),fold=dir.toLowerCase(),prior=dirs.get(fold);
  if(files.has(fold)||prior!==undefined&&prior!==dir)fail('conflicting directory');
  dirs.set(fold,dir);
 }
 files.add(key);
}
async function inflate(compressed:Uint8Array<ArrayBuffer>,length:number){
 const output=new Uint8Array(length);
 let read=0;
 const input=new ReadableStream<Uint8Array<ArrayBuffer>>({pull(controller){
  if(read===compressed.length){controller.close();return}
  const next=Math.min(read+1024,compressed.length);
  controller.enqueue(compressed.subarray(read,next));read=next;
 }});
 const reader=input.pipeThrough(new DecompressionStream('deflate-raw')).getReader();
 let written=0;
 try{
  for(;;){
   const {value,done}=await reader.read();
   if(done)break;
   if(value.length>length-written){
    void reader.cancel().catch(()=>{});
    fail('expanded size exceeds declaration');
   }
   output.set(value,written);written+=value.length;
  }
 }finally{reader.releaseLock()}
 if(written!==length)fail('expanded size does not match declaration');
 return output;
}

/** Caller verifies signed package metadata and ZIP SHA-256 first.
 * Only install-relative filenames and verified bytes are returned. */
export async function parseVerifiedReleaseZip(data:Uint8Array,expected:Record<string,ExpectedFile>):Promise<Map<string,Uint8Array>>{
 const {compressed:maxZip,expanded:maxTotal,file:maxFile,rootNote:maxNote,entries:maxEntries,name:maxName}=releaseZipLimits;
 if(data.byteLength<22||data.byteLength>maxZip)fail('archive size out of bounds');
 const requested=new Map<string,ExpectedFile>(),expectedPaths=new Set<string>(),expectedDirs=new Map<string,string>();
 let expectedTotal=0;
 for(const [path,f] of Object.entries(expected)){
  if(!safeName(path)||path.length+prefix.length>maxName||!f||!Number.isSafeInteger(f.bytes)||f.bytes<0||f.bytes>maxFile||
   typeof f.sha256!=='string'||!/^[a-f0-9]{64}$/i.test(f.sha256))fail('invalid signed file record');
  claim(path,expectedPaths,expectedDirs);
  expectedTotal+=f.bytes;
  if(expectedTotal>maxTotal||requested.size>=maxEntries)fail('signed file limits exceeded');
  requested.set(path,{bytes:f.bytes,sha256:f.sha256.toLowerCase()});
 }
 if(!requested.size)fail('empty signed file list');

 // Snapshot caller memory before asynchronous inflation and hashing start.
 const zip=new Uint8Array(data),view=new DataView(zip.buffer);
 const u16=(i:number)=>view.getUint16(i,true),u32=(i:number)=>view.getUint32(i,true);
 const end=zip.length-22;
 if(u32(end)!==0x06054b50||u16(end+4)||u16(end+6)||u16(end+20))fail('invalid single-volume end record');
 const count=u16(end+10),cdSize=u32(end+12),cdStart=u32(end+16);
 if(!count||count>maxEntries||count!==u16(end+8)||cdStart+cdSize!==end||count*46>cdSize)fail('invalid central directory');
 const entries:Entry[]=[],files=new Set<string>(),dirs=new Map<string,string>(),seen=new Set<string>();
 let cursor=cdStart,total=0;
 for(let i=0;i<count;i++){
  if(cursor+46>end||u32(cursor)!==0x02014b50)fail('invalid central record');
  const creator=u16(cursor+4),version=u16(cursor+6),flags=u16(cursor+8),method=u16(cursor+10);
  const crc=u32(cursor+16),compressed=u32(cursor+20),bytes=u32(cursor+24),nameLength=u16(cursor+28),offset=u32(cursor+42);
  const host=creator>>>8,attributes=u32(cursor+38),fileMode=attributes>>>16;
  // No descriptors, encryption, comments, extended records, directory entries or special files.
  if((host!==0&&host!==3)||(creator&255)>20||version!==20&&!(version===10&&method===0)||
   (flags!==0&&flags!==0x0800)||(method!==0&&method!==8)||u16(cursor+30)||u16(cursor+32)||u16(cursor+34)||u16(cursor+36)||
   (attributes&0xffff&~0x21)||(fileMode&&((fileMode&~0o100777)!==0||(fileMode&0o170000)!==0o100000)))fail('unsupported ZIP metadata');
  if(!nameLength||nameLength>maxName||cursor+46+nameLength>end||offset+30>cdStart||
   bytes>maxFile||compressed>maxZip||method===0&&compressed!==bytes)fail('invalid entry bounds');
  const name=String.fromCharCode(...zip.subarray(cursor+46,cursor+46+nameLength));
  if(!safeName(name))fail('invalid entry path');
  claim(name,files,dirs);
  const path=name.startsWith(prefix)?name.slice(prefix.length):null;
  if(path===null){
   if(!rootNotes.has(name)||bytes>maxNote)fail('unexpected archive root entry');
  }else{
   if(!safeName(path)||requested.get(path)?.bytes!==bytes||seen.has(path))fail('entry absent from signed file list or size differs');
   seen.add(path);
  }
  total+=bytes;
  if(total>maxTotal)fail('total expanded size exceeds limit');
  const start=offset+30+nameLength;
  if(start+compressed>cdStart||u32(offset)!==0x04034b50||
   u16(offset+4)!==version||u16(offset+6)!==flags||u16(offset+8)!==method||
   u32(offset+10)!==u32(cursor+12)||u32(offset+14)!==crc||u32(offset+18)!==compressed||u32(offset+22)!==bytes||
   u16(offset+26)!==nameLength||u16(offset+28))fail('local and central headers differ');
  for(let j=0;j<nameLength;j++)if(zip[offset+30+j]!==zip[cursor+46+j])fail('local and central paths differ');
  entries.push({name,path,method,compressed,bytes,crc,start,offset});
  cursor+=46+nameLength;
 }
 if(cursor!==end||seen.size!==requested.size)fail('unexpected central data or missing install files');
 let consumed=0;
 for(const item of entries.sort((a,b)=>a.offset-b.offset)){
  if(item.offset!==consumed)fail('overlapping or unaccounted local data');
  consumed=item.start+item.compressed;
 }
 if(consumed!==cdStart)fail('unaccounted local data');

 const result=new Map<string,Uint8Array>();
 for(const item of entries){
  const input=zip.subarray(item.start,item.start+item.compressed);
  let bytes:Uint8Array<ArrayBuffer>;
  try{bytes=item.method===0?input.slice():await inflate(input,item.bytes)}
  catch{fail('invalid deflate data or expansion')}
  if(crc32(bytes)!==item.crc)fail('CRC mismatch');
  if(item.path===null)continue; // Inert package notes are never installed.
  const sha=new Uint8Array(await crypto.subtle.digest('SHA-256',bytes));
  const hash=Array.from(sha,n=>n.toString(16).padStart(2,'0')).join('');
  if(hash!==requested.get(item.path)!.sha256)fail('signed file SHA-256 mismatch');
  result.set(item.path,bytes);
 }
 return result;
}
