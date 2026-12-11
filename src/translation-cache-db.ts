import type {TranslationSurface,TranslationCacheStats} from './communication-translation-cache';

export type CacheIdentity={key:string;account:string;surface:TranslationSurface;target:string};
type RecordRow=CacheIdentity&{partition:string;value:string;used:number;born:number;bytes:number;segment:0|1};
type Count={id:string;count:number;bytes:number};
type ScopeCount=Count&{account:string;surface:TranslationSurface};
type Store=Pick<typeof chrome.storage.local,'get'|'remove'>;
const sourceKey='communicationTranslationsV1';
const databaseName='VGenToolNya-TranslationCache';
const encoder=new TextEncoder();
const halfMinute=30_000,touchAge=5*60_000;
const allocation={
 all:{count:18_000,bytes:32*1024*1024},account:{count:10_000,bytes:16*1024*1024},
 chat:{count:6400,bytes:10*1024*1024},other:{count:1200,bytes:2*1024*1024},legacy:{count:640,bytes:2_200_000},
};
const migration='migration:storage-v1';
const accountCount=(account:string)=>'a:'+account;
const partitionOf=(account:string,surface:TranslationSurface)=>account+'\0'+surface;
const scopeCount=(partition:string)=>'p:'+partition;
const tombstone=(account:string,surface:TranslationSurface)=>'legacy-cleared:'+partitionOf(account,surface);
const validKey=(key:string)=>/^[0-9a-f]{64}$/.test(key);
function request<T>(query:IDBRequest<T>):Promise<T>{
 return new Promise((resolve,reject)=>{query.onsuccess=()=>resolve(query.result);query.onerror=()=>reject(query.error)});
}
function finished(tx:IDBTransaction):Promise<void>{
 return new Promise((resolve,reject)=>{tx.oncomplete=()=>resolve();tx.onabort=tx.onerror=()=>reject(tx.error||Error('translationCacheUnavailable'))});
}
function open(factory:IDBFactory){
 return new Promise<IDBDatabase>((resolve,reject)=>{
  const r=factory.open(databaseName,1);
  r.onupgradeneeded=()=>{
   const db=r.result,rows=db.createObjectStore('translations',{keyPath:'key'});
   rows.createIndex('byAccount','account');
   rows.createIndex('bySurface','surface');
   rows.createIndex('byPartition','partition');
   rows.createIndex('rank',['segment','used']);
   rows.createIndex('accountRank',['account','segment','used']);
   rows.createIndex('partitionRank',['partition','segment','used']);
   db.createObjectStore('meta',{keyPath:'id'});
  };
  r.onsuccess=()=>{const db=r.result;db.onversionchange=()=>db.close();resolve(db)};
  r.onerror=r.onblocked=()=>reject(r.error||Error('translationCacheUnavailable'));
 });
}
function record(identity:CacheIdentity,value:string,used:number,born=used,segment:0|1=0):RecordRow{
 const partition=partitionOf(identity.account,identity.surface);
 const bytes=encoder.encode(value+identity.key+partition+identity.target).byteLength+64;
 return {...identity,partition,value,used,born,bytes,segment};
}
function countDelta(a:Count|undefined,id:string,count:number,bytes:number):Count{
 return {id,count:Math.max(0,(a?.count??0)+count),bytes:Math.max(0,(a?.bytes??0)+bytes)};
}

