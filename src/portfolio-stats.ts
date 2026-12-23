import {protectOwnUI} from './locale/isolation';

export type StatLabels={views:string;likes:string;locale?:string;number?:Intl.NumberFormatOptions};
type Metrics={views:number;likes:number};
const count=(n:unknown):n is number=>Number.isSafeInteger(n)&&Number(n)>=0;
function numbers(row:any):Metrics|undefined{
 if(count(row?.viewCount)&&count(row?.likeCount))return {views:row.viewCount,likes:row.likeCount};
}
// Redux replaces this collection on changes. Index it once across visible tiles,
// not once per virtualized render. Never cache data between lists or accounts.
const indexes=new WeakMap<object,{account:string;byId:Map<string,any>}>();
export function portfolioMetrics(item:any,id:string,state:any):Metrics|undefined{
 const account=state?.session?.userID;
 if(typeof account!=='string'||!account||typeof id!=='string'||!id||item?.showcaseID!==id||
    item.isDraft===true||item.userID!=null&&item.userID!==account)return;
 const rows=state?.showcases?.showcases;
 if(Array.isArray(rows)){
  let index=indexes.get(rows);
  if(!index||index.account!==account){
   const byId=new Map<string,any>();
   for(const row of rows)if(row?.userID===account&&row.showcaseID){
    byId.set(row.showcaseID,byId.has(row.showcaseID)?null:row);
   }
   index={account,byId};indexes.set(rows,index);
  }
  const row=index.byId.get(id);
  if(!row||row.isDraft!==false)return;
  return numbers(row)??(item.userID===account&&item.isDraft===false?numbers(item):undefined);
 }
 if(item.userID===account&&item.isDraft===false)return numbers(item);
}

function portfolioNumber(locale:string|undefined,options:Intl.NumberFormatOptions){
 try{return new Intl.NumberFormat(locale||'en-US',options)}catch{return new Intl.NumberFormat('en-US',options.notation==='compact'?{notation:'compact',maximumFractionDigits:1}:{})}
}
export const localizedCompactCount=(n:number,locale?:string,number:Intl.NumberFormatOptions={})=>portfolioNumber(locale,n<1000?{...number,notation:'standard'}:{maximumFractionDigits:1,...number,notation:'compact'}).format(n);
export const compactCount=(n:number)=>localizedCompactCount(n);
const eye='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>';
const heart='<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 21 3.6 12.6C-2 6.5 6.6-.4 12 5.3 17.4-.4 26 6.5 20.4 12.6Z"/></svg>';
export const statsStyle=`
[data-nya-portfolio-stats]{position:absolute;bottom:7px;right:7px;z-index:1;pointer-events:none;
 display:inline-flex;align-items:center;gap:7px;padding:4px 8px;background:rgba(18,16,24,.72);color:white;
 font:600 12px/1.15 system-ui,sans-serif;font-variant-numeric:tabular-nums;border-radius:999px;
 white-space:nowrap;direction:ltr;box-sizing:border-box;max-width:calc(100% - 14px)}
[data-nya-portfolio-stats]>span{display:inline-flex;align-items:center;gap:3px}
[data-nya-portfolio-stats] svg{width:14px;height:14px;flex:none}
[data-nya-portfolio-stats][data-small]{font-size:10px;gap:4px;padding:3px 5px;right:4px;bottom:5px;max-width:calc(100% - 8px)}
[data-nya-portfolio-stats][data-small] svg{width:11px;height:11px}
[data-nya-portfolio-stats][data-nya-public-stats]{left:6px;right:auto;max-width:calc(100% - 48px)}
.showcaseContainer:hover>[data-nya-portfolio-stats][data-nya-public-stats]::before{left:0;right:auto}
[data-nya-portfolio-stats][hidden]{display:none!important}
.showcaseContainer:hover>[data-nya-portfolio-stats]::before{content:attr(aria-label);position:absolute;bottom:calc(100% + 4px);right:0;
 white-space:pre;padding:5px 8px;border-radius:8px;background:#14121bf0;font:500 11px/1.4 system-ui;text-align:start}
`;

// This is an absolute child of the actual media box, not the card/title or
// the virtualizer. Pointer events pass directly through to VGen.
export function displayPortfolioMetrics(tile:HTMLElement,value:Metrics,labels:StatLabels,isPublic=false,staticBox?:HTMLElement){
 const pill=protectOwnUI(document.createElement('span'));
 if(isPublic)pill.dataset.nyaPublicStats='';
 pill.dataset.nya='';pill.dataset.nyaPortfolioStats='';
 pill.setAttribute('role','img');
 pill.setAttribute('aria-label',labels.views+': '+portfolioNumber(labels.locale,{...labels.number,notation:'standard'}).format(value.views)+'\n'+labels.likes+': '+portfolioNumber(labels.locale,{...labels.number,notation:'standard'}).format(value.likes));
 for(const [icon,n] of [[eye,value.views],[heart,value.likes]] as const){
  const part=document.createElement('span');part.innerHTML=icon;part.append(localizedCompactCount(n,labels.locale,labels.number));pill.append(part);
 }
 if(staticBox){pill.dataset.nyaHomeFeedStats='';staticBox.append(pill);return ()=>pill.remove()}
 const size=new ResizeObserver(entries=>{
  for(const {target,contentRect} of entries)if(target===pill.parentElement){
   pill.toggleAttribute('data-small',contentRect.width<170);
   pill.hidden=contentRect.width<104||contentRect.height<62;
   if(isPublic&&!pill.hidden&&pill.scrollWidth>contentRect.width-47)pill.hidden=true;
  }
 });
 const place=()=>{
  const box=tile.querySelector<HTMLElement>('.showcaseListing .showcaseContainer');
  if(box===pill.parentElement)return;
  size.disconnect();pill.remove();
  if(box){box.append(pill);size.observe(box)}
 };
 const observer=new MutationObserver(place);
 observer.observe(tile,{subtree:true,childList:true});place();
 return ()=>{observer.disconnect();size.disconnect();pill.remove()};
}
