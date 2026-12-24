import {committedOwnerPath} from './react-committed';
/** Find a mounted provider, then require the caller's own domain schema. No
 * cross-feature dependency for finding a store or widening write permission. */
export function nativeStoreOf(element:Element,accept:(state:any)=>boolean){
 for(const f of committedOwnerPath(element).slice(0,80)){
  const p=f.memoizedProps,stores=[p?.store,p?.value?.store];
  for(let c=f.dependencies?.firstContext,j=0;c&&j++<60;c=c.next)stores.push(c.memoizedValue?.store);
  for(const s of stores)if(s&&typeof s.getState==='function'&&typeof s.subscribe==='function'){
   try{if(accept(s.getState()))return s}catch{}
  }
 }
}
