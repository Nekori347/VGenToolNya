import {askFacts,replyFacts,detailKind,licenseKeys,listings,services,publicBrowsePath,type CardFacts} from './browse-contract';

function currentProps(card:HTMLElement,kind:string){
 const key=Object.keys(card).find(k=>k.startsWith('__reactFiber$'));
 if(!key)return;
 const attached=(card as any)[key];
 for(const candidate of [attached,attached?.alternate]){
  if(candidate?.stateNode!==card)continue;
  let node=candidate,row:any;
  for(let depth=0;node&&depth<100;depth++){
   if(!row&&depth<10){
    const p=node.memoizedProps;
    row=kind==='service'?p?.service??(p?.serviceID?p:null):p?.product;
   }
   if(!node.return){
    if(node.stateNode?.current===node)return row;
    break;
   }
   node=node.return;
  }
 }
}
export function publishedDiscount(discounts:unknown,now:number){
 if(!Array.isArray(discounts)||discounts.length>64)return;
 const active=discounts.filter(d=>d?.status==='PUBLISHED'&&Date.parse(d.startDate)<=now&&Date.parse(d.endDate)>now);
 const d=active[0];
 if(active.length===1&&d.type==='PERCENTAGE'&&Number.isFinite(d.percentage)&&d.percentage>0&&d.percentage<=1)return d.percentage;
}
export function installBrowseReader(doc:Document){
 const read=(event:Event)=>{
  const card=event.target;
  if(!(card instanceof HTMLAnchorElement)||!card.isConnected||!card.matches(listings)||!publicBrowsePath(location.pathname)||location.origin!=='https://vgen.co')return;
  const kind=detailKind(card.href);
  if(!kind||card.matches(services)!==(kind==='service'))return;
  const item=currentProps(card,kind),id=kind==='service'?item?.serviceID:item?.productID;
  if(!id||new URL(card.href).pathname.split('/')[4]!==id||item.isAdmin||item.isDraft||!['OPEN','WAITLIST','WAITLIST_OPEN','CLOSED','PUBLISHED','SOLD_OUT'].includes(item.status))return;
  const facts:CardFacts={licenses:licenseKeys.map(k=>{
   const l=item.licenseInfo?.[k];
   return l?.isEnabled===true?(l.isExtraCost===true?2:l.isExtraCost===false?1:3):0;
  })};
  if(kind==='service'){
   if(item.isCustomInquiry===true)facts.inquiry=true;
   else if(Number.isSafeInteger(item.basePrice)&&item.basePrice>0&&item.basePrice<=1e12&&/^[A-Z]{3}$/.test(item.currency)){
    facts.minor=item.basePrice;facts.currency=item.currency;facts.off=publishedDiscount(item.discounts,Date.now());
   }
  }
  card.dispatchEvent(new CustomEvent(replyFacts,{detail:JSON.stringify(facts)}));
 };
 doc.addEventListener(askFacts,read,true);
 return ()=>doc.removeEventListener(askFacts,read,true);
}

