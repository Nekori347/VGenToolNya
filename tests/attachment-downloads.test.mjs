import test from 'node:test';
import assert from 'node:assert/strict';
import {fieldValid,startFieldDownload,fieldDownloadStatus} from '../src/attachment-downloads.ts';

const canonical='https://api.vgen.co/download?encodedFileName=fixture&reference=true&party=client&commissionID=demo';
const item=(name,url=canonical)=>({name,url});
const source={account:'artist',order:'demo'};
test('attachment manifest accepts only safe unchanged paths and native sources',()=>{
 for(const leaf of ['a.png','项目名 (2).jpg','表情.webp'])assert.equal(fieldValid('@demo',[item(leaf)]),true);
 for(const leaf of ['../a.png','a/b.png','CON.txt','LPT².png','../','a.png.','C:\\x'])assert.equal(fieldValid('@demo',[item(leaf)]),false,leaf);
 for(const url of ['https://example.org/cat','https://api.vgen.co/download?encodedFileName=x','https://storage.googleapis.com/someone-else/uploads/x'])assert.equal(fieldValid('@demo',[item('a.png',url)]),false);
 for(const bucket of ['storage.vgen.co','vgen-production-storage'])assert.equal(fieldValid('@demo',[item('a.png','https://storage.googleapis.com/'+bucket+'/uploads/x')]),true);
});
test('batch tickets isolate tabs; native completion confirms file, not HTML login',async t=>{
 let enabled=false;const record={},started=[],seen=[];const value={permissions:{contains:async()=>enabled},storage:{session:{getKeys:async()=>Object.keys(record),get:async()=>record,set:async kv=>Object.assign(record,kv),remove:async k=>{delete record[k]}}},downloads:{
  download:async opts=>{started.push(opts);return started.length},
  search:async({id})=>[seen[id-1]]
 }};
 const original=Object.getOwnPropertyDescriptor(globalThis,'chrome');Object.defineProperty(globalThis,'chrome',{configurable:true,value});t.after(()=>{if(original)Object.defineProperty(globalThis,'chrome',original);else delete globalThis.chrome});
 const files=['image.png','readme.html','image.pdf','file.html','sample.bin'].map(n=>item(n));assert.equal((await startFieldDownload(2,'@demo',files)).native,true);
 enabled=true;assert.equal((await startFieldDownload(2,'@demo',files)).native,true);assert.equal(started.length,0);const {batch}=await startFieldDownload(2,'@demo',files,source);assert.equal(started.length,5);assert.equal(await fieldDownloadStatus(3,batch),null);
 for(const [i,o] of started.entries()){assert.equal(o.filename,'@demo/'+files[i].name);assert(!('saveAs' in o));assert.equal(o.conflictAction,'uniquify')}
 const html={state:'complete',mime:'text/html',finalUrl:'https://storage.vgen.co/uploads/file'};seen.push(html,html,{state:'interrupted'},{...html,finalUrl:'https://vgen.co/login'},{state:'in_progress'});
 assert.deepEqual((await fieldDownloadStatus(2,batch)).items.map(i=>i.state),['failed','complete','failed','failed','started']);seen[4]={state:'complete',mime:'application/octet-stream'};
 assert.equal((await fieldDownloadStatus(2,batch)).items.at(-1).state,'complete');assert.equal(await fieldDownloadStatus(2,batch),null);
});

test('filename arbitration stays scoped to our download IDs even when Chrome asks before the ID resolves',async t=>{
 let listener;const outputs=[],data={};
 const initial=Object.getOwnPropertyDescriptor(globalThis,'chrome');
 Object.defineProperty(globalThis,'chrome',{configurable:true,value:{
  runtime:{id:'our-test-extension'},permissions:{contains:async()=>true},
  storage:{session:{getKeys:async()=>[],set:async kv=>Object.assign(data,kv)}},
  downloads:{
   onDeterminingFilename:{addListener:f=>{listener=f}},
   download:async opts=>{assert.equal(opts.filename,'@buyer/cover.png');
    assert.equal(listener({id:40,byExtensionId:'different-addon'},item=>outputs.push(item)),undefined);
    assert.equal(listener({id:41,byExtensionId:'our-test-extension'},item=>outputs.push(item)),true);
    return 41;
   }
  }
 }});
 t.after(()=>{if(initial)Object.defineProperty(globalThis,'chrome',initial);else delete globalThis.chrome});
 await startFieldDownload(5,'@buyer',[item('cover.png')],source);
 assert.deepEqual(outputs,[undefined,{filename:'@buyer/cover.png',conflictAction:'uniquify'}]);
 assert.equal(listener({id:42,byExtensionId:'our-test-extension'},item=>outputs.push(item)),undefined);
 assert.equal(outputs.at(-1),undefined);
});

