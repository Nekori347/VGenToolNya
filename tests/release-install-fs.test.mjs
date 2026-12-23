import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import test from 'node:test';
import {createReleaseInstaller,inspectAuthorizedInstall} from '../src/release-install-fs.ts';

const bytes=value=>new TextEncoder().encode(value);
const old='0.3.0.89',next='0.3.0.90';
const manifest=(version,key='MFkwEwYHKoZIzj0CAQYIKoZIzj0DAQc=')=>JSON.stringify({manifest_version:3,version,key});
const material=(values)=>new Map(Object.entries(values).map(([path,data])=>[path,bytes(data)]));
const hashes=(files)=>Object.fromEntries([...files].map(([n,b])=>[n,{bytes:b.length,sha256:createHash('sha256').update(b).digest('hex')}]));
const domError=(kind)=>new DOMException(kind,kind);

function mockDisk(initial){
 const files=new Map(initial),dirs=new Set(['']),actions=[];
 for(const name of files.keys()){
  const p=name.split('/');
  p.slice(0,-1).forEach((_,i)=>dirs.add(p.slice(0,i+1).join('/')));
 }
 const state={permission:'granted',failure:()=>null};
 const join=(part,n)=>part?part+'/'+n:n;
 const blocked=()=>{if(state.permission!=='granted')throw domError('NotAllowedError');};
 const root=(prefix)=>({
  kind:'directory',name:prefix.split('/').at(-1),
  queryPermission:async({mode})=>{assert(['read','readwrite'].includes(mode));return state.permission;},
  requestPermission:async()=>assert.fail('must not ask OS permission itself'),
  getDirectoryHandle:async(n,{create=false}={})=>{
   const p=join(prefix,n);if(files.has(p))throw domError('TypeMismatchError');
   if(!dirs.has(p)){
    if(!create)throw domError('NotFoundError');blocked();dirs.add(p);
   }
   return root(p);
  },
  getFileHandle:async(n,{create=false}={})=>{
   const p=join(prefix,n);if(dirs.has(p))throw domError('TypeMismatchError');
   if(!files.has(p)){
    if(!create)throw domError('NotFoundError');blocked();files.set(p,new Uint8Array(0));
   }
   return {
    kind:'file',name:n,
    getFile:async()=>new File([files.get(p)],n),
    isSameEntry:async h=>h?._p===p&&h?._owner===files,
    _p:p,_owner:files,
    createWritable:async()=>{
     blocked();
     let draft=null;
     return {
      write:async b=>{blocked();const e=state.failure('write',p);if(e)throw e;draft=new Uint8Array(b);},
      close:async()=>{blocked();files.set(p,draft);actions.push(['commit',p]);},
      abort:async()=>{draft=null;},
     };
    },
   };
  },
  removeEntry:async n=>{
   const p=join(prefix,n);blocked();
   const e=state.failure('delete',p);if(e)throw e;
   if(!files.delete(p))throw domError('NotFoundError');
   actions.push(['delete',p]);
  },
 });
 return {dir:root(''),files,actions,state};
}
const base=()=>material({'manifest.json':manifest(old),'main.js':'old main','obsolete.js':'old optional'});
const upgrade=()=>material({'manifest.json':manifest(next),'main.js':'new main','assets/fresh.css':'new option'});
function service(d,which=d){
 let saved=null,probes=0;
 const snapshots=[];
 const updater=createReleaseInstaller({
  loadJournal:async()=>saved,
  saveJournal:async j=>{saved=j;snapshots.push({j:j&&structuredClone(j),when:d.actions.length});},
  probe:async (path,token)=>{probes++;return Buffer.from(which.files.get(path)??[]).equals(Buffer.from(token));},
 });
 return {updater,snapshots,get saved(){return saved;},get probes(){return probes;}};
}
function launch(updater,d,pre,after){return updater.install(d.dir,hashes(pre),hashes(after),after,{from:old,to:next});}

