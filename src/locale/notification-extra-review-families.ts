import type {MessageDescriptor,MessageValues} from './resources';
import type {NoticePart,NoticePlain,NoticeSlots} from './notification-renderer-slots';
import {hostProps} from './react-source';
import {foreignTranslation} from './isolation';

type SlotSpec={kind:'text'|'link'|'bold'|'span';text?:string;children?:readonly (string|number)[];key?:string;reuse?:boolean;values?:MessageValues;checked?:boolean};
const text=(text:string,key?:string,values?:MessageValues):SlotSpec=>({kind:'text',text,key,values});
const link=(text?:string,key?:string,values?:MessageValues):SlotSpec=>({kind:'link',text,key,values});
const bold=(text?:string,key?:string,values?:MessageValues):SlotSpec=>({kind:'bold',text,key,values});
const span=(text?:string,key?:string,values?:MessageValues):SlotSpec=>({kind:'span',text,key,values});
const array=(kind:SlotSpec['kind'],children:readonly (string|number)[]):SlotSpec=>({kind,children});
const reused=(v:SlotSpec):SlotSpec=>({...v,reuse:true});
const checked=(v:SlotSpec):SlotSpec=>({...v,checked:true});
const content=(v:unknown):v is string=>typeof v==='string'&&v.length>0;
const whole=(v:unknown):v is number=>Number.isSafeInteger(v);
const missingService='[Deleted Service]',missingProduct='[Deleted Product]';

