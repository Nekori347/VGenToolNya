import {contractActivities,contractFamily} from './notification-contract-families';
import {extraReviewMessage} from './notification-extra-review-families';
import {noticeSlots} from './notification-renderer-slots';
const extraReviewActivities=new Set([33,49,108,120,144,145,146,147,148,149,150,153,154,157,175,176,192,193]);
import {hostProps} from './react-source';
import {foreignTranslation} from './isolation';
import {englishPack} from './packs';
import type {MessageDescriptor,MessageValues} from './resources';

const titleFamilies=new Set([1,79,151,136,141,143,2,3,13,18,19,20,31,142,172,173,174,21,22,23,40,44,46,56,78,102,106,113,114,117,118,121,122,124,125,166,177,178,181,189,190]);
const months=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const actorSlots:Record<number,readonly string[]>={2:['proposal.new','action.view'],13:['request.waitlist'],21:['work.finished','work.finalView'],22:['work.verifiedMedia','work.mediaCheck'],23:['work.verifiedShowcase'],113:['artist.inviteUsed'],118:['work.more','work.moreView'],141:['shop.listedPreview']};
function plain(key:string,original:string|undefined,values:MessageValues={},normalize=false):MessageDescriptor|null{
 const messageId='notification.'+key,template=englishPack.messages[messageId];
 if(typeof original!=='string'||typeof template!=='string')return null;
 const expected=template.replace(/\{(\w+)\}/g,(token,id)=>typeof values[id]==='string'||typeof values[id]==='number'?String(values[id]):token);
 return (normalize?original.replace(/\s+/g,' ')===expected.replace(/\s+/g,' '):original===expected)?{messageId,values,expected:original}:null;
}
const accepted=(s:unknown)=>s==='ACCEPTED_AUTO'||s==='ACCEPTED_BY_CLIENT';

/** Slots of the shared, committed native record only. Native authored subtitles,
 * anchors, currency, milestone names and media never enter the caption lookup. */
