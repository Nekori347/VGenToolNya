import {familyMessage} from './notification-families';
import {notificationOf} from '../notification-activity';
import {hostProps,notificationSlot} from './react-source';
import {foreignTranslation} from './isolation';
import type {MessageDescriptor} from './resources';
const d=(messageId:string,values:MessageDescriptor['values']={},expected?:string):MessageDescriptor=>({messageId,values,expected});
const months=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
/** Read the native h:mma result without changing its selected timezone. */
export function nativeClockMessage(source:string):MessageDescriptor|null{
 const clock=/^(1[0-2]|[1-9]):([0-5]\d)(am|pm)$/.exec(source.trim());
 return clock?d('date.clock',{hour:String(Number(clock[1])%12+(clock[3]==='pm'?12:0)).padStart(2,'0'),minute:clock[2]},source):null;
}
/** CommissionModal's fixed Submitted template, using its rendered local date/time. */
export function commissionSubmittedMessage(source:string):MessageDescriptor|null{
 const parts=/^Submitted (.+) at ((?:1[0-2]|[1-9]):[0-5]\d(?:am|pm))$/.exec(source.trim());
 if(!parts)return null;
 const date=commissionCardDateMessage(parts[1]),clock=nativeClockMessage(parts[2]);
 return date?.messageId==='date.calendarYear'&&clock?d('commission.submitted',{...date.values,...clock.values},source):null;
}
/** CommissionCardDateDisplay (2a4s7v8-boei8): decode its already formatted
 * UTC/month-precision start and timezone-adjusted due date, without recomputing them. */
