import {chatReplyCaption} from './chat-reply-captions';
import {phaseForElement} from './workflow-phase-caption';
import {hostProps,hostFiber} from './react-source';
import {notificationMessage,dateMessage,commissionCardDateMessage,nativeClockMessage,commissionSubmittedMessage} from './notification-messages';
import type {MessageDescriptor} from './resources';
import {referenceUploaderState} from './reference-uploader-state';
function propsUp(e:Element){const result:any[]=[];let f=hostFiber(e);for(let n=0;f&&n<28;f=f.return,n++)if(f.memoizedProps)result.push(f.memoizedProps);return result}
function prop(e:Element,key:string){return propsUp(e).find(p=>p[key]!==undefined)?.[key]}
/** TransactionList (22txdfvstox7e) keys each native li by transactionID and
 * renders its own useState transaction array. Never infer a record from text. */
function walletTransaction(e:Element){
 const overview=e.closest('[class*="TransactionModalOverviewTab__Container"]');
 if(overview)return propsUp(overview).find(p=>p.transaction&&typeof p.transaction.transactionID==='string')?.transaction;
 const list=e.closest('[class*="TransactionList__Container"]'),row=e.closest('li');if(!list||!row||!list.contains(row))return null;
 const id=hostFiber(row)?.key;if(typeof id!=='string')return null;
 for(let f=hostFiber(list),n=0;f&&n<16;f=f.return,n++)for(let h=f.memoizedState,j=0;h&&j<24;h=h.next,j++){
  const rows=h.memoizedState;if(!Array.isArray(rows))continue;
  const tx=rows.find(v=>v?.transactionID===id&&typeof v.type==='string'&&typeof v.description==='string');if(tx)return tx;
 }
 return null;
}
function walletDescription(tx:any,source:string):MessageDescriptor|null{
 if(!tx||source!==tx.description)return null;
 const commission=typeof tx.commissionID==='string'&&tx.commissionID,order=typeof tx.orderID==='string'&&tx.orderID;if(!commission&&!order)return null;
 const id=commission?'COMM#'+commission+(Number.isInteger(tx.milestoneIndex)&&tx.milestoneIndex>0?'-M'+tx.milestoneIndex:''):'ORDER#'+order;
 const prefix=tx.type==='DEPOSIT'?'Payment from ':tx.type==='TIP'?'Boost from ':null,suffix=' - '+id;
 if(!prefix||!source.startsWith(prefix)||!source.endsWith(suffix))return null;
 const actor=source.slice(prefix.length,-suffix.length);return actor?bind(tx.type==='TIP'?'wallet.transaction.boostFrom':'wallet.transaction.paymentFrom',source,{actor,id}):null;
}
function starQuestState(root:Element){let f=hostFiber(root);for(let n=0;f&&n<18;n++,f=f.return){let h=f.memoizedState;for(let j=0;h&&j<24;j++,h=h.next){const q=h.memoizedState?.body?.quests?.starSeller;if(q)return q}}return null}
const bind=(messageId:string,expected?:string|string[],values?:MessageDescriptor["values"]):MessageDescriptor=>({messageId,expected,values});
/** 3f6w_ymr5ev0n module 310155: selectors workflow/services, joined by workflowID. */
function workflowSidebar(e:Element){
 const root=e.closest('[class*="WorkflowModalSideColumn__Container"]');if(!root)return null;
 let f=hostFiber(root),workflow:any,services:any[];
 for(let depth=0;f&&depth<10;depth++,f=f.return){for(let h=f.memoizedState,j=0;h&&j<30;h=h.next,j++){const v=h.memoizedState;if(v?.workflow&&typeof v.workflow==='object')workflow=v.workflow;if(Array.isArray(v?.services))services=v.services;}if(workflow&&services)break}
 if(!workflow||!services)return null;
 return {created:workflow.created,count:typeof workflow.workflowID==='string'?services.filter(s=>s.workflowID===workflow.workflowID).length:0};
}
/** RequestFormModal / PolicyModal sidebar: native body and services selector join.
 * Draft bodies omit their ID and created date; never join missing IDs together. */
