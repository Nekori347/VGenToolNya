import type {HiddenChat} from './chat-records';
import {sameResourceValue as same} from './resource-changes';
export const journalKey='userRestoreJournalV1';
type Dict=Record<string,any>;
type Payload={keys:string[];before:Dict;after:Dict;oldHidden:HiddenChat[];newHidden:HiddenChat[]};
type Marker={version:1;id:string;phase:'prepared'|'hidden'|'local'|'done'|'rollback';body:Payload;checksum:string};
type IO={capacity?:()=>Promise<{used:number;max:number}|null>;get:(keys:string[])=>Promise<Dict>;set:(patch:Dict)=>Promise<void>;remove:(keys:string[])=>Promise<void>;hidden:()=>Promise<HiddenChat[]>;replace:(rows:HiddenChat[])=>Promise<void>};
const stable=(v:any):string=>v===null||typeof v!=='object'?JSON.stringify(v):Array.isArray(v)?'['+v.map(stable).join(',')+']':'{'+Object.keys(v).sort().map(k=>JSON.stringify(k)+':'+stable(v[k])).join(',')+'}';
export const restoreFingerprint=async(v:unknown)=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(stable(v)))),b=>b.toString(16).padStart(2,'0')).join('');
const byKey=(rows:HiddenChat[])=>[...rows].sort((a,b)=>a.account<b.account?-1:a.account>b.account?1:a.cid<b.cid?-1:a.cid>b.cid?1:0);
const conflict=()=>Error('请检查未完成还原：存储不再匹配已确认的前后状态，已暂停相关读写并保留恢复材料');
export function createRestoreCoordinator(io:IO,allowed:readonly string[]){
 let checked=false,checking:Promise<void>|undefined,barrier:Promise<unknown>=Promise.resolve();
 const pending=new Set<Promise<unknown>>();
 // Unrelated reads run concurrently. Only a cross-store restore waits for all outstanding related readers/writers.
 function shared<T>(run:()=>Promise<T>):Promise<T>{
  const p=barrier.then(ensure).then(run);pending.add(p);void p.then(()=>pending.delete(p),()=>pending.delete(p));return p;
 }
 function exclusive<T>(run:()=>Promise<T>):Promise<T>{
  const p=Promise.allSettled([barrier,...pending]).then(ensure).then(run);barrier=p.catch(()=>{});return p;
 }
 const mark=(m:Marker,phase:Marker['phase'])=>io.set({[journalKey]:{...m,phase}});
 async function state(body:Payload,rollback=false){
  const hidden=byKey(await io.hidden()),local=await io.get(body.keys);
  const baseMatch=same(local,body.before),nextMatch=same(local,body.after);
  // If new AI keys did not exist before, rollback sets existing keys and may die before removing the new-only keys.
  const intermediate={...body.after,...body.before};
  if(!baseMatch&&!nextMatch&&(!rollback||!same(local,intermediate))||!same(hidden,body.oldHidden)&&!same(hidden,body.newHidden))throw conflict();
  return {hidden,local};
 }
 async function advance(m:Marker,back=false){
  const b=m.body,lh=back?b.oldHidden:b.newHidden,ls=back?b.before:b.after;
  const initial=await state(b,back);
  if(!same(initial.hidden,lh))await io.replace(lh);
  if(!same(byKey(await io.hidden()),lh))throw conflict();
  if(!back)await mark(m,'hidden');
  if(!same(initial.local,ls)){
   if(Object.keys(ls).length)await io.set(ls);
   const absent=b.keys.filter(k=>!Object.hasOwn(ls,k));if(absent.length)await io.remove(absent);
  }
  const final=await state(b,back);
  if(!same(final.local,ls)||!same(final.hidden,lh))throw conflict();
  if(!back){await mark(m,'local');await mark(m,'done')}
  await io.remove([journalKey]);checked=true;
 }
 async function ensure(){
  if(checked)return;
  if(!checking)checking=(async()=>{
   const m=(await io.get([journalKey]))[journalKey] as Marker|undefined;
   if(!m){checked=true;return}
   if(m.version!==1||typeof m.id!=='string'||!['prepared','hidden','local','done','rollback'].includes(m.phase)||!m.body||
    !Array.isArray(m.body.keys)||m.body.keys.some(k=>!allowed.includes(k))||!m.body.before||!m.body.after||
    Object.keys(m.body.before).some(k=>!m.body.keys.includes(k))||Object.keys(m.body.after).some(k=>!m.body.keys.includes(k))||
    !Array.isArray(m.body.oldHidden)||!Array.isArray(m.body.newHidden)||await restoreFingerprint({id:m.id,body:m.body})!==m.checksum)throw conflict();
   await advance(m,m.phase==='rollback');
  })().finally(()=>{checking=undefined});return checking;
 }
 async function restore(next:Dict,hidden:HiddenChat[]|undefined){
  if(hidden===undefined){await io.set(next);return}
  const before=await io.get(Object.keys(next)),keys=Object.keys(next).filter(k=>!same(before[k],next[k]));
  const oldHidden=byKey(await io.hidden()),newHidden=byKey(hidden);
  if(!keys.length){if(!same(oldHidden,newHidden))await io.replace(newHidden);return}
  const select=(from:Dict)=>Object.fromEntries(keys.filter(k=>Object.hasOwn(from,k)).map(k=>[k,from[k]]));
  const after=select(next);
  if(same(oldHidden,newHidden)){await io.set(after);return}
  const id=crypto.randomUUID(),body={keys,before:select(before),after,oldHidden,newHidden};
  const marker:Marker={version:1,id,phase:'prepared',body,checksum:await restoreFingerprint({id,body})};
  if(io.capacity){
   const capacity=await io.capacity();
   if(capacity){const bytes=(d:Dict)=>Object.entries(d).reduce((n,[key,v])=>n+new TextEncoder().encode(key).length+new TextEncoder().encode(JSON.stringify(v)).length,0);
    const peak=capacity.used+bytes({[journalKey]:marker})+Math.max(0,bytes(after)-bytes(body.before));
    if(peak>capacity.max)throw Error('还原需要更多本地存储空间，尚未写入任何数据');
   }
  }
  // This reservation is itself quota checked before any participating user record is touched.
  checked=false;await io.set({[journalKey]:marker});
  try{await advance(marker)}catch(err){
   // A third state is never overwritten, even when an ordinary operation threw.
   await mark(marker,'rollback');await advance(marker,true);throw err;
  }
 }
 return {shared,exclusive,ensure,restore};
}
