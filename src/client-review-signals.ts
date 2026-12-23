import {hostFiber,hostProps} from './locale/react-source';
import {nativeStoreOf} from './native-react-store';
import {earlyChatReview,nativeChatReviewRoles,observeEarlyChatReview} from './client-review-chat';
import {clientRating,toneFor,readNegativeReviews,nativeClientReviewReader,type ClientRating,type NegativeReview} from './client-review-data';

type Labels={summary?:string;heading:string;loading:string;error:string;empty:string;noText:string};
type Config={enabled:boolean;labels:Labels};
const order='[class*="ClientReviewsPreview__Container"],.vg__sc-26fd569c-0',side='[class*="ChatModalInfoPanelUserDetails__Container"]',header='[class*="ChatModalHeader__Container"]',modal='[class*="ChatModal__Container"]';
const orderCard=':is([class*="CommissionModal__Container"],.vg__sc-4c2cde4-1) .userInfoGroup:has(> .userDetailsContainer)';
const rootsSelector=[order,orderCard,side,header].join(',');
type Item={rating:ClientRating;kind:'order'|'right'|'header'|'rate';isCurrent?:()=>boolean};
const attr='data-nya-client-rating';
export const clientRatingCSS=`
[data-nya-client-tone="yellow"]{--nya-rating:#b78310;@media(prefers-color-scheme:dark){--nya-rating:#edc954}}
[data-nya-client-tone="positive"]{--nya-rating:#537807}[data-nya-client-tone="positive"][data-nya-client-dark]{--nya-rating:#a6f00f}
[data-nya-client-tone="orange"]{--nya-rating:#da8429}
[data-nya-client-tone="red"]{--nya-rating:#e45762}
[data-nya-client-rating="order"]{position:relative}[data-nya-client-rating="order"]:after{content:"";position:absolute;inset:0;border-radius:inherit;box-shadow:inset 0 0 0 1px var(--nya-rating);pointer-events:none}
[data-nya-client-rating="right"],[data-nya-client-rating="header"]{position:relative}
[data-nya-client-rating="right"]:before,[data-nya-client-rating="header"]:after{position:absolute;content:'';height:2px;border-radius:2px;background:var(--nya-rating);left:0;right:0;pointer-events:none}
[data-nya-client-rating="right"]:before{top:8px;left:10px;right:10px}
[data-nya-client-rating="header"]:after{bottom:4px;left:var(--nya-client-line-x);width:var(--nya-client-line-w);right:auto}
[data-nya-client-rating="rate"] .clientReviewsPercent,[data-nya-client-rating="rate"] .reviewPercent{color:var(--nya-rating)!important}
[data-nya-client-rating="rate"] .clientReviewStatsIcon,[data-nya-client-rating="rate"] .reviewStatsIcon{fill:var(--nya-rating)!important;color:var(--nya-rating)!important}
[data-nya-client-review-popup]{position:fixed;z-index:2147483600;border:1px solid #8d899953;border-radius:12px;box-shadow:0 6px 26px #0003;overflow:auto;overscroll-behavior:contain;box-sizing:border-box;width:min(330px,calc(100vw - 16px));max-height:min(320px,48vh);padding:12px 14px;font:400 13px/1.5 var(--nya-ui-font,system-ui,sans-serif);text-align:start}
[data-nya-client-review-popup] h4{margin:0 0 5px;font-size:14px;font-weight:700;line-height:1.5}
[data-nya-client-review-popup] article{padding:8px 0;border-block-start:1px solid #8884}
[data-nya-client-review-popup] p{font:inherit;color:inherit;margin:3px 0;overflow-wrap:anywhere;white-space:pre-wrap}
[data-nya-client-review-popup] small{display:block;opacity:.73}
`;
function ancestor(node:Element,match:(props:any)=>boolean){for(let f=hostFiber(node),i=0;f&&i++<65;f=f.return){if(f.memoizedProps&&match(f.memoizedProps))return f.memoizedProps}}
// Native ClientReviewsPreview returns one styled host whose direct React children include
// the (usually closed, DOM-less) modal. Its identity is on the current host props,
// not on a sibling of the preview host. Never infer a client from the displayed rate.
function orderOwner(preview:Element){
 const children=hostProps(preview)?.children;
 if(!Array.isArray(children))return;
 return children.map(el=>el?.props).find(p=>p&&typeof p.isOpen==='boolean'&&typeof p.clientUserID==='string'&&Number.isFinite(p.percentThumbsUp)&&Number.isInteger(p.totalReviews));
}
// Before the native preview becomes a DOM node, its React slot still exists on the
// artist-side customer card. The same card's native chat action names the real customer.
function earlyOrderOwner(card:HTMLElement){
 const children=hostProps(card)?.children;
 if(!Array.isArray(children))return;
 const detail=children.find(c=>c?.props?.className==='userDetailsContainer');
 const chat=Array.isArray(detail?.props?.children)&&detail.props.children.find(c=>c?.props?.className==='userChatButton');
 const id=chat?.props?.targetUserID;
 if(typeof id!=='string'||!id)return;
 const slot=children.find(c=>c?.props&&Object.hasOwn(c.props,'addBottomSpacing')&&typeof c.type==='function');
 if(!slot)return;
 const source=Function.prototype.toString.call(slot.type);
 if(['clientReviewStats','clientReviewsPercent','percentThumbsUp','clientUserID','totalReviews'].every(k=>source.includes(k)))return id;
}
function channelMatches(current:any,presented:any){
 return !!(current&&presented&&(current===presented||typeof current.cid==='string'&&current.cid&&current.cid===presented.cid));
}
function nativePercent(el:Element|undefined|null){const t=el&&(hostProps(el)?.children??el.textContent?.trim());return typeof t==='string'&&/^\d+(\.\d+)?%$/.test(t)?Number(t.slice(0,-1)):null}
function asText(doc:Document,parent:Element,tag:string,text:string){const node=doc.createElement(tag);node.textContent=text;parent.append(node);return node}
export function installClientReviewSignals(doc:Document,reader=nativeClientReviewReader){
 let config:Config|undefined,observer:MutationObserver,style:HTMLStyleElement,frame=0,hide=0,openSeq=0,account='',popup:HTMLElement,active:HTMLElement;
 let metrics:ResizeObserver, measured=new Set<HTMLElement>();
 let marks=new Map<HTMLElement,Item>(),addedFocus=new Set<HTMLElement>(),store:any,unsub:()=>void,watchEarly:()=>void,accountEpoch=0;
 const cache=new Map<string,{at:number;task:Promise<NegativeReview[]>}>();
 function darkSurface(anchor:HTMLElement){
  let bg:HTMLElement=anchor;while(bg.parentElement&&/^(transparent|rgba\(0, 0, 0, 0\))$/.test(getComputedStyle(bg).backgroundColor))bg=bg.parentElement;
  const rgb=getComputedStyle(bg).backgroundColor.match(/\d+/g);return !!(rgb&&(+rgb[0]*.299 + +rgb[1]*.587 + +rgb[2]*.114)<130&&rgb.length!==4);
 }
 function cancelHide(){clearTimeout(hide);hide=0}
 function close(){openSeq++;cancelHide();active=null;popup?.remove();popup=null}
 function resetCache(){cache.clear();accountEpoch++;close()}
 function clear(el:HTMLElement){if(el.getAttribute(attr)==='header'){el.style.removeProperty('--nya-client-line-x');el.style.removeProperty('--nya-client-line-w')}el.removeAttribute(attr);el.removeAttribute('data-nya-client-tone');el.removeAttribute('data-nya-client-dark');if(addedFocus.delete(el)&&el.getAttribute('tabindex')==='0')el.removeAttribute('tabindex')}
 function attach(el:HTMLElement,rating:ClientRating,kind:Item['kind'],next:Map<HTMLElement,Item>,isCurrent?:()=>boolean){if(!el||!rating||next.has(el)||!toneFor(rating.percent))return;
  if(rating.percent===100)el.toggleAttribute('data-nya-client-dark',darkSurface(el));else el.removeAttribute('data-nya-client-dark');
  next.set(el,{rating,kind,isCurrent});if(el.getAttribute(attr)!==kind)el.setAttribute(attr,kind);
  if(el.dataset.nyaClientTone!==toneFor(rating.percent))el.dataset.nyaClientTone=toneFor(rating.percent);
  if(kind==='rate'&&el.tabIndex<0&&!el.hasAttribute('tabindex')){el.tabIndex=0;addedFocus.add(el)}
 }
 function scan(){
  frame=0;if(!config?.enabled)return;
  const roots=[...doc.querySelectorAll<HTMLElement>(rootsSelector)];
  let candidate=roots.map(root=>nativeStoreOf(root,state=>typeof state?.session?.userID==='string'&&!!(state.commission||state.chat))).find(Boolean);
  if(candidate!==store){unsub?.();store=candidate;unsub=store?.subscribe(()=>{
   const nativeAccount=store?.getState()?.session?.userID||'';
   if(account!==nativeAccount){resetCache();account=nativeAccount}
   schedule();
  });resetCache()}
  const state=store?.getState(),who=state?.session?.userID||'';
  if(who!==account){resetCache();account=who}
  const next=new Map<HTMLElement,Item>(),watch=new Set<HTMLElement>();
  if(who)for(const node of roots){
   if(node.matches(orderCard)){
    const data=state?.commission,r=clientRating(data?.clientUser);
    if(r&&r.id!==who&&data?.isModalOpen===true&&data.body?.commissionID&&r.id===data.body.clientUserID&&earlyOrderOwner(node)===r.id&&!node.closest('[aria-hidden="true"]')){
     attach(node,r,'order',next);
    }
    continue;
   }
   if(node.matches(order)){
    const data=state?.commission,r=clientRating(data?.clientUser);
    const rate=node.querySelector<HTMLElement>('.clientReviewStats'),card=node.closest<HTMLElement>('.userInfoGroup');
    const owner=orderOwner(node);
    if(!r||!card||!owner||data.isModalOpen!==true||!data.body?.commissionID||node.closest('[aria-hidden=true],[hidden],[inert]')||owner.clientUserID!==r.id||owner.totalReviews!==r.count||owner.percentThumbsUp!==r.percent||r.id!==data?.body?.clientUserID||nativePercent(rate?.querySelector('.clientReviewsPercent'))!==r.percent)continue;
    const orderID=data.body.commissionID;
    attach(card,r,'order',next);attach(rate,r,'rate',next,()=>{
     const current=store?.getState()?.commission,p=orderOwner(node);
     return node.isConnected&&current?.isModalOpen===true&&current.body?.commissionID===orderID&&current.body.clientUserID===r.id&&
      p?.clientUserID===r.id&&p?.totalReviews===r.count&&p?.percentThumbsUp===r.percent;
    });continue;
   }
   const window=node.closest(modal);if(!window)continue;
   const head=window.querySelector<HTMLElement>(header);
   const owner=head&&ancestor(head,p=>p&&'channel' in p&&typeof p?.user?.userID==='string');
   const chat=state?.chat,channel=owner?.channel,peer=owner?.user?.userID,selected=chat?.selectedChannel;
   if(!peer||chat?.isModalOpen===false||selected&&!channelMatches(selected,channel))continue;
   const nativeUser=chat?.chatData?.user;
   const early=chat?.isModalOpen===true&&channelMatches(selected,channel)?earlyChatReview(store.getState,peer):undefined;
   const r=early?.rating??clientRating(nativeUser);
   if(!r||r.id!==peer)continue;
   const members=Object.values(channel?.state?.members||{}).map((m:any)=>m.user?.id??m.user_id);
   if(who===r.id||members.length&&!(members.length===2&&members.includes(r.id)&&members.includes(who)))continue;
   const right=window.querySelector<HTMLElement>(side);
   const rightProps=right&&ancestor(right,p=>p&&'hideClientReviews' in p&&p?.user?.userID===r.id);
   if(rightProps?.hideClientReviews===true||(!members.length&&!rightProps))continue;
   const percent=rightProps&&right&&[...right.querySelectorAll<HTMLElement>('.reviewPercent')].find(x=>nativePercent(x)===r.percent);
   if(!percent&&rightProps?.hideClientReviews!==false){
    // With the aside collapsed, apply exactly the native customer-review visibility predicate.
    const roles=early?.roles??nativeChatReviewRoles(),viewer=state?.session?.moderation?.role,other=early?.role??nativeUser?.moderation?.role;
    if(!roles||typeof viewer!=='string'||typeof other!=='string'||(!roles(viewer,'BASIC')&&roles(other,'BASIC')))continue;
   }
   if(node===head){
    // The search control clips the native .contentGroup. Paint in the header, not
    // inside that clipping box; use the actual visible identity for horizontal bounds.
    const info=head.querySelector<HTMLElement>('.userInfo'),group=info?.closest<HTMLElement>('.contentGroup');
    if(!info)continue;
    const link=info.closest('a.userInfoLinkContainer'),adjacent=link?.nextElementSibling;
    const copy=adjacent instanceof HTMLElement&&adjacent.matches('[data-nya-user-copy]')&&adjacent.parentElement===group?adjacent:null;
    watch.add(head);watch.add(info);if(group)watch.add(group);if(copy)watch.add(copy);
    const h=head.getBoundingClientRect(),a=info.getBoundingClientRect(),clip=group?.getBoundingClientRect()??h;
    const x=Math.max(a.left,clip.left,h.left+3),end=Math.min(Math.max(a.right,copy?.getBoundingClientRect().right??a.right),clip.right,h.right-3);
    if(end>x&&a.height>0){head.style.setProperty('--nya-client-line-x',(x-h.left)+'px');head.style.setProperty('--nya-client-line-w',(end-x)+'px');attach(head,r,'header',next)}
   }
   else if(!node.closest('[aria-hidden="true"]')){
    const lane=node.closest<HTMLElement>('.expandableSection')??node;
    const ready=!!early&&rightProps?.hideClientReviews===false;
    if(ready)watch.add(lane);
    // A zero-height native aside can briefly exist before it reserves room for its line.
    if(percent||ready&&lane.clientWidth>20&&lane.clientHeight>=12)attach(lane,r,'right',next);
    if(percent)attach(percent.closest('.reviewStats'),r,'rate',next,()=>{
     const current=store?.getState()?.chat;
     const props=right&&ancestor(right,p=>p&&'hideClientReviews' in p&&p?.user?.userID===r.id);
     return !!(right?.isConnected&&current?.isModalOpen!==false&&channelMatches(current?.selectedChannel,channel)&&
      props?.hideClientReviews===false&&nativePercent(percent)===r.percent);
    });
   }
  }
  for(const el of marks.keys())if(!next.has(el))clear(el);
  if(active&&(next.get(active)?.rating.id!==marks.get(active)?.rating.id||next.get(active)?.rating.percent!==marks.get(active)?.rating.percent||next.get(active)?.rating.count!==marks.get(active)?.rating.count))close();
  for(const el of measured)if(!watch.has(el))metrics?.unobserve(el);for(const el of watch)if(!measured.has(el))metrics?.observe(el);measured=watch;marks=next;
 }
 function schedule(){if(config?.enabled&&!frame)frame=requestAnimationFrame(scan)}
 function position(){if(!active||!popup)return;const b=active.getBoundingClientRect(),h=popup.offsetHeight,w=popup.offsetWidth;
  popup.style.left=Math.max(8,Math.min(innerWidth-w-8,b.left))+'px';popup.style.top=Math.max(8,Math.min(innerHeight-h-8,b.bottom+h+6<innerHeight?b.bottom+4:b.top-h-4))+'px';
 }
 async function show(anchor:HTMLElement){
  if(!config?.enabled||marks.get(anchor)?.kind!=='rate')return;
  cancelHide();if(active===anchor)return;
  close();
  const seq=openSeq,epoch=accountEpoch,who=account,item=marks.get(anchor),r=item.rating;
  const key=[who,r.id,r.count,r.percent].join('/'),valid=()=>!!(config?.enabled&&epoch===accountEpoch&&account===who&&
   store?.getState()?.session?.userID===who&&item.isCurrent?.());
  const native=reader();if(!native||!valid())return;
  active=anchor;
  let rec=cache.get(key);
  if(!rec||Date.now()-rec.at>5*60e3){
   const task=readNegativeReviews(r,native,valid);rec={at:Date.now(),task};cache.set(key,rec);
   if(cache.size>32)cache.delete(cache.keys().next().value);
   task.catch(()=>{if(cache.get(key)?.task===task)cache.delete(key)});
  }
  let items:NegativeReview[];
  try{items=await rec.task}catch{return}
  if(!items.length||seq!==openSeq||active!==anchor||!anchor.isConnected||!valid())return;
  // Native order/chat may reuse the same button for a new customer before the scheduled scan.
  if(frame)cancelAnimationFrame(frame);
  scan();
  const mark=marks.get(anchor);
  if(seq!==openSeq||active!==anchor||!valid()||mark?.kind!=='rate'||mark.rating.id!==r.id||mark.rating.count!==r.count||mark.rating.percent!==r.percent)return;

  const panel=doc.createElement('aside');panel.dataset.nyaClientReviewPopup='';panel.setAttribute('role','region');
  const summary=(config.labels.summary||'{percent}% · {count}').replace('{percent}',String(r.percent)).replace('{count}',String(r.count));
  panel.setAttribute('aria-label',summary);panel.tabIndex=-1;
  let bg=anchor;while(bg.parentElement&&/^(transparent|rgba\(0, 0, 0, 0\))$/.test(getComputedStyle(bg).backgroundColor))bg=bg.parentElement;
  const rgb=getComputedStyle(bg).backgroundColor.match(/\d+/g),dark=rgb&&(+rgb[0]*.299 + +rgb[1]*.587 + +rgb[2]*.114)<130;
  panel.style.background=dark?'#292936':'#fff';panel.style.color=dark?'#f5f4f7':'#26232a';
  asText(doc,panel,'h4',summary);asText(doc,panel,'strong',config.labels.heading);
  for(const v of items){
   const row=doc.createElement('article');panel.append(row);const bits=[v.date?.slice(0,10),v.service].filter(Boolean);
   if(bits.length)asText(doc,row,'small',bits.join(' · '));
   if(v.text){asText(doc,row,'p',v.text);row.lastElementChild?.setAttribute('data-nya-ai-review-text','')}
   if(v.reasons.length)asText(doc,row,'p',v.reasons.join(' · '));
   if(!v.text&&!v.reasons.length)asText(doc,row,'p',config.labels.noText);
  }
  popup=panel;doc.body.append(panel);position();
 }
 function delay(){if(!active)return;if(!popup){close();return}if(!hide)hide=window.setTimeout(close,230)}
 function locate(e:Event){
  const n=e.target;if(!(n instanceof Element))return;
  if(popup?.contains(n)){cancelHide();return}
  const el=n.closest<HTMLElement>('[data-nya-client-rating="rate"]');if(!el||!marks.has(el)){if(active)delay();return}
  void show(el)
 }
 const pointerExit=(e:PointerEvent)=>{if(active&&(!active.contains(e.relatedTarget as Node)&&!popup?.contains(e.relatedTarget as Node)))delay()};
 function scroll(e:Event){if(active&&!popup?.contains(e.target as Node)){if(!active.isConnected){close();return}const r=active.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight||r.right<0||r.left>innerWidth)close();else position()}}
 const key=(e:KeyboardEvent)=>{if(e.key==='Escape'&&active)close()};
 const focusOut=(e:FocusEvent)=>{if(!popup?.contains(e.relatedTarget as Node)&&!(e.relatedTarget instanceof Element&&e.relatedTarget.closest('[data-nya-client-rating="rate"]')))delay()};
 function stop(){metrics?.disconnect();measured.clear();observer?.disconnect();watchEarly?.();watchEarly=undefined;unsub?.();unsub=null;store=null;cancelAnimationFrame(frame);frame=0;close();resetCache();
  for(const el of marks.keys())clear(el);marks.clear();style?.remove();
  doc.removeEventListener('scroll',scroll,true);doc.removeEventListener('pointerout',pointerExit,true);doc.removeEventListener('pointermove',locate,true);doc.removeEventListener('focusin',locate,true);doc.removeEventListener('focusout',focusOut,true);doc.removeEventListener('keydown',key,true);window.removeEventListener('resize',position)}
 function configure(value:Config){
  const was=config?.enabled;config=value;if(!value.enabled){if(was)stop();return}
  if(!was){watchEarly=observeEarlyChatReview(schedule);style=doc.createElement('style');style.textContent=clientRatingCSS;(doc.head??doc.documentElement).append(style);
   metrics=new ResizeObserver(schedule);observer=new MutationObserver(list=>{if(list.some(m=>m.type==='attributes'&&m.target instanceof Element&&m.target.closest(modal)&&m.target.querySelector(side))||list.some(m=>!popup?.contains(m.target)&&[...m.addedNodes,...m.removedNodes].some(n=>n instanceof Element&&!n.matches('[data-nya-client-review-popup]')&&(n.matches(rootsSelector+',.reviewStatsContainer,[data-nya-user-copy]')||n.querySelector(rootsSelector+',.reviewStatsContainer,[data-nya-user-copy]')))))schedule()});
   observer.observe(doc,{childList:true,subtree:true,attributes:true,attributeFilter:['aria-hidden']});doc.addEventListener('scroll',scroll,true);doc.addEventListener('pointerout',pointerExit,true);doc.addEventListener('pointermove',locate,true);doc.addEventListener('focusin',locate,true);doc.addEventListener('focusout',focusOut,true);doc.addEventListener('keydown',key,true);window.addEventListener('resize',position);
  }schedule()
 }
 return {configure,schedule};
}