test('durable old files, known path proof, manifest last, old removals only after verification, and reload acknowledgment',async()=>{
 const pre=base(),after=upgrade(),d=mockDisk([...pre,['unmanaged.txt',bytes('my file')]]), fixture=service(d);
 assert.equal(await fixture.updater.validateDirectory(d.dir,hashes(pre),old).then(r=>r.version),old);
 assert.deepEqual(await launch(fixture.updater,d,pre,after),{status:'installed',version:next});
 const writes=d.actions.filter(([_,name])=>!name.startsWith('vgentoolnya-install-check-'));
 assert.deepEqual(writes,[['commit','assets/fresh.css'],['commit','main.js'],['commit','manifest.json'],['delete','obsolete.js']]);
 assert.deepEqual([...fixture.snapshots[0].j.backup],[...new Map([['manifest.json',pre.get('manifest.json')],['main.js',pre.get('main.js')],['obsolete.js',pre.get('obsolete.js')]])]);
 assert.equal(fixture.snapshots[0].j.touched.length,0);
 assert.equal(fixture.saved.phase,'installed');
 assert.equal(fixture.probes,2);
 assert.equal(await fixture.updater.complete(d.dir,old),false);
 assert.equal((await fixture.updater.inspectRecovery(d.dir)).diskVersion,next);
 assert.equal(await fixture.updater.complete(d.dir,next),true);
 assert.equal(fixture.saved,null);
 assert.equal(new TextDecoder().decode(d.files.get('unmanaged.txt')),'my file');
});
test('the installed receipt survives permission loss, then finalizes and permits the following update',async()=>{
 const original=base(),first=upgrade(),d=mockDisk(original),fixture=service(d),version='0.3.0.91';
 const second=material({'manifest.json':manifest(version),'main.js':'further release','latest.txt':'second receipt'});
 assert.equal((await launch(fixture.updater,d,original,first)).status,'installed');
 assert.equal(await fixture.updater.complete(d.dir,old),false);
 d.state.permission='prompt';
 await assert.rejects(()=>fixture.updater.complete(d.dir,next),/permission-required/);
 assert.equal(fixture.saved.phase,'installed');
 d.state.permission='granted';
 const installNext=()=>fixture.updater.install(d.dir,hashes(first),hashes(second),second,{from:next,to:version});
 await assert.rejects(installNext,/recovery-pending/);
 assert.equal(await fixture.updater.complete(d.dir,next),true);
 assert.equal(fixture.saved,null);
 assert.equal((await installNext()).status,'installed');
 assert.equal(await fixture.updater.complete(d.dir,version),true);
 assert.equal(fixture.saved,null);
 assert.deepEqual([...d.files.keys()].sort(),[...second.keys()].sort());
});
test('an identical directory at a different loaded location and revoked permission never mutate managed files',async()=>{
 const pre=base(),after=upgrade(),d=mockDisk(pre),other=mockDisk(pre),fixture=service(d,other);
 await assert.rejects(()=>launch(fixture.updater,d,pre,after),/not-loaded-directory/);
 assert.deepEqual([...d.files],[...pre]); assert.equal(fixture.saved,null);
 assert.equal(fixture.probes,1);
 assert.equal(d.actions.every(r=>r[1].startsWith('vgentoolnya-install-check-')),true);
 d.state.permission='prompt';
 await assert.rejects(()=>launch(fixture.updater,d,pre,after),/permission-required/);
 assert.equal(fixture.probes,1);
});
test('a conflicting unrelated file or divergent manifest is not overwritten',async()=>{
 const pre=base(),after=upgrade(),d=mockDisk([...pre,['assets/fresh.css',bytes('user data')]]),fixture=service(d);
 await assert.rejects(()=>launch(fixture.updater,d,pre,after),/conflicts-with-existing-file/);
 assert.equal(fixture.probes,0);
 assert.equal(new TextDecoder().decode(d.files.get('assets/fresh.css')),'user data');
 d.files.delete('assets/fresh.css');d.files.set('manifest.json',bytes(manifest('0.3.0.99')));
 await assert.rejects(()=>launch(fixture.updater,d,pre,after),/file-mismatch/);
 assert.equal(fixture.saved,null);
});
test('an ordinary failed staged write removes its own uncommitted placeholder and restores exact previous runtime data',async()=>{
 const pre=base(),after=upgrade(),d=mockDisk(pre),fixture=service(d);
 d.state.failure=(mode,path)=>mode==='write'&&path==='assets/fresh.css'?domError('QuotaExceededError'):null;
 const result=await launch(fixture.updater,d,pre,after);
 assert.equal(result.status,'rolled-back');
 assert.equal(result.error.name,'QuotaExceededError');
 assert.deepEqual([...d.files],[...pre]);
 assert.equal(fixture.saved,null);
});
test('loss of permission during installation preserves a journal; reauthorization restores from verified backups',async()=>{
 const pre=base(),after=upgrade(),d=mockDisk(pre),fixture=service(d);
 d.state.failure=(mode,path)=>{
  if(mode==='write'&&path==='manifest.json'){d.state.permission='denied';return domError('NotAllowedError');}
  return null;
 };
 const first=await launch(fixture.updater,d,pre,after);
 assert.equal(first.status,'recovery-required');
 assert.equal(fixture.saved.phase,'rollback-needed');
 const status=await fixture.updater.inspectRecovery();
 assert.equal(status.phase,'rollback-needed');
 d.state.permission='granted';d.state.failure=()=>null;
 assert.equal((await fixture.updater.inspectRecovery(d.dir)).diskVersion,old);
 await assert.rejects(()=>launch(fixture.updater,d,pre,after),/recovery-pending/);
 assert.deepEqual(await fixture.updater.restore(d.dir,old),{status:'restored',version:old});
 assert.deepEqual([...d.files],[...pre]);assert.equal(fixture.saved,null);
});
test('external edits after a successfully installed jump fail recovery closed and keep the backup',async()=>{
 const pre=base(),after=upgrade(),d=mockDisk(pre),fixture=service(d);
 await launch(fixture.updater,d,pre,after);
 d.files.set('main.js',bytes('external change'));
 await assert.rejects(()=>fixture.updater.restore(d.dir,next),/unexpected-change/);
 assert.equal(new TextDecoder().decode(d.files.get('main.js')),'external change');
 assert.equal(fixture.saved.phase,'installed');
 await assert.rejects(()=>fixture.updater.complete(d.dir,next),/file-mismatch/);
});
test('version and installed identity mismatch are rejected before probe or journal',async()=>{
 const pre=base(),after=upgrade(),d=mockDisk(pre),fixture=service(d);
 await assert.rejects(()=>fixture.updater.install(d.dir,hashes(pre),hashes(after),after,{from:next,to:old}),/not-newer/);
 after.set('manifest.json',bytes(manifest(next,'dW5yZWxhdGVk')));
 await assert.rejects(()=>launch(fixture.updater,d,pre,after),/identity-mismatch/);
 assert.equal(fixture.probes,0);
 assert.equal(fixture.saved,null);
});

