import {createIDBConnection} from './idb-connection';
import {accountHistorySearch} from './chat-history-search';
import {chatKey, followsBoundary, matchChatText} from './chat-records';
import type {ChatBoundary,ChatMessage,HiddenChat} from './chat-records';
import {compareConversations} from './conversation-preview';
import type {ConversationSnapshot} from './conversation-preview';

const request = <T>(req:IDBRequest<T>) => new Promise<T>((resolve,reject)=>{
 req.onsuccess=()=>resolve(req.result);
 req.onerror=()=>reject(req.error);
});
const connection=createIDBConnection(()=>indexedDB.open('VGenToolNya-chat',2),db=>{
   if(!db.objectStoreNames.contains('conversations'))db.createObjectStore('conversations');
   for(const name of ['messages','hidden']){
    if(db.objectStoreNames.contains(name))continue;
    const store=db.createObjectStore(name,{keyPath:name==='hidden'?['account','cid']:['account','cid','id']});
    store.createIndex('account','account');
    store.createIndex('conversation',['account','cid']);
    if(name==='messages')store.createIndex('time',['account','time']);
   }
});
async function run<T>(mode:IDBTransactionMode, work:(tx:IDBTransaction)=>Promise<T>,stores=['messages','hidden']) {
 const tx=await connection.transaction(stores,mode);
 const done=new Promise<void>((resolve,reject)=>{
  tx.oncomplete=()=>resolve();
  tx.onabort=()=>reject(tx.error||Error('Chat storage transaction failed'));
 });
 try{const result=await work(tx);await done;return result}
 catch(error){try{tx.abort()}catch{} await done.catch(()=>{});throw error}
}
export class ChatStorage {
 update(account:string, items:ChatMessage[], boundaries:{cid:string; boundary:ChatBoundary}[], opened:string[], limit:number, record:boolean) {
  return run('readwrite',async tx=>{
   const messages=tx.objectStore('messages'), hidden=tx.objectStore('hidden');
   for(const change of items){
    const key=chatKey(change);
    const previous=await request<ChatMessage>(messages.get(key));
    if(previous&&(previous.revision>change.revision||previous.deleted&&!change.deleted&&previous.revision===change.revision))continue;
    if(record || previous)messages.put(change.deleted?{...change,text:''}:change);
   }
   for(const {cid,boundary} of boundaries){
    const state=await request<HiddenChat>(hidden.get([account,cid]));
    if(state&&boundary.live&&followsBoundary(boundary,state.boundary))hidden.delete([account,cid]);
   }
   for(const cid of opened)hidden.delete([account,cid]);
   if(record){
    const index=messages.index('time');
    const scope=IDBKeyRange.bound([account,0],[account,Number.MAX_SAFE_INTEGER]);
    const count=await request(index.count(scope));
    if(count>limit)for(const key of await request(index.getAllKeys(scope,count-limit)))messages.delete(key);
   }
   return request<HiddenChat[]>(hidden.index('account').getAll(account));
  });
 }
 drawer(account:string){
  return run('readonly',async tx=>({
   snapshot:await request<ConversationSnapshot>(tx.objectStore('conversations').get(account)),
   hidden:await request<HiddenChat[]>(tx.objectStore('hidden').index('account').getAll(account)),
  }),['conversations','hidden']);
 }
 drawerCheckpoint(account:string){
  return run('readonly',async tx=>(await request<ConversationSnapshot>(tx.objectStore('conversations').get(account)))?.generation??'',['conversations']);
 }
 /** The confirmed native result, not the age of the initiating view, owns only this CID's membership. */
 confirmedMembership(account:string,cid:string,pinned:number,archived:boolean){
  return run('readwrite',async tx=>{
   const store=tx.objectStore('conversations');
   const snapshot=(await request<ConversationSnapshot>(store.get(account)))??{at:0,next:null,rows:[]};
   const i=snapshot.rows.findIndex(row=>row.cid===cid),previous=snapshot.rows[i];
   const keep=archived===(snapshot.filter==='archived');
   if(previous){
    if(keep){snapshot.rows[i]={...previous,pinned,archived};snapshot.rows.sort(compareConversations)}
    else snapshot.rows.splice(i,1);
    if(snapshot.next!==null)snapshot.next=Math.max(0,snapshot.next+Number(keep&&!pinned)-Number(!previous.pinned));
   }
   // A membership change can move an off-screen item into the head. Never fabricate its preview.
   snapshot.stale=true;snapshot.generation=crypto.randomUUID();await request(store.put(snapshot,account));
  },['conversations']);
 }
 saveDrawer(account:string,snapshot:ConversationSnapshot){
  return run('readwrite',async tx=>{
   const store=tx.objectStore('conversations');
   const existing=await request<ConversationSnapshot>(store.get(account));
   if((existing?.generation??'')!==(snapshot.generation??'')||existing&&existing.at>snapshot.at)return false;
   await request(store.put(snapshot,account));return true;
  },['conversations']);
 }
 exportHidden(){return run('readonly',tx=>request<HiddenChat[]>(tx.objectStore('hidden').getAll()),['hidden'])}
 replaceHidden(entries:HiddenChat[]){
  return run('readwrite',async tx=>{
   const store=tx.objectStore('hidden');await request(store.clear());
   for(const entry of entries)await request(store.put(entry));
  },['hidden']);
 }
 hide(entry:HiddenChat) {return run('readwrite',tx=>request(tx.objectStore('hidden').put(entry)))}
 restore(account:string,cid:string) {return run('readwrite',tx=>request(tx.objectStore('hidden').delete([account,cid])))}
 count(account:string) {return run('readonly',tx=>request(tx.objectStore('messages').index('account').count(account)))}
 clear(account:string) {
  return run('readwrite',async tx=>{
   const store=tx.objectStore('messages');
   for(const key of await request(store.index('account').getAllKeys(account)))store.delete(key);
  });
 }
 search(account:string,cid:string|undefined,query:string,session=false,measure?:(examined:number)=>void) {
  return run('readonly',async tx=>{
   if(!cid)return accountHistorySearch(tx.objectStore('messages').index('time'),account,query,measure);
   const scope='conversation', key=[account,cid];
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
