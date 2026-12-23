import type {MessageDescriptor,MessageValues} from './resources';
import type {NoticePlain,NoticeSlots} from './notification-renderer-slots';

export const contractActivities=new Set([123,126,127,129,130,131,133,135,137,139,152,155,156,163,164,165]);
type Kind='text'|'link'|'bold'|'span';
type Rule={kind:Kind,key?:string,values?:MessageValues,exact?:unknown};
const sharedKeys:Record<string,string>={seller:'shop.by',deletedProduct:'shop.deletedProduct',deletedCharacter:'character.deleted',deletedCharacterPos:'character.deletedPossessive'};
const fixed=(key:string,kind:Kind='text',values?:MessageValues):Rule=>({kind,key:sharedKeys[key]??'slot.'+key,values});
const param=(exact:unknown,kind:Kind='text'):Rule=>({kind,exact});
const user=(entity:any)=>param(entity?.displayName,'link');
function char(model:any,concept:any=null,poss=false):Rule{
 const name=model?.displayName,sub=concept?.displayName;
 if(!model)return fixed(poss?'deletedCharacterPos':'deletedCharacter','bold');
 if(typeof name!=='string')return param(undefined,'link');
 const full=name+(sub?': '+sub:'');
 return poss?fixed('characterPos','link',{name:full}):param(full,'link');
}
function match(s:NoticeSlots,rules:Rule[],plain:NoticePlain):MessageDescriptor|null{
 if(rules.length!==s.parts.length)return null;
 let picked:MessageDescriptor|null=null;
 for(let i=0;i<rules.length;i++){const r=rules[i],p=s.parts[i],n=p.node;
  if(r.kind==='text'?n.nodeType!==Node.TEXT_NODE:r.kind==='link'?!(n instanceof HTMLAnchorElement):!(n instanceof HTMLElement&&n.matches(r.kind==='bold'?'span.bolded':'span')))return null;
  if(!r.key){if(typeof r.exact!=='string'||p.text!==r.exact)return null;continue;}
  // Validate every fixed slot, not just the one currently being rewritten.
  const d=plain(r.key,p.text,r.values);if(!d)return null;if(i===s.at)picked=d;
 }
 if(s.nested&&s.target.parentNode!==s.parts[s.at].node)return null;
 return picked;
}
export function contractFamily(model:any,s:NoticeSlots,plain:NoticePlain):MessageDescriptor|null{
 const id=model.activityCode,c=model.character,cc=model.characterConcept,rc=model.relatedCharacterData??{},u=model.users?.[0],pr=model.product;
 const compiled=(...rules:Rule[])=>match(s,rules,plain);
 if(s.scope==='subtitle'){
  if(id===137&&typeof u?.displayName==='string')return compiled(fixed('seller','text',{actor:u.displayName}));
  if(id===123&&!model.service)return compiled(fixed('deletedService'));
  return null; // artwork names, bundle names, etc. stay as authored
 }
 if(s.scope!=='title')return null;
 switch(id){
 case 123:{
  const service=model.service,meta=model.relatedServiceData;
  if(!meta||typeof meta.statusUponCompletion!=='string'||service&&typeof service.serviceName!=='string')return null;
  const suffix=service?'':'Deleted',args:MessageValues={status:meta.statusUponCompletion};if(service)args.name=service.serviceName;
  // Only ever accept one of the renderer's three complete sentences with its
  // corresponding service/status. The enum's serialized spelling is not assumed.
  for(const stem of ['allSlots','availabilityEnd','availabilityStart']){
   const d=compiled(fixed(stem+suffix,'text',args));if(d)return d;
  }return null;
 }
 case 126:return compiled(user(u),fixed('submittedFanwork'),char(c,cc,true),fixed('galleryPublish'));
 case 127:return rc.isCurator?compiled(user(u),fixed(rc.isFanworkSubmission?'publishedFanwork':'addedPiece'),char(c,cc,true),fixed('gallery')):compiled(fixed('fanworkFeatured'),char(c,cc,true),fixed('gallery'));
 case 129:return compiled(fixed('addMore'),char(c,null,true),fixed('addProfile'));
 case 133:return compiled(fixed('creditedPiece'),char(c,cc,true),fixed('gallery'));
 case 135:{
  const n=rc.characterDisplayName;if(typeof n!=='string')return null;
  return compiled(fixed('deletedProfileUser','bold',{name:n}),fixed('deletedBy'),user(u));
 }
 case 130:{
  const change=model.users?.find((x:any)=>x.userID===rc.modifiedByUserID),who=model.users?.find((x:any)=>x.userID===rc.userID);
  if(!rc.userID||!rc.modifiedByUserID||!who||!change)return null;
  for(const [k,a] of [['madeOwner',change],['nowOwner',who],['creditCreator',change],['nowCreator',who]] as const){
   const d=compiled(user(a),fixed(k),char(c));if(d)return d;
  }
  if(typeof rc.permissionGroup!=='string')return null;
  const end=[fixed('asCurator','text',{group:rc.permissionGroup}),char(c,null,true),fixed('characterProfile')];
  return compiled(user(change),fixed('added'),fixed('you'),...end)??compiled(user(change),fixed('added'),user(who),...end);
 }
 case 131:{
  const who=model.users?.find((x:any)=>x.userID===rc.userID);if(!rc.userID||!who)return null;
  const ends=[[fixed('noOwner'),char(c)],[fixed('noCreator'),char(c)]];
  if(typeof rc.permissionGroup==='string')ends.push([fixed('noCurator','text',{group:rc.permissionGroup}),char(c,null,true),fixed('characterProfile')]);
  for(const end of ends){const d=compiled(fixed('youAre'),...end)??compiled(user(who),fixed('is'),...end);if(d)return d;}return null;
 }
 case 137:{
  const n=model.order?.products?.length;if(!Number.isInteger(n)||n<0)return null;
  const subject=n===1?(pr?param(pr.productName,'link'):fixed('deletedProduct','bold')):fixed('items','link',{count:n});
  return compiled(subject,fixed(n===1?'isSpace':'areSpace'),fixed('download'));
 }
 case 139:{
  const meta=model.relatedOrderData,s0=s.parts[0]?.text;
  if(typeof meta?.isInitialReminder!=='boolean'||!s0)return null;
  const days=/^(\d+) days left to leave a review for$/.exec(s0)?.[1];if(!days)return null;
  return compiled(fixed('daysToReview','text',{days}),param(' '),pr?param(pr.productName,'link'):fixed('deletedProduct','link'));
 }
 case 152:return compiled(model.bundle?param(model.bundle.bundleName,'bold'):fixed('deletedBundle','bold'),fixed('inactiveBundle'));
 case 155:{const days=model.relatedQuestData?.daysUntilMaintenancePeriodEnd;return Number.isInteger(days)?compiled(fixed('keepBadge','text',{days}),fixed('starSeller','bold'),param(' '),fixed('badgeStatus')):null;}
 case 156:return compiled(pr?param(pr.productName,'bold'):fixed('deletedProduct','bold'),fixed('available'));
 case 163:{
  const entity=model.users?.find((x:any)=>x.userID===model.relatedUserIDs?.[0]);
  return compiled(entity?user(entity):fixed('deletedUser','link'),fixed('requestRelation'),model.requesterCharacter?char(model.requesterCharacter):fixed('theirCharacter'),fixed('and'),c?char(c):fixed('yourCharacter'),fixed('approveDeny'));
 }
 case 164:{
  const entity=model.users?.find((x:any)=>x.userID!==model.userID);
  const st=model.relatedRelationRequestData?.status,key=st==='ACCEPTED'?'approved':st==='DENIED'?'denied':st==='DELETED'?'deleted':null;
  return key?compiled(model.requesterCharacter?char(model.requesterCharacter,null,true):fixed('theirCharacterPos'),fixed('relationWith'),c?char(c):fixed('yourCharacter'),fixed('hasBeen'),fixed(key),fixed('by'),entity?user(entity):fixed('deletedUser','link')):null;
 }
 case 165:{
  const n=model.batchedNotifications?.length??0;if(!Number.isInteger(n)||n<0)return null;
  return compiled(param(u?.displayName,'span'),n?fixed('othersFollow','text',{count:n}):fixed('follow'),param(c?.displayName,'link'));
 }
 default:return null;
 }
}
