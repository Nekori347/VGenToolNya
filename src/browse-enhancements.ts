import {applyUITypography,ui,uiPackSignature} from './locale/ui-language';
import {displayMoney,parseNativeMoney,type MoneyView} from './display-money';
import {askFacts,replyFacts,detailKind,listings,services,products,publicBrowsePath,type CardFacts} from './browse-contract';

type Preferences={browseCardInfo?:string;browseProductOpen?:string;browseServiceOpen?:string;browseSensitiveWork?:string;browseSensitiveProduct?:string;browseSensitiveService?:string;browseSensitiveNotice?:string};
const warning='[class*="MatureContentWarning__MatureContentOuterContainer"],[class*="SensitiveContentWarning__"]';
const scope='.textSectionContainer .notificationCoverMedia,.showcaseListing,[class*="Showcase__Container"],'+listings;
const styleText=`
[data-nya-browse-row]{display:flex;align-items:center;gap:4px 9px;flex-wrap:wrap;min-width:0;max-width:100%;padding:0 12px 9px;font-size:13px;line-height:1.25;color:var(--theme-BLACK,#25242c);overflow-wrap:anywhere;font-variant-numeric:tabular-nums}
.serviceInfoContainer:has(+[data-nya-browse-row]){padding-bottom:6px!important}
.serviceInfoContainer+[data-nya-browse-row]{padding-inline:16px}
[data-nya-browse-row] b{font-weight:600}
[data-nya-browse-row]>*{max-width:100%;box-sizing:border-box}
[data-nya-browse-row] b,[data-nya-browse-row] s,[data-nya-browse-old]{display:inline-flex;flex-direction:column;min-width:0;gap:1px}
[data-nya-browse-row] small,[data-nya-browse-row] s,[data-nya-browse-old] small{font-size:11px;font-weight:400;opacity:.69}
[data-nya-browse-row] em{font-size:11px;color:inherit;background:color-mix(in srgb,var(--theme-PRIMARY,#83ca47) 16%,transparent);border-radius:999px;padding:3px 8px;font-style:normal;font-weight:600;cursor:help}
[data-nya-browse-row] em:last-child{margin-inline-start:auto}
[data-nya-browse-row] em:hover{background:color-mix(in srgb,var(--theme-PRIMARY,#83ca47) 32%,transparent)}
[data-nya-browse-card="hover"]:not(:hover,:focus-within) [data-nya-browse-row]{display:none}
[data-nya-browse-old]{text-decoration:line-through;vertical-align:middle}
[data-nya-browse-card="always"] .withStrikethrough:has(+[data-nya-browse-old]),[data-nya-browse-card="hover"]:is(:hover,:focus-within) .withStrikethrough:has(+[data-nya-browse-old]),[data-nya-browse-card="hover"]:not(:hover,:focus-within) [data-nya-browse-old]{display:none!important}
`;
const licensed=['personal','commercial','merch','custom'];
function facts(card:HTMLElement):CardFacts|undefined{
 let result:CardFacts;
 function receive(e:CustomEvent){
  if(e.target!==card||typeof e.detail!=='string'||e.detail.length>256)return;
  try{const f=JSON.parse(e.detail);
   if(Array.isArray(f?.licenses)&&f.licenses.length===4&&f.licenses.every((v:number)=>[0,1,2,3].includes(v)))result=f;
  }catch{}
 }
 card.addEventListener(replyFacts,receive);
 try{card.dispatchEvent(new CustomEvent(askFacts))}finally{card.removeEventListener(replyFacts,receive)}
 return result;
}
function amountStack(tag:'b'|'s'|'span',primary:string,secondary:string){
 const el=document.createElement(tag);el.textContent=primary;
 if(secondary){const line=document.createElement('small');line.textContent=secondary;el.append(line)}
 return el;
}
function serviceMoney(row:HTMLElement,data:CardFacts,view:MoneyView){
 if(data.inquiry===true){row.append(ui('browse.negotiable'));return}
 const source=data.currency,minor=data.minor;
 if(typeof source!=='string'||!/^[A-Z]{3}$/.test(source)||!Number.isSafeInteger(minor)||minor<=0||minor>1e12)return;
 const format=new Intl.NumberFormat(view.locale,{style:'currency',currency:source});
 const factor=10**format.resolvedOptions().maximumFractionDigits;
 const off=Number.isFinite(data.off)&&data.off>0&&data.off<=1?data.off:0;
 const render=(value:number,old:boolean)=>{
  const amount=value/factor,raw=format.format(amount);
  const converted=displayMoney({source,amount,prefix:'',suffix:'',raw},view);
  const primary=converted?.main??raw;
  row.append(amountStack(old?'s':'b',old?primary:ui('browse.from',{amount:primary}),converted?.secondary??''));
 };
 render(Math.round(minor*(1-off)),false);
 if(off){render(minor,true);const badge=document.createElement('em');badge.textContent=ui('browse.discount',{percent:Math.round(off*10000)/100});row.append(badge)}
}
function makeRow(card:HTMLElement,view:MoneyView){
 const isService=card.matches(services);
 const mount=card.querySelector<HTMLElement>(isService?'.serviceInfoContainer,.serviceBody .mainInfo':'.infoContainer');
 if(!mount)return;
 const details=facts(card);
 const row=document.createElement('span');row.dataset.nya='';row.dataset.nyaBrowseRow='';row.translate=false;row.className='notranslate';applyUITypography(row);
 if(details&&isService&&!mount.querySelector('.priceContainer'))serviceMoney(row,details,view);
 if(details){
  const labels=details.licenses.flatMap((flag,i)=>flag?[ui('browse.'+licensed[i])+(flag===3?'':' · '+ui(flag===2?'browse.extraFee':'browse.included'))]:[]);
  if(labels.length){const badge=document.createElement('em');badge.title=labels.join('\n');badge.textContent=ui('browse.license')+' '+labels.length;badge.setAttribute('aria-label',labels.join(', '));row.append(badge)}
 }
 const strike=mount.querySelector<HTMLElement>('.withStrikethrough');
 const old=strike&&!strike.matches('[data-nya-money-hidden]')&&displayMoney(parseNativeMoney(strike.textContent,view.priceTemplates),view);
 const proxy=old&&amountStack('span',old.main,old.secondary);
 if(proxy){proxy.dataset.nya='';proxy.dataset.nyaBrowseOld='';proxy.translate=false;applyUITypography(proxy)}
 if(row.childNodes.length||proxy)return {mount,row:row.childNodes.length?row:null,strike,proxy};
}
function openDetail(event:MouseEvent,cfg:Preferences){
 if(!event.isTrusted||event.defaultPrevented||event.button!==0||event.ctrlKey||event.altKey||event.shiftKey||event.metaKey||event.detail===0||!(event.target instanceof Element))return;
 const anchor=event.target.closest<HTMLAnchorElement>('a[href]');
 if(!anchor?.matches(listings)||anchor.hasAttribute('download')||event.target.closest('button,input,textarea,select,label,object,[contenteditable],[role="button"],[aria-haspopup],.bookmarkBadgeContainer,.bookmarkServiceBadgeContainer,[class*="BookmarkServiceBadge"],[class*="ArtistLinkBoundary"],.slider-control-bottomcenter,.actionButton,'+warning))return;
 const href=anchor.href,kind=detailKind(href);
 if(!kind||!publicBrowsePath(location.pathname)||anchor.matches(services)!==(kind==='service'))return;
 const mode=kind==='service'?cfg.browseServiceOpen:cfg.browseProductOpen;
 if(!['foreground','background'].includes(mode)||!chrome.runtime?.id)return;
 const before=location.href;
 event.preventDefault();event.stopImmediatePropagation();
 const fallback=()=>{if(location.href===before&&anchor.isConnected&&anchor.href===href)location.assign(href)};
 chrome.runtime.sendMessage({type:'browse-open',url:href}).then(r=>{if(!r?.ok)fallback()},fallback);
}

