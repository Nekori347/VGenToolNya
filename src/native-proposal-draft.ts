import {hostFiber} from './locale/react-source';
import {editableNativeText} from './native-textarea';

/** Native CommissionModal / ReferenceUploader (421909) and display-only
 * RequestFormScreenCommon (607505). Read only the quote that owns this field. */
export const proposalScopeRootSelector='[class*="CommissionModal__Container"],.vg__sc-4c2cde4-1';
const modal=':is('+proposalScopeRootSelector+')';
const scopeFrame=':is([class*="InputField__Container"],.vg__sc-28bad0f9-0).scope';
const reference=':is([class*="ReferenceUploader__Container"],.vg__sc-c85d3850-0)';
const ask='nya-scope-draft-facts',answer='nya-scope-draft-facts-result';
const customerCount=12,customerLength=600,confirmedCount=12,confirmedLength=300;
export type ScopeFacts={customerRequests:string[];confirmed:string[]};
type Target={section:HTMLElement;wrapper:HTMLElement;uploader:HTMLElement;input:HTMLTextAreaElement};
type Snapshot={identity:string;facts:ScopeFacts};
const record=(v:unknown)=>v&&typeof v==='object'&&!Array.isArray(v)?v as Record<string,any>:{};
const one=<T extends Element>(node:Element,selector:string)=>{const items=node.querySelectorAll<T>(selector);return items.length===1?items[0]:undefined};
const identityPart=(v:unknown)=>typeof v==='string'&&/^[\w-]{1,100}$/.test(v)?v:'';
const activeIndex=(v:unknown)=>Number.isSafeInteger(v)&&Number(v)>=0&&Number(v)<=1000?Number(v):0;

export function scopeTarget(input:HTMLTextAreaElement):Target|undefined{
 const wrapper=input.closest<HTMLElement>(scopeFrame),section=wrapper?.parentElement,proposal=section?.parentElement;
 if(!wrapper||!section?.matches('.inputSection:not(.paymentSection)')||!proposal?.matches('.proposalContainer')||
  !proposal.closest(modal)||!editableNativeText(input)||!input.matches('textarea.formField')||
  one(section,':scope > '+scopeFrame)!==wrapper||one(wrapper,'textarea.formField')!==input)return;
 const timeline=section.nextElementSibling, uploader=one<HTMLElement>(section,':scope > '+reference);
 if(!timeline?.matches('.inputSection:not(.paymentSection)')||!one(timeline,':scope > .paymentInputGroup')||!uploader)return;
 return {section,wrapper,uploader,input};
}
export function scopeTargets(doc:Document):Target[]{
 return [...doc.querySelectorAll<HTMLTextAreaElement>(modal+' .proposalContainer > .inputSection > '+scopeFrame+' textarea.formField')]
  .map(scopeTarget).filter((v):v is Target=>!!v);
}

