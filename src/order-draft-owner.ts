import {committedOwnerPath} from './react-committed';

type Store={getState:()=>any;subscribe:(fn:()=>void)=>()=>void};
const token=(v:unknown)=>typeof v==='string'&&/^[\w-]{1,100}$/.test(v)?v:'';
const active=(s:any)=>{const order=s?.commission?.body,account=token(s?.session?.userID),id=token(order?.commissionID);
 return s?.commission?.isModalOpen===true&&account&&id&&account===token(order?.userID)&&account!==token(order?.clientUserID)?account+':'+id:''};
type Lease={identity:string;generation:number;dispose?:()=>void};
const leases=new WeakMap<Store,Lease>(),fields=new WeakMap<Element,number>();
let sequence=0;
export function orderProvider(node:Element){
 const path=committedOwnerPath(node),seen=new Set<Store>();
 for(const f of path){
  const p=f.memoizedProps,stores=[p?.value?.store,p?.store];
  for(let c=f.dependencies?.firstContext,n=0;c&&n++<24;c=c.next)stores.push(c.memoizedValue?.store);
  for(const store of stores){if(!store||seen.has(store)||typeof store.getState!=='function'||typeof store.subscribe!=='function')continue;
   seen.add(store);try{if(store.getState()?.commission)return store as Store}catch{}
  }
 }
}
export function orderDraftOwner(node:Element){
 const store=orderProvider(node);if(!store)return;
 try{
  const state=store.getState(),identity=active(state);if(!identity)return;
  let lease=leases.get(store);
  if(lease?.identity!==identity){lease?.dispose?.();lease={identity,generation:++sequence};leases.set(store,lease);
   const own=lease;
   // Only while this order is open; unrelated actions do not rotate the generation.
   // A->B->A invalidates A even when both changes happen between animation frames.
   own.dispose=store.subscribe(()=>{if(leases.get(store)===own&&active(store.getState())!==own.identity){leases.delete(store);own.dispose?.()}});
  }
  if(!fields.has(node))fields.set(node,++sequence);
  return {store,state,identity,scope:identity+':'+lease.generation+':'+fields.get(node)};
 }catch{return}
}
