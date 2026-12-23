/** Main-world read only: the host expando is an attachment, NOT the current tree.
 * A bailout may leave a child's .return pointing into the inactive alternate.
 * Prove actual child membership down from HostRoot.current. Never read pendingProps.
 * Deliberately no process-wide cache: alternates are reused on later commits. */
type SiblingIndex=WeakMap<object,Set<any>>;
function pathFrom(start:any,index?:SiblingIndex):any[]{
 const spine:any[]=[];
 for(let n=start;n&&spine.length<512;n=n.return){spine.push(n);if(n.tag===3)break}
 const top=spine.at(-1),root=top?.tag===3&&top.stateNode?.current;
 if(!root||(root!==top&&root!==top.alternate))return [];
 let parent=root;const result=[root];
 for(let i=spine.length-2;i>=0;i--){
  const hint=spine[i],other=hint.alternate;
  let child=parent.child;const set=index?.get(parent);
  if(set)child=set.has(hint)?hint:set.has(other)?other:null;
  else{
   let steps=0;while(child&&child!==hint&&child!==other){child=child.sibling;steps++}
   if(index&&steps>=12){const members=new Set<any>();for(let n=parent.child;n;n=n.sibling)members.add(n);index.set(parent,members)}
  }
  if(!child)return [];
  parent=child;result.push(child);
 }
 return result.reverse();
}
function readFiber(fiber:any,index?:SiblingIndex):readonly any[]{
 if(!fiber)return [];
 const path=pathFrom(fiber,index);return path.length?path:(fiber.alternate?pathFrom(fiber.alternate,index):[]);
}
export function committedPathForFiber(fiber:any){return readFiber(fiber)}
function readHost(element:Element,index?:SiblingIndex):readonly any[]{
 if(!element||element.isConnected===false)return [];
 const k=Object.keys(element).find(k=>k.startsWith('__reactFiber$')||k.startsWith('__reactInternalInstance$'));
 if(!k)return [];
 const path=readFiber((element as any)[k],index);
 return path[0]?.stateNode===element?path:[];
}
export function committedOwnerPath(element:Element){return readHost(element)}
/** One read-only call: no user callback, promises, listeners, or retained state between commits.
 * For wide sibling lists only, reuse concrete child membership; current root proof remains unchanged. */
export function committedOwnerPaths(elements:readonly Element[]){
 const index=elements.length>=48?new WeakMap<object,Set<any>>():undefined;
 return elements.map(el=>readHost(el,index));
}
/** Compatibility for consumers traversing memoized state / props and .return.
 * A raw fiber is not returned: the return edge must follow the verified branch
 * even for a shared subtree. New code should consume committedOwnerPath directly. */
export function committedOwnerCursor(element:Element){
 const path=committedOwnerPath(element);
 const at=(i:number):any=>{const f=path[i];return f?{get return(){return at(i+1)},get memoizedProps(){return f.memoizedProps},
  get memoizedState(){return f.memoizedState},get dependencies(){return f.dependencies},get stateNode(){return f.stateNode},
  get key(){return f.key},get index(){return f.index},get tag(){return f.tag},get type(){return f.type},get elementType(){return f.elementType}}:null};
 return at(0);
}
