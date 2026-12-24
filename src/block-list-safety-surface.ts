import {nativeBlockWriteSurface} from './native-block-list-transport';

type Fiber=object;
type ReadStore=()=>unknown;
type Store={ref:object;read:ReadStore};
type Branch={root:object;stores:readonly Store[];hasWriteWitness:boolean;hasBoundWrite:boolean};
export type BlockSafetySurface={store:object;roots:ReadonlySet<object>;read:ReadStore;writable:boolean};

function data(value:unknown,key:PropertyKey):any{
 if(value===null||(typeof value!=='object'&&typeof value!=='function'))return;
 const property=Object.getOwnPropertyDescriptor(value,key);
 return property&&'value' in property?property.value:undefined;
}
function object(value:unknown):value is object{return typeof value==='object'&&value!==null;}

function reduxStore(value:unknown):Store|undefined{
 if(!object(value))return;
 const getState=data(value,'getState');
 if(typeof getState!=='function'||typeof data(value,'dispatch')!=='function'||typeof data(value,'subscribe')!=='function')return;
 return {ref:value,read:()=>Reflect.apply(getState,value,[])};
}

function mergeStores(a:readonly Store[],b:readonly Store[]){
 const stores=new Map(a.map(store=>[store.ref,store]));
 for(const store of b)stores.set(store.ref,store);
 return [...stores.values()];
}

function childOf(parent:Fiber,child:Fiber){
 // Inspect only this immediate sibling chain to prove membership, never a subtree.
 const seen=new Set<Fiber>();
 for(let item=data(parent,'child');object(item)&&!seen.has(item);item=data(item,'sibling')){
  if(item===child)return true;
  seen.add(item);
 }
 return false;
}
function mountedRoot(fiber:Fiber,layout:HTMLElement){
 const owner=data(fiber,'stateNode'),container=data(owner,'containerInfo');
 if(!object(owner)||data(owner,'current')!==fiber)return;
 if(container!==layout.ownerDocument&&
  (!(container instanceof Element)||container.ownerDocument!==layout.ownerDocument||!Node.prototype.contains.call(container,layout)))return;
 return owner;
}

export function resolveBlockSafetySurface(section:HTMLElement):BlockSafetySurface|undefined{
 const layout=section.closest<HTMLElement>('[class*="settings__Container"]');
 if(!layout||!section.isConnected)return;
 try{
  const seeds=new Set<Fiber>();
  // Only actual host nodes on the Safety section's direct path to its Settings
  // owner can seed discovery. Neither siblings nor outside page regions are scanned.
  for(let host:HTMLElement|null=section;host;host=host.parentElement){
   for(const key of Object.getOwnPropertyNames(host)){
    if(!key.startsWith('__reactFiber$')&&!key.startsWith('__reactInternalInstance$'))continue;
    const fiber=data(host,key);
    for(const candidate of [fiber,data(fiber,'alternate')]){
     if(object(candidate)&&data(candidate,'stateNode')===host)seeds.add(candidate);
    }
   }
   if(host===layout)break;
  }
  const memo=new Map<Fiber,readonly Branch[]>(),walking=new Set<Fiber>();
  function committed(fiber:Fiber):readonly Branch[]{
   const prior=memo.get(fiber);if(prior)return prior;
   if(walking.has(fiber))return [];
   walking.add(fiber);
   let branches:readonly Branch[]=[];
   if(data(fiber,'tag')===3){
    const root=mountedRoot(fiber,layout!);
    if(root)branches=[{root,stores:[],hasWriteWitness:false,hasBoundWrite:false}];
   }else{
    const parent=data(fiber,'return'),alternate=data(parent,'alternate');
    const byRoot=new Map<object,Branch>();
    for(const candidate of new Set([parent,alternate])){
     if(!object(candidate)||!childOf(candidate,fiber))continue;
     for(const branch of committed(candidate)){
      const previous=byRoot.get(branch.root);
      byRoot.set(branch.root,previous?{
       root:branch.root,stores:mergeStores(previous.stores,branch.stores),
       hasWriteWitness:previous.hasWriteWitness||branch.hasWriteWitness,
       hasBoundWrite:previous.hasBoundWrite||branch.hasBoundWrite,
      }:branch);
     }
    }
    branches=[...byRoot.values()];
    if(branches.length){
     const props=data(fiber,'memoizedProps');
     const direct=reduxStore(data(props,'store'));
     const provided=data(fiber,'tag')===10?reduxStore(data(data(props,'value'),'store')):undefined;
     const stores=[direct,provided].filter((store):store is Store=>!!store);
     const witness=nativeBlockWriteSurface(data(fiber,'type'));
     if(stores.length||witness)branches=branches.map(branch=>({
      root:branch.root,stores:mergeStores(branch.stores,stores),
      hasWriteWitness:branch.hasWriteWitness||witness,
      // Joins above do not create authority. Only the local common stem can
      // join a witness or store onto an existing, individually committed path.
      hasBoundWrite:branch.hasBoundWrite||witness&&branch.stores.length>0||stores.length>0&&(witness||branch.hasWriteWitness),
     }));
    }
   }
   walking.delete(fiber);
   memo.set(fiber,branches);
   return branches;
  }
  const stores=new Map<object,Store>(),roots=new Set<object>();
  let writable=false;
  for(const seed of seeds)for(const branch of committed(seed)){
   if(!branch.stores.length)continue;
   roots.add(branch.root);
   for(const store of branch.stores)stores.set(store.ref,store);
   // A write witness and a unique store must be present on the same committed path.
   writable||=branch.hasBoundWrite;
  }
  if(stores.size!==1||roots.size!==1)return;
  const selected=stores.values().next().value!;
  return {store:selected.ref,roots,read:selected.read,writable};
 }catch{return}
}

export function sameBlockSafetySurface(previous:BlockSafetySurface,current:BlockSafetySurface|undefined){
 return !!current&&previous.store===current.store&&previous.roots.size===current.roots.size&&
  [...previous.roots].every(root=>current.roots.has(root));
}

export function readBlockSafetyAccount(surface:BlockSafetySurface){
 try{
  const state=surface.read(),session=data(state,'session'),user=data(data(state,'user'),'body');
  const account=data(session,'userID');
  if(typeof account!=='string'||!/^[-\w]{1,160}$/.test(account)||data(user,'userID')!==account)return;
  const restricted=data(data(data(user,'moderation'),'restriction'),'status')==='SUSPENDED';
  return {account,restricted,store:surface.store};
 }catch{return}
}
