// Frozen, data-free test reference: pre-optimization account/full-table search.
// Only the original search, match, and IndexedDB read plumbing; never imported by the extension.
import type {ChatMessage} from "../../src/chat-records";
const normalize = (text:string) => text.normalize('NFKC').toLowerCase();
export function matchChatText(query:string, text:string) {
 const needles=normalize(query).trim().split(/\s+/u).filter(Boolean);
 const normalized=normalize(text);
 if(!needles.length||!needles.every(needle=>normalized.includes(needle)))return null;
 const hit=normalized.indexOf(needles[0]);
 const start=Math.max(0,hit-35);
 return (start?'…':'')+text.slice(start,start+160)+(text.length>start+160?'…':'');
}
const request = <T>(req:IDBRequest<T>) => new Promise<T>((resolve,reject)=>{
 req.onsuccess=()=>resolve(req.result);
 req.onerror=()=>reject(req.error);
});
let opening:Promise<IDBDatabase>;
function database() {
 return opening ??= new Promise((resolve,reject)=>{
  const open=indexedDB.open('VGenToolNya-chat',2);
  open.onupgradeneeded=()=>{
   const db=open.result;
   if(!db.objectStoreNames.contains('conversations'))db.createObjectStore('conversations');
   for(const name of ['messages','hidden']){
    if(db.objectStoreNames.contains(name))continue;
    const store=open.result.createObjectStore(name,{keyPath:name==='hidden'?['account','cid']:['account','cid','id']});
    store.createIndex('account','account');
    store.createIndex('conversation',['account','cid']);
    if(name==='messages')store.createIndex('time',['account','time']);
   }
  };
  open.onsuccess=()=>{
   open.result.onversionchange=()=>{open.result.close();opening=undefined};
   resolve(open.result);
  };
  open.onerror=()=>reject(open.error);
 }).catch(error=>{opening=undefined;throw error}) as Promise<IDBDatabase>;
}
async function run<T>(mode:IDBTransactionMode, work:(tx:IDBTransaction)=>Promise<T>,stores=['messages','hidden']) {
 const tx=(await database()).transaction(stores,mode);
 const done=new Promise<void>((resolve,reject)=>{
  tx.oncomplete=()=>resolve();
  tx.onabort=()=>reject(tx.error||Error('Chat storage transaction failed'));
 });
 try{const result=await work(tx);await done;return result}
 catch(error){try{tx.abort()}catch{} await done.catch(()=>{});throw error}
}

export class FullScanReference {
 search(account:string,cid:string|undefined,query:string,session=false) {
  return run('readonly',async tx=>{
   const scope=cid?'conversation':'account', key=cid?[account,cid]:account;
   const records=await request<ChatMessage[]>(tx.objectStore('messages').index(scope).getAll(key));
   records.sort((a,b)=>b.time-a.time);
   if(session&&cid)return records.filter(message=>!message.deleted&&matchChatText(query,message.text)).map(message=>message.id);
   return records.flatMap(message=>{
    if(message.deleted)return [];
    const identity=[message.sender,message.conversation,message.senderHandle&&'@'+message.senderHandle,message.peerHandle&&'@'+message.peerHandle].filter(Boolean).join(' · ');
    const original=matchChatText(query,message.text);
    const matchedIdentity=matchChatText(query,identity);
    return original||matchedIdentity?[{...message,text:undefined,snippet:original||message.text.slice(0,160)||matchedIdentity}]:[];
   }).slice(0,60);
  });
 }
}