export function commissionCardDateMessage(source:string):MessageDescriptor|null{
 const range=/^([A-Z][a-z]{2}) (\d{4}) - ([A-Z][a-z]{2}) (\d{1,2}), (\d{4})$/.exec(source.trim());
 if(range&&months.includes(range[1])&&months.includes(range[3]))return d('commission.card.dateRange',{startMonth:months.indexOf(range[1])+1,startYear:range[2],endMonth:months.indexOf(range[3])+1,endDay:range[4],endYear:range[5]},source);
 const month=/^([A-Z][a-z]{2}) (\d{4})$/.exec(source.trim());
 if(month&&months.includes(month[1]))return d('commission.card.monthYear',{month:months.indexOf(month[1])+1,year:month[2]},source);
 if(/^[A-Z][a-z]{2} \d{1,2}, \d{4}$/.test(source.trim()))return dateMessage(source);
 return null;
}
/** Decoder for the native date formatter's public output, not a UI-caption dictionary. */
export function dateMessage(source:string):MessageDescriptor|null{
 const s=source.trim();if(s==='Just now'||s==='a few seconds ago')return d('date.justNow');if(s==='Yesterday')return d('date.yesterday');
 const weekday=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'].indexOf(s);if(weekday>=0)return d('date.weekday.'+weekday);
 const calendar=s.match(/^([A-Z][a-z]{2}) (\d{1,2})(?:, (\d{4}))?$/);if(calendar&&months.includes(calendar[1]))return d(calendar[3]?'date.calendarYear':'date.calendar',{month:months.indexOf(calendar[1])+1,day:calendar[2],year:calendar[3]||''});
 const relative=s.match(/^(a|an|\d+) (sec|min|hr|second|minute|hour|day|week|month|year)s? ago$/);if(relative){const unit=({sec:'second',min:'minute',hr:'hour'}as Record<string,string>)[relative[2]]||relative[2];return d('date.relative.'+unit,{count:/^a/.test(relative[1])?1:relative[1]})}return null;
}
/** Activity/state selects the message. Source-shaped JSX guards keep actor and title parameters out of UI slots. */
export function notificationMessage(e:Element,index:number,source:string):MessageDescriptor|null{
 const card=e.closest('[class*="Notification__Container"]');if(!card)return null;const model=notificationOf(card);if(!model)return null;
 const activity=model.activityCode;if(e.closest('.notificationDate'))return dateMessage(source);
 const family=familyMessage(model,e,index);if(family)return family;
 // Native inline subtitles are [" • ", body]. The separator is not a second
 // copy of the message, and must remain intact in every language mode.
 if(e.closest('.inlineSubtitle')&&(!source.trim()||source.trim()==='•'))return null;


 // Native character notification JSX keeps actor/character anchors as parameters.
 if([132,134].includes(activity)){
  const title=e.closest('.notificationTitle'),root=title?.querySelector(':scope >span:not(.inlineSubtitle):not([data-nya-i18n])'),raw=root&&hostProps(root)?.children,node=e.childNodes[index];if(!root||!Array.isArray(raw)||node?.nodeType!==Node.TEXT_NODE)return null;
  const nodes=[...root.childNodes].filter(n=>n.nodeType!==Node.COMMENT_NODE&&!(n instanceof Element&&n.matches('[data-nya-i18n],'+foreignTranslation))),position=nodes.indexOf(node),verified=!!model.showcase?.isFromVerifiedCommission,kind=verified?'commission':'work',related=model.relatedCharacterData;
  if(activity===132){
   const tagged=!!related?.wasShowcaseAlreadyTagged,characterPosition=tagged?1:2,prefixPosition=tagged?0:1;
   if(raw.length!==(tagged?3:4))return null;
   if(root.contains(e)&&e.parentElement===root&&nodes.indexOf(e)===characterPosition){
    if(model.character==null&&e.matches('span.bolded')&&hostProps(e)?.children==='[Deleted Character]’s')return d('notification.character.deletedPossessive',{},'[Deleted Character]’s');
    const name=model.character?.displayName,concept=model.characterConcept?.displayName;if(typeof name!=='string')return null;const display=name+(concept?`: ${concept}`:'');return d('notification.character.possessive',{name:display},display+'’s');
   }
   if(node.parentElement!==root)return null;
   if(position===prefixPosition)return d('notification.featured.'+(tagged?'self.':'tagged.')+kind,{},tagged?`Your ${kind} is now featured in `:` tagged and featured your ${kind} in `);
   return position===raw.length-1?d('notification.character.gallery',{},' gallery'):null;
  }
  if(raw.length!==4)return null;
  if(model.character==null&&e.parentElement===root&&nodes.indexOf(e)===2&&e.matches('span.bolded')&&hostProps(e)?.children==='[Deleted Character]')return d('notification.character.deleted',{},'[Deleted Character]');
  if(node.parentElement!==root)return null;
  if(position===1)return d('notification.character.tagged',{},' tagged ');
  if(position!==3)return null;
  const curator=!!related?.isCurator,triggered=!!(related?.isTriggeredByArtist||related?.isTriggeredByClient);
  if(curator&&!triggered)return d(verified?'notification.tagged.verifiedShowcase':'notification.tagged.showcase',{},` in a ${verified?'verified':''} showcase`);
  return d('notification.tagged.'+(curator?'their.':'your.')+kind,{},` in ${curator?'their':'your'} ${kind}`);
 }
 // Native renderer 2nn3anl-62aq6: review received/period ended/shop sale.
 // Keep actor links, guest-name text and the formatter's currency text untouched.
 if([36,47,48,110,138,140].includes(activity)){
  const actor=model.users?.[0]?.displayName??model.commissions?.[0]?.clientName,project=model.commissions?.[0]?.projectName;
  if(e.closest('.inlineSubtitle'))return activity===48?d('notification.review.read',{},'Read their review'):null;
  if(e.closest('.notificationSubtitle')){
   if(activity===140)return model.product==null&&e.matches('.notificationSubtitle')&&hostProps(e)?.children==='[Deleted Product]'?d('notification.shop.deletedProduct',{},'[Deleted Product]'):null;
   if(activity===110)return null; // Boosted project titles are user content.
   if(activity===138)return typeof model.relatedOrderID==='string'?d('notification.orderNumber',{id:model.relatedOrderID},`Order #${model.relatedOrderID}`):null;
   if(typeof actor!=='string'||typeof project!=='string')return null;
   const client=[47,48].includes(activity)&&model.relatedCommissionData?.isClient===true;
   return d(client?'notification.subtitle.artistProject':'notification.subtitle.clientProject',{actor,project},client?`${project} from ${actor}`:`${actor}'s ${project}`);
  }
  const root=e.closest('.notificationTitle')?.querySelector(':scope >span:not(.inlineSubtitle):not([data-nya-i18n])'),node=e.childNodes[index];
  if(!root||node?.nodeType!==Node.TEXT_NODE||node.parentElement!==root)return null;
  const raw=hostProps(root)?.children,nodes=[...root.childNodes].filter(n=>n.nodeType!==Node.COMMENT_NODE&&!(n instanceof Element&&n.matches('[data-nya-i18n],'+foreignTranslation))),position=nodes.indexOf(node);
  if(activity===48)return typeof actor==='string'&&typeof raw==='string'?d('notification.review.periodEnded',{actor},`Review period for your commission with ${actor} has ended`):null;
  if(activity===47){
   if(typeof raw!=='string')return null;
   const client=model.relatedCommissionData?.isClient===true;
   const count=(client?/^(\d+) days left to leave a review for /:/^Review period will end in (\d+) days$/).exec(raw)?.[1];
   return count&&(!client||typeof actor==='string')?d(client?'notification.review.leaveWithin':'notification.review.periodRemaining',{count,...(client?{actor}:{})},client?`${count} days left to leave a review for ${actor}`:`Review period will end in ${count} days`):null;
  }
  if(!Array.isArray(raw))return null;
  if(activity===140){
   if(raw.length!==2||position!==1)return null;
   if(model.product==null)return raw[1]===' left a Review for [Deleted Product]!'?d('notification.review.deletedProduct',{},raw[1]):null;
   const product=model.product.productName;return typeof product==='string'?d('notification.review.productReceived',{product},` left a Review for ${product}!`):null;
  }
  if(activity===110){const m=raw.length===2&&typeof raw[1]==='string'?/^ sent you a (.*?) boost!$/.exec(raw[1]):null;return position===1&&m?m[1]?d('notification.boost.received',{amount:m[1]},raw[1]):d('notification.boost.receivedPending',{},raw[1]):null}
  if(activity===36)return raw.length===2&&raw[1]===' left a Review for you!'&&position===1?d('notification.review.received',{},raw[1]):null;
  const count=model.order?.products?.length;
  if(raw.length!==5||raw[1]!==' bought '||raw[3]!==' from your shop for a total of '||!Number.isInteger(count)||raw[2]!==`${count} item${count===1?'':'s'}`)return null;
  return position===1?d('notification.sale.bought',{},raw[1]):position===2?d('notification.sale.items',{count},raw[2]):position===3?d('notification.sale.total',{},raw[3]):null;
 }
 if(activity===77){
  const title=e.closest('.notificationTitle');if(!title)return null;
  const inline=e.closest('.inlineSubtitle');
  if(inline)return source.trim()==='Moving forward, and only if they request one, your client will be entitled to a full refund. Ask them for an extension if you need it.'?d('feedback.deliveryPassedHelp',{},source):null;
  return e.parentElement===title&&hostProps(e)?.children==='Guaranteed Delivery has passed'&&source.trim()==='Guaranteed Delivery has passed'?d('feedback.deliveryPassed',{},source):null;
 }
 if(activity===79||activity===151){
  if(!e.closest('.notificationTitle'))return null;
  if(e.closest('.inlineSubtitle')){
   const when=activity===79?'this':'tomorrow';
   return source.trim()===`After ${when}, and only if they request one, your client will be entitled to a full refund.`?d(activity===79?'notification.deadline.tonightHelp':'notification.deadline.tomorrowHelp',{},source):null;
  }
  if(activity===79)return source.trim()==='Your final delivery is due by midnight tonight'?d('notification.deadline.tonight',{},source):null;
  const date=/^1 day until Guaranteed Delivery \(([A-Z][a-z]{2}) (\d{1,2})\)$/.exec(source.trim());
  return date&&months.includes(date[1])?d('notification.deadline.tomorrow',{month:months.indexOf(date[1])+1,day:date[2]},source):null;
 }
 if(activity===78){
  if(e.closest('.notificationTitle')){
   if(e.closest('a'))return commissionCardDateMessage(source);
   return source.trim()==='Guaranteed Delivery date was updated to'?d('feedback.deliveryDateUpdated',{},source):null;
  }
  if(e.closest('.notificationSubtitle')){const project=model.commissions?.[0]?.projectName,actor=model.users?.[0]?.displayName??model.commissions?.[0]?.clientName;return typeof project==='string'&&typeof actor==='string'&&source===actor+"'s "+project?d('notification.subtitle.clientProject',{actor,project},source):null;}
  return null;
 }
 if(![1,29,30,76,82,91,107].includes(activity))return null;
 const node=e.childNodes[index],entity=e.closest('a,.bolded'),titleScope=e.closest('.notificationTitle');if(node?.nodeType!==Node.TEXT_NODE||entity&&titleScope?.contains(entity))return null;
 if(e.closest('.inlineSubtitle')){return activity===1?d('notification.wip.help'):activity===30?d(model.relatedCommissionData?.isClient?'notification.confirm.helpClient':'notification.confirm.helpArtist'):activity===82?d('notification.deadline.help'):null}
 const project=model.commissions?.[0]?.projectName,actor=model.users?.[0]?.displayName??model.commissions?.[0]?.clientName;
 if(e.closest('.notificationSubtitle')){
  if([30,82].includes(activity)&&typeof project==='string'&&typeof actor==='string'){
   const client=activity===30&&model.relatedCommissionData?.isClient===true,expected=client?project+' from '+actor:actor+"'s "+project;
   return source===expected?d(client?'notification.subtitle.artistProject':'notification.subtitle.clientProject',{project,actor},expected):null;
  }return null;
 }
 const root=e.closest('.notificationTitle')?.querySelector(':scope > span:not(.inlineSubtitle):not([data-nya-i18n])');if(!root)return null;
 if(activity===82){const date=source.match(/^7 days until Guaranteed Delivery \(([A-Z][a-z]{2}) (\d{1,2})\)$/);return date&&months.includes(date[1])?d('notification.deadline.title',{month:months.indexOf(date[1])+1,day:date[2]}):null}
 if(activity===1){const raw=hostProps(root)?.children;if(!Array.isArray(raw)||raw.length!==4)return null;const pos=[...root.childNodes].filter(n=>!(n instanceof Element&&n.matches('[data-nya-i18n],'+foreignTranslation))).indexOf(node);return pos===1?d('notification.wip.title',{},' just marked your commission as WIP'):pos===3?d('notification.wip.help',{}," they'll be in touch soon!"):null}
 const slot=notificationSlot(node as Text,activity,foreignTranslation);if(!slot||'unknown' in slot||slot.kind!=='ui')return null;
 const {position,total}=slot,raw=slot.original;
 let result:MessageDescriptor;
 if(activity===76||activity===107){if(total===4&&position===1)result=d('notification.join');else{const kind=activity===76?'like':'follow',count=model.batchedNotifications?.length||0;result=d('notification.'+kind+(count>1?'.group':'.single'),{count})}}
 else if(activity===30){const instant=model.commissions?.[0]?.requestProcess==='INSTANT_ORDER',client=model.relatedCommissionData?.isClient===true;if(instant&&position===0)result=d('notification.confirm.instant');else if(client)result=d(position===(instant?1:0)?'notification.confirm.clientPrefix':'notification.confirm.clientSuffix');else result=d('notification.confirm.artist')}
 else if(activity===29){if(!raw.trim())return null;if(position===total-1)result=d('notification.request.accept');else if(total===5&&position===1)result=d('notification.join');else{const custom=model.relatedCommissionData?.isCustomInquiry;if(typeof custom!=='boolean'||!custom&&typeof project!=='string')return null;const count=model.batchedNotifications?.length||0;result=d('notification.request.'+(custom?'custom':'project')+(count>1?'Group':''),{project:project||'',count})}}
 else if(activity===91){const update=model.followerUpdate;if(!update)return null;const count=(update.batchedFollowerUpdates?.length||0)+1;if(position===1){const entry=update.services?.[0],service=entry?.serviceName;if(count<3&&entry==null){
    const fixed=count===2?' just opened commissions for [Deleted Service] + 1 other service! ':' just opened commissions for [Deleted Service] ';
    if(raw!==fixed)return null;result=d(count===2?'notification.service.deletedTwo':'notification.service.deletedOne',{},fixed);
   }else{if(count<3&&typeof service!=='string')return null;result=d('notification.service.'+(count>2?'many':count===2?'two':'one'),{service:service||'',count})}}else if(position===4)result=d(count>1?'notification.service.ctaMany':'notification.service.ctaOne');else return null}
 else return null;
 result.sourceOriginal=raw;return result;
}
