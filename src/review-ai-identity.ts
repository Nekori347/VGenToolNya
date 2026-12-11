import {hostFiber} from './locale/react-source';
import {clientReviewRootSelector} from './native-review-form';
import {readScopeDraft,scopeTarget} from './native-proposal-draft';
const ask='nya-review-draft-scope',answer='nya-review-draft-scope-result';
export function installReviewDraftScope(doc:Document){
 doc.addEventListener(ask,e=>{
  const node=e.target;
  if(!(node instanceof HTMLTextAreaElement)||!(node.closest(clientReviewRootSelector)&&node.closest('.clientReview,.privateNote')||node.closest('.finalDeliverySection')))return;
  const seen=new Set<unknown>();
  for(let f=hostFiber(node),i=0;f&&i++<100;f=f.return){
   const p=f.memoizedProps,b=[p?.value?.store,p?.store];
   for(let c=f.dependencies?.firstContext,j=0;c&&j++<25;c=c.next)b.push(c.memoizedValue?.store);
   for(const store of b){
    if(!store||seen.has(store)||typeof store.getState!=='function'||typeof store.subscribe!=='function')continue;
    seen.add(store);
    try{
     const entry=store.getState()?.commission,order=entry?.body?.commissionID;
     if(entry?.isModalOpen!==false&&typeof order==='string'&&/^[\w-]{1,100}$/.test(order)){
      node.dispatchEvent(new CustomEvent(answer,{detail:order}));return
     }
    }catch{}
   }
  }
 });
}
export function reviewDraftScope(node:HTMLTextAreaElement){
 if(scopeTarget(node))return readScopeDraft(node,true)?.identity||'';
 let value='';
 const receive=(e:Event)=>{const id=(e as CustomEvent).detail;if(typeof id==='string'&&/^[\w-]{1,100}$/.test(id))value=id};
 node.addEventListener(answer,receive);
 try{node.dispatchEvent(new Event(ask,{bubbles:true}))}finally{node.removeEventListener(answer,receive)}
 return value;
}