test('identical group coalesces before IDs resolve, resumes after losing front-end, does not treat temporary receipt errors as failure', async t=>{
 const records={},downloads=[],statuses=new Map();let resolveFirst,afterFirst;const entered=new Promise(r=>afterFirst=r),hold=new Promise(r=>resolveFirst=r);
 const session={getKeys:async()=>Object.keys(records),get:async key=>Object.fromEntries((Array.isArray(key)?key:[key]).filter(k=>k in records).map(k=>[k,structuredClone(records[k])])),
  set:async kv=>Object.assign(records,structuredClone(kv)),remove:async k=>{for(const item of [].concat(k))delete records[item]}};
 const value={permissions:{contains:async()=>true},storage:{session},downloads:{
  download:async opt=>{const id=downloads.push(opt);if(id===1){afterFirst();await hold}statuses.set(id,'in_progress');return id},
  search:async({id})=>{const state=statuses.get(id);if(state==='throw')throw Error('temporary');return state?[{id,state,mime:'image/png'}]:[]}
 }};const before=Object.getOwnPropertyDescriptor(globalThis,'chrome');Object.defineProperty(globalThis,'chrome',{configurable:true,value});t.after(()=>{if(before)Object.defineProperty(globalThis,'chrome',before);else delete globalThis.chrome});
 const files=['A.png','B.png'].map(n=>item(n,'https://storage.googleapis.com/vgen-production-storage/uploads/'+n+'?X-Goog-Signature=fixture-signature&generation=4'));
 const first=startFieldDownload(12,'@demo',files,source);await entered;assert.equal(Object.keys(records).length,1);assert.equal(downloads.length,1);
 const again=startFieldDownload(12,'@demo',files,source);resolveFirst();const [a,b]=await Promise.all([first,again]);assert.equal(a.batch,b.batch);assert.equal(downloads.length,2);
 statuses.set(1,'throw');statuses.delete(2);
 const unknown=await fieldDownloadStatus(12,a.batch);assert.deepEqual(unknown.items.map(i=>i.state),['unknown','unknown']);assert.equal(Object.keys(records).length,1);
 const rotated=files.map(i=>({...i,url:i.url.replace('fixture-signature','rotated')}));const retry=await startFieldDownload(12,'@demo',rotated.reverse(),source);assert.deepEqual(retry.positions,[1,0]);
 assert.equal(retry.batch,a.batch);assert.equal(downloads.length,2);assert.equal(JSON.stringify(records).includes('https://'),false);assert.equal(JSON.stringify(records).includes('fixture-signature'),false);
 statuses.set(1,'complete');statuses.set(2,'interrupted');assert.deepEqual((await fieldDownloadStatus(12,a.batch)).items.map(i=>i.state),['complete','failed']);assert.equal(Object.keys(records).length,0);
 const newAction=await startFieldDownload(12,'@demo',files,source);assert.notEqual(newAction.batch,a.batch);assert.equal(downloads.length,4);
 const other=await startFieldDownload(12,'@demo',files,{...source,order:'other'});assert.notEqual(other.batch,newAction.batch);assert.equal(downloads.length,6);
 const newVersion=await startFieldDownload(12,'@demo',files.map(i=>({...i,url:i.url.replace('generation=4','generation=5')})),source);assert.notEqual(newAction.batch,newVersion.batch);assert.equal(downloads.length,8);
});
