/** Own only the connection, not the database or the operation. No deletion and no write replay. */
export function createIDBConnection(start:()=>IDBOpenDBRequest,upgrade:(db:IDBDatabase)=>void,prepare?:(db:IDBDatabase)=>Promise<unknown>,failure='storage unavailable'){
 let pending:Promise<IDBDatabase>|undefined,current:IDBDatabase|undefined;
 function forget(db:IDBDatabase){if(current===db){current=undefined;pending=undefined}db.close()}
 function get(){
  if(pending)return pending;
  const p=new Promise<IDBDatabase>((resolve,reject)=>{
   const r=start();let declined=false;
   r.onblocked=()=>{declined=true;reject(Error(failure))};
   r.onerror=()=>reject(r.error??Error(failure));r.onupgradeneeded=()=>upgrade(r.result);
   r.onsuccess=()=>{const db=r.result;if(declined){db.close();return}current=db;
    db.onversionchange=db.onclose=()=>forget(db);
    Promise.resolve().then(()=>prepare?.(db)).then(()=>{if(current!==db)throw Error(failure);resolve(db)}).catch(err=>{forget(db);reject(err)});
   };
  });pending=p;void p.catch(()=>{if(pending===p)pending=undefined});return p;
 }
 async function transaction(stores:string|string[],mode:IDBTransactionMode,opts?:IDBTransactionOptions){
  const db=await get();try{return db.transaction(stores,mode,opts)}catch(e){
   // InvalidStateError before IDBTransaction creation means that *zero requests* were issued.
   if((e as DOMException)?.name!=='InvalidStateError')throw e;
   forget(db);return (await get()).transaction(stores,mode,opts);
  }
 }
 return {get,transaction};
}
