import {orderDraftOwner} from './order-draft-owner';
import {clientReviewRootSelector} from './native-review-form';
import {readScopeDraft,scopeTarget} from './native-proposal-draft';
const ask='nya-review-draft-scope',answer='nya-review-draft-scope-result';
export function installReviewDraftScope(doc:Document){
 doc.addEventListener(ask,e=>{
  const node=e.target;
  if(!(node instanceof HTMLTextAreaElement)||!(node.closest(clientReviewRootSelector)&&node.closest('.clientReview,.privateNote')||node.closest('.finalDeliverySection')))return;
  const owner=orderDraftOwner(node);if(owner)node.dispatchEvent(new CustomEvent(answer,{detail:owner.scope}));
 });
}
// A bounded cache key is not permission to write. Active/late writes always recheck the full editor lease.
export function draftScopeKey(scope:string,includeGeneration=false){
 const [actor,order,generation,field,...proposal]=scope.split(':');
 if(!actor||!order||!generation||!field)return '';
 return [actor,order,...(includeGeneration?[generation]:[]),...proposal].join(':');
}
export function reviewDraftScope(node:HTMLTextAreaElement){
 if(scopeTarget(node))return readScopeDraft(node,true)?.identity||'';
 let value='';
 const receive=(e:Event)=>{const id=(e as CustomEvent).detail;if(typeof id==='string'&&/^[\w-]{1,100}:[\w-]{1,100}:\d+:\d+$/.test(id))value=id};
 node.addEventListener(answer,receive);
 try{node.dispatchEvent(new Event(ask,{bubbles:true}))}finally{node.removeEventListener(answer,receive)}
 return value;
}