export function createTranslationDatabase(surfaces:readonly TranslationSurface[],options:{factory?:IDBFactory;storage?:Store;now?:()=>number;limits?:typeof allocation}={}){
 const storage=options.storage??chrome.storage.local,now=options.now??Date.now,limits=options.limits??allocation;
 let ready:Promise<IDBDatabase>|undefined;
 const clearing=new Map<string,number>();
 function generation(account:string,surface:TranslationSurface){
  return [clearing.get('all')??0,clearing.get('surface:'+surface)??0,clearing.get(accountCount(account))??0,clearing.get(scopeCount(partitionOf(account,surface)))??0].join(':');
 }
 async function transact<T>(db:IDBDatabase,mode:IDBTransactionMode,doIt:(rows:IDBObjectStore,meta:IDBObjectStore)=>Promise<T>){
  const tx=db.transaction(['translations','meta'],mode),closed=finished(tx);
  void closed.catch(()=>{});
  try{const result=await doIt(tx.objectStore('translations'),tx.objectStore('meta'));await closed;return result}
  catch(e){try{tx.abort()}catch{}await closed.catch(()=>{});throw e}
 }
 async function bump(meta:IDBObjectStore,row:RecordRow,delta:number){
  const ids=['total',accountCount(row.account),scopeCount(row.partition)];
  const states=await Promise.all(ids.map(id=>request<Count|undefined>(meta.get(id))));
  await Promise.all(ids.map(async(id,i)=>{
   const updated=countDelta(states[i],id,delta,delta*row.bytes);
   if(!updated.count)await request(meta.delete(id));
   else await request(meta.put(i===2?{...updated,account:row.account,surface:row.surface}:updated));
  }));
 }
 async function remove(rows:IDBObjectStore,meta:IDBObjectStore,row:RecordRow){
  await request(rows.delete(row.key));await bump(meta,row,-1);
 }
 async function write(rows:IDBObjectStore,meta:IDBObjectStore,row:RecordRow,prior?:RecordRow){
  await request(rows.put(row));if(prior)await bump(meta,prior,-1);await bump(meta,row,1);
 }
 function rankRange(key:string){return IDBKeyRange.bound([key,0,0],[key,1,Number.MAX_SAFE_INTEGER])}
 async function trim(rows:IDBObjectStore,meta:IDBObjectStore,id:string,index:string,limit:{count:number;bytes:number},range?:IDBKeyRange){
  for(;;){
   const count=await request<Count|undefined>(meta.get(id));
   if(!count||count.count<=limit.count&&count.bytes<=limit.bytes)return;
   const first=await request(rows.index(index).openCursor(range));
   if(!first)return;
   await remove(rows,meta,first.value as RecordRow);
  }
 }
 async function enforce(rows:IDBObjectStore,meta:IDBObjectStore,row:RecordRow){
  const limit=row.account?(row.surface==='chat'?limits.chat:limits.other):limits.legacy;
  await trim(rows,meta,scopeCount(row.partition),'partitionRank',limit,rankRange(row.partition));
  await trim(rows,meta,accountCount(row.account),'accountRank',row.account?limits.account:limits.legacy,rankRange(row.account));
  await trim(rows,meta,'total','rank',limits.all);
 }
 async function init(){
  const factory=options.factory??globalThis.indexedDB;if(!factory)throw Error('translationCacheUnavailable');
  const database=await open(factory);
  try{
   const done=await transact(database,'readonly',async(_,meta)=>!!await request(meta.get(migration)));
   if(!done){
    const values=(await storage.get(sourceKey))[sourceKey];
    await transact(database,'readwrite',async(rows,meta)=>{
     if(await request(meta.get(migration)))return;
     if(values&&typeof values==='object'&&!Array.isArray(values)){
      for(const [key,input] of Object.entries(values).slice(0,640)){
       const v=input as Partial<{value:string;surface:TranslationSurface;used:number}>|null;
       if(!validKey(key)||!v?.surface||!surfaces.includes(v.surface)||typeof v.value!=='string'||!v.value||v.value.length>36000||
        typeof v.used!=='number'||!Number.isSafeInteger(v.used)||v.used<0||await request(rows.get(key)))continue;
       await write(rows,meta,record({key,account:'',surface:v.surface,target:''},v.value,v.used,v.used,1));
      }
     }
     await request(meta.put({id:migration}));
    });
   }
   // Old hashes do not reveal their account, language or source. The records
   // enter an unassigned bucket and are adopted only on an exact future hit.
   // Delete the old copy only after the repeat-safe IDB transaction commits.
   await storage.remove(sourceKey).catch(()=>{});
   return database;
  }catch(e){database.close();throw e}
 }
 function db(){
  if(!ready)ready=init().catch(e=>{ready=undefined;throw e});
  return ready;
 }
 async function statsIn(meta:IDBObjectStore,account?:string):Promise<TranslationCacheStats>{
  const empty=()=>({count:0,bytes:0});
  const byBusiness=Object.fromEntries(surfaces.map(key=>[key,empty()])) as TranslationCacheStats['byBusiness'];
  const result:TranslationCacheStats={...empty(),byBusiness,legacy:0,legacyBusiness:{}};
  const range=IDBKeyRange.bound('p:','p;');
  const rows=(await request(meta.getAll(range))) as ScopeCount[];
  for(const item of rows){
   if(!surfaces.includes(item.surface))continue;
   if(!item.account){result.legacy+=item.count;result.legacyBusiness[item.surface]=item.count}
   if(account!==undefined&&account!==item.account)continue;
   result.count+=item.count;result.bytes+=item.bytes;
   byBusiness[item.surface].count+=item.count;byBusiness[item.surface].bytes+=item.bytes;
  }
  return result;
 }
 return {
  generation,
  async get(identity:CacheIdentity,epoch:string){
   const {account,surface,key,target}=identity;
   if(!validKey(key)||epoch!==generation(account,surface))return;
   return transact(await db(),'readwrite',async(rows,meta)=>{
    if(epoch!==generation(account,surface))return;
    const saved=await request<RecordRow|undefined>(rows.get(key));
    if(!saved||saved.surface!==surface||saved.account&& (saved.account!==account||saved.target!==target))return;
    if(!saved.account){
     if(await request(meta.get(tombstone(account,surface)))||epoch!==generation(account,surface))return;
     const updated=record(identity,saved.value,now(),saved.born,1);
     await write(rows,meta,updated,saved);await enforce(rows,meta,updated);
    }else if(epoch===generation(account,surface)){
     const at=now(),promotion=saved.segment===0&&at-saved.born>=halfMinute;
     if(promotion||at-saved.used>=touchAge)await request(rows.put({...saved,used:at,segment:promotion?1:saved.segment}));
    }
    return epoch===generation(account,surface)?saved.value:undefined;
   });
  },
  async put(identity:CacheIdentity,epoch:string,value:string,current:()=>boolean){
   const {account,surface,key,target}=identity;
   if(!value||value.length>36000||!validKey(key)||epoch!==generation(account,surface)||!current())return;
   await transact(await db(),'readwrite',async(rows,meta)=>{
    if(epoch!==generation(account,surface)||!current())return;
    const previous=await request<RecordRow|undefined>(rows.get(key));
    if(epoch!==generation(account,surface)||!current()||previous?.account&&(previous.account!==account||previous.surface!==surface||previous.target!==target))return;
    const nowAt=now(),next=record(identity,value,nowAt,previous?.born??nowAt,previous?.segment??0);
    await write(rows,meta,next,previous);await enforce(rows,meta,next);
   });
  },
  async stats(account?:string){return transact(await db(),'readonly',(_,meta)=>statsIn(meta,account))},
  async clear(surface:TranslationSurface|'all',account?:string){
   const counter=account===undefined?(surface==='all'?'all':'surface:'+surface):surface==='all'?accountCount(account):scopeCount(partitionOf(account,surface));
   clearing.set(counter,(clearing.get(counter)??0)+1);
   return transact(await db(),'readwrite',async(rows,meta)=>{
    if(account!==undefined)for(const key of surface==='all'?surfaces:[surface])await request(meta.put({id:tombstone(account,key)}));
    const query=account!==undefined?(surface==='all'?rows.index('byAccount'):rows.index('byPartition')):surface==='all'?rows:rows.index('bySurface');
    const matching=account!==undefined?(surface==='all'?account:partitionOf(account,surface)):surface==='all'?undefined:surface;
    if(surface==='all'&&account===undefined){
     await request(rows.clear());await request(meta.clear());await request(meta.put({id:migration}));
    }else{
     // Always ask for the first matching primary key again after deleting it;
     // keep one record at a time alive instead of loading translated bodies in bulk.
     for(;;){
      const c=await request(query.openCursor(matching));if(!c)break;
      await remove(rows,meta,c.value as RecordRow);
     }
    }
    return statsIn(meta,account);
   });
  },
 };
}