test('a restarted installer restores after a durable interrupted transaction without touching unrelated files',async()=>{
 const pre=base(),after=upgrade(),d=mockDisk(pre),first=service(d);
 await launch(first.updater,d,pre,after);
 const state=first.snapshots.find(v=>v.j?.phase==='writing'&&v.j.touched.length===2).j;
 // Only the first destination had committed before the browser stopped.
 const interrupted=mockDisk([...pre,['assets/fresh.css',after.get('assets/fresh.css')],['unmanaged.txt',bytes('keep')]]);
 let persisted=structuredClone(state);
 const reopened=createReleaseInstaller({
  loadJournal:async()=>structuredClone(persisted),
  saveJournal:async value=>{persisted=structuredClone(value);},
  probe:async (path,token)=>Buffer.from(interrupted.files.get(path)??[]).equals(Buffer.from(token)),
 });
 assert.deepEqual(await reopened.inspectRecovery(interrupted.dir),{phase:'writing',versions:{from:old,to:next},diskVersion:old});
 assert.equal(await reopened.complete(interrupted.dir,old),false);
 assert.deepEqual(await reopened.restore(interrupted.dir,old),{status:'restored',version:old});
 assert.equal(persisted,null);assert.deepEqual([...interrupted.files],[...pre,['unmanaged.txt',bytes('keep')]]);
});
test('obsolete deletion failure restores the prior manifest and all old files, without demanding a reinstall',async()=>{
 const pre=base(),after=upgrade();
 pre.set('another-old.js',bytes('another legacy file'));
 const d=mockDisk(pre),fixture=service(d);
 d.state.failure=(mode,path)=>mode==='delete'&&path==='obsolete.js'?domError('NoModificationAllowedError'):null;
 const result=await launch(fixture.updater,d,pre,after);
 assert.equal(result.status,'rolled-back');
 assert.deepEqual([...d.files].sort(),[...pre].sort());
 assert.equal(fixture.saved,null);
});
test('disk and manifest success retain the backup until the replacement worker actually responds',async()=>{
 const before=base(),after=upgrade(),d=mockDisk(before);
 let persisted=null,replyVersion=old,receipt=null,failCommit=true;
 const updater=createReleaseInstaller({
  loadJournal:async()=>structuredClone(persisted),
  saveJournal:async value=>{persisted=structuredClone(value);},
  probe:async (path,token)=>Buffer.from(d.files.get(path)??[]).equals(Buffer.from(token)),
  verifyRuntime:async version=>replyVersion===version,
  commitInstallation:async version=>{
   if(failCommit)throw Error('update-storage');
   receipt=version;persisted=null;
  },
 });
 await launch(updater,d,before,after);
 assert.equal((await updater.inspectRecovery(d.dir)).diskVersion,next);
 await assert.rejects(()=>updater.complete(d.dir,next),/worker-unavailable/);
 assert.equal(persisted.phase,'installed');
 assert.equal(receipt,null);
 replyVersion=next;
 await assert.rejects(()=>updater.complete(d.dir,next),/update-storage/);
 assert.equal(persisted.phase,'installed');
 failCommit=false;
 assert.equal(await updater.complete(d.dir,next),true);
 assert.equal(receipt,next);
 assert.equal(persisted,null);
});