// Delegate only reversible per-preview native visibility toggles. An age gate,
// an unavailable thumbnail, or a "change settings" link is never a toggle.
function localToggle(w:HTMLElement){
 const button=w.querySelector<HTMLButtonElement>('.actionButton button[type="button"][aria-controls][aria-expanded="false"]:enabled');
 const id=button?.getAttribute('aria-controls'),media=id&&document.getElementById(id);
 if(!media||!w.parentElement?.contains(media)||!media.matches('img[src],video[src]')||!button.isConnected||button.closest('form,[aria-disabled="true"]'))return;
 return button;
}
export function createBrowseEnhancements(get:()=>Preferences){
 let signature='',hoverCards=false,observeCards=false,autoReveal=false;
 let view:MoneyView={main:'',secondary:'',locale:'en-US',columns:{}},frame=0,enabled=false,markers='',links=false;
 const pending=new Set<HTMLElement>(),mounted=new Map<HTMLElement,ReturnType<typeof makeRow>>(),revealed=new Map<HTMLElement,HTMLButtonElement>();
 const identity=new WeakMap<HTMLElement,MutationObserver>();
 const visible=new Set<HTMLElement>(),autoHosts=new Set<HTMLElement>();
 let io:IntersectionObserver;
 const style=document.createElement('style');style.dataset.nya='';style.textContent=styleText;
 const click=(e:MouseEvent)=>openDetail(e,get());
 function restore(host:HTMLElement){
  const button=revealed.get(host);revealed.delete(host);autoHosts.delete(host);
  if(button?.isConnected&&host.contains(button)&&button.getAttribute('aria-expanded')==='true')button.click();
 }
 function reveal(host:HTMLElement,hover:boolean){
  const p=get(),mode=host.matches('.notificationCoverMedia')?p.browseSensitiveNotice:host.matches(services)?p.browseSensitiveService:host.matches(products)?p.browseSensitiveProduct:p.browseSensitiveWork;
  if(mode!==(hover?'hover':'auto')||revealed.has(host))return;
  const w=host.querySelector<HTMLElement>(warning),button=w&&localToggle(w);
  if(button){revealed.set(host,button);if(!hover)autoHosts.add(host);button.click()}
 }
 function pointer(e:PointerEvent|FocusEvent){
  if(!e.isTrusted||!(e.target instanceof Element))return;
  const enter=e.type==='pointerover'||e.type==='focusin';
  const card=e.target.closest<HTMLElement>(listings);
  if(card&&!(e.relatedTarget instanceof Node&&card.contains(e.relatedTarget))){
   if(enter&&(hoverCards||observeCards&&!mounted.has(card))){pending.add(card);schedule()}
   else if(!enter&&hoverCards&&!card.matches(':hover,:focus-within')){pending.delete(card);drop(card)}
  }
  if(!('pointerType'in e)||e.pointerType==='touch')return;
  const host=e.target.closest<HTMLElement>(scope);
  if(!host||e.relatedTarget instanceof Node&&host.contains(e.relatedTarget))return;
  if(e.type==='pointerover')reveal(host,true);
  else if(revealed.has(host)&&!autoHosts.has(host))restore(host);
 }
 function drop(card:HTMLElement){
  identity.get(card)?.disconnect();identity.delete(card);
  const prior=mounted.get(card);
  if(prior){prior.row?.remove();prior.proxy?.remove();card.removeAttribute('data-nya-browse-card');mounted.delete(card)}
 }
 function render(card:HTMLElement){
  if(!card.isConnected){drop(card);restore(card);return}
  if(card.matches(warning)){const host=card.closest<HTMLElement>(scope);if(host)reveal(host,false);return}
  if(!card.matches(listings)||hoverCards&&!card.matches(':hover,:focus-within')){drop(card);return}
  const next=makeRow(card,view),prior=mounted.get(card);
  if(!next){drop(card);return}
  const mode=get().browseCardInfo;
  if(prior&&prior.mount===next.mount&&prior.strike===next.strike&&(!prior.row||prior.row.isConnected)&&(!prior.proxy||prior.proxy.isConnected)&&prior.row?.outerHTML===next.row?.outerHTML&&prior.proxy?.outerHTML===next.proxy?.outerHTML&&card.dataset.nyaBrowseCard===mode)return;
  drop(card);
  if(next.row)next.mount.after(next.row);
  if(next.proxy)next.strike.after(next.proxy);
  card.dataset.nyaBrowseCard=mode;mounted.set(card,next);
  if(card instanceof HTMLAnchorElement){
   const href=card.href;
   const changed=new MutationObserver(()=>{
    if(card.href===href)return;
    drop(card);
    if(card.isConnected&&(visible.has(card)||hoverCards&&card.matches(':hover,:focus-within'))){pending.add(card);schedule()}
   });
   changed.observe(card,{attributes:true,attributeFilter:['href']});identity.set(card,changed);
  }
 }
 function flush(){
  frame=0;
  let left=20;
  for(const card of pending){pending.delete(card);render(card);if(!--left)break}
  if(pending.size)frame=requestAnimationFrame(flush);
 }
 function enqueue(node:Element){
  if(!(node instanceof HTMLElement)||node.closest('[data-nya]'))return;
  if(node.matches(markers))io.observe(node);
  node.querySelectorAll<HTMLElement>(markers).forEach(c=>io.observe(c));
 }
 function schedule(){if(!frame&&pending.size)frame=requestAnimationFrame(flush)}
 function changes(records:readonly MutationRecord[]){
  if(!enabled||!markers&&!mounted.size)return;
  const removed=(n:HTMLElement)=>{io?.unobserve(n);visible.delete(n);pending.delete(n);drop(n);restore(n)};
  for(const r of records){
   if(r.target instanceof Element&&r.target.closest('[data-nya]'))continue;
   if(r.type==='attributes'&&r.attributeName!=='href')continue;
   if(markers)for(const n of r.addedNodes)if(n instanceof HTMLElement)enqueue(n);
   for(const n of r.removedNodes)if(n instanceof HTMLElement&&!n.isConnected&&!n.matches('[data-nya]')){
    if(n.matches(scope+','+warning))removed(n);
    n.querySelectorAll<HTMLElement>(scope+','+warning).forEach(removed);
   }
   if((observeCards||hoverCards)&&(r.type!=='childList'||[...r.addedNodes,...r.removedNodes].some(n=>!(n instanceof Element&&n.matches('[data-nya]'))))){
    const card=(r.target instanceof Element?r.target:r.target.parentElement)?.closest<HTMLElement>(listings);
    if(card&&(visible.has(card)||mounted.has(card)))pending.add(card);
   }
  }
  schedule();
 }
 function dispose(){
  signature='';io?.disconnect();io=undefined;visible.clear();
  document.removeEventListener('focusin',pointer,true);document.removeEventListener('focusout',pointer,true);
  enabled=links=false;markers='';cancelAnimationFrame(frame);frame=0;pending.clear();
  document.removeEventListener('click',click,true);document.removeEventListener('pointerover',pointer,true);document.removeEventListener('pointerout',pointer,true);
  for(const c of mounted.keys())drop(c);for(const c of revealed.keys())restore(c);style.remove();
 }
 function sync(){
  const p=get(),allowed=publicBrowsePath(location.pathname);
  const next=JSON.stringify([location.pathname,uiPackSignature(),p.browseCardInfo,p.browseProductOpen,p.browseServiceOpen,p.browseSensitiveProduct,p.browseSensitiveNotice,p.browseSensitiveService,p.browseSensitiveWork]);
  if(signature===next)return;
  dispose();signature=next;
  if(location.origin!=='https://vgen.co')return;
  links=allowed&&[p.browseServiceOpen,p.browseProductOpen].some(v=>v==='foreground'||v==='background');
  if(links)document.addEventListener('click',click,true);
  const cards=allowed&&['hover','always'].includes(p.browseCardInfo);
  const sensitive=[p.browseSensitiveWork,p.browseSensitiveNotice,p.browseSensitiveService,p.browseSensitiveProduct];
  hoverCards=cards&&p.browseCardInfo==='hover';observeCards=cards&&!hoverCards;autoReveal=sensitive.includes('auto');
  if(cards){document.addEventListener('focusin',pointer,true);document.addEventListener('focusout',pointer,true)}
  if(cards||sensitive.includes('hover')){document.addEventListener('pointerover',pointer,true);document.addEventListener('pointerout',pointer,true)}
  markers=[observeCards&&listings,autoReveal&&warning].filter(Boolean).join(',');
  enabled=!!markers||hoverCards;
  if(!enabled)return;
  if(cards)document.head?.append(style);
  if(!markers)return;
  const watcher=new IntersectionObserver(entries=>{
   if(io!==watcher)return;
   for(const e of entries){
    const target=e.target as HTMLElement;
    if(e.isIntersecting){visible.add(target);pending.add(target)}
    else{visible.delete(target);pending.delete(target)}
   }
   schedule();
  },{rootMargin:autoReveal?'0px':'160px'});
  io=watcher;
  document.querySelectorAll<HTMLElement>(markers).forEach(c=>watcher.observe(c));
 }
 return {sync,changes,dispose,money(next:MoneyView){view=next;if(enabled){for(const c of visible)pending.add(c);if(hoverCards)mounted.forEach((_,c)=>pending.add(c));schedule()}}};
}

