import type {ChatMessage} from './chat-records';
import {compileChatQuery} from './chat-records';
const result=<T>(r:IDBRequest<T>)=>new Promise<T>((resolve,reject)=>{r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)});
function walk(r:IDBRequest<IDBCursorWithValue|null>,visit:(m:ChatMessage)=>boolean){
 return new Promise<boolean>((resolve,reject)=>{r.onerror=()=>reject(r.error);r.onsuccess=()=>{const c=r.result;if(!c)return resolve(false);
  if(visit(c.value))return resolve(true);c.continue()}});
}
function hit(m:ChatMessage,match:(s:string)=>string|null){
 if(m.deleted)return;
 const body=match(m.text),identity=body?null:match([m.sender,m.conversation,m.senderHandle&&'@'+m.senderHandle,m.peerHandle&&'@'+m.peerHandle].filter(Boolean).join(' · '));
 if(body||identity)return {...m,text:undefined,snippet:body||m.text.slice(0,160)||identity};
}
/** Newest first; preserve the original ascending primary-key tiebreaker for identical times. */
export async function accountHistorySearch(index:IDBIndex,account:string,query:string,measure?:(n:number)=>void){
 const hits:NonNullable<ReturnType<typeof hit>>[]=[],match=compileChatQuery(query);let examined=0;
 const visit=(m:ChatMessage)=>{examined++;const h=hit(m,match);if(h)hits.push(h);return hits.length===60};
 let upper=Number.MAX_SAFE_INTEGER,open=false,density=1;
 const records=(index as IDBIndex&{getAllRecords?:(options:object)=>IDBRequest<{value:ChatMessage}[]>}).getAllRecords;
 if(records){
  // Bounded native batches avoid a task per row in no-match searches. Groups straddling a batch take the
  // ascending equality cursor: do not choose the wrong 60 of 100 simultaneous messages.
  while(hits.length<60){
   const initial=hits.length,visited=examined,remaining=60-initial;
   // Adapt after the first page; sparse searches retain at most 1,024 records, and never test another row after 60 hits.
   const count=Math.min(1024,Math.max(remaining,Math.ceil(remaining/Math.max(0.001,density)))),range=IDBKeyRange.bound([account,0],[account,upper],false,open);
   const batch=await result<{value:ChatMessage}[]>(records.call(index,{query:range,direction:'prev',count}));
   if(!batch.length)break;
   let end=batch.length;
   if(batch.length===count){while(end>0&&batch[end-1].value.time===batch.at(-1)!.value.time)end--}
   for(let i=0;i<end&&hits.length<60;){let j=i+1;while(j<end&&batch[j].value.time===batch[i].value.time)j++;
    for(let k=j-1;k>=i;k--)if(visit(batch[k].value))break;i=j}
   if(hits.length===60||batch.length<count)break;
   upper=batch.at(-1)!.value.time;
   await walk(index.openCursor(IDBKeyRange.only([account,upper]),'next'),visit);
   density=(hits.length-initial+1)/(examined-visited+1);if(upper===0)break;open=true;
  }
 }else{
  // Older browsers lack reverse bulk reads. Keep the previous single bulk-read cost instead of
  // issuing one task for every timestamp. The time index already sorts ties by primary key.
  const all=await result<ChatMessage[]>(index.getAll(IDBKeyRange.bound([account,0],[account,Number.MAX_SAFE_INTEGER])));
  for(let end=all.length;end>0&&hits.length<60;){let start=end-1;while(start>0&&all[start-1].time===all[end-1].time)start--;
   for(let k=start;k<end;k++)if(visit(all[k]))break;end=start}
 }
 measure?.(examined);return hits;
}