function samePart(part:NoticePart,spec:SlotSpec){
 if(spec.kind==='text'&&part.node.nodeType!==Node.TEXT_NODE)return false;
 if(spec.kind!=='text'){
  if(!(part.node instanceof Element)||!part.node.matches(spec.kind==='link'?'a':spec.kind==='bold'?'span.bolded':'span:not(.bolded)'))return false;
 }
 if(spec.children){const c=part.raw?.props?.children;return Array.isArray(c)&&c.length===spec.children.length&&spec.children.every((v,i)=>v===c[i]);}
 return part.text===spec.text;
}
function checkParts(s:NoticeSlots,specs:readonly SlotSpec[]){return s.parts.length===specs.length&&specs.every((v,i)=>samePart(s.parts[i],v));}
function renderPart(s:NoticeSlots,spec:SlotSpec,plain:NoticePlain):MessageDescriptor|null{
 if(!spec.key||!content(spec.text))return null;
 const part=s.parts[s.at];if(s.nested&&s.target.parentElement!==part.node||!s.nested&&s.target!==part.node)return null;
 const key=spec.reuse?spec.key:'extra.'+spec.key;
 return spec.checked?{messageId:'notification.'+key,values:spec.values,expected:spec.text}:plain(key,spec.text,spec.values);
}
function render(s:NoticeSlots,specs:readonly SlotSpec[],plain:NoticePlain){return checkParts(s,specs)?renderPart(s,specs[s.at],plain):null;}
/** Only accept an exact React array with the exact internal target; no UI-text lookup in user fields. */
function renderChild(s:NoticeSlots,childSpecs:readonly SlotSpec[],plain:NoticePlain):MessageDescriptor|null{
 const el=s.parts[s.at].node;if(!s.nested||!(el instanceof Element)||s.target.parentElement!==el)return null;
 const raw=hostProps(el)?.children;if(!Array.isArray(raw)||raw.length!==childSpecs.length)return null;
 const nodes=Array.from(el.childNodes).filter(n=>n.nodeType!==Node.COMMENT_NODE&&!(n instanceof Element&&n.matches('[data-nya-i18n],'+foreignTranslation)));
 const i=nodes.indexOf(s.target);
 if(i<0||nodes.length!==raw.length||nodes.some((n,j)=>n.nodeType!==Node.TEXT_NODE||String(raw[j])!==childSpecs[j].text))return null;
 const spec=childSpecs[i];return spec.key?plain((spec.reuse?'':'extra.')+spec.key,spec.text,spec.values):null;
}
function projectSubtitle(model:any,s:NoticeSlots,plain:NoticePlain,isArtist:boolean){
 const actor=model.users?.[0]?.displayName??(isArtist?undefined:model.commissions?.[0]?.clientName),project=model.commissions?.[0]?.projectName;
 if(!content(actor)||!content(project))return null;
 const native=isArtist?project+' from '+actor:actor+"'s "+project;
 return render(s,[checked(reused(text(native,'subtitle.'+(isArtist?'artistProject':'clientProject'),{actor,project})))],plain);
}
function funding33(model:any,s:NoticeSlots,plain:NoticePlain){
 const data=model.relatedCommissionData,index=data?.milestoneIndex,actor=model.users?.[0]?.displayName,name=data?.milestoneName;
 if(!data||typeof data.isClient!=='boolean'||!whole(index)||index<1||name!=null&&typeof name!=='string')return null;
 const named=content(name),milestone=named?name:'Milestone '+index,values=named?{milestone:name}:{index:String(index)},tail=named?'Named':'Number';
 const subject=content(actor)?link(actor):content(model.commissions?.[0]?.clientName)?text(model.commissions[0].clientName):null;
 if(!subject||data.isClient&&!content(actor))return null;
 if(s.scope==='subtitle')return projectSubtitle(model,s,plain,data.isClient);
 if(s.scope==='inline')return index===1?render(s,[text(' • '),data.isClient?reused(text("You'll be notified when they mark it as WIP",'confirm.helpClient')):text('Be sure to mark as WIP when you start and request the next payment when ready','funding.startHelp')],plain):null;
 if(data.isClient){
  const lead=[text('Your '+milestone+' with ','funding.your'+tail,values),subject];
  if(index===1)return render(s,[...lead,text(' is confirmed and in queue','funding.queued')],plain);
  const pct=data.paymentPercentage;if(typeof pct!=='number'||!Number.isFinite(pct)||pct<0||pct>100)return null;
  return render(s,[...lead,text(' has been unlocked ','funding.unlocked'),text(' –'),text(' '),text(' it is now '+pct+'% paid!','funding.clientPaid',{pct:String(pct)})],plain);
 }
 if(index===1)return render(s,[subject,text(' has confirmed their commission by funding '+milestone+'!','funding.confirmed'+tail,values)],plain);
 const pct=data.paymentPercentage;if(typeof pct!=='number'||!Number.isFinite(pct)||pct<0||pct>100)return null;
 const parts=[text(' has funded '+milestone,'funding.funded'+tail,values),text(' –'),text(' '),text('their commission is now '+pct+'% paid!','funding.artistPaid',{pct:String(pct)})];
 return checkParts(s,[subject,array('span',parts.map(p=>p.text!))])&&s.at===1?renderChild(s,parts,plain):null;
}
function waitlist49(model:any,s:NoticeSlots,plain:NoticePlain){
 if(s.scope!=='title')return null;
 const commissions=model.commissions,users=model.users,batch=model.batchedNotifications;
 if(!Array.isArray(commissions)||!commissions[0]||!Array.isArray(users)||batch!=null&&!Array.isArray(batch))return null;
 const actor=(i:number)=>{const row=commissions[i];if(!row)return null;const user=row.clientUserID?users.find(x=>x?.userID===row.clientUserID):null;return content(user?.displayName)?link(user.displayName):content(row.clientName)?text(row.clientName):null;};
 const first=actor(0),second=actor(1),count=batch?.length??0;
 const custom=model.relatedCommissionData?.isCustomInquiry===true,project=commissions[0].projectName;
 if(!first||(!custom&&!content(project))||count===1&&!second)return null;
 const native=custom?'custom inquiry':'Request for '+project,group=count>1;
 const head=group?' and '+count+' others submitted a Waitlist ':' submitted a Waitlist ';
 const values:MessageValues={...(group?{count:String(count)}:{}),...(!custom?{project}:{})};
 const frame=text(head+native+' ','waitlist.'+(custom?'custom':'project')+(group?'Group':''),values);
 const cta=checked(text(group?'– check your Waitlist!':' – check your Waitlist!','waitlist.check'));
 return render(s,group?[first,frame,text(' '),cta]:count===1?[first,checked(reused(text(' and ','join'))),second!,frame,cta]:[first,frame,cta],plain);
}
function waitlist108(model:any,s:NoticeSlots,plain:NoticePlain){
 if(s.scope!=='title')return null;
 const user=model.users?.[0]?.displayName,update=model.followerUpdate;
 if(!content(user)||!update||update.batchedFollowerUpdates!=null&&!Array.isArray(update.batchedFollowerUpdates))return null;
 const count=(update.batchedFollowerUpdates?.length??0)+1,service=update.services?.[0],name=service?service.serviceName:missingService;
 if(count<=2&&!content(name))return null;
 const caption=count>2?text(' just opened their waitlist for '+count+' services!','waitlist.serviceMany',{count:String(count)}):
  !service?text(' just opened their waitlist for '+missingService+(count===2?' + 1 other service':'')+'!','waitlist.'+(count===2?'serviceDeletedTwo':'serviceDeleted')):
   text(' just opened their waitlist for '+name+(count===2?' + 1 other service':'')+'!','waitlist.'+(count===2?'serviceTwo':'serviceOne'),{service:name});
 return render(s,[link(user),caption],plain);
}
function plan120(model:any,s:NoticeSlots,plain:NoticePlain){
 const actor=model.users?.[0]?.displayName,steps=model.relatedCommissionData?.milestoneChangeDetails;
 if(!content(actor)||!Array.isArray(steps)||steps.some(v=>!v||typeof v.operation!=='string'||v.name!=null&&typeof v.name!=='string'))return null;
 if(s.scope==='subtitle')return projectSubtitle(model,s,plain,true);
 if(s.scope==='inline'){
  if(steps.some(v=>!['ADD','UPDATE','REMOVE','NO_CHANGE'].includes(v.operation)))return null;
  const auto=steps.every(v=>v.operation==='NO_CHANGE'||v.operation==='REMOVE'),src=s.parts[1]?.text;
  const m=/^If you don’t respond in (\d+) hrs, it will be (auto-approved|auto-denied)\.$/.exec(src??'');
  if(!m||m[2]!== (auto?'auto-approved':'auto-denied'))return null;
  return render(s,[text(' • '),text(m[0],auto?'plan.autoApprove':'plan.autoDeny',{hours:m[1]})],plain);
 }
 const ops=steps.flatMap((v,i)=>['ADD','UPDATE','REMOVE'].includes(v.operation)?[{verb:v.operation.toLowerCase(),name:content(v.name)?v.name:null,index:String(i+1)}]:[]);
 const descriptor=(j:number)=>({['verb'+j]:{messageId:'notification.extra.plan.'+ops[j].verb},['name'+j]:ops[j].name??'', ['index'+j]:ops[j].index,['named'+j]:ops[j].name===null?'no':'yes'});
 const source=ops.map(v=>v.verb+' '+(v.name??'Milestone '+v.index));
 const action=ops.length===1||ops.length===2?checked(text(source.join(' and '),ops.length===1?'plan.one':'plan.two',{...descriptor(0),...(ops.length===2?descriptor(1):{})})):text('update your payment plan','plan.generic');
 return render(s,[text(actor),text(' has requested to ','plan.requested'),action],plain);
}
function challenge(model:any,s:NoticeSlots,plain:NoticePlain){
 const id=model.activityCode, c=model.relatedContestData;
 if(!c||!content(c.prompt)||typeof c.promptEmoji!=='string')return null;
 if(s.scope==='subtitle')return id===175?render(s,[text("Please update your submission & resubmit if you'd like",'challenge.resubmit')],plain):null;
 if(s.scope!=='title')return null;
 const [emoji,prompt]=[c.promptEmoji,c.prompt], token=bold(prompt),anchor=link();
 if(id===175)return render(s,[anchor,text("Your entry to this month's #VGenChallenge: "+emoji+' ','challenge.entry',{emoji}),token,text(' has been','challenge.hasBeen'),text(' '),bold('removed','challenge.removed')],plain);
 if(id===176)return render(s,[text("Please edit your submission for this month's #VGenChallenge: "+emoji+' ','challenge.edit',{emoji}),token,text(' or it might get removed in the next ','challenge.mayRemove'),bold('48 hours!','challenge.hours')],plain);
 const subPrompt=c.subPrompt;
 if(!content(subPrompt))return null;
 const stem=subPrompt+' #VGenChallenge: '+emoji;
 if(id===144||id===145){
  const prefix=[anchor,text('Voting for '+stem+' ','challenge.voting',{subPrompt,emoji}),token];
  return render(s,id===144?[...prefix,text(' has begun — get your ballots in!','challenge.votingStart')]:[...prefix,text(' has ended — ','challenge.votingEnd'),c.isVoter===true?text('thanks for voting!','challenge.voterThanks'):text('stay tuned for the winners!','challenge.winnersSoon')],plain);
 }
 const win=c.isWinner===true, mention=c.isHonorableMention===true, voted=c.isVoter===true;
 const end=win?text(' Be sure to check out the rest of the amazing winners too~','challenge.alsoWinners'):mention?text(' check out how you did~','challenge.yourResult'):voted?text(' did who you voted for win? 👀','challenge.yourVote'):text(' check them out!','challenge.seeWinners');
 return render(s,[anchor,win?text("CONGRATS!!! You've won ",'challenge.won'):text('Winners are in for ','challenge.winners'),text(stem),token,text(win?' !':' — '),end],plain);
}
function serviceActivity(model:any,s:NoticeSlots,plain:NoticePlain){
 if(s.scope!=='title')return null;
 const id=model.activityCode,service=model.service,name=service?service.serviceName:missingService,users=model.users,actor=users?.[0]?.displayName;
 if(!content(name)||!content(actor)||!Array.isArray(users))return null;
 const serviceName=bold(name,service?undefined:'service.deleted');
 if(id===149){
  const n=users.length-1, first=bold(actor), group=n?[text(' and '+n+' other'+(n===1?'':'s'),n===1?'ping.oneOther':'ping.others',{count:String(n)})]:[];
  const body=text(' joined the ping list for '+name+' – Open or Waitlist it now!',service?'ping.service':'ping.deletedService',service?{service:name}:undefined);
  return render(s,[first,...group,body],plain);
 }
 const slots=service?.availability?.slots;
 if(slots!=null&&typeof slots!=='object')return null;
 const few=slots?.length===1,n=slots?.totalRemaining,kind=slots==null?'Any':few?'One':'Many';
 if(kind==='Many'&&(!whole(n)||n<0))return null;
 if(id===147){
  const source=' just opened up for commissions – send a request to '+actor+' while you can'+(kind==='One'?" – there's only 1 slot left! 👀":kind==='Many'?" – there's only "+n+' slots 👀':'!');
  return render(s,[serviceName,text(source,'service.open'+kind,{actor,...(kind==='Many'?{count:String(n)}:{})})],plain);
 }
 const value=kind==='One'?" while slots last – there's only 1 slot left! 👀":kind==='Many'?" while slots last – there's only room for "+n+' 👀':' while you can!';
 return render(s,[text('Join the waitlist for ','service.joinWaitlist'),serviceName,span(value,'service.waitlist'+kind,kind==='Many'?{count:String(n)}:{})],plain);
}
function cart150(model:any,s:NoticeSlots,plain:NoticePlain){
 if(s.scope!=='title')return null;
 const count=model.relatedOrderData?.productCount??1,actor=model.users?.[0]?.displayName,product=model.product;
 if(!whole(count)||count<1||!content(actor)||count===1&&product&&!content(product.productName))return null;
 const goods=count>1?link(count+' items','shop.items',{count:String(count)}):product?link(product.productName):reused(bold(missingProduct,'shop.deletedProduct'));
 return render(s,[text('You left ','shop.cartStart'),goods,text(' from '+actor+'’s shop — don’t forget to checkout!','shop.cartEnd',{actor})],plain);
}
function licensing153(model:any,s:NoticeSlots,plain:NoticePlain){
 const d=model.relatedServiceData;
 if(s.scope!=='title'||!d)return null;
 const initial=d.isInitialReminder===true,days=d.daysLeft;
 if(initial)return render(s,[bold('Update request forms','licensing.initialAction'),text(' with new standardized licensing to ensure your services are filterable','licensing.initial')],plain);
 if(!whole(days)||days<1)return null;
 const head=days===1?[text('Hurry! You only have 1 day left to ','licensing.one')]:[text('You have ','licensing.start'),text(String(days)),text(' days left to ','licensing.days')];
 return render(s,[...head,bold('update request forms','licensing.action'),text(' with standardized licensing to ensure your services remain filterable','licensing.last')],plain);
}
const questCatalog=new Map<string,readonly [string,string,string]>([
 ["personalizeProfile",["Personalize your profile"," Start your Grand Opening journey now~","personalizeProfile"]],
 ["discovery",["Commission Grand Opening"," Congratulations, you're live!","discovery"]],
 ["shopDiscovery",["Shop Grand Opening"," Congratulations, you're live!","shopDiscovery"]]
]);
function quest154(model:any,s:NoticeSlots,plain:NoticePlain){
 const d=model.relatedQuestData;
 if(s.scope!=='title'||!content(d?.questName))return null;
 if(d.questName==='verification')return d.isApplicationAccepted?
  render(s,[text('Congratulations! You’re a ','quest.congrats'),bold('Verified Artist!','quest.verified'),text(' Enjoy your new badge and benefits~','quest.benefits')],plain):
  render(s,[text('You unlocked the ability to ','quest.unlocked'),bold('Get Verified!','quest.application'),text(' Apply for your badge and benefits now~','quest.apply')],plain);
 if(d.questName==='starSeller')return d.hasLostCompletion?
  render(s,[text('Congrats! You’ve been reinstated as a ','quest.reinstated'),bold('Star Seller!','quest.starSeller'),text(' Isn’t it great to be back?','quest.welcomeBack')],plain):
  render(s,[text('Congratulations! You’re a ','quest.congrats'),bold('Star Seller!','quest.starSeller'),text(' Enjoy your new badge and benefits~','quest.benefits')],plain);
 // Public catalog from 8f8f560 module 825999; unknown quests stay protected.
 const quest=questCatalog.get(d.questName);
 if(quest){
  const [name,line,key]=quest, specs=[text('You completed the Quest: ','quest.completed'),array('bold',[name,'!']),text(line,'quest.catalog.'+key+'.line')];
  if(!checkParts(s,specs))return null;
  return s.at===1?renderChild(s,[text(name,'quest.catalog.'+key+'.name'),text('!')],plain):renderPart(s,specs[s.at],plain);
 }
 const contents=s.parts[1]?.raw?.props?.children,tagline=s.parts[2]?.text;
 if(!Array.isArray(contents)||contents.length!==2||!content(contents[0])||contents[1]!=='!'||!content(tagline)||!tagline.startsWith(' '))return null;
 return render(s,[text('You completed the Quest: ','quest.completed'),array('bold',contents),text(tagline)],plain);
}
function ping157(model:any,s:NoticeSlots,plain:NoticePlain){
 const users=model.users,product=model.product;
 if(s.scope!=='title'||!Array.isArray(users)||!content(users[0]?.displayName)||product&&!content(product.productName))return null;
 const count=users.length-1,group=count?[text(' and '+count+' other'+(count===1?'':'s'),count===1?'ping.oneOther':'ping.others',{count:String(count)})]:[];
 return render(s,[bold(users[0].displayName),...group,text(' joined the ping list for preview product, ','ping.product'),
  product?bold(product.productName):reused(bold(missingProduct,'shop.deletedProduct')),text('.')],plain);
}
function swap(model:any,s:NoticeSlots,plain:NoticePlain){
 const d=model.relatedArtSwapData,id=model.activityCode;
 if(!d||!content(d.title))return null;
 const name=d.title,first=d.checkpointIndex===0;
 if(id===193){
  if(typeof d.hasFeedback!=='boolean')return null;
  if(s.scope==='subtitle')return d.hasFeedback?null:render(s,[text('Thanks for staying on track with your gift','swap.thanksGift')],plain);
  if(s.scope!=='title'||!whole(d.checkpointIndex)||d.checkpointIndex<0)return null;
  const order=[first?text('first','swap.first'):text('second','swap.second'),text(' Check-in','swap.checkIn')];
  const specs=[d.hasFeedback?text("Dear Santa, you've got some feedback for ",'swap.feedback'):text('Dear Santa, your ','swap.your'),text(name),text("'s",'swap.possessive'),text(' '),
   array('bold',order.map(x=>x.text!)),d.hasFeedback?text(' — check it out~ 📫','swap.viewFeedback'):text(' looks great✨ — keep up the good work~','swap.looksGreat')];
  if(!checkParts(s,specs))return null;
  if(s.at===4)return renderChild(s,order,plain);
  return renderPart(s,specs[s.at],plain);
 }
 if(typeof d.hasWarning!=='boolean')return null;
 if(s.scope==='subtitle')return d.hasWarning?render(s,[text("Since you've already missed one Check-in, this is your final warning before being kicked from the event for ghosting.",'swap.finalWarning')],plain):null;
 if(s.scope!=='title')return null;
 const final=d.deliverableType==='FINAL',date=s.parts[6]?.text;
 if(!content(date)||d.deliverableDeadline==null)return null;
 // Native date helper output is already rendered. Copy it through unchanged, never reinterpret timezone.
 const due=[text('is due tomorrow by ','swap.tomorrow'),text(date)],warn=d.hasWarning;
 if(final)return render(s,[warn?text('Reminder:','swap.reminderUrgent'):text('Reminder that','swap.reminder'),text(' '),bold('Final Submission','swap.final'),
  text(' for ','swap.forEvent'),text(name),text('is due tomorrow by ','swap.finalTomorrow'),text(date),warn?text(' — be sure not to miss it!','swap.doNotMiss'):text('~','swap.dueEnd')],plain);
 const i=d.checkpointIndex;
 if(!whole(i)||i<0)return null;
 const order=[text('Check-in ','swap.checkInNumber'),text(String(i+1))],specs=[text('Reminder that a ','swap.checkInReminder'),text(name),text(' '),array('bold',['Check-in ',i+1]),text(' '),...due,
  warn?text(' — be sure not to miss this one!','swap.doNotMissCheckIn'):text('~','swap.dueEnd')];
 if(!checkParts(s,specs))return null;
 return s.at===3?renderChild(s,order,plain):renderPart(s,specs[s.at],plain);
}

/** Called only after the common committed-owner and JSX-slot checks. */
export function extraReviewMessage(model:any,s:NoticeSlots,plain:NoticePlain):MessageDescriptor|null{
 switch(model.activityCode){
  case 33:return funding33(model,s,plain);
  case 49:return waitlist49(model,s,plain);
  case 108:return waitlist108(model,s,plain);
  case 120:return plan120(model,s,plain);
  case 144:case 145:case 146:case 175:case 176:return challenge(model,s,plain);
  case 147:case 148:case 149:return serviceActivity(model,s,plain);
  case 150:return cart150(model,s,plain);
  case 153:return licensing153(model,s,plain);
  case 154:return quest154(model,s,plain);
  case 157:return ping157(model,s,plain);
  case 192:case 193:return swap(model,s,plain);
  default:return null;
 }
}
