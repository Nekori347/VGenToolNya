import {displayPortfolioMetrics,statsStyle,type StatLabels} from './portfolio-stats';
import {feedHome,feedGrid,feedCard,feedBranch} from './home-feed-surface';

export function readHomeFeedMetrics(card:HTMLAnchorElement){
 const hrefId=new URL(card.href).pathname.split('/').filter(Boolean).at(-1);
 const prop=Object.keys(card).find(k=>k.startsWith('__reactFiber$'));if(!prop)return;
 const attached=(card as any)[prop];
 for(const start of [attached,attached?.alternate]){
  if(start?.stateNode!==card)continue;
  let row:any, id:string|undefined;
  for(let f=start,d=0;f&&d<160;f=f.return,d++){
   if(!row&&d<14){
    const p=f.memoizedProps;
    if(p?.className==='showcaseListing'&&typeof p.showcaseID==='string')id=p.showcaseID;
    if(p?.showcase?.showcaseID===id&&id&&p.showcase.isDraft!==true)row=p.showcase;
   }
   if(!f.return&&f.stateNode?.current===f&&id===hrefId&&row&&Number.isSafeInteger(row.viewCount)&&row.viewCount>=0&&Number.isSafeInteger(row.likeCount)&&row.likeCount>=0)
    return {id,views:row.viewCount as number,likes:row.likeCount as number};
  }
 }
}
export function installHomeFeedStats(){
 let labels:StatLabels|undefined,grid:HTMLElement|null=null,io:IntersectionObserver|undefined,style:HTMLElement|undefined,frame=0,scanFrame=0;
 let hydrationRetries:number[]=[];
 const visible=new Set<HTMLAnchorElement>(),pending=new Set<HTMLAnchorElement>(),painted=new Map<HTMLAnchorElement,{key:string;box:HTMLElement;remove:()=>void}>();
 function clear(card:HTMLAnchorElement){painted.get(card)?.remove();painted.delete(card)}
 function unbind(){
  gridWatch.disconnect();hydrationRetries.forEach(clearTimeout);hydrationRetries=[];io?.disconnect();io=undefined;grid=null;visible.clear();pending.clear();
  cancelAnimationFrame(frame);frame=0;for(const card of painted.keys())clear(card);
 }
 function draw(){
  frame=0;
  let quota=16;
  for(const card of pending){
   pending.delete(card);
   if(!labels||!grid?.contains(card)||!visible.has(card)){clear(card);continue}
   const counts=readHomeFeedMetrics(card),box=card.querySelector<HTMLElement>('.showcaseContainer');
   if(!counts||!box){clear(card);continue}
   const key=counts.id+'|'+counts.views+'|'+counts.likes,prior=painted.get(card);
   if(prior?.key!==key||prior.box!==box||!box.querySelector('[data-nya-home-feed-stats]')){
    clear(card);painted.set(card,{key,box,remove:displayPortfolioMetrics(card,counts,labels,true,box)});
   }
   if(!--quota)break;
  }
  if(pending.size)frame=requestAnimationFrame(draw);
 }
 const schedule=()=>{if(!frame&&pending.size)frame=requestAnimationFrame(draw)};
 function elements(n:Node,action:(card:HTMLAnchorElement)=>void){
  if(!(n instanceof Element)||n.matches('[data-nya]'))return;
  if(n instanceof HTMLAnchorElement&&n.matches(feedCard))action(n);
  n.querySelectorAll<HTMLAnchorElement>(feedCard).forEach(action);
 }
 const gridWatch=new MutationObserver(records=>{
  for(const r of records){
   const target=r.target instanceof Element?r.target:r.target.parentElement;
   if(target?.closest('[data-nya]'))continue;
   if(r.type==='childList'){
    for(const n of r.removedNodes)if(!grid?.contains(n))elements(n,card=>{io?.unobserve(card);visible.delete(card);pending.delete(card);clear(card)});
    for(const n of r.addedNodes)elements(n,card=>io?.observe(card));
    if(![...r.addedNodes,...r.removedNodes].some(n=>!(n instanceof Element&&n.matches('[data-nya]'))))continue;
   }
   const card=target?.closest<HTMLAnchorElement>(feedCard);
   if(card&&visible.has(card)){if(r.attributeName==='href')clear(card);pending.add(card)}
  }
  schedule();
 });
 function bind(){
  scanFrame=0;
  const next=labels&&feedHome.test(location.pathname)?document.querySelector<HTMLElement>(feedGrid):null;
  if(next===grid)return;
  unbind();if(!next)return;
  grid=next;
  const watcher=new IntersectionObserver(entries=>{
   if(io!==watcher)return;
   for(const e of entries){
    const card=e.target as HTMLAnchorElement;
    if(e.isIntersecting){visible.add(card);pending.add(card)}
    else{visible.delete(card);pending.delete(card);clear(card)}
   }
   schedule();
  });
  io=watcher;grid.querySelectorAll<HTMLAnchorElement>(feedCard).forEach(card=>watcher.observe(card));
  gridWatch.observe(grid,{subtree:true,childList:true,attributes:true,attributeFilter:['href','aria-pressed','title']});
  // A prerendered tile can acquire its React binding without a visible DOM mutation.
  // Only retry unresolved visible tiles, twice during this grid's startup.
  hydrationRetries=[500,1700].map(delay=>window.setTimeout(()=>{
   for(const card of visible)if(!painted.has(card))pending.add(card);
   schedule();
  },delay));
 }
 const scheduleBind=()=>{if(!scanFrame)scanFrame=requestAnimationFrame(bind)};
 const detect=new MutationObserver(records=>{
  if(scanFrame)return;
  if(grid&&!grid.isConnected||records.some(r=>[...r.addedNodes].some(n=>n instanceof Element&&!n.matches('[data-nya]')&&(n.matches(feedBranch)||(!grid&&n.querySelector('.showcaseListings'))))))scheduleBind();
 });
 function route(){
  detect.disconnect();cancelAnimationFrame(scanFrame);scanFrame=0;unbind();style?.remove();style=undefined;
  if(!labels||!feedHome.test(location.pathname))return;
  style=document.createElement('style');style.dataset.nya='';style.textContent=statsStyle+`
    [data-nya-home-feed-stats]{left:5px!important;bottom:6px;gap:4px;font-size:11px;padding:3px 5px;max-width:calc(100% - 48px)}
    [data-nya-home-feed-stats]>span{min-width:0;overflow:hidden}
    [data-nya-home-feed-stats] svg{width:11px;height:11px}
  `;document.head?.append(style);
  detect.observe(document.body??document.documentElement,{subtree:true,childList:true});scheduleBind();
 }
 for(const name of ['nya-route','pageshow','popstate'])window.addEventListener(name,()=>{if(style||labels&&feedHome.test(location.pathname))route()});
 return (next?:StatLabels)=>{if(JSON.stringify(next)===JSON.stringify(labels))return;labels=next;route()};
}
