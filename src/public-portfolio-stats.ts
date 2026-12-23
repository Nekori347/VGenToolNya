import {displayPortfolioMetrics,statsStyle,type StatLabels} from './portfolio-stats';

export const publicPortfolioRoute=(path:string)=>/^\/(?!creator\/)[\w-]+\/portfolio\/?$/i.test(path);
export function publicSurface(){
 if(!publicPortfolioRoute(location.pathname))return;
 const list=document.querySelector<HTMLElement>('[class*="ShowcasesScreen__Container"] > .showcaseListings');
 const tabs=list?.closest<HTMLElement>('.tabs'),tab=tabs?.querySelector<HTMLElement>('.primaryTopLevelTabHeaders > [role="tab"].active');
 const row=tabs?.querySelector<HTMLElement>(':scope > .content');
 if(tab&&row?.contains(list))return {list,tab,row};
}

// Public cards get only the counts on the current native grid. No account,
// client, discovery cache or creator store fallback, even on one's own profile.
type Counts={views:number;likes:number};
export function publicCounts(rows:unknown[]){
 const map=new Map<string,Counts|null>();
 for(const r of rows as any[]){
  const id=r?.showcaseID;
  if(typeof id!=='string'||!id)continue;
  const views=r.viewCount,likes=r.likeCount;
  map.set(id,!map.has(id)&&r.isDraft!==true&&Number.isSafeInteger(views)&&views>=0&&Number.isSafeInteger(likes)&&likes>=0?{views,likes}:null);
 }
 return map;
}
function binding(card:HTMLElement){
 const key=Object.keys(card).find(k=>k.startsWith('__reactFiber$'));
 if(!key)return;
 const attached=(card as any)[key];
 for(const candidate of [attached,attached?.alternate]){
  if(!candidate||candidate.stateNode!==card)continue;
  let id:string,rows:unknown[];
  const seen=new Set<object>();
  for(let f=candidate;f&&!seen.has(f);f=f.return){
   seen.add(f);
   if(!rows){
    const p=f.memoizedProps;
    if(p?.className==='showcaseListing'&&typeof p.showcaseID==='string'){
     if(p.isDraft===true||id&&id!==p.showcaseID)break;
     id=p.showcaseID;
    }
    if(id&&p?.className==='masonryContainer'&&Array.isArray(p.items))rows=p.items;
   }
   // React may keep the previous commit attached to a recycled DOM node.
   if(!f.return&&f.stateNode?.current===f&&id&&rows)return {id,rows};
  }
 }
}
export function installPublicStats(){
 let labels:StatLabels|undefined,style:HTMLElement,frame=0;
 const active=new Map<HTMLElement,{key:string;dispose:()=>void}>();
 function clear(){
  watchGrid();active.forEach(entry=>entry.dispose());active.clear();style?.remove();style=undefined;
 }
 const nativeAction=new MutationObserver(records=>{
  if(records.some(r=>{
   const el=r.target as Element;
   return !el.closest('[data-nya]')&&!!el.closest('.showcaseListing :is(button,[role=button],[aria-pressed],[class*="like" i])');
  }))schedule();
 });
 let grid:HTMLElement|undefined;
 function watchGrid(next?:HTMLElement){
  if(grid===next)return;
  nativeAction.disconnect();grid=next;
  if(grid)nativeAction.observe(grid,{subtree:true,attributes:true,attributeFilter:['aria-pressed','class','title','aria-label']});
 }
 function reconcile(){
  frame=0;
  const surface=labels&&publicSurface();
  if(!surface){clear();return}
  watchGrid(surface.list);
  const seen=new Set<HTMLElement>(),indexes=new Map<unknown[],ReturnType<typeof publicCounts>>();
  for(const card of surface.list.querySelectorAll<HTMLElement>('.masonryContainer .showcaseListing')){
   const pair=binding(card);if(!pair)continue;
   let index=indexes.get(pair.rows);
   if(!index){index=publicCounts(pair.rows);indexes.set(pair.rows,index)}
   const m=index.get(pair.id);if(!m)continue;
   seen.add(card);
   const key=JSON.stringify([pair.id,m.views,m.likes]);
   const existing=active.get(card);
   if(existing?.key===key)continue;
   existing?.dispose();
   if(!style){style=document.createElement('style');style.dataset.nya='';style.textContent=statsStyle;document.head.append(style)}
   active.set(card,{key,dispose:displayPortfolioMetrics(card,m,labels,true)});
  }
  for(const [el,entry] of active)if(!seen.has(el)){entry.dispose();active.delete(el)}
 }
 const schedule=()=>{if(!frame)frame=requestAnimationFrame(reconcile)};
 const observer=new MutationObserver(records=>{
  if(records.some(r=>r.type==='attributes'? (r.target as Element).matches('.showcaseListing,.primaryTopLevelTabHeaders [role=tab],.masonryContainer [role=listitem]'):
   [...r.addedNodes,...r.removedNodes].some(n=>n instanceof Element&&!n.hasAttribute('data-nya')&&
    (n.matches('.showcaseListing,.showcaseListings,[role=tab]')||n.querySelector('.showcaseListing,.showcaseListings,[role=tab]')))))schedule();
 });
 const route=()=>{
  observer.disconnect();cancelAnimationFrame(frame);frame=0;clear();
  if(!labels||!publicPortfolioRoute(location.pathname))return;
  observer.observe(document,{childList:true,subtree:true,attributes:true,attributeFilter:['href','class']});
  schedule();
 };
 for(const event of ['nya-route','popstate','pageshow'])window.addEventListener(event,route);
 return (next?:StatLabels)=>{if(JSON.stringify(next)!==JSON.stringify(labels)){labels=next;route()}};
}