export function familyMessage(model:any,e:Element,index:number):MessageDescriptor|null{
 const id=model.activityCode;const dispatch=contractActivities.has(id)?contractFamily:extraReviewActivities.has(id)?extraReviewMessage:null;if(dispatch){const slots=noticeSlots(e,index);return slots?dispatch(model,slots,plain):null;}if(!titleFamilies.has(id))return null;
 const node=e.childNodes[index];if(node?.nodeType!==Node.TEXT_NODE)return null;
 const title=e.closest('.notificationTitle'),info=model.relatedCommissionData,actor=model.users?.[0]?.displayName,project=model.commissions?.[0]?.projectName;
 const fragment=(el:Element)=>{const raw=hostProps(el)?.children;if(typeof raw==='string')return raw;
  if(!Array.isArray(raw))return undefined;const children=[...el.childNodes].filter(n=>n.nodeType!==Node.COMMENT_NODE&&!(n instanceof Element&&n.matches('[data-nya-i18n],'+foreignTranslation)));return raw[children.indexOf(node)];};
 if(e.matches('.notificationSubtitle:not(.notificationDate)')){
  const value=fragment(e);if(typeof value!=='string')return null;
  if(id===143&&typeof actor==='string')return plain('shop.by',value,{actor});
  if(id===189)return plain('swap.thanks',value);
  if([172,173,174].includes(id)){const client=model.commissions?.[0]?.clientName;if(model.notificationCategory!=='MY_REQUESTS'||typeof client!=='string'||typeof project!=='string'||value!==client+"'s "+project)return null;return {messageId:'notification.subtitle.clientProject',values:{actor:client,project},expected:value};}
  const artistView=[1,2,3,13,18,19,20,21,22,23,40,114,117,118,122].includes(id)||[44,78,121,124,125].includes(id)&&info?.isClient===true;
  if(!artistView&&![79,151,31,142,44,46,78,121,124,125].includes(id)||typeof project!=='string')return null;
  const name=artistView?actor:id===44?model.commissions?.[0]?.clientName:actor??model.commissions?.[0]?.clientName;
  if(typeof name!=='string')return null;const expected=artistView?project+' from '+name:name+"'s "+project;
  return value===expected?{messageId:'notification.subtitle.'+(artistView?'artistProject':'clientProject'),values:{actor:name,project},expected}:null;
 }
 if(!title)return null;
 if(e.matches('.inlineSubtitle')){
  const value=fragment(e);if(typeof value!=='string')return null;
  if(id===13)return plain('request.waitlistHelp',value);
  if(id===44&&info?.paymentProcessor==='STRIPE')return plain(info.isClient?'refund.arrival':'refund.wallet',value);
  if(id===142){const m=/auto-release (\d+)hrs/.exec(value);return m?plain('funds.deniedHelp',value,{hours:m[1]}):null;}
  if(id===125&&info?.isClient)return plain('funds.acceptHelp',value);
  if(id===125){const m=/auto-release (\d+)hrs/.exec(value);return m?plain('funds.releaseHelp',value,{hours:m[1]}):null;}
  return null;
 }
 if(e.closest('.inlineSubtitle'))return null;
 const root=title.querySelector(':scope >span:not(.inlineSubtitle):not([data-nya-i18n])');
 const direct=[181,189,190].includes(id),host=root??(direct?title:null);if(!host||!host.contains(node))return null;
 const hostValue=hostProps(host)?.children;
 const raw=host===title&&direct&&Array.isArray(hostValue)&&node===host.firstChild?hostValue[0]:hostValue;
 if(Array.isArray(raw)){
  const nodes=[...host.childNodes].filter(n=>n.nodeType!==Node.COMMENT_NODE&&!(n instanceof Element&&n.matches('[data-nya-i18n],'+foreignTranslation)));
  if(nodes.length!==raw.length)return null;

  if([3,31].includes(id)&&raw.length===2&&node===nodes[1]&&info){
   const name=actor??model.commissions?.[0]?.clientName;
   if(typeof name!=='string'||!(nodes[0] instanceof HTMLAnchorElement&&raw[0]?.props?.children===name||id===31&&typeof actor!=='string'&&raw[0]===name))return null;
   const reason=info.rejectionReason,stem=id===3?'request.declined':'request.cancelled';
   return typeof reason==='string'?plain(stem+'Reason',raw[1],{reason:reason.substring(0,20)}):plain(stem,raw[1]);
  }
  if(id===18&&raw.length===3&&typeof actor==='string'&&nodes[0] instanceof HTMLAnchorElement&&raw[0]?.props?.children===actor&&info){
   const named=info.milestoneName,serial=info.milestoneIndex;
   if(named?raw[2]!==named:!Number.isInteger(serial)||raw[2]!=='Milestone '+serial)return null;
   return node===nodes[1]?plain('funding.request',raw[1]):node===nodes[2]&&!named?plain('funding.number',raw[2],{index:serial}):null;
  }
  if(id===20&&raw.length===5&&typeof actor==='string'&&raw[3]===actor&&info&&raw[1]===(info.milestoneName||'your next milestone')){
   const pos=nodes.indexOf(node),key={0:'funding.remind',2:'funding.so',4:'funding.continue'}[pos];
   return key?plain(key,raw[pos]):pos===1&&!info.milestoneName?plain('funding.next',raw[1]):null;
  }
  if([172,173,174].includes(id)&&raw.length===4&&nodes[0] instanceof HTMLAnchorElement&&typeof actor==='string'&&raw[0]?.props?.children===actor&&raw[1]===' '){
   const key=id===172?'review.replied':id===173?'review.edited':'review.removed';
   if(!plain(key,raw[2])||raw[3]!==' to your review')return null;
   return node===nodes[2]?plain(key,raw[2]):node===nodes[3]?plain(id===172?'review.your':'review.yourReply',raw[3]):null;
  }
  // The native title binds the bold product slot to model.product. Only the native
  // missing-product sentinel is localizable; a real product with the same name is not.
  if(id===136||id===143){
   const pos=id===136?1:0,el=nodes[pos],product=model.product;
   if(raw.length!==(id===136?3:2)||!(el instanceof HTMLElement)||!el.matches('span.bolded')||
      raw[pos]?.props?.children!==(product?.productName??'[Deleted Product]'))return null;
   if(id===136&&(!plain('shop.look',raw[0])||raw[2]!=='?')||id===143&&!plain('shop.updatedFiles',raw[1]))return null;
   if(e===el&&!product)return plain('shop.deletedProduct',hostProps(el)?.children);
   return id===143&&node===nodes[1]?plain('shop.updatedFiles',raw[1]):id===136&&node===nodes[0]?plain('shop.look',raw[0]):id===136&&node===nodes[2]?plain('shop.lookEnd',raw[2]):null;
  }
  const slots=actorSlots[id];
  if(slots&&nodes[0] instanceof HTMLAnchorElement&&typeof actor==='string'&&raw[0]?.props?.children===actor&&raw.length===(slots.length===2?4:2)&&(slots.length===1||raw[2]===' – ')){
   return nodes[1]===node?plain(slots[0],raw[1]):slots.length===2&&nodes[3]===node?plain(slots[1],raw[3]):null;
  }
  const warning=nodes[0] instanceof Element&&nodes[0].matches('.bolded')&&raw[0]?.props?.className==='bolded';
  if(id===177&&warning&&raw.length===2)return nodes[0]===e?plain('alert.required',hostProps(e)?.children):nodes[1]===node?plain('verification.resubmit',raw[1]):null;
  if(id===178&&warning&&raw.length===6&&raw[2]===model.remainingDays&&raw[3]===' '&&typeof model.remainingDays==='number'){
   return nodes[0]===e?plain('alert.required',hostProps(e)?.children):nodes[1]===node?plain('verification.issue',raw[1]):nodes[4]===node?plain(raw[2]===1?'verification.day':'verification.days',raw[4]):nodes[5]===node?plain('verification.left',raw[5]):null;
  }
  if(id===102&&warning&&raw.length===6&&raw[1]===' '&&raw[3]===' –'&&raw[4]===' '){
   return nodes[0]===e?plain('alert.required',hostProps(e)?.children):nodes[2]===node?plain('wallet.stripeAlert',raw[2]):nodes[5]===node?plain('action.view',raw[5]):null;
  }
  return null;
 }
 if(host!==e||typeof raw!=='string')return null;
 if(id===142&&info){const name=actor??model.commissions?.[0]?.clientName,ms=info.milestoneNames;if(typeof name!=='string')return null;return !ms?plain('funds.deniedDefault',raw,{actor:name}):typeof ms==='string'||Array.isArray(ms)&&ms.every(v=>typeof v==='string')?plain('funds.denied',raw,{actor:name,milestone:String(ms)}):null;}
 if(id===40&&typeof actor==='string')return plain('work.closed',raw,{actor});
 if(id===189||id===190){const event=model.relatedArtSwapData?.title;return typeof event==='string'?plain(id===189?'swap.update':'swap.letter',raw,{event}):null;}
 if(id===44&&info){
  // Preserve the native, already formatted amount as one parameter. Do not
  // convert currency again or use punctuation as a delimiter in an actor name.
  const who=info.isClient?actor:model.commissions?.[0]?.clientName;if(typeof who!=='string')return null;
  const processor=info.paymentProcessor==='PAYPAL'?'PayPal':'VGen Payments',pre=info.isClient?'You were refunded ':who+' was refunded ',post=info.isClient?' for your commission with '+who:' via '+processor;
  if(!raw.startsWith(pre)||!raw.endsWith(post))return null;
  const amount=raw.slice(pre.length,-post.length);
  return amount?plain(info.isClient?'refund.client':'refund.artist',raw,info.isClient?{amount,actor:who}:{amount,actor:who,processor}):null;
 }
 if(id===114||id===117){
  const m=/\b([A-Z][a-z]{2}) (\d{1,2}), (\d{4})\b/g,dates=[...raw.matchAll(m)],dt=dates.at(-1);
  if(!dt||!months.includes(dt[1])||+dt[2]<1||+dt[2]>31||id===114&&typeof actor!=='string')return null;
  const key=id===114?'delivery.requested':info?.isRefundConsentRequired?'delivery.warnDeny':'delivery.warnApprove';
  const params:MessageValues={date:dt[0]};if(id===114)params.actor=actor;
  const matched=plain(key,raw,params);if(!matched)return null;
  delete params.date;return {...matched,values:{...params,year:dt[3],day:dt[2],month:months.indexOf(dt[1])+1}};
 }
 if(id===122&&Array.isArray(info?.milestoneChangeDetails)){const approved=info.milestoneChangeDetails.every((entry:any)=>entry?.operation==='NO_CHANGE'||entry?.operation==='REMOVE');return plain(approved?'plan.warnApprove':'plan.warnDeny',raw);}
 if((id===124||id===125)&&info){
  const milestone=info.milestoneName||(Number.isInteger(info.milestoneIndex)?'Milestone '+info.milestoneIndex:null);
  if(typeof milestone!=='string')return null;const who=actor??model.commissions?.[0]?.clientName,params:MessageValues={milestone};if(typeof who==='string')params.actor=who;
  const key=id===125?(info.isClient?'funds.requestIncoming':'funds.requestOutgoing'):info.isClient?(info.releaseTrigger==='AUTO'?'funds.autoTo':'funds.released'):(info.releaseTrigger==='AUTO'?'funds.auto':'funds.approved');
  return plain(key,raw,params,id===125);
 }
 if(id===56)return plain('wallet.withdrawal',raw);
 if(id===106)return plain('artist.dashboardSetup',raw);
 if(id===181)return plain('artist.unlocked',raw);
 if(id===19||id===46){const actor=id===19||info?.isClient?model.users?.[0]?.displayName:model.commissions?.[0]?.clientName;
  return typeof actor==='string'?plain(id===19?'proposal.reminder':'review.lastDay',raw,{actor}):null;
 }
 if(id===166){
  const t=model.relatedReportData?.type;if(typeof t!=='string')return null;
  return plain('report.'+(t==='REPORT_RESOLVED'?'ban':t==='REPORT_BANNED_TERMS_OF_SERVICE_SCAM'?'scam':t==='REPORT_BANNED_AI_POLICY'?'ai':'action'),raw);
 }
 if(id===121){
  if(accepted(info?.revisionStatus))return plain('plan.accepted',raw);
  if(info?.revisionStatus==='REJECTED_BY_CLIENT'&&!info.isClient)return plain('plan.rejected',raw);
  if(info?.revisionStatus==='REJECTED_AUTO'){const m=/^Request to update payment plan was auto-denied after (\d+) hrs of inaction$/.exec(raw);return m?plain('plan.expired',raw,{hours:m[1]}):null;}
 }
 if(id===78){
  const state=accepted(info?.revisionStatus)?'accepted':info?.revisionStatus==='REJECTED_AUTO'?'expired':info?.revisionStatus==='REJECTED_BY_CLIENT'&&!info.isClient?'rejected':null;
  const m=/\b([A-Z][a-z]{2}) (\d{1,2}), (\d{4})\b/.exec(raw);if(!state||!m||!months.includes(m[1])||Number(m[2])<1||Number(m[2])>31)return null;
  const key='delivery.'+state,checked=plain(key,raw,{date:m[0]});
  return checked?{...checked,values:{year:m[3],day:m[2],month:months.indexOf(m[1])+1}}:null;
 }
 return null;
}