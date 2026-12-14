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
export type PortfolioSlot=number;
export const insertionIndex=(from:number,to:number)=>from<to?to+1:to;
export function moveGroup(ids:PortfolioOrder,selected:ReadonlySet<string>,slot:PortfolioSlot){
 const gap=slot;
 if(!selected.size||!Number.isInteger(gap)||gap<0||gap>ids.length-selected.size)return ids;
 const group=ids.filter(id=>selected.has(id)),others=ids.filter(id=>!selected.has(id));
 if(group.length!==selected.size)return ids;
 return [...others.slice(0,gap),...group,...others.slice(gap)];
}

// Each selected ID outside the target gap has to cross an unselected ID.
// Keep the IDs already in that gap, and move each of the others exactly once.
// The server's targetIndex is the insertion boundary BEFORE removal.
export function nextGroupMove(current:PortfolioOrder,goal:PortfolioOrder,selected:ReadonlySet<string>){
 const gap=goal.findIndex(id=>selected.has(id));
 if(gap<0)return;
 let seen=0,anchor:string|undefined,prefix:string|undefined,suffix:string|undefined;
 for(const id of current){
  if(!selected.has(id)){seen++;continue}
  if(seen<gap)prefix=id; // Closest prefix first: it becomes the next stationary anchor.
  else if(seen===gap)anchor??=id;
  else {suffix=id;break}
 }
 const id=prefix??suffix;if(!id)return;
 const right=goal[gap+selected.size];
 const before=prefix?(anchor??right):right;
 const index=before?current.indexOf(before):current.length,from=current.indexOf(id);
 if(index<0||index===from||index===from+1)return;
 const expected=[...current];expected.splice(from,1);expected.splice(index-(from<index?1:0),0,id);
 return {id,index,expected};
}
type Snapshot={status:PortfolioStatus;preview?:PortfolioOrder;dragging?:string;saving?:boolean;selected?:ReadonlySet<string>;moving?:ReadonlySet<string>;groupSaving?:boolean;partial?:boolean};
type Operation={id:string;index:number;before:PortfolioOrder;expected:PortfolioOrder;origin?:PortfolioOrder;group?:ReadonlySet<string>};
export function createPortfolioSession(native:PortfolioNative){
 let selection=new Set<string>();
 let snap:Snapshot={status:'idle'},drag:{id:string;prior:ReadonlySet<string>;moving:ReadonlySet<string>;base:PortfolioOrder;preview:PortfolioOrder}|undefined,account:string;
 let pending:Promise<void>,finishing=false;
 const queue:Operation[]=[];
 const listeners=new Set<()=>void>();
 const set=(next:Snapshot)=>{if(next.status==='idle'||next.status==='outdated'){selection=new Set()}
  snap={...next,selected:selection,moving:drag?.moving,groupSaving:!!queue[0]?.group};for(const fn of listeners)fn()};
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
 // Mirror only native selection IDs. The drag transaction snapshots this set at pointer-down.
 function syncSelection(keys:PortfolioOrder){
  if(finishing||drag||queue.length||!['active','failed'].includes(snap.status)||account!==native.user())return false;
  const ids=authority();
  const next=new Set(ids&&isIds(keys)&&keys.every(id=>ids.includes(id))?keys:[]);
  if(next.size===selection.size&&[...next].every(id=>selection.has(id)))return false;
  selection=next;set(snap);return true;
 }
 function open(){
  if(snap.status!=='idle'||!available())return false;
  account=native.user();update();return true;
 }
 function cancel(){
  if(!drag)return;
  selection=new Set(drag.prior);drag=undefined;update();
 }
 function start(id:string){
  if(finishing||queue[0]?.group||!['active','saving','failed'].includes(snap.status))return false;
  const now=projected();if(!now?.includes(id)||account!==native.user())return false;
  const moving=selection.has(id)?selection:new Set([id]);
  if(moving.size>1&&(queue.length||[...moving].some(key=>!now.includes(key))))return false;
  drag={id,moving,base:[...now],preview:now,prior:selection};selection=new Set(moving);update();return true;
 }
 function over(slot:PortfolioSlot){
  if(!drag||!Number.isInteger(slot)||slot<0||slot>drag.base.length-drag.moving.size)return false;
  const preview=moveGroup(drag.base,drag.moving,slot);
  if(sameIds(preview,drag.preview))return false;
  drag.preview=preview;update();return true;
 }
 function stop(phase:'failed'|'outdated',partial=false){
  drag=undefined;queue.length=0;set({status:phase,partial});
 }
 async function drain(){
  while(queue.length){
   const op=queue[0], known=authority(),user=account;
   if(!known||native.user()!==user||!sameIds(known,op.before)){stop('outdated');return}
   const step=op.group?nextGroupMove(known,op.expected,op.group):op;
   if(!step){stop('outdated');return}
   let written=false;
   try{written=(await native.save(step.id,step.index,AbortSignal.timeout(10000))).ok===true}catch{}
   if(native.user()!==user){stop('outdated');return}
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
   if(!written||!sameIds(actual,step.expected)){
    stop('failed',!!op.group&&!sameIds(actual,op.expected)&&!sameIds(actual,op.origin));return;
   }
   if(op.group&&!sameIds(actual,op.expected)){op.before=actual;continue}
   queue.shift();update();
  }
 }
 function release(){
  if(!drag)return pending;
  const {id,preview,base,moving}=drag;
  const now=projected(),from=base.indexOf(id),to=preview.indexOf(id);
  drag=undefined;
  if(!now||account!==native.user()||!sameIds(now,base)){if(queue.length)update();else set({status:'failed'});return pending}
  if(sameIds(base,preview)){update();return pending}
  queue.push({id,index:insertionIndex(from,to),before:base,origin:base,expected:preview,group:moving.size>1?moving:undefined});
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
 return {authority,available,open,cancel,syncSelection,start,over,release,finish,
  get:()=>snap,subscribe:(fn:()=>void)=>{listeners.add(fn);return()=>{listeners.delete(fn)}}};
}
