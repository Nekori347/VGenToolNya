import {committedDiscoveryProps,walkAncestorProps} from './upload-adapter';

type Surface={surface:HTMLElement;isOpen():boolean};
export type WorkEditorContext={account:string;showcaseId:string;commissionId?:string};
export const nativeWorkId=/^[\w-]{1,128}$/;
const identifier=(value:unknown):value is string=>typeof value==='string'&&nativeWorkId.test(value);

/** Resolve the two native ways the same ShowcaseModal can be opened. */
export function workEditorContext(adapter:Surface,state:any):WorkEditorContext|undefined{
 const showcase=state?.showcase,body=showcase?.body,account=state?.session?.userID,id=body?.showcaseID;
 if(!body||!adapter.isOpen()||!identifier(account)||(body.userID&&body.userID!==account)
  ||(id&&(!identifier(id)||body.userID!==account)))return;
 // The scripting API drops null-valued object properties during transport.
 // An explicit empty ID represents an unpersisted native draft on both sides.
 const base={account,showcaseId:id||''};
 // CommissionModal mounts ShowcaseModal through a local isOpen prop, with its
 // own save callback; showcase.isModalOpen is only the portfolio launcher.
 if(body.isFromVerifiedCommission===true){
  const container=adapter.surface.querySelector('[class*="ShowcaseModal__Container"],.vg__sc-ab8eb32f-0');
  const isVerifiedPane=container?.querySelector('.serviceInputColumn .verifiedExplainerBar');
  const localModal=isVerifiedPane&&walkAncestorProps(container,(candidate,fiber)=>{
   if(typeof candidate?.isOpen!=='boolean')return;
   const props=committedDiscoveryProps(fiber);
   if(typeof props?.isOpen==='boolean'&&typeof props.onRequestClose==='function'&&typeof props.onSaveNewShowcase==='function')return props;
  });
  if(localModal){
   const order=state.commission?.body,commissionId=body.commissionID;
   if(localModal.isOpen!==true||!identifier(commissionId)||order?.commissionID!==commissionId||order.userID!==account)return;
   const deliveredShowcase=order.finalDelivery?.verifiedShowcaseID;
   if(id?deliveredShowcase!==id:!!deliveredShowcase)return;
   return {...base,commissionId};
  }
 }
 if(showcase.isModalOpen===true)return base;
}

export function sameWorkEditor(current:WorkEditorContext|undefined,expected:WorkEditorContext){
 return !!current&&current.account===expected.account&&current.showcaseId===expected.showcaseId&&current.commissionId===expected.commissionId;
}
