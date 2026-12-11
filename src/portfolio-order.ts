export type PortfolioOrder=readonly string[];
type Reply={ok?:boolean;status?:number;body?:unknown};
type Store={getState:()=>any;dispatch:(action:unknown)=>void};
export type PortfolioNative={
 store:Store;
 user:()=>string;
 save:(id:string,index:number,signal:AbortSignal)=>Promise<Reply>;
 read:(user:string,signal:AbortSignal)=>Promise<Reply>;
 set:(ids:PortfolioOrder)=>unknown;
 finish:()=>unknown;
};
export type PortfolioStatus='idle'|'active'|'dragging'|'saving'|'failed'|'outdated';
export const isIds=(ids:unknown):ids is PortfolioOrder=>Array.isArray(ids)&&ids.every(i=>typeof i==='string'&&i.length>0)&&new Set(ids).size===ids.length;
export const sameIds=(a:PortfolioOrder,b:PortfolioOrder)=>a.length===b.length&&a.every((id,i)=>id===b[i]);
const isPermutation=(a:PortfolioOrder,b:PortfolioOrder)=>{const ids=new Set(b);return a.length===b.length&&a.every(id=>ids.has(id))};
export function moveByTarget(ids:PortfolioOrder,id:string,target:string){
 const from=ids.indexOf(id),to=ids.indexOf(target);
 if(from<0||to<0||from===to)return ids;
 const result=[...ids];result.splice(from,1);result.splice(to,0,id);
 return result;
}
// Native ADD-SHOWCASE index is the index in the array *before* removing the source.
export type PortfolioSlot={target:string;side:'before'|'after'};
export function moveBySlot(ids:PortfolioOrder,id:string,slot:PortfolioSlot){
 const from=ids.indexOf(id),target=ids.indexOf(slot.target);
 if(from<0||target<0||from===target)return ids;
 const without=ids.filter(key=>key!==id),index=without.indexOf(slot.target)+(slot.side==='after'?1:0);
 if(from===index)return ids;
 without.splice(index,0,id);return without;
}
export const insertionIndex=(from:number,to:number)=>from<to?to+1:to;
type Snapshot={status:PortfolioStatus;preview?:PortfolioOrder;dragging?:string;saving?:boolean};
type Operation={id:string;index:number;before:PortfolioOrder;expected:PortfolioOrder};
export function createPortfolioSession(native:PortfolioNative){
 let snap:Snapshot={status:'idle'},drag:{id:string;base:PortfolioOrder;preview:PortfolioOrder}|undefined,account:string;
 let pending:Promise<void>,finishing=false;
 const queue:Operation[]=[];
 const listeners=new Set<()=>void>();
 const set=(next:Snapshot)=>{snap=next;for(const fn of listeners)fn()};
 const authority=()=>{
  const state=native.store.getState(), ids=state?.showcaseOrdering?.body?.showcaseIDs;
  const records=state?.showcases?.showcases;if(!isIds(ids)||!Array.isArray(records))return;
  const recordIds=records.map(r=>r?.showcaseID);
  if(!isIds(recordIds)||!isPermutation(recordIds,ids))return;
  return ids;
 };
 const available=()=>{const ids=authority();return !!ids&&ids.length>1&&!!native.user()};
 const projected=()=>queue.at(-1)?.expected??authority();
 function update(phase:'active'|'failed'|'outdated'='active'){
  const saving=queue.length>0;
  if(drag)set({status:'dragging',dragging:drag.id,preview:drag.preview,saving});
  else if(saving)set({status:'saving',preview:projected(),saving});
  else set({status:phase});
 }
 function open(){
  if(snap.status!=='idle'||!available())return false;
  account=native.user();update();return true;
 }
 function cancel(){
  if(!drag)return;
  drag=undefined;update();
 }
 function start(id:string){
  if(finishing||!['active','saving','failed'].includes(snap.status))return false;
  const now=projected();if(!now?.includes(id)||account!==native.user())return false;
  drag={id,base:[...now],preview:now};update();return true;
 }
 function over(slot:PortfolioSlot){
  if(!drag||!drag.base.includes(slot.target))return false;
  const preview=moveBySlot(drag.base,drag.id,slot);
  if(sameIds(preview,drag.preview))return false;
  drag.preview=preview;update();return true;
 }
 function stop(phase:'failed'|'outdated'){
  drag=undefined;queue.length=0;update(phase);
 }
 async function drain(){
  while(queue.length){
   const op=queue[0], known=authority(),user=account;
   if(!known||native.user()!==user||!sameIds(known,op.before)){stop('outdated');return}
   let written=false;
   try{written=(await native.save(op.id,op.index,AbortSignal.timeout(10000))).ok===true}catch{}
   let actual:PortfolioOrder;
   try{
    const response=await native.read(user,AbortSignal.timeout(10000));
    const ids=(response.body as {showcaseIDs?:unknown})?.showcaseIDs;
    if(response.ok===true&&isIds(ids)&&ids.length>0)actual=ids;
   }catch{}
   const current=authority();
   if(native.user()!==user||!actual||!current||!isPermutation(current,actual)){stop('outdated');return}
   if(!sameIds(current,actual))native.store.dispatch(native.set(actual));
   // A rejected or diverging predecessor invalidates dependent gestures rather than guessing their server indices.
   if(!written||!sameIds(actual,op.expected)){stop('failed');return}
   queue.shift();update();
  }
 }
 function release(){
  if(!drag)return pending;
  const {id,preview,base}=drag;
  const now=projected(),from=base.indexOf(id),to=preview.indexOf(id);
  drag=undefined;
  if(!now||account!==native.user()||!sameIds(now,base)){if(queue.length)update();else set({status:'failed'});return pending}
  if(from===to){update();return pending}
  queue.push({id,index:insertionIndex(from,to),before:base,expected:preview});
  update();
  if(!pending)pending=drain().finally(()=>{pending=undefined});
  return pending;
 }
 async function finish(){
  if(finishing)return false;finishing=true;
  try{
   cancel();
   if(pending)await pending;
   if(snap.status==='outdated'||snap.status==='idle')return false;
   if(native.user()===account)native.store.dispatch(native.finish());
   set({status:'idle'});return true;
  }finally{finishing=false}
 }
 return {authority,available,open,cancel,start,over,release,finish,
  get:()=>snap,subscribe:(fn:()=>void)=>{listeners.add(fn);return()=>{listeners.delete(fn)}}};
}
