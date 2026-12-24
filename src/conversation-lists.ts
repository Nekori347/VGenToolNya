import {compareConversations,snapshotRow} from './conversation-preview';
import type {ChatFilter,ChatPage,Conversation,ConversationSnapshot} from './conversation-preview';

type Query={filter:ChatFilter;query:string};
export type ConversationList=Query&{
 rows:Conversation[];next:number|null;at:number;scroll:number;generation?:string;
 pending?:Promise<void>;pendingKind?:'initial'|'next'|'refresh';failed?:'initial'|'next'|'refresh';headSize:number;headNext:number|null;stale?:boolean;
 updates?:Map<string,Conversation|null>; partial?:{pinned?:Conversation[];regular?:Conversation[]};
};
/** In-flight first-page rows are display-only; never cache partial server responses or modify cursors. */
export function presentedRows(list:ConversationList){
 if(!list)return [];
 const p=list.partial;if(!p&&!list.updates?.size)return list.rows;
 const ordinary=p?.regular??list.rows.filter(row=>!row.pinned),pins=p?.pinned??list.rows.filter(row=>row.pinned);
 const rows=new Map([...ordinary,...pins].map(row=>[row.cid,row]));
 for(const [cid,row]of list.updates??[]){if(row)rows.set(cid,row);else rows.delete(cid)}
 return [...rows.values()].sort(compareConversations);
}
export const listLifetime=60_000;
export function createConversationLists(handlers:{
 page:(query:Query,offset:number,present:(kind:"pinned"|"regular",rows:Conversation[])=>void)=>Promise<ChatPage|null>;
 changed:(list:ConversationList)=>void;
 save:(snapshot:ConversationSnapshot)=>void;
 checkpoint?:()=>Promise<string>;
 unavailable:()=>void;
 records:(rows:Conversation[])=>void;
}){
 const lists=new Map<string,ConversationList>();
 const recovery=new Set<ConversationList>();
 let defaultFilter:ChatFilter='all', version=0;
 const get=(filter:ChatFilter,query='')=>{
  const key=filter+'\n'+query;
  let list=lists.get(key);
  if(!list){
   list={filter,query,rows:[],next:null,at:0,scroll:0,headSize:0,headNext:null};
   lists.set(key,list);
   if(lists.size>24)for(const [key,value] of lists){
    if(value!==list&&(value.filter!==defaultFilter||value.query)&&!value.pending){lists.delete(key);break}
   }
  }
  return list;
 };
 const primary=()=>get(defaultFilter);
 function persist(list:ConversationList){
  if(list!==primary()||!list.at)return;
  const rows=list.rows.filter(row=>row.pinned).slice(0,5).concat(list.rows.filter(row=>!row.pinned).slice(0,15));
  if(handlers.checkpoint&&list.generation===undefined)return;
  handlers.save({rows:rows.map(snapshotRow),at:list.at,generation:list.generation,filter:list.filter,next:list.headNext===null?null:rows.filter(row=>!row.pinned).length});
 }
 function hydrate(snapshot?:ConversationSnapshot){
  const list=primary();
  if(!snapshot||list.at||(snapshot.filter??'all')!==list.filter)return;
  list.generation=snapshot.generation??'';list.stale=snapshot.stale;list.rows=snapshot.rows;list.at=snapshot.at;list.next=snapshot.next;list.headSize=snapshot.rows.length;list.headNext=snapshot.next;
  handlers.changed(list);
 }
 function request(list:ConversationList,kind:'initial'|'next'|'refresh'){
  if(list.pending)return list.pending;
  const offset=kind==='next'?list.next:0;
  if(offset===null)return Promise.resolve();
  const priorVersion=version,updates=new Map<string,Conversation|null>();
  list.updates=updates;list.pendingKind=kind;
  list.failed=undefined;
  if(kind!=='next')list.stale=false;
  const pending=Promise.resolve().then(async()=>{
   const stamp=list===primary()&&kind!=='next'&&handlers.checkpoint?await handlers.checkpoint().catch(()=>undefined):undefined;
   if(priorVersion!==version)return;
   const page=await handlers.page(list,offset,(part,rows)=>{
    if(priorVersion!==version||list.updates!==updates||recovery.has(list)||kind!=='initial'||list.at||!rows.length)return;
    (list.partial??={})[part]=rows;handlers.changed(list);
   });
   if(priorVersion!==version||recovery.has(list))return;
   if(!page)throw Error('Unavailable conversation page');
   const storedByCid=new Map(list.rows.map(row=>[row.cid,row]));
   const returned=[...new Map(page.rows.map(row=>[row.cid,row])).values()].flatMap(row=>{
    if(updates.has(row.cid))return updates.get(row.cid)||[];
    const old=storedByCid.get(row.cid);
    return old&&row.preview.status==='loading'&&old.preview.status==='ready'&&old.boundary.id===row.boundary.id&&
     old.boundary.time===row.boundary.time?{...row,preview:old.preview}:row;
   });
   if(kind==='next'){
    const rows=new Map(list.rows.map(row=>[row.cid,row]));
    for(const row of returned)if(!rows.has(row.cid))rows.set(row.cid,row);
    list.rows=[...rows.values()];
    list.next=page.next===null?null:Math.max(0,page.next+Math.min(0,list.next-offset));
   }else{
    const tail=kind==='refresh'?list.rows.slice(list.headSize):[];
    const ids=new Set(returned.map(row=>row.cid));
    const oldResidents=list.rows.slice(0,list.headSize).filter(row=>!ids.has(row.cid));
    const retain=tail.length&&page.next!==null?[...tail,...oldResidents].filter(row=>!ids.has(row.cid)):[];
    const incoming=[...updates.values()].filter(row=>row&&!ids.has(row.cid));
    list.rows=[...new Map([...returned,...retain,...incoming].map(row=>[row.cid,row])).values()];
    // A changed front page can shift the next server offset. Overlap one page
    // when continuing so CID deduplication can absorb that shift.
    if(retain.length||updates.size)list.rows.sort(compareConversations);
    list.next=retain.length&&list.next!==null?Math.max(page.next,list.next-15):page.next;
    list.headSize=returned.length;list.headNext=page.next;list.at=Date.now();list.generation=stamp;
    persist(list);
   }
   handlers.records(returned);
  }).catch(()=>{if(priorVersion===version&&!recovery.has(list))list.failed=kind}).finally(()=>{
   if(priorVersion!==version)return;
   list.pending=undefined;list.pendingKind=undefined;list.updates=undefined;list.partial=undefined;
   handlers.changed(list);
   if(recovery.delete(list))void request(list,list.at?'refresh':'initial');
  });
  list.pending=pending;
  handlers.changed(list);
  return pending;
 }
 function ensure(list:ConversationList,now=Date.now()){
  if(!list.at)return request(list,'initial');
  if(list.stale||now-list.at>=listLifetime)return request(list,'refresh');
  return Promise.resolve();
 }
 function event(row:Conversation|undefined,cid:string,removed=false,previewOnly=false,writeSnapshot=true){
  for(const list of lists.values()){
   const index=list.rows.findIndex(item=>item.cid===cid);
   const provisional=index<0&&list.updates&&list.partial&&Object.values(list.partial).some(batch=>batch.some(item=>item.cid===cid));
   const buffered=list.updates?.has(cid)&&!!list.updates.get(cid);
   if(previewOnly&&index<0&&!provisional&&!buffered)continue;
   const eligible=row&&row.archived===(list.filter==='archived')&&
    (list.filter!=='unread'||row.unread)&&(list.filter!=='clients'||row.clients)&&(list.filter!=='requests'||row.requests);
   if(index<0&&list.updates&&cid){
    // A removal can arrive before a stale snapshot first reveals that CID.
    if(removed||provisional||buffered||eligible&&!list.query&&(row.latest||row.pinned)){
     list.updates.set(cid,eligible&&!removed?row:null);handlers.changed(list);
    }
    if(!list.at||provisional||removed)continue;
   }
   if(index<0&&(!list.at||!eligible||removed||list.query||!cid||!row.latest&&!row.pinned))continue;
   if(index>=0&&eligible&&!removed&&JSON.stringify(list.rows[index])===JSON.stringify(row))continue;
   const previous=list.rows[index];
   const frontier=list.rows.at(-1);
   list.updates?.set(cid,eligible&&!removed?row:null);
   if(index>=0)list.rows.splice(index,1);
   if(previous&&!previous.pinned&&(!eligible||removed||row.pinned)&&list.next!==null)list.next=Math.max(0,list.next-1);
   if(previous?.pinned&&eligible&&!removed&&!row.pinned&&frontier&&!frontier.pinned&&compareConversations(row,frontier)<0&&list.next!==null)list.next++;
   if(eligible&&!removed)list.rows.splice(index<0?0:index,0,row);
   if(!previewOnly)list.rows.sort(compareConversations);
   handlers.changed(list);
   if(writeSnapshot)persist(list);
  }
 }
 function membership(fallback:Conversation,confirmed:{pinned:number;archived:boolean}){
  const current=[...lists.values()].map(list=>list.rows.find(row=>row.cid===fallback.cid))
   .filter((row):row is Conversation=>!!row).sort((a,b)=>b.boundary.time-a.boundary.time)[0]??fallback;
  event({...current,pinned:confirmed.pinned,archived:confirmed.archived},current.cid,false,false,false);
 }
 function invalidateMembership(visible?:ConversationList){
  for(const list of lists.values())list.stale=true;
  if(!visible)return;
  if(visible.pending)recovery.add(visible);else void ensure(visible);
 }
 function recover(visible?:ConversationList){
  for(const list of lists.values())list.stale=true;
  for(const list of new Set([primary(),visible].filter((list):list is ConversationList=>!!list))){
   if(list.pending)recovery.add(list);
   else void request(list,list.at?'refresh':'initial');
  }
 }
 return {get,primary,hydrate,ensure,event,membership,recover,invalidateMembership,
  prefetch:()=>request(primary(),primary().at?'refresh':'initial'),
  next:(list:ConversationList)=>request(list,'next'),
  retry:(list:ConversationList)=>request(list,list.failed||'initial'),
  refresh:(list:ConversationList)=>request(list,list.at?'refresh':'initial'),
  reset(filter:ChatFilter='all'){version++;lists.clear();recovery.clear();defaultFilter=filter},
 };
}