function clean(v:unknown,limit:number){
 if(typeof v!=='string')return '';
 return v.slice(0,Math.max(16000,limit)).replace(/(?:https?:\/\/|blob:|data:|mailto:|www\.)[^\s<>"']+/giu,'')
  .replace(/[\p{L}\p{N}._%+-]+@[\p{L}\p{N}.-]+\.[\p{L}]{2,}/gu,'')
  .replace(/\b[A-Za-z]:[\\/][^ \r\n\t<>"']+|\\\\[^\s<>"']+/g,'')
  .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g,'')
  .replace(/\r\n?/g,'\n').replace(/[ \t]+/g,' ').replace(/[ \t]*\n[ \t]*/g,'\n').trim().slice(0,limit).trim();
}
function normalized(v:unknown,n:number,max:number){
 return Array.isArray(v)?[...new Set(v.slice(0,n).map(x=>clean(x,max)).filter(Boolean))]:[];
}
function date(v:unknown,month=false){
 if(month&&typeof v==='string'&&/^\d{4}-(?:0[1-9]|1[0-2])$/.test(v))return v;
 if(typeof v!=='string'||!/^\d{4}-(?:0[1-9]|1[0-2])-(?:0[1-9]|[12]\d|3[01])(?:T[^ \t\r\n]+)?$/.test(v))return '';
 const ymd=v.slice(0,10), d=new Date(ymd+'T00:00:00Z');
 return !Number.isNaN(d.getTime())&&d.toISOString().slice(0,10)===ymd?ymd.slice(0,month?7:10):'';
}
function numeric(v:unknown){
 if(typeof v==='string'&&!/^(?:\d+(?:\.\d+)?|\.\d+)$/.test(v.trim())||typeof v!=='number'&&typeof v!=='string')return '';
 const n=Number(v);return Number.isFinite(n)&&n>=0&&n<=1e9?String(n):'';
}
function termsText(raw:unknown){
 if(typeof raw!=='string'||raw.length>80000)return '';
 if(!/^\s*\[/.test(raw))return clean(raw,confirmedLength-26);
 try{
  const tree=JSON.parse(raw);if(!Array.isArray(tree))return '';
  const lines:string[]=[];
  const text=(node:unknown,level=0):string=>{
   if(level>16)return '';
   const n=record(node);if(typeof n.text==='string')return n.text;
   return Array.isArray(n.children)?n.children.slice(0,150).map((child:unknown)=>text(child,level+1)).join(''):'';
  };
  for(const node of tree.slice(0,50)){const line=clean(text(node),400);if(line)lines.push(line)}
  return clean(lines.join('\n'),confirmedLength-26);
 }catch{return ''}
}
/** Read only the submitted customer's native response fields. Never pass
 * request objects, account/contact fields, upload metadata or artist notes. */
function customerFacts(order:Record<string,any>){
 const facts:string[]=[];
 const liveIntro=order.service?.isCustomInquiry===true&&clean(order.customInquiryDetails?.clientIntroMessage,customerLength-24);
 if(liveIntro)facts.push('Customer request: '+liveIntro);
 const fields=Array.isArray(order.form)?order.form:[];
 for(const raw of fields.slice(0,100)){
  if(facts.length>=customerCount)break;
  const f=record(raw),caption=clean(f.question,110);
  let text='';
  switch(f.questionType){
   case 'SHORT_TEXT':case 'LONG_TEXT':case 'LEGACY_TEMPLATE':text=clean(f.value,customerLength);break;
   case 'DATE':text=date(f.value);break;
   case 'NUMBER':text=numeric(f.numberValue);break;
   case 'CHOICES':case 'LICENSES':{
    const list=f.questionType==='CHOICES'?f.choices:f.licenseTypes;
    if(Array.isArray(list))text=list.slice(0,80).filter(v=>v?.isChecked===true).map(v=>clean(v?.label,180)).filter(Boolean).join('; ');
    break;
   }
  }
  if(text)facts.push((caption?caption+': ':'')+text);
 }
 return normalized(facts,customerCount,customerLength);
}
/** Currency is the proposal's native amount/currency, not UI conversion, client payment data or FX. */
function confirmedFacts(order:Record<string,any>,p:Record<string,any>,policies:unknown){
 const facts:string[]=[];
 const include=(label:string,value:string)=>{if(value)facts.push(label+': '+value)};
 const currency=typeof p.projectCurrency==='string'&&/^[A-Z]{3}$/.test(p.projectCurrency)?p.projectCurrency:'';
 const isUpfront=p.paymentPlan==='UPFRONT',isMilestone=p.paymentPlan==='MILESTONE';
 const amount=numeric(p.projectTotalCost);
 const service=order.service?.title;
 include('Service on this order',clean(service,160));
 if(isUpfront||isMilestone)include('Current payment plan',isUpfront?'100% upfront':'Installments');
 if(currency&&isUpfront&&Number(amount)>0)include('Current native quote amount (before fees)',currency+' '+amount);
 if(currency&&isMilestone&&Array.isArray(p.milestones)){
  const entries=p.milestones.slice(0,12).map(m=>numeric(m?.milestoneTotalCost));
  const known=entries.map((item,index)=>Number(item)>0?String(index+1)+': '+currency+' '+item:'').filter(Boolean);
  if(known.length)include('Current native installment amounts (before fees)',known.join('; '));
 }
 include('Currently selected estimated start',date(p.estimatedStart,true));
 const due=date(p.guaranteedDeliveryDate);
 include('Current guaranteed delivery field',due);
 if(due&&typeof p.dynamicGuaranteedDelivery==='boolean')include('Adjust guaranteed delivery based on payment date',p.dynamicGuaranteedDelivery?'Yes':'No');
 include('Current payment due field',date(p.paymentDueDate));
 const requestedID=identityPart(p.policyID)||identityPart(p.policy?.policyID)||identityPart(order.policy?.policyID);
 if(requestedID){
  const candidates=[record(p.policy),...(Array.isArray(policies)?policies.slice(0,100):[]),record(order.policy)];
  const linked=candidates.find(x=>x?.policyID===requestedID&&typeof x.text==='string'&&x.text.trim());
  if(linked)include('Selected service terms',termsText(linked.text));
 }
 return normalized(facts,confirmedCount,confirmedLength);
}

export function nativeScopeSnapshot(input:HTMLTextAreaElement,includeFacts=true):Snapshot|undefined{
 if(!scopeTarget(input))return;
 const seen=new Set<unknown>();
 for(let f=hostFiber(input),i=0;f&&i++<100;f=f.return){
  const p=f.memoizedProps,candidates=[p?.value?.store,p?.store];
  for(let c=f.dependencies?.firstContext,j=0;c&&j++<25;c=c.next)candidates.push(c.memoizedValue?.store);
  for(const store of candidates){
   if(!store||seen.has(store)||typeof store.getState!=='function'||typeof store.subscribe!=='function')continue;
   seen.add(store);
   try{
    const state=store.getState(),order=record(state?.commission?.body),proposal=record(state?.proposal?.body);
    const id=identityPart(order.commissionID),owner=identityPart(state?.session?.userID);
    if(state?.commission?.isModalOpen!==true||!id||!owner||owner!==identityPart(order.userID)||owner===identityPart(order.clientUserID)||
     typeof proposal.scope!=='string'||input.value!==proposal.scope)continue;
    const quote=identityPart(proposal.commissionID),initial=!proposal.commissionID&&(order.status==='NEW'||order.status==='WAITLIST');
    if(quote!==id&&!initial)continue;
    return {identity:[owner,id,activeIndex(state?.proposal?.activeProposalIndex),quote?'saved':'new'].join(':'),facts:includeFacts?{
     customerRequests:customerFacts(order),confirmed:confirmedFacts(order,proposal,state?.policies?.policies),
    }:{customerRequests:[],confirmed:[]}};
   }catch{/* Stale/unavailable native providers are not a safe source. */}
  }
 }
}
export function installScopeDraftFacts(doc:Document){
 const receive=(event:Event)=>{
  const target=event.target;
  if(!(target instanceof HTMLTextAreaElement)||doc.location.origin!=='https://vgen.co')return;
  const value=nativeScopeSnapshot(target,(event as CustomEvent).detail!=='identity');
  if(value)target.dispatchEvent(new CustomEvent(answer,{detail:JSON.stringify(value)}));
 };
 doc.addEventListener(ask,receive);
 return ()=>doc.removeEventListener(ask,receive);
}
export function readScopeDraft(input:HTMLTextAreaElement,identityOnly=false):Snapshot|undefined{
 if(!scopeTarget(input)||input.ownerDocument.location.origin!=='https://vgen.co')return;
 let next:Snapshot|undefined;
 const receive=(event:Event)=>{
  try{
   const response=JSON.parse(String((event as CustomEvent).detail));
   if(typeof response.identity!=='string'||!/^[\w-]{1,100}:[\w-]{1,100}:\d{1,4}:(saved|new)$/.test(response.identity))return;
   next={identity:response.identity,facts:{
    customerRequests:normalized(response.facts?.customerRequests,customerCount,customerLength),
    confirmed:normalized(response.facts?.confirmed,confirmedCount,confirmedLength),
   }};
  }catch{}
 };
 input.addEventListener(answer,receive);
 try{input.dispatchEvent(new CustomEvent(ask,{bubbles:true,detail:identityOnly?'identity':'facts'}))}finally{input.removeEventListener(answer,receive)}
 return next;
}