function templateSidebar(e:Element){
 const root=e.closest('[class*="RequestFormModal__Container"],[class*="PolicyModal__Container"]');if(!root)return null;
 const family=root.matches('[class*="PolicyModal__Container"]')?'policy':'form',idKey=family==='policy'?'policyID':'requestFormID';
 let f=hostFiber(root),body:any,services:any[];
 for(let depth=0;f&&depth<16;depth++,f=f.return){for(let h=f.memoizedState,j=0;h&&j<30;h=h.next,j++){const v=h.memoizedState;if(v?.body&&(family==='form'?Array.isArray(v.body.form):Object.hasOwn(v.body,'text')&&Object.hasOwn(v.body,'name')))body=v.body;if(Array.isArray(v?.services))services=v.services;}if(body&&services)break}
 if(!body||!services)return null;
 return {family,body,count:typeof body[idKey]==='string'&&body[idKey]?services.filter(s=>s[idKey]===body[idKey]).length:0};
}
const routeIds:Record<string,string>={'/creator/portfolio':'portfolio','/creator/commissions':'commissions','/creator/commissions/services':'services','/creator/commissions/workflows':'workflows','/creator/commissions/forms':'forms','/creator/commissions/policies':'policies','/creator/orders':'orders','/creator/products':'products','/creator/bundles':'bundles','/creator/wallet':'wallet','/creator/quests':'quests','/creator/discounts':'discounts','/settings':'settings'};
function commissionStatus(e:Element){const modal=e.closest('[class*="CommissionModal__Container"]');const status=modal?.querySelector('[class*="CommissionStatusBadge__Container"]');return status?prop(status,'status'):null}
function checklistFamily(e:Element){
 // ChecklistPicker portals retain the native React owner. BoardViewFilters creates
 // payment/tags at fixed sibling indices; ProductsScreen keys its folder picker.
 let picker:any,f=hostFiber(e);for(let n=0;f&&n<35;n++,f=f.return){
  if(!picker&&Array.isArray(f.memoizedProps?.items)&&typeof f.memoizedProps?.onSave==='function')picker=f;
  if(picker?.key==='folderFilter')return 'folder';
  if(picker&&f.stateNode instanceof Element&&f.stateNode.matches('[class*="BoardViewFilters__Container"]'))return picker.index===0?'payment':picker.index===1?'tags':null;
  if(picker&&f.stateNode instanceof Element&&f.stateNode.matches('[class*="wallet__FilterContainer"]'))return picker.return?.index===1?'walletType':picker.return?.index===2?'walletStatus':null;
 }return null;
}
function modalPayment(e:Element){const modal=e.closest('[class*="CommissionModal__Container"]');for(const badge of modal?.querySelectorAll('.commissionSideColumn .infoTextGroup [class*="Badge__Container"]')||[]){const status=prop(badge,'paymentStatus');if(typeof status==='string')return status}return null}
/** Roles are selected by registered component slots. Native enum values/flags select states, never translated captions. */
export function semanticState(e:Element,role:string,source:string,index?:number):MessageDescriptor|null{
 if(role.startsWith('chat-reply-'))return chatReplyCaption(role,source,propsUp(e));
 if(role.startsWith('reference-uploader-'))return referenceUploaderState(role,source,propsUp(e));
 if(role==='native-challenge-confirm'){
  const ancestors=propsUp(e);
  if(!ancestors.some(p=>p?.contest&&typeof p.contest==='object'&&p.isOpen===true&&typeof p.onRequestClose==='function'&&typeof p.fetchContestSubmissionIDs==='function'))return null;
  const native=ancestors.find(p=>p?.heading==='Wait! You have unsaved changes!'&&p.subHeading==='Are you sure you want to leave? Unsaved changes will be lost forever.'&&p.confirmButtonLabel==='Continue editing'&&p.cancelButtonLabel==='Discard changes and leave'||p?.heading==='Are you sure?'&&p.subHeading==="Once you save your submission, editing access will be locked again. Please ensure you've updated everything that was required."&&p.confirmButtonLabel==='Submit entry');
  if(!native)return null;
  const labels:Record<string,string>={[native.heading]:native.confirmButtonLabel==='Submit entry'?'confirm':'unsaved',[native.subHeading]:native.confirmButtonLabel==='Submit entry'?'lockEdit':'leaveNote',[native.confirmButtonLabel]:native.confirmButtonLabel==='Submit entry'?'submit':'continue'};if(native.cancelButtonLabel)labels[native.cancelButtonLabel]='discard';
  return Object.hasOwn(labels,source)?bind('challenge.dialog.'+labels[source],source):source==='Cancel'?bind('actions.cancel',source):null;
 }
 if(role==='native-snackbar-showcase-already-liked'){
  const original=source.trim();
  return original==='Showcase already liked'?bind('portfolio.showcaseCard.alreadyLiked',original):null;
 }
 if(role==='profile-follow-preferences-heading'){
  const original=source.trim(),name=/^Notify me every time (.+)\.\.\.$/u.exec(original)?.[1];
  return name?.trim()?bind('profile.followPreferences.heading',original,{name}):null;
 }
 if(role==='commission-editor-phase')return phaseForElement(e,source);
 if(role==='commission-editor-start-month'&&e instanceof HTMLOptionElement){
  const select=e.closest('select'),p=select&&propsUp(select).find(p=>Array.isArray(p.choices));
  const choice=p?.choices.find(c=>c.value===e.value);
  if(!choice||!/^\d{4}-\d{2}-\d{2}T/.test(choice.value)||typeof choice.label!=='string')return null;
  const date=new Date(choice.value);
  if(!Number.isFinite(date.getTime()))return null;
  const month=date.getUTCMonth()+1,year=date.getUTCFullYear();
  const raw=new Intl.DateTimeFormat('en-US',{month:'short',year:'numeric',timeZone:'UTC'}).format(date);
  if(choice.label!==raw&&(choice.label!==raw+' '+year)||!([raw,raw+' '+year,choice.label].includes(source)))return null;
  return {...bind('commission.card.monthYear',raw,{month,year}),sourceOriginal:raw};
 }
 if(role==='commission-editor-milestone'&&e instanceof HTMLOptionElement){
  const roles:Record<string,[string,string]>={"MILESTONE":["Milestone","commission.editor.kindMILESTONE"],"EXTRA":["Extra","commission.editor.kindEXTRA"],"ADD_ON":["Add-on","commission.editor.kindADD_ON"],"PAYMENT":["Payment","rework.table.payment"],"DEPOSIT":["Deposit","commission.editor.kindDEPOSIT"]};const r=roles[e.value];
  if(r&&r[0]===source)return bind(r[1],source);
  const card=e.closest('.milestoneContainer'),root=e.closest('.vg__sc-f9474754-0,[class*="MilestoneEditor__Container"]');
  if(!card||!root||!e.disabled)return null;
  const cards=[...root.querySelectorAll('.milestoneContainer')],n=cards.indexOf(card)+1;
  const ms=propsUp(e).find(p=>Array.isArray(p.milestones))?.milestones;
  const milestone=ms?.[n-1],nativeLabel='Milestone '+n;
  if(n>0&&milestone&&source===nativeLabel&&e.value===nativeLabel&&(!milestone.name||milestone.milestoneType==='MILESTONE'&&milestone.name===nativeLabel))return bind('commission.editor.numberedMilestone',source,{n});
  return null;
 }
 if(role==='profile-visitor-state'){
  const label=source.trim();
  if(label==='You are blocked')return bind('profile.visitor.blockedTitle',label);
  const templates=[
   ['blockedByYou',/^You blocked (.+)$/],
   ['blockedByOther',/^You are blocked by (.+)$/],
   ['blocked',/^(.+) is blocked$/],
   ['blockedHelp',/^You can temporarily view their profile content in the case you need it — viewing won't unblock (.+)\.$/],
   ['blockedOtherHelp',/^You are blocked from following or seeing (.+)'s profile content\.$/],
  ] as const;
  for(const [id,pattern] of templates){
   const match=pattern.exec(label);
   if(match)return bind('profile.visitor.'+id,label,{name:match[1]});
  }
  return null;
 }
 if(role==='chat-preview-option'){
  const label=source.trim();
  const action=/^(Block|Unblock|Report) (@\S+)$/.exec(label);
  if(action)return bind('chat.menu.'+action[1].toLowerCase(),label,{handle:action[2]});
  const fixed=/^(View profile|Pin|Unpin|Archive|Unarchive)$/.exec(label);
  return fixed?bind('chat.menu.'+(label==='View profile'?'profile':label.toLowerCase()),label):null;
 }
 if(role==='chat-preview-elapsed'){
  const elapsed=/^(\d+)([smhd])$/.exec(source.trim());if(!elapsed)return null;
  const unit=({s:'second',m:'minute',h:'hour',d:'day'})[elapsed[2]];
  return bind('date.relative.'+unit,source,{count:elapsed[1]});
 }
 if(role==='chat-thread-intro'){
  const match=/^This is the beginning of your direct message history with (.+)\.$/.exec(source.trim());
  return match?bind('chat.thread.intro',source,{name:match[1]}):null;
 }
 if(role==='chat-thread-caption'){
  const value=source.trim();
  const local=/^Local time (\d{1,2}:\d{2}[AP]M)(?: ·)?$/i.exec(value);
  const timestamp=/^([A-Z][a-z]{2}) (\d{1,2}) at (\d{1,2}:\d{2}[ap]m)$/i.exec(value);
  const relative=/^(Today|Yesterday) at (\d{1,2}:\d{2}\s?[ap]m)$/i.exec(value);
  const count=/^\(?(\d+) reviews?\)?$/.exec(value);
  const updates=/^(\d+) commission updates?$/.exec(value);
  if(count)return bind('chat.thread.reviewCount',source,{count:count[1]});
  if(updates)return bind('chat.thread.updates',source,{count:updates[1]});
  if(local){const clock=nativeClockMessage(local[1].toLowerCase());return clock?.values?bind('chat.thread.localTime',source,clock.values):null;}
  if(timestamp){const date=dateMessage(`${timestamp[1]} ${timestamp[2]}`),clock=nativeClockMessage(timestamp[3].toLowerCase());return date?.values&&clock?.values?bind('chat.thread.timestamp',source,{...date.values,...clock.values}):null;}
  if(relative){const clock=nativeClockMessage(relative[2].replace(/\s/g,'').toLowerCase());return clock?.values?bind('chat.thread.'+relative[1].toLowerCase(),source,clock.values):null;}
  return null;
 }
 if(role==='chat-system-thread'){
  const event=e.closest('[class*="ChatSystemMessage__SystemMessage"]');
  const msg=event&&prop(event,'message');
  if(msg?.type!=='system')return null;
  const value=source.trim();
  if(msg.activityCode===165&&value==='Gentle reminder to never share your account login, payment, or payout information on- or off-site. Official VGen staff will never ask for your personal information through DMs.')return bind('chat.thread.security',source);
  if(msg.activityCode===29&&value.endsWith(' submitted a'))return bind('chat.thread.submitted',source,{name:value.slice(0,-' submitted a'.length)});
  if(msg.activityCode===2&&value==='You sent a new')return bind('chat.thread.sent',source);
  const extra:Record<number,Record<string,string>>={
   2:{Proposal:'proposal'},21:{'completed your':'completed','Final Delivery':'delivery'},23:{'published your commission as a':'published','Verified Portfolio Showcase':'showcase'},29:{Request:'request'}
  };
  const key=extra[msg.activityCode]?.[value];if(key)return bind('chat.thread.'+key,source);
  if([21,23].includes(msg.activityCode)&&value==='You')return bind('feedback.chat.you',source);
 }
 if(role==='chat-system-preview'||role==='chat-system-thread'){
  const root=e.closest('[class*="ChatChannelListPreview__Container"]');
  // The shared SystemMessage owner receives the displayed record directly.
  const m=prop(e,'message')??(role==='chat-system-preview'&&root&&prop(root,'lastMessage'));
  if(m?.type!=='system'||![1,24,29,30,31,36,47,48].includes(m.activityCode))return null;
  const value=source.trim(),other=prop(e,'otherUserDisplayName');
  if(m.activityCode===29){
   if(value==='Request')return bind('chat.thread.request',source);
   const request=/^(.+?) submitted a(?: Request)?$/.exec(value);
   return request?bind(value.endsWith(' Request')?'chat.preview.request':'chat.thread.submitted',source,{name:request[1]}):null;
  }
  if(['You','you'].includes(value)&&value!==other)return bind('feedback.chat.you',source);
  const fixed:Record<number,Record<string,string>>={1:{'updated status from':'status','Ready → WIP':'wip'},24:{'left a review for':'review'},36:{'left a review for':'review'},30:{'commission is':'commission','confirmed and in queue':'confirmed'},31:{'cancelled a Request':'cancelled'},48:{'Review period has ended':'reviewEnded'}};
  const key=fixed[m.activityCode]?.[value];if(key)return bind('feedback.chat.'+key,source);
  if(typeof other==='string'&&value===other)return bind('feedback.chat.name',source,{name:other});
  if(m.activityCode===30&&value.endsWith("'s"))return bind('feedback.chat.name',source,{name:value.slice(0,-2)});
  const days=m.activityCode===47&&/^Review period will end in (\d+) days$/.exec(value);return days?bind('feedback.chat.reviewDays',source,{days:days[1]}):null;
 }
 if(role==='feedback-delivery-verify'){

  const m=/^Upload any media that you'd like (.+) to "verify"\. This may be publicly used in your service sample \/ verified showcase$/.exec(source.trim());return m?bind('feedback.verifyMediaHelp',source,{name:m[1]}):null;
 }
 if(role==='feedback-table-date-clock')return nativeClockMessage(source)||commissionCardDateMessage(source);
 if(role==='feedback-review-template'){
  let m=/^This will only be privately shared with (.+)$/.exec(source.trim());if(m)return bind('feedback.privateShared',source,{name:m[1]});
  m=/^This review will be published in (\d+) days? or after you've both left reviews, whichever is sooner\.$/.exec(source.trim());if(m)return bind('feedback.publishReview',source,{days:m[1]});
  m=/^Would you work with (.+) again\?$/.exec(source.trim());if(m)return bind('feedback.workAgain',source,{name:m[1]});
  m=/^How was your commission with (.+)\?$/.exec(source.trim());return m?bind('feedback.reviewQuestion',source,{name:m[1]}):null;
 }
 if(role==='review-reply-for'){
  const root=e.closest('[class*="ReviewResponseModal__Container"]');
  return root&&prop(root,'review')&&source.startsWith('For ')&&source.length>4?bind('reviews.reply.for',source,{name:source.slice(4)}):null;
 }
 if(role==='report-contact-fragment'){
  // Hydrated authenticated text can precede the host props' conditional update:
  // C nativeChildren still has an empty middle string while its Text is directly.
  const raw=hostProps(e)?.children,node=index===undefined?null:e.childNodes[index];
  if(index===1&&source===''&&Array.isArray(raw)&&raw.length===3&&raw[0]==='Contact us '&&raw[1]===''&&raw[2]===' for commission issues'&&node?.nodeType===3&&node.textContent.trim())return {...bind('reviews.report.contact1','directly'),sourceOriginal:'directly'};
  const parts=['Contact us','directly','for commission issues'],i=parts.indexOf(source.trim());
  return i>=0?bind('reviews.report.contact'+i,source):null;
 }
 if(role==='review-action-menu'){
  const root=e.closest('[class*="ExpandedUserOptionsMenu__Container"]');if(!root)return null;
  const items=prop(root,'items'),labels:Record<string,string>={reply:'Public reply',edit:'Edit',delete:'Delete',report:'Report issue'};
  if(!Array.isArray(items)||!items.length||!items.every(v=>v&&Object.hasOwn(labels,v.id)&&labels[v.id]===v.label))return null;
  const item=items[[...root.querySelectorAll('.mainLinks >li')].indexOf(e.closest('li'))];return item?bind(item.id==='edit'?'actions.edit':'reviews.menu.'+item.id,item.label):null;
 }
 if(role==='error-page-404-title'){
  try{const data=JSON.parse(document.getElementById('__NEXT_DATA__')?.textContent||'null');return data?.page==='/404'?{...bind('errorPage.notFoundTitle','Page not found - VGen'),bilingualId:'layout.noCaption'}:null}catch{return null}
 }
 if(role==='invites-count'){
  const m=/^(\d+) (available|accepted) invites?$/.exec(source.trim());return m?bind('invites.count.'+m[2],source,{count:m[1]}):null;
 }
 if(role==='invites-redeemed-date'){
  if(!source.startsWith('Redeemed '))return null;const date=dateMessage(source.slice(9));return date?.messageId==='date.calendar'?bind('invites.redeemed',source,date.values):null;
 }
 if(role==='wallet-transaction-date')return dateMessage(source);
 if(role==='wallet-transaction-description')return walletDescription(walletTransaction(e),source);
 if(role==='wallet-transaction-overview-value'){
  const tx=walletTransaction(e),root=e.closest('[class*="TransactionModalOverviewTab__Container"]'),row=e.closest('.row');if(!tx||!root||!row)return null;
  const fields=['id','date','type','processor',...(tx.commissionID?['related']:[]),'description',...(['DEPOSIT','TIP'].includes(tx.type)?['total','vgenFees','processingFees']:[]),'amount',...(tx.type==='REFUND'&&tx.refundReason?['reason']:[]),...(tx.type==='REFUND'&&tx.note?['note']:[])];
  const field=fields[[...root.querySelectorAll('.row')].indexOf(row)];
  if(field==='date')return dateMessage(source);
  if(field==='description')return walletDescription(tx,source);
  if(field==='reason'){const expected=({CLIENT_REQUESTED:'Client requested',DUPLICATE:'Duplicate',FRAUDULENT:'Fraudulent',OTHER:'Other'}as Record<string,string>)[tx.refundReason];return expected?bind('wallet.transaction.reason.'+tx.refundReason,expected):null;}
  if(field!=='type')return null;
  const types:Record<string,[string,string]>={DEPOSIT:['filters.walletType.deposits','Deposit'],WITHDRAWAL:['filters.walletType.withdrawals','Withdrawal'],WITHDRAWAL_FAILURE:['wallet.transaction.withdrawalFailed','Failed withdrawal'],REFUND:['filters.walletType.refunds','Refund'],REFUND_FAILURE:['wallet.transaction.refundFailed','Failed refund'],TIP:['filters.walletType.tips','Boost']};
  const [id,expected]=types[tx.type]||['filters.walletType.adjustments','Adjustment'];return bind(id,expected);
 }
 if(role==='commission-delivery-file-time'){
  if(!propsUp(e).some(p=>p.reference&&p.dateTimezone&&Object.keys(p.dateTimezone).length))return null;
  const date=commissionSubmittedMessage('Submitted '+source.trim());return date?bind('commission.delivery.fileTimestamp',source,date.values):null;
 }
 if(['commission-review-heading','commission-review-subtitle','commission-review-notable'].includes(role)){
  const native=propsUp(e).find(p=>typeof p.isClient==='boolean'&&typeof p.reviewFor==='string'&&typeof p.otherDisplayName==='string');if(!native)return null;
  const own=native.isClient===(native.reviewFor==='ARTIST');
  if(role==='commission-review-heading')return bind(own?'commission.review.thanks':'commission.review.received',own?`Thanks for leaving a review for ${native.otherDisplayName}`:`${native.otherDisplayName} left you a review`,{name:native.otherDisplayName});
  if(role==='commission-review-subtitle')return own?bind('commission.review.safer','Your feedback helps VGen become safer for everyone.'):native.isClient?bind('commission.review.visibleArtists','This review is now visible to artists when you submit a commission request.'):bind('commission.review.visibleProfile','This review is now visible on your profile, service, and related portfolio showcase.');
  if(role==='commission-review-notable'){
   const name=prop(e,'name'),keys:Record<string,string>={'Above and beyond':'aboveBeyond','Receptive to feedback':'receptiveFeedback','Respectful':'respectful','Professional':'professional','Great value':'value','Proactive updates':'updates','Helpful feedback':'feedback','Very responsive':'responsive','Clear requirements':'requirements','On time delivery':'onTime','Clear communication':'communication','Attentive to details':'details','Amazing skills':'skills'};
   return typeof name==='string'&&keys[name]?bind('reviews.notable.'+keys[name],name):null;
  }
  return null;
 }
 if(role==='payment-discount-suffix'&&source.trim()==='% off'){
  const children=prop(e,'children'),percent=Array.isArray(children)?children[0]:null;
  return typeof percent==='number'?{...bind('rework.percentOffSuffix',source,{percent}),bilingualId:'pricing.percentOff'}:null;
 }
 if(role==='discount-badge-percent'){
  const percent=/^([\d.,]+)% (?:off|OFF)$/.exec(source.trim())?.[1];return percent?bind('pricing.percentOff',source,{percent}):null;
 }
 if(role==='discount-usage-count'){
  const m=/^(\d+) (Services|Products)$/.exec(source.trim());return m?bind(m[2]==='Services'?'discount.servicesCount':'discount.productsCount',source,{count:m[1]}):null;
 }
 if(role==='discount-date-range'){
  const m=/^([A-Z][a-z]{2}) (\d{1,2}) - ([A-Z][a-z]{2}) (\d{1,2})$/.exec(source.trim());if(!m)return null;
  const start=dateMessage(`${m[1]} ${m[2]}`),end=dateMessage(`${m[3]} ${m[4]}`);return start&&end?bind('discount.dateRange',source,{startMonth:start.values!.month,startDay:start.values!.day,endMonth:end.values!.month,endDay:end.values!.day}):null;
 }
 if(role==='discount-published-date'){
  const date=source.startsWith('Published ')?commissionSubmittedMessage('Submitted '+source.slice(10)):null;return date?bind('discount.publishedAt',source,date.values):null;
 }
 if(role.startsWith('discount-delete-')){
  // Both discount dialogs use the same native ConfirmModalContent. Read its
  // owning React props rather than gate on a text node that other adapters can
  // alter. Preserve layout identifiers for existing user language packs.
  const native=propsUp(e).find(p=>p.heading==='Delete discount?'&&p.subHeading==='Deleting this discount will remove it from all Services & Products that are currently using it.'||
    p.heading==='Are you sure you want to update an active discount?'&&p.subHeading==='This will update all Services & Products that are currently using this discount.'&&p.confirmButtonLabel==='Save');
  if(!native)return null;
  const active=native.heading==='Are you sure you want to update an active discount?';
  if(role==='discount-delete-title')return bind(active?'discount.confirmActive.title':'discount.delete.title',native.heading);
  if(role==='discount-delete-description')return bind(active?'discount.confirmActive.body':'discount.delete.description',native.subHeading);
  return active&&source==='Save'?bind('actions.save',source):!active&&source==='Yes, delete'?bind('discount.delete.confirm',source):source==='Cancel'?bind('actions.cancel',source):null;
 }
 if(role==='commission-delivery-date'){
  const updated=source.startsWith('New submissions '),submitted=source.startsWith('Submitted ');if(!updated&&!submitted)return null;
  const date=commissionSubmittedMessage(updated?'Submitted '+source.slice(16):source);return date?bind(updated?'commission.delivery.updated':'commission.delivery.submitted',source,date.values):null;
 }
 if(role==='native-chronological-sort'){
  const native=propsUp(e).find(p=>Array.isArray(p.options)&&p.options.length===2&&p.options.every(o=>['latest','oldest'].includes(o.value)));if(!native)return null;
  let value=native.value;
  if(e.matches('[class*="SortDropdown__OptionText"]')){value=undefined;for(let f=hostFiber(e),n=0;f&&n<16;f=f.return,n++)if(['latest','oldest'].includes(f.key)){value=f.key;break}}
  const option=native.options.find(o=>o.value===value);return option?bind('sort.chronological.'+option.value,option.title):null;
 }
 if(role==='service-description-label'||role==='service-description-help'){
  const help="Use the following template or fill this box with whatever you'd like. If you mention any prices in your description, it's recommended you add the currency to avoid confusions.";
  const label=e.closest('[class*="FieldLabel__Container"]');if(!label||!propsUp(label).some(p=>p.description===help))return null;
  return bind(role==='service-description-label'?'service.details.description':'service.description.help',role==='service-description-label'?'Description':help);
 }
 if(role==='commission-review-prompt-title'){
  const ask=/^Ask ([\s\S]+) for a review$/.exec(source.trim()),received=/^([\s\S]+) left you a review$/.exec(source.trim());return ask?bind('commission.review.ask',source,{name:ask[1]}):received?bind('commission.review.received',source,{name:received[1]}):null;
 }
 if(role==='commission-review-prompt-body'||role==='commission-review-period'){
  const patterns=role==='commission-review-period'?[/^Review period ends in (\d+) (days?|hours?|minutes?)\.$/,/^(\d+) (days?|hours?|minutes?) left to submit your review$/]:[/^(\d+) (days?|hours?|minutes?) left for your client to submit a review$/];
  for(let i=0;i<patterns.length;i++){const m=patterns[i].exec(source.trim());if(m)return bind('commission.review.'+(role==='commission-review-period'?(i?'submitRemaining':'periodEnds'):'clientRemaining')+'.'+m[2].replace(/s$/,''),source,{count:m[1]});}
  const wait=role==='commission-review-prompt-body'&&/^Submit your (public|semi-public|artist|client) review to see it now or wait until the end of the review period in (\d+) (days?|hours?|minutes?)\.$/.exec(source.trim());return wait?bind('commission.review.wait.'+wait[1]+'.'+wait[3].replace(/s$/,''),source,{count:wait[2]}):null;
 }
 if(role==='service-addon-standard-license'){
  let indexes:RegExpExecArray|null=null,form:any[]|undefined;
  for(let f=hostFiber(e),n=0;f&&n<35;f=f.return,n++){
   if(!indexes&&typeof f.key==='string')indexes=/^(\d+)q-(\d+)$/.exec(f.key);
   for(let h=f.memoizedState,j=0;h&&j<35;h=h.next,j++)for(const value of [h.memoizedState,h.memoizedState?.value,h.memoizedState?.current?.value]){
    const fields=Array.isArray(value)?value:value?.body?.form;
    if(!form&&Array.isArray(fields)&&fields.some(q=>q?.questionType==='LICENSES'))form=fields;
   }
   if(indexes&&form)break;
  }
  const field=indexes&&form?.[Number(indexes[1])],item=field?.questionType==='LICENSES'?field.licenseTypes?.[Number(indexes[2])]:null;
  const labels:Record<string,string>={personal:'Personal',commercialContent:'Commercial: Content',commercialMerchandising:'Commercial: Merchandising'};
  return item&&!item.isAdditional&&!item.isCustom&&labels[item.key]?bind('license.standard.'+item.key,labels[item.key]):null;
 }
 if(role==='category-empty-title'){
  const native=propsUp(e).find(p=>Object.hasOwn(p,'name')&&typeof p.onRequestClose==='function'&&typeof p.onSubmit==='function');return native&&!native.name?bind(native.isEditing?'category.title.edit':'category.title.new',native.isEditing?'Edit folder':'New folder'):null;
 }
 if(role==='product-related-service-placeholder')return e instanceof HTMLOptionElement&&e.disabled&&e.index===0&&propsUp(e).some(p=>Array.isArray(p.services)&&p.serviceOrdering)?bind('product.service.choose','Choose existing service'):null;
 if(role==='character-status-option')return e instanceof HTMLOptionElement&&['DRAFT','UNLISTED','PUBLISHED'].includes(e.value)?bind('character.status.'+e.value):null;
 if(role==='collection-card-counts'){
  // Native metadata may hydrate DOM while host children remains null. Decode only
  // this registered component's fixed counter format, retaining numeric nodes.
  const nodes=[...e.childNodes].filter(n=>n instanceof Text&&n.data.trim()) as Text[],position=nodes.indexOf(e.childNodes[index] as Text);
  if(nodes.length===1){const m=/^(\d+) saves?\s*•\s*(\d+) artists?$/.exec(source.trim());return m?bind('collection.card.counts',source,{saves:m[1],artists:m[2]}):null;}
  if(nodes.length!==5||!/^\d+$/.test(nodes[0].data.trim())||nodes[2].data.trim()!=='•'||!/^\d+$/.test(nodes[3].data.trim()))return null;
  const values={saves:nodes[0].data.trim(),artists:nodes[3].data.trim()};
  if(position===1&&/^saves?$/.test(source.trim()))return {...bind('collection.card.savesUnit',source,values),bilingualId:'collection.card.counts'};
  return position===4&&/^artists?$/.test(source.trim())?{...bind('collection.card.artistsUnit',source,values),bilingualId:'layout.noCaption'}:null;
 }
 if(role.startsWith('license-info-')){
  const modal=e.closest('[class*="LicenseInfoModal__Container"]');if(!modal)return null;
  const modalChain=propsUp(modal),native=modalChain.find(p=>['service','product'].includes(p.variant))||modalChain.find(p=>typeof p.onRequestClose==='function'&&typeof p.isOpen==='boolean');if(!native)return null;
  // Resolve each native component from its own root. Deep permission typography
  // can otherwise exhaust the bounded ancestor walk before reaching the modal.
  const sectionRoot=e.closest('.pricePerLicenseInfoContainer'),chain=propsUp(sectionRoot||e);
  const variant=native.variant||'product',section=chain.find(p=>p.sectionClassName==='pricePerLicenseInfoContainer'&&['personal','commercialContent','commercialMerchandising'].includes(p.id)),key=section?.id;
  const standard=['personal','commercialContent','commercialMerchandising'].includes(key||'');
  if(role==='license-info-intro'){
   const parts=['The artist is the ',variant==='service'?'commissioned asset':'product asset',' licensor and may include additional license terms in their Terms of Service or the ',variant,'’s description.'];
   const nodes=[...e.childNodes].filter(n=>n instanceof Text&&n.data.trim()),position=nodes.indexOf(e.childNodes[index]);
   if(nodes.length===1)return bind('license.info.intro.full.'+variant,parts.join(''));
   return position>=0&&position<5?bind('license.info.intro.'+variant+'.'+position,parts[position]):null;
  }
  if(role==='license-info-custom-heading'){
   const nodes=[...e.childNodes].filter(n=>n instanceof Text&&n.data.trim()),position=nodes.indexOf(e.childNodes[index]),raw=hostProps(e)?.children;
   if(!Array.isArray(raw)||raw.length!==2)return null;
   const fallback=native.displayName===undefined;
   if(position===0)return fallback?{...bind('license.info.artist','Artist'),bilingualId:'layout.noCaption'}:null;
   return position===1?{...bind('license.info.customSuffix',"'s Custom Licenses",{name:fallback?{messageId:'locale.generic.artist'}:String(raw[0])}),bilingualId:'license.info.customHeader'}:null;
  }
  if(!standard)return null;
  if(role==='license-info-standard-name')return bind('license.standard.'+key,({personal:'Personal',commercialContent:'Commercial: Content',commercialMerchandising:'Commercial: Merchandising'}as Record<string,string>)[key]);
  if(role==='license-info-standard-help'){const text=hostProps(e)?.children;return typeof text==='string'?bind('license.standard.'+key+'.help',text):null;}
  const detail=e.closest('[class*="LicenseInfoModal__DetailContainer"]'),label=detail?prop(detail,'label'):null,field=({'Licensee':'licensee','Commercial use':'commercial','Non-commercial use':'noncommercial','Credit the artist':'credit'}as Record<string,string>)[label];if(!detail||!field)return null;
  if(role==='license-info-detail-label')return bind('license.info.field.'+field,label);
  if(role==='license-info-licensee')return field==='licensee'?bind('license.info.licensee.'+(key==='personal'?'individual':'entity'),key==='personal'?'Individual':'Individual or Legal Entity (Company)'):null;
  const row=e.closest('[class*="LicenseInfoModal__CommercialUsePermissionRowContainer"]'),position=[...detail.querySelectorAll('[class*="LicenseInfoModal__CommercialUsePermissionRowContainer"]')].indexOf(row);if(position<0)return null;
  const permissions:Record<string,Record<string,string[]>>={personal:{commercial:['notAllowed'],noncommercial:['personalCreation','noncommercialSharing','noRawDistribution'],credit:['credit','noClaim']},commercialContent:{commercial:['commercialSharing','noDerivativeResale','noRawDistribution'],credit:['credit','noClaim']},commercialMerchandising:{commercial:['derivativeResale','promotion','noRawResale'],credit:['credit','noClaim']}};
  const permission=permissions[key]?.[field]?.[position],description=prop(row,'description');return permission&&typeof description==='string'?bind('license.info.permission.'+permission,description,{asset:{messageId:variant==='service'?'locale.asset.commission':'locale.asset.product'},file:{messageId:variant==='service'?'locale.file.commission':'locale.file.product'}}):null;
 }
 if(role==='client-review-count'){const count=/^\((\d+) reviews?\)$/.exec(source.trim())?.[1];return count!==undefined?bind('clientReviews.count',source,{count}):null;}
 if(role==='client-review-month')return commissionCardDateMessage(source);
 if(role==='content-box-heading'||role==='content-box-updated'){
  const native=propsUp(e).find(p=>Object.hasOwn(p,'richTextValue')&&typeof p.displayName==='string');if(!native)return null;
  if(role==='content-box-heading'){
   const heading=native.heading??'Terms of Service',possessive=native.isPossessive!==false,name=native.displayName;
   if(typeof heading==='string'&&possessive&&(e.closest('[class*="AdditionalLicensesContentBox__Container"]')||propsUp(e).some(p=>Array.isArray(p.additionalLicenses))))return bind('content.heading.customLicense',`${name}'s ${heading}`,{name,license:heading});
   const kind=({'Terms of Service':'terms','final Terms of Service':'final','Description':'description'}as Record<string,string>)[heading];if(!kind)return null;
   const own=!possessive&&name==='Your';return bind('content.heading.'+kind+(own?'.your':possessive?'':'.plain'),`${name}${possessive?"'s":''} ${heading}`,{name});
  }
  if(source.startsWith('As of ')){
   if(native.subHeading!==source.trim())return null;const date=commissionSubmittedMessage('Submitted '+source.trim().slice(6));return date?bind('content.asOf',source,date.values):null;
  }
  if(native.subHeading)return null;
  if(source.startsWith('Updated ')){const date=commissionCardDateMessage(source.trim().slice(8));return date?.messageId==='date.calendarYear'?bind('content.updated',source,date.values):null;}
  return null;
 }
 if(role.startsWith('product-delete-')){
  const native=propsUp(e).find(p=>p.subHeading==='This will permanently delete this product from your product offerings moving forward.');if(!native)return null;
  const part=role.slice('product-delete-'.length),key=({title:'heading',description:'subHeading',confirm:'confirmButtonLabel',cancel:'cancelButtonLabel'}as Record<string,string>)[part];return key?bind('product.delete.'+part,part==='cancel'?native[key]||'Cancel':native[key]):null;
 }
 if(role==='product-pricing-help-title'||role==='product-pricing-help-body'){
  const root=e.closest('[class*="ProductPricingTypeInfoModal__Container"]'),row=e.closest('.infoContainer');if(!root||!row)return null;
  const position=[...root.querySelectorAll('.infoOuterContainer >.infoContainer')].indexOf(row);if(position<0||position>1)return null;
  for(let f=hostFiber(e),n=0;f&&n<32;f=f.return,n++)if(Object.hasOwn(f.memoizedProps||{},'initialHasVariants')&&typeof f.memoizedState?.memoizedState==='boolean')return bind('product.pricingHelp.'+(f.memoizedState.memoizedState?'advanced':'simple')+'.'+position+'.'+(role==='product-pricing-help-title'?'title':'body'));
  return null;
 }
 if(role==='native-visibility-tooltip'){const native=propsUp(e).find(p=>typeof p.isVisible==='boolean');return native&&native.title==null?bind(native.isVisible?'actions.hide':'actions.show',native.isVisible?'Hide':'Show'):null;}
 if(role==='showcase-selection-count'){
  const count=/^(\d+) selected$/.exec(source.trim())?.[1];return count!==undefined?bind('portfolio.bulk.count',undefined,{count}):null;
 }
 if(role==='review-anonymous')return prop(e,'review')?.isAnonymous===true?bind('reviews.anonymous','Anonymous'):null;
 if(role==='review-notable-label'){
  const review=prop(e,'review'),name=prop(e,'name'),keys:Record<string,string>={'Above and beyond':'aboveBeyond','Receptive to feedback':'receptiveFeedback','Clear requirements':'requirements','Helpful feedback':'feedback','On time delivery':'onTime','Clear communication':'communication','Very responsive':'responsive','Attentive to details':'details','Amazing skills':'skills','Respectful':'respectful','Professional':'professional','Great value':'value','Proactive updates':'updates'};
  return typeof name==='string'&&(Array.isArray(review?.notables)&&review.notables.includes(name)||!!e.closest('[class*="ClientReviewsPreview__Container"] .tagsListItem'))&&keys[name]?bind('reviews.notable.'+keys[name],name):null;
 }
 if(role==='service-policy-placeholder')return e instanceof HTMLOptionElement&&e.disabled&&e.value===''?bind('service.policy.choose','Choose existing Policy'):null;
 if(role==='editor-discount-label'){
  const percent=/^([\d.,]+)% off$/.exec(source.trim())?.[1];return percent?bind('pricing.editor.percentOff',undefined,{percent}):bind('service.details.discounts','Discount');
 }
 if(role==='service-addon-group-heading'){
  for(let f=hostFiber(e),n=0;f&&n<24;f=f.return,n++)if(['LICENSES','ADD-ONS','license-default-info','addon-default-info'].includes(f.key))return bind('service.addons.group.'+(f.key==='LICENSES'||f.key==='license-default-info'?'licenses':'addons'));
  return null;
 }
 if(role==='form-empty-name'){
  const value=templateSidebar(e);return value?.family==='form'&&!value.body.name?bind('form.name.new','New Form'):null;
 }
 if(role.startsWith('unsaved-confirm-')){
  const native=propsUp(e).find(p=>p.confirmButtonLabel==='Continue editing'&&p.cancelButtonLabel==='Discard changes and leave');if(!native)return null;
  const part=role.slice('unsaved-confirm-'.length),key=({title:'heading',description:'subHeading',continue:'confirmButtonLabel',discard:'cancelButtonLabel'}as Record<string,string>)[part];return key?bind('editor.unsaved.'+part,native[key]):null;
 }
 if(role==='commission-selection-archive'){
  const action=prop(e,'archiveButtonText');return action==='Archive'||action==='Unarchive'?bind('commission.selection.'+(action==='Archive'?'archive':'unarchive'),action):null;
 }
 if(role==='commission-help-step-title'||role==='commission-help-step-body'){
  if(!e.closest('[class*="HowCommissionsWorkModal__Container"]'))return null;
  const keys=['add-services','potential-clients','accept-proposal','instant-order','mark-wip','leave-review'];
  for(let f=hostFiber(e),n=0;f&&n<24;f=f.return,n++)if(keys.includes(f.key)){
   const part=role==='commission-help-step-title'?'title':'body',value=f.memoizedProps?.[part==='title'?'title':'description'];
   return typeof value==='string'?bind('commission.help.step.'+f.key+'.'+part,value):null;
  }
  return null;
 }
 if(role==='form-social-username-placeholder'){
  const row=e.closest('.inputCollectionGroup');if(!row?.closest('[class*="RequestFormEditor__Container"]'))return null;
  return prop(row,'name')==='Discord'?bind('form.client.usernamePlaceholder','Username'):null;
 }
 if(role==='policy-dialog-label'){
  const modal=e.querySelector('[class*="PolicyModal__Container"]'),value=modal&&templateSidebar(modal);
  return value?bind(value.body.policyID?'policy.dialog.label':'policy.dialog.create','Edit check'):null;
 }
 if(role==='service-details-tab'){
  if(!e.closest('[class*="ServiceDetailsModal__Container"]'))return null;
  const tabs=e.closest('.tabs'),tab=e.closest('[role="tab"]');if(!tabs||!tab)return null;
  const position=[...tabs.querySelectorAll('[role="tab"]')].indexOf(tab);
  if(position===0)return bind('service.public.tab.description','Description');
  const stats=prop(e,'service')?.artistReviewStats;
  if(position!==1||!Number.isInteger(stats?.totalReviews)||stats.totalReviews<1||typeof stats.averageRating!=='number'||!Number.isFinite(stats.averageRating))return null;
  const rating=stats.averageRating.toFixed(1),count=stats.totalReviews;
  return bind('service.public.tab.reviews',`${rating} · ${count} review${count===1?'':'s'}`,{rating,count});
 }
 if(role==='service-metadata-title'||role==='service-metadata-description'){
  const root=e.closest('[class*="ServiceMetadataCard__Container"]');if(!root?.closest('[class*="ServiceDetailsModal__Container"]'))return null;
  // 32qzlc0j7cnzp: the component variant owns both lines; no caption lookup.
  const variant=prop(root,'variant'),service=prop(root,'service');if(!service)return null;
  const variants:Record<string,[string,string]>={
   'communication-style-standard':['service.settings.STANDARD','service.settings.STANDARD.help'],
   'communication-style-surprise-me':['service.settings.SURPRISE_ME','service.settings.SURPRISE_ME.help'],
   'service-type-fully-custom':['service.settings.FULLY_CUSTOM','service.settings.FULLY_CUSTOM.help'],
   'service-type-personalized':['service.settings.PERSONALIZED','service.settings.PERSONALIZED.help'],
   'request-process-proposal':['service.request.PROPOSAL','service.metadata.proposal.help'],
   'request-process-instant-order':['service.request.INSTANT_ORDER','service.metadata.instant.help']
  };
  const entry=variants[variant];if(entry)return bind(entry[role==='service-metadata-title'?0:1]);
  if(variant!=='average-delivery-time')return null;
  const hours=service.lifetimeServiceStats?.averageDeliveryTime;if(typeof hours!=='number'||!Number.isFinite(hours)||hours<0)return null;
  if(role==='service-metadata-description')return (prop(root,'mode')??'info')==='info'?bind('service.metadata.average.help'):null;
  // Native formatter module 213187 buckets hours into approximate labels. Keep
  // those same boundaries rather than treating the statistic as a due date.
  const bucket=[2,7,11,15,19,22,29,36,46,61,91,121,181,366,Infinity].findIndex(bound=>hours/24<bound);
  const labels:[string,number][]=[['less.hours',48],['less.days',7],['about.weeks',1],['less.days',14],['about.weeks',2],['less.weeks',3],['less.weeks',4],['about.months',1],['less.days',45],['less.days',60],['less.days',90],['less.months',4],['less.months',6],['less.years',1],['over.years',1]];
  const [label,count]=labels[bucket];return bind('service.duration.'+label,undefined,{count});
 }
 if(role==='service-additional-license-count'){
  const parts=hostProps(e)?.children;if(!Array.isArray(parts)||parts.length!==4||!Number.isInteger(parts[0])||parts[1]!==' other'||!['license','licenses'].includes(parts[3]))return null;
  const values={count:parts[0]},nodes=[...e.childNodes].filter(n=>n instanceof Text&&n.data.trim()),position=nodes.indexOf(e.childNodes[index]);
  if(nodes.length===1)return bind('service.license.otherCount',parts.join(''),values);
  if(position===1)return {...bind('service.license.otherUnit',parts[1],values),bilingualId:'service.license.otherCount'};
  return position===2?{...bind('layout.noCaption',parts[3]),bilingualId:'layout.noCaption'}:null;
 }
 if(role==='service-details-standard-license'){
  const root=e.closest('[class*="RequestFormLicensesDisplay__Container"]');if(!root?.closest('[class*="ServiceDetailsModal__Container"],[class*="CommissionModal__Container"],[class*="ServiceModal__Container"]'))return null;
  const types=prop(root,'licenseTypes'),position=prop(e,'originalIndex');if(!Array.isArray(types)||!Number.isInteger(position))return null;
  const item=types[position];return item&&!item.isCustom&&!item.isAdditional&&['personal','commercialContent','commercialMerchandising'].includes(item.key)?bind('license.standard.'+item.key):null;
 }
 if(role==='service-details-intro'||role==='service-details-terms-action'){
  if(!e.closest('[class*="ServiceDetailsModal__Container"]'))return null;
  const service=prop(e,'service');if(!service)return null;
  if(role==='service-details-intro')return service.personalNote?null:bind('service.details.intro.'+(service.isCustomInquiry?'inquiry':'request'));
  // 32qzlc0j7cnzp.js: r6 scrolls to the terms; it does not accept or submit.
  if(service.status==='WAITLIST')return bind('service.details.terms.waitlist','Accept terms to join waitlist');
  if(e.closest('button')?.disabled)return bind('service.details.terms.suspended','You are suspended');
  return ['OPEN','UNLISTED'].includes(service.status)?bind('service.details.terms.'+(service.isCustomInquiry?'inquiry':'request'),service.isCustomInquiry?'Accept terms to start inquiry':'Accept terms to start request'):null;
 }
 if(role==='template-mobile-heading'||role==='template-mobile-add'){
  const key=routeIds[location.pathname];if(!['workflows','forms','policies'].includes(key)||!e.closest('.mobileNavbar'))return null;
  return role==='template-mobile-heading'?bind('navigation.heading.'+key):bind('templates.mobile.new','Add');
 }
 if(role.startsWith('workflow-phase-confirm-')){
  // The ConfirmModal is a portal owned by WorkflowPhaseLineItem. Heading text
  // alone cannot identify it: other destructive dialogs share the same title.
  let f=hostFiber(e),phase=false;for(let n=0;f&&n<40;f=f.return,n++)if(f.memoizedProps?.phase?.phaseID&&typeof f.memoizedProps?.dispatch==='function'){phase=true;break}
  if(!phase)return null;
  const slot=role.slice('workflow-phase-confirm-'.length);
  return bind('workflow.phase.confirm.'+slot);
 }
 if(role==='form-reference-action'){
  const root=e.closest('[class*="ReferenceUploader__Container"]');if(!root||!root.closest('[class*="RequestFormEditor__Container"]'))return null;
  const types=prop(root,'types')??['FILE','LINK'];if(!Array.isArray(types))return null;
  const button=e.closest('.addButtons >button,.addButtons >label');if(!button)return null;
  const actions=[...root.querySelectorAll(':scope >.addButtons >button,:scope >.addButtons >label')];
  const type=types[actions.indexOf(button)],id=({FILE:'upload',LINK:'link',CHARACTER_PROFILE:'character'}as Record<string,string>)[type];
  return id?bind('editor.media.'+id,id==='upload'?'Upload file':id==='link'?'Add link':'Tag character'):null;
 }
 if(role.startsWith('template-sidebar-')){
  const value=templateSidebar(e);if(!value)return null;const {family,body,count}=value,idKey=family==='policy'?'policyID':'requestFormID';
  if(role==='template-sidebar-published'){
   if(!body.created)return bind('editor.publication.unpublished');
   // Decode the already rendered native timezone, matching modified || created.
   const parts=/^Published (.+) at (.+)$/.exec(source.trim());if(!parts)return null;
   const date=commissionCardDateMessage(parts[1]),clock=nativeClockMessage(parts[2]);
   return date?.messageId==='date.calendarYear'&&clock?bind('templates.sidebar.published',source,{...date.values,...clock.values}):null;
  }
  if(role==='template-sidebar-header')return bind(!body[idKey]?family+'.publication.help':count?'workflow.sidebar.usedBy':'templates.status.inactive',undefined,{count});
  if(role==='template-sidebar-description')return bind(!body[idKey]?family+'.publication.inline':family+'.sidebar.'+(count?'applies':'unused'));
 }
 if(role==='commission-submitted-date')return e.closest('[class*="CommissionModal__Container"] .commissionInfoHeading')?commissionSubmittedMessage(source):null;
  if(role==='showcase-publication-date'&&source.startsWith('Published ')){
  const date=commissionCardDateMessage(source.slice('Published '.length));
  return date?.messageId==='date.calendarYear'?bind('showcase.viewer.published',source,date.values):null;
 }
 if(role==='commission-boost-heading'){
  const boost=/^(.+) boosted (.+)!$/.exec(source.trim());
  return boost?bind('commission.boost.received',source,{name:boost[1],amount:boost[2]}):null;
 }
 if(role==='order-detail-value'){
  const number=/^Order (#\w+)$/.exec(source.trim());
  if(number)return bind('order.detail.number',source,{number:number[1]});
  const parts=/^(.+), (\d{1,2}:\d{2}[ap]m)$/i.exec(source.trim());
  if(!parts)return null;
  const date=commissionCardDateMessage(parts[1]);
  if(!date?.values)return null;
  const clock=nativeClockMessage(parts[2].toLowerCase());
  return clock?.values?bind('order.detail.dateTime',source,{...date.values,...clock.values}):null;
 }
 if(role.startsWith('order-table-')){
  if(!e.closest('[class*="ArtistOrderScreen__Container"] .tableListRow'))return null;
 if(role==='order-table-date')return commissionCardDateMessage(source);
  if(role==='order-table-clock')return nativeClockMessage(source);
  if(role==='order-table-item-count'){const count=/^(\d+) items?$/.exec(source.trim());return count?bind('orders.itemCount',source,{count:Number(count[1])}):null;}
 }
 if(role==='commission-card-date')return e.closest('[class*="CommissionCardDateDisplay__Container"]')?commissionCardDateMessage(source):null;
 if(role.startsWith('artist-stats-')){
  const root=e.closest('[class*="ArtistStatsModal__Container"]');if(!root)return null;
  if(role==='artist-stats-title'){const editing=prop(root,'isEditing');return typeof editing==='boolean'?bind(editing?'artistStats.title.owner':'artistStats.title.public'):null;}
  if(role==='artist-stats-visibility'){
   const card=root.querySelector('[class*="ArtistStatCard__Container"]');if(card&&prop(card,'isPlaceholder')===true)return bind('artistStats.visibility.pending');
   const toggle=root.querySelector('.textToggle');if(!toggle)return null;
   const choices=prop(toggle,'choices'),selected=prop(toggle,'selected');if(!Array.isArray(choices)||choices.length!==2)return null;
   const position=choices.findIndex(c=>c.value===selected);return position<0?null:bind(position===0?'artistStats.visibility.private':'artistStats.visibility.public');
  }
  const card=e.closest('[class*="ArtistStatCard__Container"]');if(!card)return null;
  const placeholder=prop(card,'isPlaceholder')===true;
  if(role==='artist-stats-placeholder')return placeholder?bind('artistStats.calculating','Calculating...'):null;
  if(placeholder){const subtitle=prop(card,'subtitle'),match=typeof subtitle==='string'&&/^Available after (\d+) more completed comms?$/.exec(subtitle);return match?bind('artistStats.remaining',subtitle,{count:Number(match[1])}):null;}
  const position=[...root.querySelectorAll('[class*="ArtistStatCard__Container"]')].indexOf(card);
  const ids=['artistStats.completed','artistStats.onTime','artistStats.completion'];return ids[position]?bind(ids[position],['Completed','On-time delivery','Completion'][position]):null;
 }
 if(role.startsWith('workflow-sidebar-')){
  const value=workflowSidebar(e);if(!value)return null;
  if(role==='workflow-sidebar-status')return value.created?bind(value.count?'templates.status.active':'templates.status.inactive'):null;
  if(role==='workflow-sidebar-published'){
   if(!value.created)return bind('editor.publication.unpublished');const date=new Date(value.created);if(!Number.isFinite(date.getTime()))return null;
   return bind('workflow.sidebar.published',undefined,{date:{format:'dateTime',timestamp:date.getTime()}});
  }
  if(role==='workflow-sidebar-description')return bind(!value.created?'workflow.publication.inline':value.count?'workflow.sidebar.applies':'workflow.sidebar.unused');
  if(role==='workflow-sidebar-header'){
   if(!value.created)return bind('workflow.publication.help');if(!value.count)return bind('templates.status.inactive');
   // Native Text renders four JSX parts. Preserve its numeric Text node and all React nodes.
   const nodes=[...e.childNodes].filter(n=>n.nodeType!==Node.COMMENT_NODE&&!(n instanceof Element&&n.hasAttribute('data-nya-i18n'))),pos=nodes.indexOf(e.childNodes[index]);
   const parts=['Used for ',String(value.count),' service',value.count===1?'':'s'];
   if(pos===0)return {...bind('workflow.sidebar.usedPrefix',parts[0],{count:value.count}),sourceOriginal:parts[0],bilingualId:'workflow.sidebar.usedBy'};
   if(pos===2)return {...bind('workflow.sidebar.serviceUnit',parts[2]),sourceOriginal:parts[2],bilingualId:'workflow.sidebar.empty'};
   if(pos===3)return {...bind('workflow.sidebar.empty',parts[3]),sourceOriginal:parts[3]};return null;
  }
 }
 if(role==='portfolio-heading-reorder')return location.pathname==='/creator/portfolio'?bind('portfolio.reorder','Reorder'):null;
 if(role==='shop-sort-selected'||role==='shop-sort-option'){
  let value=role==='shop-sort-selected'?prop(e,'value'):null;
  if(role==='shop-sort-option'){let f=hostFiber(e);for(let n=0;f&&n<5;n++,f=f.return)if(['FOLDER','LATEST','OLDEST'].includes(f.key)){value=f.key;break}}
  return ['FOLDER','LATEST','OLDEST'].includes(value)?bind('shop.sort.'+value):null;
 }
 if(role==='service-settings-summary'){
  const root=e.closest('[class*="OptionDescriptionGroup__Container"]');let f=root&&hostFiber(root);
  for(let n=0;f&&n<10;n++,f=f.return){let h=f.memoizedState,type:string,communication:string;for(let j=0;h&&j<24;j++,h=h.next){const v=h.memoizedState;if(['FULLY_CUSTOM','PERSONALIZED'].includes(v))type=v;if(['STANDARD','SURPRISE_ME'].includes(v))communication=v}if(type&&communication)return bind('service.settings.summary.'+type+'.'+communication)}return null;
 }
 if(role==='form-template-status'){
  const value=templateSidebar(e);return value?bind(value.count?'templates.status.active':'templates.status.inactive'):null;
 }
 if(role==='proposal-change-reason'&&e instanceof HTMLOptionElement){
  const reasons:Record<string,string>={NEED_MORE_TIME:'Need more time',EXTENUATING_CIRCUMSTANCE:'Extenuating circumstance',NON_RESPONSIVE_CLIENT:'Non-responsive client',REQUESTED_BY_CLIENT:'Requested by client',OTHER:'Other'};
  return reasons[e.value]?bind('proposal.change.reason.'+e.value,reasons[e.value]):null;
 }
 if(role==='commission-request-identity'){
  const actor=/^Requesting as (@.+)$/.exec(source.trim());
  if(actor)return bind('service.request.actor',source,{name:actor[1]});
  const recipient=/^Share email with (.+)$/.exec(source.trim());
  return recipient?bind('service.request.shareAddress',source,{name:recipient[1]}):null;
 }
 if(role==='service-metadata-duration'){
  const max=/^< (\d+) days?$/.exec(source.trim());
  if(max)return bind('service.metadata.durationMax',source,{days:max[1]});
  const range=/^Between (\d+)[–—-](\d+) days$/.exec(source.trim());
  return range?bind('service.metadata.durationRange',source,{start:range[1],end:range[2]}):null;
 }
 if(role==='service-terms-consent'){
  const owner=/^I accept (.+?)[’']s Terms of Service$/.exec(source.trim())?.[1];
  return owner?bind('service.terms.accept',source,{owner}):null;
 }
 if(role==='profile-badge-label'){
  // UserBadgeSelector uses the prebuilt badge asset as the native card key.
  const asset=prop(e,'badgeURL'),keys:Record<string,string>={'/img/badges/RoleAffiliate.webp':'verified','/img/badges/RolePartner.webp':'partner','/img/badges/StarSeller.webp':'starSeller','/img/badges/Twitter100K.webp':'twitter100k','/img/badges/OneMillionCelebration.webp':'million'};
  return keys[asset]?bind('profile.badge.'+keys[asset]):null;
 }
 if(role==='service-request-action'){
  const root=e.closest('[class*="ServiceListing__Container"]'),state=root&&propsUp(root).find(p=>Object.hasOwn(p,'onRequestIntent')&&Object.hasOwn(p,'status'));
  if(!state)return null;const status=state.status||'OPEN';
  if(status==='CLOSED'||state.user?.moderation?.restriction)return bind('service.request.closed',['Not accepting requests','Closed']);
  if(status==='WAITLIST')return bind('service.request.waitlist','Join waitlist');
  return status==='OPEN'?bind(state.isCustomInquiry?'service.request.custom':'service.request.open',state.isCustomInquiry?'Start custom inquiry':['Start request','Request']):null;
 }
 if(role==='service-category-status'){const status=prop(e,'section')?.statusText;return ['UNLISTED','DRAFT'].includes(status)?bind('service.category.status.'+status):null}
 if(role==='public-service-status-badge'){
  const status=source.trim();return ['OPEN','WAITLIST','CLOSED'].includes(status)?bind('home.badge'+status,status):null;
 }
 if(role==='discovery-feed-slider-state'){
  const status=source.trim(),key=({Default:'default','See more':'more','See less':'less'} as Record<string,string>)[status];
  return key?bind('home.personalize.state.'+key,status):null;
 }
 if(role==='service-sale-deadline'){
  const date=source.match(/^Ends on ([A-Z][a-z]{2}) (\d{1,2})$/);
  if(date){const month=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'].indexOf(date[1])+1;return month?bind('service.sale.endsOn',undefined,{month,day:date[2]}):null}
  return source==='Ends in '?bind('service.sale.endsIn','Ends in '):null;
 }
 if(role==='service-availability-label'){
  const service=prop(e,'service');if(!service?.availability)return null;const {availability:a,status}=service;
  if(['OPEN','WAITLIST'].includes(status)&&a.end?.visibility==='PUBLIC'){
   const target=({CLOSED:'closing',DRAFT:'closing',UNLISTED:'closing',WAITLIST:'waitlist'}as Record<string,string>)[a.end.statusUponCompletion];
   const part=source.match(/ (on|in) (.+)$/);return target&&part?bind('service.availability.'+target+'.'+part[1],undefined,{time:part[2]}):null;
  }
  if(['OPEN','WAITLIST'].includes(status)&&a.slots?.visibility==='PUBLIC'&&status!==a.slots.statusUponCompletion&&typeof a.slots.totalRemaining==='number')return bind('service.availability.remaining',undefined,{count:a.slots.totalRemaining});
  if(a.start?.visibility==='PUBLIC'){
   const target=({OPEN:'opening',WAITLIST:'waitlist'}as Record<string,string>)[a.start.statusUponCompletion],part=source.match(/ (on|in) (.+)$/);
   return target&&part?bind('service.availability.'+target+'.'+part[1],undefined,{time:part[2]}):null;
  }return null;
 }
 if(role==='discount-save'){const value=e.closest('[class*="DiscountModal__Container"]')?.querySelector<HTMLSelectElement>('.sideColumn select')?.value;return ['DRAFT','PUBLISHED'].includes(value||'')?bind(value==='DRAFT'?'discount.saveDraft':'discount.publish'):null}
 if(role==='discount-status-option'&&e instanceof HTMLOptionElement)return ['DRAFT','PUBLISHED'].includes(e.value)?bind('discount.status.'+e.value):null;
 if(role==='discount-percentage-option'&&e instanceof HTMLOptionElement){const value=Number(e.value);return value>0&&value<=1?null:bind('discount.percentage.choose','Choose percentage')}
 if(role==='discount-duration-help'){const days=source.match(/^Discount can be set up to (\d+) days\.$/)?.[1];return days?bind('discount.duration.help',undefined,{days}):null}
 if(role==='invoice-download-summary'){
  if(index===0)return bind('wallet.invoices.summary.before','Download');
  if(index===2){const count=source==='the single invoice'?1:Number(source.match(/^all (\d+) invoices$/)?.[1]);return Number.isFinite(count)?bind('wallet.invoices.summary.count',undefined,{count}):null;}
  return index===4?bind('wallet.invoices.summary.after','matching your filter.'):null;
 }
 if(role==='wallet-filter-trigger'){
  const family=checklistFamily(e);if(family==='walletType'||family==='walletStatus')return bind('filters.'+family+'.title');
  const choices=prop(e,'choices');return Array.isArray(choices)&&choices[0]?.value==='all-time'?bind('wallet.date.title'):null;
 }
 if(role==='wallet-item-kind'){const value=e.closest('label')?.querySelector<HTMLInputElement>('input')?.value;return ['all','services','products'].includes(value||'')?bind('wallet.kind.'+value):null}
 if(role==='wallet-paypal-status')return e.closest('.payoutAccount')?.querySelector('a[href*="paypal.com"]')?bind('wallet.paypal.active','Active'):null;
 if(role==='wallet-date-option'||role==='wallet-date-heading'){
  if(location.pathname!=='/creator/wallet')return null;
  const choices=prop(e,'choices');if(!Array.isArray(choices)||choices[0]?.value!=='all-time')return null;
  if(role==='wallet-date-heading')return bind('wallet.date.heading');
  const value=e.closest('label')?.querySelector<HTMLInputElement>('input')?.value;
  return choices.some(c=>c.value===value)?bind('wallet.date.'+value,undefined,{year:new Date().getFullYear()}):null;
 }
 if(role.startsWith('quest-page-')){
  // 15ex1ul4w77-p: QuestExpandable.id, SubQuest.indexNumber and TaskList.map
  // determine the slots. Task captions/React string keys never select meaning.
  const root=e.closest('[id^="quest-component-"]'),id=root?.id.slice(16);
  if(!['personalizeProfile','discovery','verification','shopDiscovery','starSeller'].includes(id||''))return null;
  const quest=propsUp(root).find(p=>p.id===root.id&&Object.hasOwn(p,'title'));
  if(!quest)return null;
  let family=id;
  const subRoot=e.closest('[class*="SubQuestExpandable__Container"]');
  const sub=subRoot?propsUp(subRoot).find(p=>Number.isInteger(p.indexNumber)&&Array.isArray(p.tasks)):null;
  if(sub&&['discovery','shopDiscovery'].includes(id))family+='.'+({1:'prepare',2:'marketing'}[sub.indexNumber]||'unknown');
  const prefix='quests.'+family;
  if(role==='quest-page-title'||role==='quest-page-description'){
   const suffix=role.endsWith('title')?'title':'description';
   if(id==='starSeller'){
    const state=starQuestState(root);
    if(!state)return null;
    const status=!state.isCompleted?(state.hasLostCompletion?'lost':'initial'):(state.isCurrentMaintenancePeriodCompleted?'maintained':'maintaining');
    return bind(prefix+'.'+status+'.'+suffix);
   }
   // Discovery descriptions contain a native emphasized business noun. Keep it
   // and its siblings intact; only the registered structural pieces are mapped.
   if(!sub&&suffix==='description'&&['discovery','shopDiscovery'].includes(id)){
    if(e.parentElement?.classList.contains('questDescription'))return bind(prefix+'.description.noun');
    return index===0?bind(prefix+'.description.before'):index===2?bind(prefix+'.description.after'):null;
   }
   return bind(prefix+'.'+suffix);
  }
  if(role==='quest-page-task-title'||role==='quest-page-task-description'){
   let f=hostFiber(e),task:any;
   for(let n=0;f&&n<14;n++,f=f.return)if(Object.hasOwn(f.memoizedProps||{},'isQuestCompleted')&&Object.hasOwn(f.memoizedProps||{},'numValueRequirement')){task=f;break}
   const tasks=sub?.tasks||quest.tasks;if(!task||!Array.isArray(tasks)||!tasks[task.index])return null;
   const slot=role.endsWith('description')?'description':'title',values:NonNullable<MessageDescriptor['values']>={};
   if(id==='starSeller'&&task.index<3){const days=source.match(/(?:last (\d+) days|(\d+)-day period)/);if(!days)return null;values.days=days[1]||days[2];values.period={messageId:days[1]?'locale.period.recent':'locale.period.current'};}
   return bind(prefix+'.task.'+task.index+'.'+slot,undefined,values);
  }
  if(role==='quest-page-status'){
   const state=sub||quest;
   if(state.isInMaintenance)return null; // Countdown badge has a separate native formatter.
   if(state.isCompleted||sub&&quest.isCompleted)return bind('quests.status.completed','Completed');
   if(state.isPendingCompletion)return bind('quests.status.pending','Pending review');
   if(state.isLocked)return bind('quests.status.locked','Locked');
   const tasks=state.tasks||state.subQuests;if(!Array.isArray(tasks))return null;
   if(tasks.every(t=>!t.isCompleted))return bind('quests.status.notStarted','Not started');
   // Percent progress needs no translation; action branches are kept native until
   // their completion callback/pending contract has been confirmed.
   return null;
  }
  if(role==='quest-page-warning'){
   if(id==='verification'){
    if(e.parentElement?.parentElement?.classList.contains('message'))return bind('quests.verification.note.emphasis');
    return index===0?bind('quests.verification.note.before'):index===3?bind('quests.verification.note.after'):null;
   }
   if(id==='starSeller'){
    if(quest.isInMaintenance){const state=starQuestState(root);return state&&!state.isCurrentMaintenancePeriodCompleted?bind('quests.starSeller.maintaining.note'):null}
    return bind('quests.starSeller.initial.note');
   }
   return bind(prefix+'.note');
  }
  return null;
 }

 if(role==='service-editor-price-label'||role==='service-editor-price-help'){
  const modal=e.closest('[class*="ServiceModal__Container"]'),mode=modal?.querySelector<HTMLInputElement>('[class*="DetailsTab__RequestProcessToggleContainer"] input:checked')?.value;
  if(!['PROPOSAL','INSTANT_ORDER'].includes(mode||''))return null;return bind(role==='service-editor-price-label'?(mode==='PROPOSAL'?'service.details.basePrice':'service.details.fixedPrice'):(mode==='PROPOSAL'?'service.price.proposalHelp':'service.price.instantHelp'));
 }
 if(role==='service-tags-limit'){const limit=prop(e,'tagLimit');return typeof limit==='number'?bind('service.tags.limit',undefined,{count:limit}):null}
 if(role==='service-timeline-option'&&e instanceof HTMLOptionElement){const select=e.closest('select');const offset=prop(e,'choices')?.[Array.from(select.options).indexOf(e)]?.offset;if(typeof offset?.days==='number')return bind('service.timeline.days',undefined,{count:offset.days});if(typeof offset?.months==='number')return bind(offset.months===0?'service.timeline.thisMonth':'service.timeline.months',undefined,{count:offset.months});return null}
 if(role==='service-stats-average'){const days=source.match(/^< (\d+) days$/)?.[1];return days?bind('service.stats.average',undefined,{count:days}):null}
 if(role==='service-setting-choice'||role==='service-setting-choice-help'){let f=hostFiber(e);for(let n=0;f&&n<10;n++,f=f.return)if(['FULLY_CUSTOM','PERSONALIZED','STANDARD','SURPRISE_ME'].includes(f.key))return bind('service.settings.'+f.key+(role.endsWith('help')?'.help':''));return null}
 if(role==='availability-slot-type'&&e instanceof HTMLOptionElement)return ['SUBMITTED_REQUEST','ACCEPTED_PROPOSAL','PAID_COMMISSION'].includes(e.value)?bind('service.availability.countType.'+e.value):null;
 if(role==='availability-heading'){
  const root=e.closest('.ReactModal__Content'),family=root?.querySelector('[class*="ServiceAvailabilitySlotsModal__ModalContentContainer"]')?'slots':root?.querySelector('[class*="ServiceAvailabilityStartTimeModal__ModalContentContainer"]')?'start':root?.querySelector('[class*="ServiceAvailabilityEndTimeModal__ModalContentContainer"]')?'end':null;
  if(!family)return null;const state=propsUp(e).find(p=>Object.hasOwn(p,'defaultValue')&&typeof p.onSave==='function');if(!state)return null;
  const nodes=[...e.childNodes].filter(n=>n instanceof Text&&n.data.trim()),pos=nodes.indexOf(e.childNodes[index]);return pos===0?bind(state.defaultValue?'service.availability.edit':'service.availability.add',state.defaultValue?'Edit':'Add'):pos===1?bind('service.availability.heading.'+family):null;
 }
 if(role==='form-currency-compatible'){const variant=propsUp(e).find(p=>['success','error'].includes(p.variant))?.variant;return variant?bind('form.currency.'+(variant==='success'?'compatible':'incompatible')):null}
 if(role==='form-choice-count'){const count=prop(e,'maxChoices');return typeof count==='number'&&count>0?bind('form.choice.count',undefined,{count}):null}
 if(role==='form-standard-license'||role==='form-license-editor-help'){let f=hostFiber(e);for(let n=0;f&&n<18;n++,f=f.return)if(['personal','commercialContent','commercialMerchandising'].includes(f.key)){if(role==='form-license-editor-help'){const description=prop(e,'description');return typeof description==='string'?bind('license.standard.'+f.key+'.help',description):null}const label=({personal:'Personal',commercialContent:'Commercial: Content',commercialMerchandising:'Commercial: Merchandising'}as Record<string,string>)[f.key];return bind('license.standard.'+f.key,label)}return null}
 if(role==='product-details-field'||role==='product-details-help'){
  const container=e.closest('.productInputContainer'),f=container&&hostFiber(container);if(!container?.parentElement.matches('[class*="ProductDetailsTab__Container"]'))return null;
  const slots:Record<number,string>={6:'variants',7:'media',8:'description',9:'additional',10:'bundles',11:'discounts',12:'settings'};const key=slots[f?.index];return key?bind('product.details.'+key+(role.endsWith('help')?'.help':'')):null;
 }
 if(role==='product-editor-toggle'){const value=e.closest('label')?.querySelector<HTMLInputElement>('input')?.value;return ['true','false','GALLERY','CAROUSEL'].includes(value||'')?bind('product.editor.toggle.'+value):null}
 if(role==='product-tax-help'){const checked=e.closest('.toggleSetting')?.querySelector<HTMLInputElement>('input')?.checked;return typeof checked==='boolean'?bind('product.settings.tax.'+(checked?'excluded':'included')):null}
 if(role==='product-warning-body'){
  const nodes=[...e.childNodes].filter(n=>n.nodeType!==Node.COMMENT_NODE&&!(n instanceof Element&&n.hasAttribute('data-nya-i18n'))),pos=nodes.indexOf(e.childNodes[index]);return pos===0?bind('product.warning.available'):pos===3?bind('product.warning.noDonations'):null;
 }
 if(role==='standard-license-help'){let f=hostFiber(e);for(let n=0;f&&n<18;n++,f=f.return){const key=f.memoizedProps?.license?.key||f.key;if(['personal','commercialContent','commercialMerchandising'].includes(key))return bind('license.standard.'+key+'.help')}return null}
 // Known ProductModal renders one formatter string; decode only its parameter, never store the user folder name in resources.
 if(role==='product-folder-caption')return source.startsWith('Folder: ')?bind('product.folder.caption',undefined,{name:source.slice(8)}):null;
 if(role==='license-cost-status'){const license=prop(e,'license');if(!license)return null;if(license.key==='personal')return bind('license.cost.included');return bind(!license.isEnabled?'license.cost.forbidden':prop(e,'areCustomCostsEnabled')===false?'license.cost.confirm':license.isExtraCost?'license.cost.paid':'license.cost.free')}
 if(role==='product-delivery-notice'){const hours=source.match(/every (\d+) hours/)?.[1];return hours?bind('product.deliverables.updateNotice',undefined,{hours}):null}
 if(role==='uploader-action'){
  const state=propsUp(e).find(p=>p.item&&typeof p.removeItem==='function');if(!state)return null;const actions=[];
  if(!state.hasVersionHistory)actions.push(state.item.type==='FILE'?'download':'open');
  if(state.makeOpenRenameModal&&state.item.type!=='CHARACTER_PROFILE')actions.push('rename');actions.push(...(state.hasVersionHistory?['versions','archive']:['delete']));
  const menu=e.closest('.dropdownMenuItem'),pos=[...menu.parentElement.children].indexOf(menu);return actions[pos]?bind('uploader.action.'+actions[pos]):null;
 }
 if(role==='bundle-status-option'&&e instanceof HTMLOptionElement)return ['AVAILABLE','DRAFT'].includes(e.value)?bind('bundle.status.'+e.value):null;
 if(role==='bundle-discount-option'&&e instanceof HTMLOptionElement){const value=Number(e.value);return Number.isFinite(value)&&value>=0&&value<=1?bind(value?'bundle.discount.percent':'bundle.discount.choose',undefined,{percent:Math.round(value*100)}):null}
 if(role==='bundle-sales'){const count=prop(e,'sales');return typeof count==='number'?bind('product.sales.count',undefined,{count}):null}
 if(role==='bundle-feature-control'){const state=propsUp(e).find(p=>typeof p.onFeatureBundle==='function');return state?bind(state.isFeatured?'bundle.feature.featured':state.hasMaxFeaturedBundles&&state.showMaxFeaturedMessage?'bundle.feature.maximum':'bundle.feature.action'):null}
 if(role==='bundle-row-feature'){const featured=prop(e,'isFeatured');return typeof featured==='boolean'?bind(featured?'bundle.feature.featured':'bundle.feature.secret'):null}
 if(role==='bundle-featured-folders'){
  const nodes=[...e.childNodes].filter(n=>n.nodeType!==Node.COMMENT_NODE&&!(n instanceof Element&&n.hasAttribute('data-nya-i18n'))),pos=nodes.indexOf(e.childNodes[index]);if(pos===0)return bind('bundle.folders.prefix','Featured in');const count=pos===2?source.match(/^(\d+) folders?$/)?.[1]:null;return count?bind('bundle.folders.count',undefined,{count}):null;
 }
 if(role==='product-picker-sales'){const count=source.match(/^(\d+) sales?$/)?.[1];return count?bind('product.sales.count',undefined,{count}):null}
 if(role==='bundle-publication'){
  // The registered publishedDate slot uses a fixed native date formatter, not a caption lookup.
  const m=source.match(/^Published ([A-Z][a-z]{2}) (\d{1,2}), (\d{4}) at (\d{1,2}):(\d{2})(am|pm)$/);if(!m)return source==='Not published yet'?bind('editor.publication.unpublished','Not published yet'):null;
  const month=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'].indexOf(m[1])+1;if(!month)return null;
  return bind('bundle.publication.published',undefined,{year:m[3],month,day:m[2],hour:String(Number(m[4])%12+(m[6]==='pm'?12:0)).padStart(2,'0'),minute:m[5]});
 }
 if(role==='bundle-folder-picker-heading'){let f=hostFiber(e);for(let n=0;f&&n<40;n++,f=f.return)if(f.stateNode instanceof Element&&f.stateNode.matches('[class*="CategoriesFeaturedInSection__Container"]'))return bind('bundle.folders.action');return null}
 if(role==='category-picker-default'){const card=e.closest('.categoryCard'),key=card&&hostFiber(card)?.key,categories=prop(e,'categories');return Array.isArray(categories)&&categories.find(c=>c.categoryID===key)?.isDefault?bind('products.folder.other','Other'):null}
 if(role==='category-picker-product-unit'){const nodes=[...e.childNodes].filter(n=>n.nodeType!==Node.COMMENT_NODE&&!(n instanceof Element&&n.hasAttribute('data-nya-i18n'))),pos=nodes.indexOf(e.childNodes[index]);return pos===2?bind('bundle.folder.productUnit',['product','products']):null}
 if(role==='bundle-discount-badge'){const value=prop(e,'discount')?.percentage;return typeof value==='number'?bind('bundle.discount.percent',undefined,{percent:Math.round(value*100)}):null}
 if(role.startsWith('showcase-discovery-')){
  const option=prop(e,'option');if(!['style','technique','vibe'].includes(option?.slug)||!Array.isArray(option.variants))return null;
  const base='showcase.discovery.'+option.slug;
  if(role==='showcase-discovery-group')return bind(base+'.heading',option.label);
  if(role==='showcase-discovery-help')return source.trim()?bind(option.allowMultipleSelections?'showcase.discovery.chooseMany':'showcase.discovery.chooseOne'):null;
  let selected;
  if(role==='showcase-discovery-selected'){const value=prop(e,'selectedVariants');const ids=typeof value==='string'?[value]:value;if(!Array.isArray(ids)||ids.length!==1)return null;selected=option.variants.find(v=>v.variantID===ids[0])}
  else if(role==='showcase-discovery-variant'){const control=e.closest('label')?.querySelector<HTMLInputElement>('input');selected=option.variants.find(v=>v.variantID===control?.value)}
  return selected?.slug?bind(base+'.'+selected.slug,selected.label):null;
 }
 if(role==='showcase-new-heading'){const modal=e.closest('[class*="ShowcaseModal__Container"]'),title=modal?.querySelector<HTMLInputElement>('.inputGroup .inputField input');return title&&title.value===''?bind('showcase.editor.new','New Showcase'):null}
 if(role==='commission-sidebar-heading'){
  const section=e.parentElement?.parentElement;if(!section)return null;
  if(section.querySelector('.notes'))return bind('commission.privateNote','Note to self');
  if(section.querySelector('.userDetailsContainer')){const client=prop(e,'isClient');return typeof client==='boolean'?bind(client?'commission.sidebar.artist':'commission.sidebar.client',client?'Artist':'Client'):null}
  if(section.querySelector('[class*="RequestFormLicenseUses__Container"]'))return bind('commission.sidebar.accepted','Accepted Terms');
  if(section.querySelector('.userInfoGroup'))return bind('commission.sidebar.overview','Overview');
  if(section.querySelector('.policyBox')&&source.endsWith(' description'))return bind('commission.sidebar.description',undefined,{project:source.slice(0,-12)});return null;
 }
 if(role==='commission-paid-summary'){
  let f=hostFiber(e);for(let n=0;f&&n<10;n++,f=f.return)if(f.memoizedProps?.className==='priceOptionGroup'&&Object.hasOwn(f.memoizedProps,'content')){if(f.index!==1)return null;const client=prop(e,'isClient');return modalPayment(e)==='PAID'&&typeof client==='boolean'?bind(client?'commission.payment.summary.totalPaid':'commission.payment.summary.paid',client?'Total paid':'Client paid'):null}return null;
 }
 if(role==='commission-paid-payout')return prop(e,'isClient')===false&&modalPayment(e)==='PAID'?bind('commission.payment.summary.payout',['You received','Total payout']):null;
 if(role==='commission-locked-help')return prop(e,'isClient')===false&&modalPayment(e)==='PAID'?bind('commission.proposal.lockedHelp','To modify a locked proposal, use the "Request revision" dropdown at the top of the proposal. Any revisions will require Client approval where they may choose to accept the revised Terms, keep existing Terms, or request to cancel the project without penalty.'):null;
 if(role==='accepted-license-label'){
  const row=e.closest('.licenseCheckboxContainer'),position=Number(row&&hostFiber(row)?.key),form=prop(e,'form'),item=Array.isArray(form)?form.find(q=>q.questionType==='LICENSES')?.licenseTypes?.[position]:null;
  const labels:Record<string,string>={personal:'Personal',commercialContent:'Commercial: Content',commercialMerchandising:'Commercial: Merchandising'};
  return item&&!item.isAdditional&&labels[item.key]?bind('license.standard.'+item.key,labels[item.key]):null;
 }
 if(role==='creator-quest'){
  // QuestProgressDisplay (3vh0o76jg7epc): useQuestProgress returns {quest, progress}.
  // React Compiler stores that result in a hook's memo array. Read only this known component.
  const ids=['personalizeProfile','discovery','verification','shopDiscovery','starSeller'];
  const result=(v:any,depth=0):string|undefined=>{if(v&&ids.includes(v.quest))return v.quest;if(depth<3&&Array.isArray(v))for(const child of v){const key=result(child,depth+1);if(key)return key}};
  let f=hostFiber(e);for(let n=0;f&&n<12;n++,f=f.return){let hook=f.memoizedState;for(let j=0;hook&&j<16;j++,hook=hook.next){const key=result(hook.memoizedState);if(key)return bind('creator.quest.'+key)}}return null;
 }
 if(role==='checklist-heading'||role==='checklist-option'){
  const family=checklistFamily(e);if(!family)return null;
  if(role==='checklist-heading')return bind('filters.'+family+'.heading');
  if(family==='folder')return null; // Folder names belong to the user.
  const root=e.closest('[class*="ChecklistPicker__MenuScreen"]'),i=[...root?.querySelectorAll('.menuCheckboxLabel')||[]].indexOf(e);
  const keys=family==='payment'?['UNPAID','PARTIAL','PAID']:family==='walletType'?['all','deposits','tips','withdrawals','refunds','adjustments']:family==='walletStatus'?['all','isProcessed','hasIssue','toBeReleased','isProcessing']:['priority','paused'];return keys[i]?bind('filters.'+family+'.'+keys[i]):null;
 }
 if(role==='profile-language-heading'){const editing=prop(e,'isEditing');return typeof editing==='boolean'?bind(editing?'profile.language.edit':'profile.language.add'):null}
 if(role==='profile-social-heading'){const value=prop(e,'index');return value===null?bind('profile.social.addHeading'):typeof value==='number'?bind('profile.social.editHeading'):null}
 if(role==='profile-language-option'&&e instanceof HTMLOptionElement)return bind(e.value?'language.name.'+e.value:'profile.language.choose');
 if(role==='profile-proficiency-option'&&e instanceof HTMLOptionElement)return bind(e.value?'profile.language.proficiency.'+e.value:'profile.language.chooseProficiency');
 if(role==='profile-language-name'){const row=e.closest('.language'),code=row?hostFiber(row)?.key:prop(e,'language');return typeof code==='string'?bind('language.name.'+code):null}
 if(role==='profile-editor-language-name'||role==='profile-editor-language-proficiency'){
  // EditProfileModal's native compiler cache holds ik.languages (source 3d4h84isw6zhx).
  // Draggable.index identifies the row; never reverse-map its English title/description.
  const root=e.closest('[class*="EditProfileModal__Container"]'),rowIndex=prop(e,'index');if(!root||!Number.isInteger(rowIndex))return null;
  const list=(v:any,depth=0):any[]|undefined=>{if(Array.isArray(v)&&v.length&&v.every(x=>x&&typeof x.language==='string'&&['NATIVE_BILINGUAL','FLUENT','CONVERSATIONAL'].includes(x.proficiency)))return v;if(depth<3&&Array.isArray(v))for(const child of v){const found=list(child,depth+1);if(found)return found}};
  let f=hostFiber(root);for(let n=0;f&&n<16;n++,f=f.return){let hook=f.memoizedState;for(let j=0;hook&&j<32;j++,hook=hook.next){const row=list(hook.memoizedState)?.[rowIndex];if(row)return bind(role==='profile-editor-language-name'?'language.name.'+row.language:'profile.language.proficiency.'+row.proficiency)}}return null;
 }
 if(role==='profile-language-proficiency'){
  const raw=hostProps(e)?.children,nodes=[...e.childNodes].filter(n=>n.nodeType!==Node.COMMENT_NODE&&!(n instanceof Element&&n.hasAttribute('data-nya-i18n')));
  if(!Array.isArray(raw)||raw.length!==3||nodes.indexOf(e.childNodes[index])!==2)return null;
  const root=e.closest('[class*="ProfileAboutModal__Container"]'),code=hostFiber(e)?.key;
  const user=root?prop(root,'user'):null,value=user?.languages?.find(l=>l.language===code)?.proficiency;
  return ['NATIVE_BILINGUAL','FLUENT','CONVERSATIONAL'].includes(value)?{...bind('profile.language.proficiency.'+value),bilingualId:'profile.about.proficiency.'+value}:null;
 }
 if(role==='profile-about-joined'){const created=prop(e,'user')?.created,date=created&&new Date(created);return date&&Number.isFinite(date.getTime())?bind('profile.about.joined',undefined,{date:{format:'month',timestamp:date.getTime(),utc:true}}):null}
 if(role==='profile-about-clock'){const m=source.match(/^\s*· Local time (.+)$/);return m?bind('profile.about.clock',undefined,{time:m[1]}):null}
 if(role==='follow-list-heading'){
  const family=propsUp(e).find(p=>['follower','following'].includes(p.variant))?.variant;if(!family)return null;
  // The native count endpoint formats this fixed heading after it resolves. Decode
  // only its numeric parameter; usernames and follower cards are separate slots.
  const count=source.match(/^\s*(\d+) (?:followers?|following)\s*$/)?.[1];
  return bind('profile.followList.'+family+(count!==undefined?'.count':''),undefined,count!==undefined?{count}:undefined);
 }
 if(role==='reviews-total'){const count=prop(e,'totalReviews');return typeof count==='number'?bind('profile.reviews.total',undefined,{count}):null}
 if(role==='pagination-page'){const current=prop(e,'currentPage'),total=prop(e,'totalPages');return typeof current==='number'&&typeof total==='number'?bind('pagination.page',undefined,{current,total}):null}
 if(role==='home-availability-menu'){
  if(location.pathname!=='/')return null;
  const menu=e.closest('[class*="ChecklistPicker__MenuScreen"]'),label=menu?.querySelector('.menuLabel');
  const heading=label&&(hostProps(label)?.children??label.textContent?.trim());
  if(heading!=='Status of related service'&&!(label?.getAttribute('data-nya-pack-slot')||'').split(' ').includes('home-availability-menu.plain'))return null;
  const ids:Record<string,string>={'Status of related service':'group','Open':'open','Waitlist':'waitlist','Not available':'closed'};
  const key=ids[source.trim()];
  return key?bind('home.availability.'+key,source.trim()):null;
 }
 if(role==='home-product-sold'){
  // The native homepage compact card contains either a single text run or a separate suffix after its count.
  const count=source.match(/^([\d,]+)\s+sold$/)?.[1];
  if(count)return bind('product.sales.count',source,{count:Number(count.replace(/,/g,''))});
  return source.trim()==='sold'?bind('home.product.soldSuffix','sold'):null;
 }
 if(role==='home-product-discount'){
  const match=source.match(/^(.*?)(\s*\(([\d.,]+)% off\))$/);
  return match?bind(match[1]?'home.product.discountPrice':'pricing.percentOff',source,{price:match[1].trim(),percent:match[3]}):null;
 }
 if(role==='product-sales-public'){
  const product=prop(e,'product');return typeof product?.salesCount==='number'?bind(product.freeSalesCount!==0?'product.sales.orders':'product.sales.count',undefined,{count:product.salesCount}):null;
 }
 if(role==='creator-section'){
  if(['/creator/products','/creator/orders','/creator/bundles'].includes(location.pathname))return bind('navigation.creator.section.shop','Shop');
  return location.pathname.startsWith('/creator/commissions/')?bind('navigation.creator.section.commissions','Commissions'):null;
 }
 if(role==='product-folder-filter-title'){
  const anchor=e.closest('a'),screen=e.closest('[class*="ProductsScreen__Container"]');if(!anchor||!screen)return null;
  const href=anchor.getAttribute('href');if(!href?.startsWith('#'))return null;let value:string;try{value=decodeURIComponent(href.slice(1))}catch{return null}
  for(const root of screen.querySelectorAll('[class*="FilterScrollTabsSection__Container"]')){const section=prop(root,'section');if(section?.isDefault&&section.title===value)return bind('products.folder.other','Other')}return null;
 }
 if(role==='discount-percent'){const percent=source.match(/^\s*\(([\d.,]+)% off\)$/)?.[1];return percent?bind('pricing.percentOff',undefined,{percent}):null}
 if(role==='service-price-prefix'){
  const price=prop(e,'basePrice');if(price===null)return bind('service.price.varies','Varies');if(typeof price!=='number')return null;
  const raw=hostProps(e)?.children;if(Array.isArray(raw)){const nodes=[...e.childNodes].filter(n=>n.nodeType!==Node.COMMENT_NODE&&!(n instanceof Element&&n.hasAttribute('data-nya-i18n')));return nodes.indexOf(e.childNodes[index])===0?bind('service.price.from','From'):null}
  return source.startsWith('From ')?bind('service.price.fromAmount',undefined,{amount:source.slice(5)}):null;
 }
 if(role==='service-status-label'){const status=prop(e,'status');return ['OPEN','WAITLIST','CLOSED','UNLISTED','DRAFT'].includes(status)?bind('service.status.'+status):null}
 if(role==='product-sales'||role==='product-sales-label'){
  const product=prop(e,'product');if(!product||product.salesCount!==undefined&&typeof product.salesCount!=='number')return null;
  const waiting=product.status==='PREVIEW';if(role==='product-sales-label')return bind(waiting?'product.sales.waitingLabel':'product.sales.label');
  const count=waiting?(prop(e,'followerCount')??0):(product.salesCount??0);if(typeof count!=='number')return null;
  const variant=prop(e,'displayVariant')||'GRID',stock=product.stockLimit;
  // Compact numerical grids and stock fractions contain no language to replace.
  if(variant==='SMALL_GRID'||!waiting&&stock>0&&variant==='GRID')return null;
  return bind(waiting?'product.sales.waiting':stock>0?'product.sales.stock':'product.sales.count',undefined,{count,stock:stock||0});
 }
 if(role==='product-folder-title'||role==='product-folder-help'){
  if(location.pathname!=='/creator/products'&&!e.closest('[class*="ProductsScreen"]'))return null;
  const section=prop(e,'section');if(!section)return null;
  const isDefault=section.isDefault??section.headingProps?.isDefault;
  if(role==='product-folder-title')return isDefault?bind('products.folder.other','Other'):null;
  // Default-folder rules are true in both native empty/nonempty branches. No inference
  // from currently mounted cards (which can be filtered or virtualized) is needed.
  return isDefault?bind('products.folder.default',['Default folder: cannot delete','Default folder: cannot delete; hidden on profile if left empty']):bind('products.folder.empty','Empty folder: hidden on profile');
 }
 if(role==='featured-bundles-help'){const count=prop(e,'totalBundleCount');return typeof count==='number'?bind(count?'products.bundles.available':'products.bundles.empty',undefined,{count}):null}
 if(role==='template-empty'||role==='template-empty-action'){
  const family=({'/creator/commissions/workflows':'workflow','/creator/commissions/forms':'form','/creator/commissions/policies':'policy','/creator/bundles':'bundle'}as Record<string,string>)[location.pathname];
  // Native template Tabs.activeTab is the selected filter key (41_ou1q73nk3t
  // and sibling pages), not evidence that the account has no templates at all.
  if(role==='template-empty'&&family&&family!=='bundle'){
   // 2wi34i24zq6au.js: the native JSX siblings include Tabs(activeTab, tabs).
   // Read that source element; its className need not be forwarded to DOM.
   const tabs=family==='workflow'?propsUp(e).flatMap(p=>Array.isArray(p.children)?p.children:[p.children]).find(c=>c?.props?.className==='tabs'&&Array.isArray(c.props.tabs)&&typeof c.props.activeTab==='string')?.props:null;
   const filter=tabs?.activeTab??prop(e,'activeTab');
   if(filter==='Not in use'||filter==='In use')return {...bind('templates.empty.'+family+(filter==='Not in use'?'.unused':'.inUse')),bilingualId:'templates.empty.'+family};
  }
  return family?bind('templates.empty.'+family+(role==='template-empty-action'?'.action':'')):null;
 }

 if(role==='business-page-tab'){
  const template:Record<string,string>={'All':'templates.tab.all','In use':'templates.tab.inUse','Not in use':'templates.tab.unused'};
  const routes:Record<string,Record<string,string>>={
   '/creator/commissions/forms':template,'/creator/commissions/workflows':template,'/creator/commissions/policies':template,
   '/creator/commissions':{'Attention':'commission.tab.attention','Waitlist':'commission.tab.waitlist','Client to do':'commission.tab.clientTodo','Paused':'commission.tab.paused','Completed':'commission.tab.completed','All':'commission.tab.all','Archived':'commission.tab.archived'},
   '/creator/bundles':{All:'bundle.tab.all',Featured:'bundle.tab.featured',Secret:'bundle.tab.secret',Draft:'bundle.tab.draft'},
   '/creator/wallet':{'All transactions':'wallet.tab.transactions',Invoices:'wallet.tab.invoices'},
   '/creator/discounts':{All:'discount.tab.all','On-going':'discount.tab.current',Future:'discount.tab.future',Past:'discount.tab.past'},
   '/creator/orders':{'Completed':'orders.tab.Completed','All':'orders.tab.All','Archived':'orders.tab.Archived'},
   '/settings':{'Account':'settings.tab.ACCOUNT','Payments':'settings.tab.PAYMENTS','Notifications':'settings.tab.NOTIFICATIONS','Safety':'settings.tab.SAFETY','Invoices':'settings.tab.INVOICES'}
  };
  const ids=routes[location.pathname];if(!ids)return null;
  let f=hostFiber(e);for(let n=0;f&&n<5;n++,f=f.return)if(Object.hasOwn(ids,f.key))return bind(ids[f.key]);return null;
 }
 if(role==='notification')return notificationMessage(e,index,source);
 if(role==='template-use-status'||role==='template-use-count'){const count=prop(e,'usedBy');if(typeof count!=='number')return null;return role==='template-use-status'?bind(count>0?'templates.status.active':'templates.status.inactive'):bind('templates.usedBy',undefined,{count})}
 if(role==='template-published'){const value=prop(e,'lastPublishDate');if(!value)return null;const date=new Date(value);return Number.isFinite(date.getTime())?bind('templates.published',undefined,{date:{format:'dateTime',timestamp:date.getTime()}}):null}
 if(role==='settings-notification-action'){const key=prop(e,'row')?.key;const ids:Record<string,string>={followingOpenComms:'profiles',followingProductRelease:'profiles',serviceFollowingOpenComms:'services',productFollowingRelease:'products'};return ids[key]?bind('settings.notification.following.'+ids[key]):null}
 if(role==='settings-notification-row'){const row=prop(e,'row');return typeof row?.key==='string'?bind('settings.notification.'+row.key):null}
 if(role==='settings-notification-column'){let f=hostFiber(e);for(let n=0;f&&n<8;n++,f=f.return)if(['email','push','onsite'].includes(f.key))return bind('settings.notification.column.'+f.key);return null}
 if(role==='settings-notification-channel'){const channel=prop(e,'channel');return ['email','push'].includes(channel)?bind('settings.notification.channel.'+channel):null}
 if(role==='input-qualifier'){
  const recommended=prop(e,'recommended')===true,optional=prop(e,'optional')===true;
  const position=[...e.parentElement.querySelectorAll(':scope > span:not(.labelText):not([data-nya-i18n])')].indexOf(e);
  return recommended&&position===0?bind('input.recommended','Recommended'):optional&&position===(recommended?1:0)?bind('input.optional','Optional'):null;
 }
 if(role==='settings-sso-state'||role==='settings-sso-action'){
  const state=prop(e,'isConnected');return typeof state==='boolean'?bind('settings.sso.'+(role==='settings-sso-action'?(state?'disconnect':'connect'):(state?'connected':'disconnected'))):null;
 }
 if(role==='settings-content-tag'||role==='settings-content-tag-help'){
  const tag=prop(e,'tag');if(!['revealing','artisticNudity','suggestive','sexual','violence','flashing','violent','other'].includes(tag))return null;
  return role==='settings-content-tag'?bind('settings.content.tag.'+tag):['revealing','artisticNudity'].includes(tag)?bind('settings.content.nonsexual'):tag==='other'?bind('settings.content.artistDefined'):null;
 }
 if(role==='settings-client-info-required'){const value=prop(e,'checked');return typeof value==='boolean'?bind(value?'settings.invoice.required':'settings.invoice.optional'):null}
 if(role==='settings-payout-state'){const state=propsUp(e).find(p=>p.className==='payoutAccount'&&['solid-danger','solid-neutral-light'].includes(p.variant))?.variant;return state==='solid-danger'?bind('settings.payment.actionRequired'):state==='solid-neutral-light'?bind('settings.payment.connected'):null}
 if(role==='settings-tax-heading'){const state=propsUp(e).find(p=>Object.hasOwn(p,'salesTaxItem')&&typeof p.onRequestClose==='function');return state?bind(state.salesTaxItem?'settings.tax.edit':'settings.tax.create'):null}
 if(role==='country-option'&&e instanceof HTMLOptionElement)return bind(e.value?'region.country.'+e.value:'region.country.choose');
 if(role==='user-dashboard-heading')return location.pathname==='/settings'?bind('navigation.heading.settings','Settings'):null;
 if(role==='settings-notification-subsection'){const key=prop(e,'subsection')?.rows?.[0]?.key;const groups:Record<string,string>={newFollower:'general',followingOpenComms:'commissions',followingProductRelease:'shop',newShowcaseLike:'portfolio',newCommission:'commissions',newPaidOrder:'shop',inviteAccepted:'invites',characterFollowed:'curator',characterRolePermissionsChanged:'permissions',personalRecommendations:'general',artistShopTips:'artist'};return groups[key]?bind('settings.notification.group.'+groups[key]):null}
 if(role==='product-type-label'||role==='product-type-description'){let f=hostFiber(e);for(let n=0;f&&n<14;n++,f=f.return)if(['DIGITAL','PHYSICAL'].includes(f.key))return bind('product.type.'+f.key+(role==='product-type-description'?'.help':''));return null}
 if(role==='product-status-option'&&e instanceof HTMLOptionElement)return ['PUBLISHED','SOLD_OUT','UNLISTED','DRAFT','PREVIEW'].includes(e.value)?bind('product.status.'+e.value):null;
 if(role==='service-status-option'&&e instanceof HTMLOptionElement){return ['OPEN','WAITLIST','CLOSED','UNLISTED','DRAFT'].includes(e.value)?bind('service.status.'+e.value):null}

 if(role==='route-heading'){const key=routeIds[location.pathname];return key?bind('navigation.heading.'+key):null}
 if(role==='creator-primary-action'){const root=e.closest('[class*="CreatorPageHeading__Actions"]');const position=[...root?.querySelectorAll('button .text')||[]].indexOf(e);if(location.pathname==='/creator/commissions/services')return position===0?bind('service.list.folder','Folder'):position===1?bind('service.list.new','Service'):null;if(location.pathname==='/creator/products')return position===0?bind('products.createFolder','Folder'):position===1?bind('products.createProduct','Product'):null;if(location.pathname==='/creator/commissions'&&position===0)return bind('commission.board.stats','Stats');return null}
 if(role==='route-create')return routeIds[location.pathname]?bind('actions.create','New'):null;
 if(role==='portfolio-reorder')return location.pathname==='/creator/portfolio'?bind('portfolio.reorder','Reorder'):null;
 if(role==='portfolio-selection'){const selected=prop(e,'isSelectView')??prop(e,'isSelectMode')??false;return bind(selected?'portfolio.selection.exit':'portfolio.selection.enter',selected?'Cancel':'Select')}
 if(role==='business-status'){
  const payment=prop(e,'paymentStatus'),status=prop(e,'status'),custom=prop(e,'customText');
  if(custom)return null;
  if(typeof payment==='string'&&['PAID','UNPAID','PARTIAL','REFUNDED','PAYPAL_HOLD','FUNDED','CANCELLED','ISSUE','VOID'].includes(payment)){
   // Native PaymentStatusBadge (module 445459) uses secure only for held Stripe milestones.
   const funded=['PAID','PARTIAL'].includes(payment)&&propsUp(e).some(p=>p.variant==='secure');
   return bind('commission.payment.'+(funded?'FUNDED':payment));
  }
  if(typeof status==='string'&&['NEW','WAITLIST','PENDING','READY','IN_QUEUE','WIP','COMPLETED','PAUSED','CANCELLED','REJECTED'].includes(status))return bind('commission.status.'+status);
  return null;
 }
 if(role==='commission-primary'){const status=commissionStatus(e);return status==='READY'?bind('commission.primary.READY','Mark as WIP'):status==='PENDING'?bind('commission.primary.PENDING','Send reminder'):status==='WIP'?bind('commission.primary.WIP','Mark as Complete'):null}
 if(role==='commission-summary-date'){
  const label=e.parentElement?.querySelector(':scope >.label'),identity=label&&semanticState(label,'commission-summary-label','');
  return identity&&['commission.summary.payment','commission.summary.start','commission.summary.delivery'].includes(identity.messageId)?commissionCardDateMessage(source):null;
 }
 if(role==='commission-summary-label'){
  const modal=e.closest('[class*="CommissionModal__Container"]'),rows=[...modal?.querySelectorAll('.commissionSideColumn .infoTextGroup > .label')||[]],i=rows.indexOf(e);
  // The source's first summary row is always Payment. Date rows are enabled only for the inspected three-row branch.
  if(i===0)return bind('commission.summary.payment','Payment');
  if(rows.length===3&&i===1)return bind('commission.summary.start','Estimated start');
  if(rows.length===3&&i===2)return bind('commission.summary.delivery','Guaranteed by');return null;
 }
 if(role==='commission-section-heading'){
  let f=hostFiber(e);for(let n=0;f&&n<18;f=f.return,n++){
   if(f.key==='requestSection'){const custom=prop(e,'commission')?.service?.isCustomInquiry||!!e.closest('[class*=CommissionModal__Container]')?.querySelector('.customInquiryIntroMessageContainer');return custom?null:bind('commission.section.request','Request')}
   if(f.key==='proposalSection')return bind('commission.section.proposal','Proposal');
  }return null;
 }
 if(role==='follow-action'){
  const chain=propsUp(e);const styled=chain.find(p=>typeof p.$isFollowing==='boolean');let f=hostFiber(e),follower:boolean|undefined,following=styled?.$isFollowing;
  for(let n=0;f&&n<22;f=f.return,n++)if(f.memoizedProps&&Object.hasOwn(f.memoizedProps,'followeeID')&&Object.hasOwn(f.memoizedProps,'followerID')){const first=f.memoizedState,second=first?.next;if(first&&second&&(typeof first.memoizedState==='boolean'||first.memoizedState===undefined)&&(typeof second.memoizedState==='boolean'||second.memoizedState===undefined)){following=!!first.memoizedState;follower=!!second.memoizedState}else follower=f.memoizedProps.initialIsFollower;break}
  if(typeof following!=='boolean'||typeof follower!=='boolean')return null;
  const hover=!!e.closest('button')?.matches(':hover'),key=following?(hover?'unfollow':'following'):follower?'back':'follow';return bind('profile.follow.'+key);
 }
 if(role==='profile-availability'){
  const chain=propsUp(e),state=chain.find(p=>p.servicesStatus!==undefined&&p.activeTab!==undefined);
  if(!state)return null;if(state.activeTab==='Shop')return bind('profile.availability.shop','Welcome to my shop!');
  const key=({OPEN:'open',WAITLIST:'waitlist',CLOSED:'closed'}as Record<string,string>)[state.servicesStatus];return key?bind('profile.availability.'+key):null;
 }
 if(role==='profile-review-count'){const stats=prop(e,'artistReviewStats')??prop(e,'user')?.artistReviewStats;const parameter=source.match(/^\((\d+) reviews?\)$/);const count=stats?.totalReviews??prop(e,'totalReviews')??(parameter?Number(parameter[1]):undefined);return typeof count==='number'?bind('profile.reviews.count',undefined,{count}):null}
 if(role==='profile-clock'){const raw=hostProps(e)?.children;if(!Array.isArray(raw)||raw.length!==3||index!==1)return null;return bind('profile.clock.label','Local time ');}
 if(role==='announcement-updated'){const m=source.match(/^Last updated:? (.+)$/);if(!m)return null;const date=dateMessage(m[1]);return date?.values?.year?bind('profile.announcement.updatedDate',source,date.values):bind('profile.announcement.updated',source,{date:m[1]})}
 if(role==='bundle-metadata'){
  if(e.closest('.topRightDiscountBadge,.inlineDiscountBadge')){const value=prop(e,'discount')?.percentage??prop(e,'percentage'),m=source.match(/^(\d+(?:\.\d+)?)% off$/);const percent=typeof value==='number'?value:m?.[1];return percent!==undefined?bind('shop.bundle.discount',undefined,{percent}):null}
  const raw=hostProps(e)?.children;if(Array.isArray(raw)&&typeof raw[0]==='number'&&raw[1]===' items'&&[...e.childNodes].filter(n=>n.nodeType!==Node.COMMENT_NODE&&!(n instanceof Element&&n.hasAttribute('data-nya-i18n'))).indexOf(e.childNodes[index])===1)return {...bind('shop.bundle.itemUnit',' items',{count:raw[0]}),bilingualId:'shop.bundle.count'};return null;
 }
 if(role==='saved-list-metadata'){
  const m=/^(Public|Private)\s*•\s*Last updated ([A-Za-z]{3} \d{1,2}(?: \d{4})?)$/.exec(source.trim());
  if(!m)return null;
  const decoded=dateMessage(m[2].replace(/ (\d{4})$/,', $1'));
  return bind(m[1]==='Public'?'savedList.updatedPublic':'savedList.updatedPrivate',source,decoded?.values??{date:m[2]});
 }
 if(role==='showcase-publication'&&e instanceof HTMLOptionElement){
  if(e.value==='true')return bind('showcase.publication.draft','Draft');
  if(e.value!=='false')return null;
  // VGen uses the same value for a new action and an existing record's status.
  return source.trim()==='Published'?bind('showcase.publication.published','Published'):bind('showcase.publication.publish','Publish');
 }
 if(role==='showcase-saved'){
  const parts=/^Saved (.+) at (.+)$/.exec(source.trim());if(!parts)return null;
  const date=commissionCardDateMessage(parts[1]),clock=nativeClockMessage(parts[2]);
  return date?.messageId==='date.calendarYear'&&clock?bind('showcase.publication.saved',source,{...date.values,...clock.values}):null;
 }
 if(role==='modal-heading'||role==='modal-primary'){
  const dialog=e.closest('.ReactModal__Content,[role=dialog]');if(!dialog)return null;
  for(const [family,root]of [['profile','EditProfileModal'],['showcase','ShowcaseModal'],['service','ServiceModal'],['workflow','WorkflowModal'],['form','FormModal'],['policy','PolicyModal'],['product','ProductModal']])if(dialog.querySelector('[class*="'+root+'__Container"]'))return role==='modal-heading'?bind(family+'.editor.heading',({profile:['Edit profile','Edit Profile'],showcase:['New Showcase','Edit Showcase','Showcase details'],service:['New Service','Edit Service','Service settings'],workflow:['New workflow','Edit workflow'],form:['New Form','Edit Form'],policy:['New Policy','Edit Policy'],product:['New Product','Edit Product']}as Record<string,string[]>)[family]):bind(family==='profile'?'actions.done':'actions.publish',family==='profile'?['Done','Save']:['Publish','Save and publish']);return null;
 }
 return null;
}