test('authorized directory diagnosis separates missing entries, disk versions, wrong folders and permission without any write',async()=>{
 const key='MFkwEwYHKoZIzj0CAQYIKoZIzj0DAQc=';
 const id=createHash('sha256').update(Buffer.from(key,'base64')).digest('hex').slice(0,32).replace(/./g,h=>String.fromCharCode(97+parseInt(h,16)));
 const disk=mockDisk(material({
  'manifest.json':JSON.stringify({manifest_version:3,version:next,key,background:{service_worker:'background.js'},content_scripts:[{js:['content-scripts/content.js']}]}),
  'build-info.json':JSON.stringify({manifestVersion:next}),
  'background.js':'new source',
  'content-scripts/content.js':'current script',
  'options.html':'<html></html>',
 }));
 assert.deepEqual(await inspectAuthorizedInstall(disk.dir,old,id),{state:'reload',version:next});
 assert.deepEqual(await inspectAuthorizedInstall(disk.dir,next,id),{state:'match',version:next});
 assert.deepEqual(await inspectAuthorizedInstall(disk.dir,'0.3.0.91',id),{state:'older',version:next});
 assert.deepEqual(await inspectAuthorizedInstall(disk.dir,next,'unknown'),{state:'wrong-folder'});
 disk.files.delete('background.js');
 assert.deepEqual(await inspectAuthorizedInstall(disk.dir,old,id),{state:'incomplete',version:next});
 disk.files.delete('manifest.json');
 assert.deepEqual(await inspectAuthorizedInstall(disk.dir,old,id),{state:'wrong-folder'});
 disk.state.permission='prompt';
 assert.deepEqual(await inspectAuthorizedInstall(disk.dir,old,id),{state:'permission'});
 assert.equal(disk.actions.length,0);
});

