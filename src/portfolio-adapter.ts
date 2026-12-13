import {displayPortfolioMetrics,portfolioMetrics,statsStyle,type StatLabels} from './portfolio-stats';
import {reactValue} from './stream-chat-adapter';
import {nativeAccent} from './native-accent';
import {tapClientReviewChunk} from './client-review-data';
import {tapClientReviewChatChunk} from './client-review-chat';
import {interceptNoticeChunk} from './notification-pages';
import {mountHomeFeedCardFlow,observeHomeFeedCard} from './home-card-layout';
import {createPortfolioSession,isIds,sameIds,type PortfolioNative,type PortfolioOrder,type PortfolioSlot} from './portfolio-order';

import {animateMasonry,readCardBoxes,gridSelector,liftCard} from './portfolio-motion';

import {insertionSlot} from './portfolio-geometry';
import {edgeScrollStep,edgeScrollVelocity} from './portfolio-edge-scroll';
import {mountTitleStyle,observePortfolioTitle} from './portfolio-title';
import {findMasonryFactory} from './portfolio-module';

// Reads require a known Masonry ABI; new builds must also prove the native reorder write contract.
const orderReleases=new Set(['8d5ca76','f176102']);
const page=()=>location.pathname.replace(/\/$/,'')==='/creator/portfolio';
const scope='[class*="portfolio__Container"]';
const nativeDialog='[class*="ReorderShowcasesModal__Container"]';
const heading='[class*="CreatorPageHeading__Heading"] > [class*="CreatorPageHeading__Actions"]';
const nativeButton='[class*="Button__ButtonElement"],[class*="vg__sc-f26cb67a-0"]';
const filterSelector='[class*="ShowcasesScreenHeader__AdminFiltersRow"] .swipeableFilters label[class*="TextToggle__Container"]';
type Labels=StatLabels&{reorder:string;finish:string;list:string;drag:string;saved:string;saving:string;saveFailed:string;failed:string;outdated:string};
const english:Labels={views:'Views',likes:'Likes',reorder:'Reorder',finish:'Done',list:'List reorder',drag:'Drag to reorder',saved:'Autosaved',saving:'Saving order…',saveFailed:'Save failed',failed:'Order not confirmed; current order restored.',outdated:'Refresh before reordering again.'};

function css(root:Document){
 const node=root.createElement('style');node.dataset.nya='';
 node.textContent=`
 [data-nya-order-native]{display:none!important}
 [data-nya-order-toolbar]{display:inline-flex;align-items:center;gap:.5rem;white-space:nowrap;flex:none;font-family:inherit}
 [data-nya-order-launch]{display:inline-flex;align-items:center;box-sizing:border-box;height:2.25rem;border-radius:2.75rem;
  background:var(--theme-BLACK-LIGHTEST-0,#e7e8ed);color:var(--theme-BLACK,#191b21)}
 [data-nya-order-launch] button{font-family:inherit;font-weight:600;font-size:.875rem;line-height:1rem;
  display:flex;align-items:center;justify-content:center;gap:.25rem;white-space:nowrap;color:inherit;border:0;border-radius:inherit;background:none;height:100%;cursor:pointer}
 [data-nya-order-launch] button:hover{background:color-mix(in srgb,currentColor 10%,transparent)}
 [data-nya-order-launch] button:focus-visible{outline:2px solid currentColor;outline-offset:-3px}
 [data-nya-order-launch] button:disabled{opacity:.78;cursor:grabbing}
 [data-nya-order-main]{width:8rem;padding-inline:.55rem;border-start-end-radius:0!important;border-end-end-radius:0!important}
 [data-nya-order-main] svg{width:1.25rem;height:1.25rem;flex:none}
 [data-nya-order-launch] [data-nya-order-list]{position:relative;width:2.35rem;padding:0;border-start-start-radius:0;border-end-start-radius:0}
 [data-nya-order-list]::before{content:'';position:absolute;inset-inline-start:0;inset-block:25%;border-inline-start:1px solid color-mix(in srgb,currentColor 23%,transparent)}
 [data-nya-order-toolbar][data-nya-order-mode="active"] [data-nya-order-launch]{background:${nativeAccent.fill} var(--theme-GRADIENT-RADIAL-HIGHLIGHTER,none) center/200% 200%;color:${nativeAccent.ink}}
 [data-nya-order-toolbar][data-nya-order-mode="active"] [data-nya-order-main] svg,[data-nya-order-toolbar][data-nya-order-mode="active"] [data-nya-order-main] svg path{fill:currentColor}
 [data-nya-order-status]{width:8.4rem;flex:none;display:flex;align-items:center;justify-content:flex-end;gap:.25rem;white-space:nowrap;
  color:var(--theme-BLACK-LIGHTEST-2,#747583);font-size:.8rem;font-weight:600;line-height:1rem}
 [data-nya-order-status] span{min-width:0;overflow:hidden;text-overflow:ellipsis;padding-block:1px}
 [data-nya-order-status] svg{flex:none}
 [data-nya-order-save="failed"]{color:var(--theme-ERROR,#b34757)}
 [data-nya-order-toolbar][data-nya-order-mode="idle"] [data-nya-order-status]{display:none}
 @media(max-width:680px){[data-nya-order-status]{width:auto}[data-nya-order-status] span{display:none}}
 [data-nya-order-filter]{opacity:.45}
 [data-nya-order-card]{width:100%;height:100%;position:relative;isolation:isolate}
 [data-nya-order-card][data-nya-order-picked]{visibility:hidden}
 [data-nya-order-handle]{position:absolute;inset-block-start:8px;inset-inline-start:50%;translate:-50% 0;z-index:4;display:grid;place-items:center;
  width:min(clamp(38px,calc(100% - 154px),108px),calc(100% - 16px));height:32px;padding:0;border:0;border-radius:99px;background:#221e2baa;color:#f6f5fb;
  backdrop-filter:blur(12px);box-shadow:0 1px 3px #150f2630;cursor:grab;touch-action:none}
 [data-nya-order-handle]:hover{background:#221e2bca}
 [data-nya-order-handle] svg{pointer-events:none}
 [data-nya-order-ghost]{position:fixed;inset:0 auto auto 0;z-index:2147483000;pointer-events:none;will-change:transform}
 [data-nya-order-ghost]>div{width:100%;height:100%;position:relative;border-radius:1rem;overflow:hidden;box-shadow:0 10px 35px #160e245e,0 2px 5px #160e2439;
  transform:scale(1.02);transform-origin:center;animation:nya-order-lift 135ms ease-out}
 @keyframes nya-order-lift{from{transform:scale(1);box-shadow:0 1px 4px #160e2439}}
 @media(prefers-reduced-motion:reduce){[data-nya-order-ghost]>div{transform:none;animation:none}}
 body[data-nya-order-drag],body[data-nya-order-drag] *{cursor:grabbing!important;user-select:none}
`;
 root.head?.append(node);return node;
}
type Session=ReturnType<typeof createPortfolioSession>;
function grip(jsx:any){
 return jsx('svg',{viewBox:'0 0 24 16',width:24,height:16,fill:'currentColor','aria-hidden':'true',
  children:[5,12,19].flatMap(cx=>[4.5,11.5].map(cy=>jsx('circle',{cx,cy,r:1.55},cx+':'+cy)))});
}
const listIcon='<svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5h13v2H8zm0 6h13v2H8zm0 6h13v2H8zM3 5h2v2H3zm0 6h2v2H3zm0 6h2v2H3z"/></svg>';
const saveIcon='<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path fill="currentColor" stroke="none" d="M17 3H5C3.9 3 3 3.9 3 5V19C3 20.1 3.9 21 5 21H19C20.1 21 21 20.1 21 19V7L17 3ZM12 19A3 3 0 1 1 12 13A3 3 0 0 1 12 19ZM15 9H5V5H15Z"/></svg>';
function originalText(node:HTMLElement){
 const text=node.querySelector<HTMLElement>('.text');
 if(!text)return '';
 const key=Object.keys(text).find(key=>key.startsWith('__reactProps$'));
 const original=key&&(text as any)[key]?.children;
 return (typeof original==='string'?original:text.textContent).trim();
}
function nativeLauncher(){
 const visible=[...document.querySelectorAll<HTMLElement>(scope+' '+heading)].filter(node=>node.getClientRects().length);
 if(visible.length!==1)return;
 const [row]=visible;
 const buttons=[...row.children].filter((e):e is HTMLButtonElement=>e instanceof HTMLButtonElement&&e.matches(nativeButton));
 if(buttons.length!==2)return;
 const [reorder,create]=buttons;
 if(reorder.disabled||!reorder.querySelector('svg path')||!create.querySelector('svg path'))return;
 if(!/^(Reorder|调整顺序|調整順序)$/.test(originalText(reorder))||!/^(New|新建|新增)$/.test(originalText(create)))return;
 return reorder;
}
function makeToolbar(session:Session,words:()=>Labels,enabled:()=>boolean,canLaunch:(ready:boolean)=>void){
 let entry:{button:HTMLButtonElement;wrap:HTMLElement;main:HTMLButtonElement;list:HTMLButtonElement;status:HTMLElement;message:HTMLElement;label:HTMLElement};
 let style:HTMLStyleElement,filter:HTMLElement,filterInert=false,frame=0,outdated:HTMLElement;
 function unlock(){
  if(filter){delete filter.dataset.nyaOrderFilter;filter.inert=filterInert;filter=undefined}
 }
 function remove(){
  if(!entry)return;
  entry.wrap.remove();delete entry.button.dataset.nyaOrderNative;entry=undefined;
 }
 function sync(){
  const snap=session.get(),active=snap.status!=='idle'&&snap.status!=='outdated';
  const available=page()&&enabled()&&session.available();
  const button=available?nativeLauncher():undefined;
  canLaunch(!!button&&snap.status!=='outdated');
  if(entry?.button!==button||snap.status==='outdated')remove();
  if(!button||snap.status!=='outdated'){outdated?.remove();outdated=undefined}
  if(button&&snap.status==='outdated'&&!outdated){
   outdated=document.createElement('small');outdated.dataset.nya='';outdated.setAttribute('role','status');outdated.textContent=words().outdated;
   button.before(outdated);
  }
  if(!button||snap.status==='outdated'){unlock();if(active)void session.finish();return}
  if(!entry){
   style??=css(document);
   const wrap=document.createElement('span');wrap.dataset.nya='';wrap.dataset.nyaOrderToolbar='';
   const controls=document.createElement('span');controls.dataset.nyaOrderLaunch='';
   const main=document.createElement('button');main.type='button';main.dataset.nyaOrderMain='';
   const list=document.createElement('button');list.type='button';list.dataset.nyaOrderList='';list.innerHTML=listIcon;
   const label=document.createElement('span');
   const reorderIcon=button.querySelector('svg').cloneNode(true) as SVGElement;
   reorderIcon.setAttribute('aria-hidden','true');reorderIcon.removeAttribute('id');
   main.append(reorderIcon,label);
   const status=document.createElement('small');status.dataset.nyaOrderStatus='';status.setAttribute('role','status');status.innerHTML=saveIcon;
   const message=document.createElement('span');status.append(message);controls.append(main,list);wrap.append(status,controls);
   // Preserve the original React node and its native list handler. Only its visual substitute is new.
   button.after(wrap);button.dataset.nyaOrderNative='';
   main.onclick=()=>{if(session.get().status==='idle')session.open();else void session.finish()};
   list.onclick=async()=>{
    if(session.get().status!=='idle'&&!await session.finish())return;
    if(button.isConnected&&nativeLauncher()===button&&!document.querySelector(nativeDialog))button.click();
   };
   entry={button,wrap,main,list,status,message,label};
  }
  const left=active?document.querySelector<HTMLElement>(scope+' '+filterSelector):undefined;
  if(left!==filter){unlock();if(left){filter=left;filterInert=left.inert;left.inert=true;left.dataset.nyaOrderFilter=''}}
  const labels=words(),next=active?labels.finish:labels.reorder;
  if(entry.label.textContent!==next)entry.label.textContent=next;
  entry.list.title=labels.list;entry.list.setAttribute('aria-label',labels.list);
  if(entry.wrap.dataset.nyaOrderMode!==(active?'active':'idle'))entry.wrap.dataset.nyaOrderMode=active?'active':'idle';
  entry.main.disabled=snap.status==='dragging';entry.list.disabled=entry.main.disabled;
  const state=snap.saving?'saving':snap.status==='failed'?'failed':'saved';
  const status=state==='saving'?labels.saving:state==='failed'?labels.saveFailed:labels.saved;
  if(entry.message.textContent!==status)entry.message.textContent=status;
  const detail=state==='failed'?labels.failed:status;
  if(entry.status.title!==detail)entry.status.title=detail;
  if(entry.status.dataset.nyaOrderSave!==state)entry.status.dataset.nyaOrderSave=state;
 }
 const unsubscribe=session.subscribe(sync);
 const schedule=()=>{if(!frame)frame=requestAnimationFrame(()=>{frame=0;sync()})};
 const observer=new MutationObserver(records=>{if(records.some(r=>!((r.target as Element).closest?.('[data-nya]'))))schedule()});
 observer.observe(document.body,{subtree:true,childList:true,characterData:true});
 window.addEventListener('resize',schedule);
 schedule();
 return {sync,schedule,dispose:()=>{unsubscribe();window.removeEventListener('resize',schedule);observer.disconnect();cancelAnimationFrame(frame);unlock();remove();outdated?.remove();style?.remove()}};
}
function pointer(session:Session,start:PointerEvent,owner:HTMLElement){
 const id=owner.dataset.nyaOrderHandle;
 if(!start.isTrusted||start.button!==0||!start.isPrimary||!session.start(id))return;
 const lifted=liftCard(owner,start.clientX,start.clientY);
 if(!lifted){session.cancel();return}
 start.preventDefault();start.stopPropagation();
 let x=start.clientX,y=start.clientY,lastX=x,lastY=y,frame=0,scrolling=false,closed=false;
 let prevFrame=performance.now(),carry=0,lastScroller:HTMLElement|null=null;
 let previous:PortfolioSlot,sinceChange={x,y};
 const pid=start.pointerId;
 document.body.dataset.nyaOrderDrag='';
 const previousScroll=new Map<HTMLElement,string>();
 const listen=new AbortController(),signal=listen.signal;
 function targetAt(grid:HTMLElement,force=false){
  if(!force&&Math.hypot(x-lastX,y-lastY)<4)return;
  lastX=x;lastY=y;
  const ids=session.get().preview;if(!ids)return;
  const next=insertionSlot({cards:readCardBoxes(grid),ids,source:id,point:{x,y},sinceChange,previous,scrolling:force});
  if(next&&session.over(next)){previous=next;sinceChange={x,y}}
 }
 const frameUpdate=(time:number)=>{
  if(!page()||session.get().status!=='dragging'){done(false);return}
  const grid=document.querySelector<HTMLElement>(gridSelector);
  if(!grid||!grid.isConnected||document.querySelector(nativeDialog)){done(false);return}
  lifted.move(x,y);targetAt(grid,scrolling);
  let scroll=document.scrollingElement as HTMLElement;
  for(let node=grid.parentElement;node&&node!==document.body;node=node.parentElement){
   if(/auto|scroll/.test(getComputedStyle(node).overflowY)&&node.scrollHeight>node.clientHeight){scroll=node;break}
  }
  const rect=scroll===document.scrollingElement?null:scroll.getBoundingClientRect();
  const top=rect?Math.max(0,rect.top+scroll.clientTop):0;
  const bottom=rect?Math.min(innerHeight,rect.top+scroll.clientTop+scroll.clientHeight):innerHeight;
  const {distance,carry:remaining}=edgeScrollStep(edgeScrollVelocity(y,top,bottom),time-prevFrame,lastScroller===scroll?carry:0);
  carry=remaining;prevFrame=time;lastScroller=scroll;
  scrolling=false;
  if(distance){
   if(!previousScroll.has(scroll)){previousScroll.set(scroll,scroll.style.scrollBehavior);scroll.style.scrollBehavior='auto'}
   const old=scroll.scrollTop;scroll.scrollTop+=distance;scrolling=old!==scroll.scrollTop;
   if(!scrolling)carry=0;
  }
  frame=requestAnimationFrame(frameUpdate);
 };
 function done(commit:boolean){
  if(closed)return;
  closed=true;listen.abort();unsubscribe();cancelAnimationFrame(frame);delete document.body.dataset.nyaOrderDrag;lifted.dispose();
  for(const [node,value] of previousScroll)node.style.scrollBehavior=value;
  if(commit)void session.release();else session.cancel();
 }
 window.addEventListener('pointermove',e=>{
  if(!e.isTrusted||e.pointerId!==pid)return;
  if(e.buttons===0){done(false);return}
  x=e.clientX;y=e.clientY;e.preventDefault();
 },{signal,capture:true,passive:false});
 window.addEventListener('pointerup',e=>{
  if(!e.isTrusted||e.pointerId!==pid)return;
  const grid=document.querySelector<HTMLElement>(gridSelector);
  if(!grid?.contains(document.elementFromPoint(e.clientX,e.clientY))||document.querySelector(nativeDialog)){done(false);return}
  x=e.clientX;y=e.clientY;targetAt(grid,scrolling);done(true);
 },{signal,capture:true});
 window.addEventListener('pointercancel',e=>{if(e.isTrusted&&e.pointerId===pid)done(false)},{signal,capture:true});
 window.addEventListener('keydown',e=>{if(e.isTrusted&&e.key==='Escape'){e.preventDefault();e.stopPropagation();done(false)}},{signal,capture:true});
 window.addEventListener('blur',()=>done(false),{signal});
 window.addEventListener('pagehide',()=>done(false),{signal});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)done(false)},{signal});
 const unsubscribe=session.subscribe(()=>{if(session.get().status!=='dragging')done(false)});
 frame=requestAnimationFrame(frameUpdate);
}
function nativeOrderRoute(entry:unknown[]){
 return entry.slice(1).some(part=>{
  if(typeof part!=='function')return false;
  const code=Function.prototype.toString.call(part);
  if(!code.includes('ReorderShowcasesModal')||!code.includes('.i(442474)')||!code.includes('.i(863376)'))return false;
  const endpoint='"/discoverability/portfolio/showcase-ordering/move"',at=code.indexOf(endpoint);
  if(at<0)return false;
  const args=code.slice(at+endpoint.length,at+200);
  return /^\s*,\s*\{(?:\s*body:\{showcaseID:[\w$]+,targetIndex:[\w$]+\},method:"POST"|\s*method:"POST",body:\{showcaseID:[\w$]+,targetIndex:[\w$]+\})\s*\}/.test(args);
 });
}
function nativeOrderBindings(api:unknown,ordering:any){
 return typeof api==='function'&&typeof ordering?.B==='function'&&typeof ordering?.J==='function'&&
  ['skipAuthRefresh','signal','JSON.stringify'].every(key=>Function.prototype.toString.call(api).includes(key))&&
  Function.prototype.toString.call(ordering.B).includes('"SHOWCASE-ORDERING/SET"')&&
  Function.prototype.toString.call(ordering.J).includes('"SHOWCASE-ORDERING/CLEAR-ERROR"');
}
function nativeChunkRelease(record:unknown[]):string|undefined{
 const first=record[0];const address=first instanceof HTMLScriptElement?first.src:typeof first==='string'?first:'';
 try{
  const url=new URL(address,location.href);
  if(url.origin==='https://assets.vgen.co'&&!url.username&&!url.password)return /^\/([a-f0-9]{7,40})\/_next\/static\/chunks\/[\w.-]+\.js$/.exec(url.pathname)?.[1];
 }catch{}
}
type Options={enabled:boolean;stats?:boolean;blockTitleTranslation?:boolean;labels?:Partial<Labels>};
export function installPortfolioAdapter(){
 let config:Options={enabled:false,blockTitleTranslation:true};
 let notifyConfig=(_layout:boolean)=>{};
 let selected:Session, toolbar:ReturnType<typeof makeToolbar>, ordinal=0, lastOrder:PortfolioOrder,lastSession:Session;
 const words=()=>({...english,...config.labels});
 const win=window as Window&{TURBOPACK?:{push:Function}};
 const old=Object.getOwnPropertyDescriptor(win,'TURBOPACK');
 if(old&&!old.configurable)return (_:Options)=>{};
 const seen=new WeakSet<object>(),wrapped=new WeakMap<Function,Map<string,Function>>();
 let loader=win.TURBOPACK,homeMeasureContext:any;
 const provenOrderRoutes=new Set(orderReleases);
 const wrap=(context:any, original:any,writable:()=>boolean)=>{
  const react=context.i(191788),jsx=context.i(391398).jsx;
  if(![react?.useSyncExternalStore,jsx].every(f=>typeof f==='function'))return original;
  homeMeasureContext??=react.createContext(null);
  function HomeTile({id,nativeHeight,update,children}:any){
   const ref=react.useRef(null);
   react.useLayoutEffect(()=>observeHomeFeedCard(ref.current,nativeHeight,extra=>update(id,extra)),[id,nativeHeight,update]);
   return jsx('div',{ref,'data-nya-home-feed-card':id,children});
  }
  function HomeFeed(props:any){
   const grid=react.useRef(null),extras=react.useRef(new Map<string,number>());
   const [eligible,setEligible]=react.useState(false);
   const [revision,remeasure]=react.useReducer((n:number)=>n+1,0);
   const measure=react.useCallback((id:string,n:number)=>{
    if((extras.current.get(id)||0)===n)return;
    if(n)extras.current.set(id,n);else extras.current.delete(id);
    remeasure();
   },[]);
   const ref=react.useCallback((node:HTMLElement)=>{
    grid.current=node;
    if(node)setEligible(node.matches('.showcaseInfiniteScrollContainer .showcaseListings > :is([role=list],[role=grid])'));
    if(typeof props.forwardedRef==='function')return props.forwardedRef(node);
    if(props.forwardedRef)props.forwardedRef.current=node;
   },[props.forwardedRef]);
   react.useLayoutEffect(()=>eligible?mountHomeFeedCardFlow(document):undefined,[eligible]);
   react.useEffect(()=>{
    if(!extras.current.size)return;
    const present=new Set(props.items.map(props.getItemKey));
    for(const id of extras.current.keys())if(!present.has(id))extras.current.delete(id);
   },[props.items,props.getItemKey]);
   const getExtraHeight=react.useCallback((item:any)=>props.getExtraHeight(item)+(extras.current.get(props.getItemKey(item))||0),
    [props.getExtraHeight,props.getItemKey,revision]);
   const renderItem=react.useCallback((item:any,layout:any)=>jsx(HomeTile,{id:props.getItemKey(item),nativeHeight:props.getExtraHeight(item),update:measure,children:props.renderItem(item,layout)}),
    [props.getItemKey,props.getExtraHeight,props.renderItem,measure]);
   const originalProps={...props,ref};
   delete originalProps.forwardedRef;
   const gridNode=jsx(original,eligible?{...originalProps,getExtraHeight,renderItem}:originalProps);
   return jsx(homeMeasureContext.Provider,{value:eligible?revision:null,children:gridNode});
  }
  let route:any;
  const stateCache=new WeakMap<object,{session:Session;who:{current:string}}>();
  const empty={status:'idle'} as const;
  function Tile({id,block,measure,children,draggable,picked,item,accountStore,stats}:{item:any;accountStore:any;stats?:StatLabels;id:string;block:boolean;measure:(id:string,n:number)=>void;children:any;draggable:boolean;picked:boolean}){
   const ref=react.useRef(null);
   react.useLayoutEffect(()=>{
    if(!stats)return;
    const store=accountStore??reactValue(ref.current,'store');
    if(typeof store?.getState!=='function')return;
    let clear:()=>void,prior:string;
    const sync=()=>{
     const value=portfolioMetrics(item,id,store.getState());
     const key=value?value.views+':'+value.likes:'';
     if(key===prior)return;
     prior=key;clear?.();clear=value?displayPortfolioMetrics(ref.current,value,stats):undefined;
    };
    sync();const unsubscribe=store.subscribe?.(sync);
    return ()=>{unsubscribe?.();clear?.()};
   },[id,item,accountStore,stats?.views,stats?.likes,stats?.locale,JSON.stringify(stats?.number)]);
   react.useLayoutEffect(()=>block?undefined:observePortfolioTitle(ref.current,n=>measure(id,n)),[id,block,measure]);
   return jsx('div',{ref,'data-nya-portfolio-tile':id,'data-nya-order-card':draggable?id:undefined,'data-nya-order-picked':picked?'':undefined,
    style:{width:'100%',height:'100%',position:'relative'},children});
  }
  function Ordered(props:any){
   const {api,ordering,useStore,useUser}=route;
   const user=useUser(),store=useStore();
   let state=stateCache.get(store);
   if(!state){
    const who={current:user};
    const native:PortfolioNative={store,user:()=>who.current,
     save:(id,index,signal)=>api('/discoverability/portfolio/showcase-ordering/move',{method:'POST',body:{showcaseID:id,targetIndex:index},signal,skipAuthRefresh:true}),
     read:(id,signal)=>api('/discoverability/portfolio/showcase-ordering/'+encodeURIComponent(id),{signal}),
     set:ids=>ordering.B({showcaseOrdering:{showcaseIDs:[...ids]}}),finish:()=>ordering.J()};
    state={session:createPortfolioSession(native),who};stateCache.set(store,state);
   }
   state.who.current=user;
   return jsx(Adapted,{...props,accountStore:store,session:state.session});
  }
  const noSubscribe=()=>()=>{},getEmpty=()=>empty;
  function Adapted({session,accountStore,...props}:any){
   const eligible=page()&&props.className==='masonryContainer'&&typeof props.getItemKey==='function'&&typeof props.renderItem==='function'&&Array.isArray(props.items);
   const snapshot=react.useSyncExternalStore(session?.subscribe??noSubscribe,session?.get??getEmpty,getEmpty);
   const [launchReady,setLaunchReady]=react.useState(false);
   const motion=react.useRef(null),extras=react.useRef(new Map<string,number>());
   const [revision,remeasure]=react.useReducer((n:number)=>n+1,0);
   const [block,applyBlock]=react.useState(config.blockTitleTranslation!==false);
   const measure=react.useCallback((id:string,n:number)=>{
    if((extras.current.get(id)||0)===n)return;
    if(n)extras.current.set(id,n);else extras.current.delete(id);
    ordinal++;remeasure();
   },[]);
   const getExtraHeight=react.useCallback((item:any)=>(props.getExtraHeight?.(item)||0)+(block?0:(extras.current.get(props.getItemKey(item))||0)),[props.getExtraHeight,props.getItemKey,block,revision]);
   react.useLayoutEffect(()=>{
    if(!eligible)return;
    const dispose=mountTitleStyle(document);
    const statsSheet=document.createElement('style');statsSheet.dataset.nya='';statsSheet.textContent=statsStyle;document.head.append(statsSheet);
    const notify=(layout:boolean)=>{if(layout){const value=config.blockTitleTranslation!==false;if(value)extras.current.clear();ordinal++;applyBlock(value)}remeasure()};
    notifyConfig=notify;
    return ()=>{dispose();statsSheet.remove();if(notifyConfig===notify)notifyConfig=()=>{}};
   },[eligible]);
   react.useLayoutEffect(()=>{
    if(!eligible||!session)return;
    selected=session;
    toolbar?.dispose();const bar=makeToolbar(session,words,()=>config.enabled,setLaunchReady);
    toolbar=bar;
    return ()=>{bar.dispose();if(toolbar===bar){toolbar=undefined;selected=undefined;void session.finish()}};
   },[eligible,session]);
   react.useEffect(()=>{if(eligible)toolbar?.schedule()});
   let items=props.items, renderItem=props.renderItem;
   const can=eligible&&!!session&&launchReady&&config.enabled&&['active','dragging','saving','failed'].includes(snapshot.status);
   react.useLayoutEffect(()=>{
    if(!can)return;
    const grid=document.querySelector<HTMLElement>(gridSelector);if(!grid)return;
    const animator=animateMasonry(grid);
    motion.current=animator;
    return ()=>{animator.dispose();motion.current=null};
   },[can,session]);
   react.useLayoutEffect(()=>{if(can)motion.current?.schedule()},[can,snapshot]);
   if(can){
    // Site card identity comes from its existing getItemKey; filtered items stay filtered.
    if(snapshot.preview&&isIds(snapshot.preview)){
     const byId=new Map(props.items.map((item:any)=>[props.getItemKey(item),item]));
     if(byId.size===props.items.length&&[...byId.keys()].every(id=>snapshot.preview.includes(id))){
      items=snapshot.preview.filter(id=>byId.has(id)).map(id=>byId.get(id));
     }
    }
   }
   if(eligible)renderItem=(item:any,layout:any)=>{
    const id=props.getItemKey(item),labels=words();
    const handle=can?jsx('button',{type:'button',title:labels.drag,'aria-label':labels.drag,
     'data-nya':'','data-nya-order-handle':id,onPointerDown:(e:any)=>pointer(session,e.nativeEvent,e.currentTarget),
     onClick:(e:any)=>{e.preventDefault();e.stopPropagation()},children:grip(jsx)}):null;
    return jsx(Tile,{id,item,accountStore,stats:config.stats?labels:undefined,block,measure,draggable:can,picked:can&&snapshot.dragging===id,children:[props.renderItem(item,layout),handle]});
   };
   if(eligible){
    // A fresh ordered input must discard the virtualizer's cached lane assignments. Its native
    // measure() performs that invalidation; no geometry calculation or DOM moves are ours.
    const ids=Array.isArray(items)?items.map(props.getItemKey):[];
    if(isIds(ids)){if(lastSession===session&&lastOrder&&!sameIds(ids,lastOrder))ordinal++;lastOrder=ids;lastSession=session}
   }
   return jsx(original,{...props,items,renderItem,getExtraHeight:eligible?getExtraHeight:props.getExtraHeight,ref:props.forwardedRef});
  }
  return react.forwardRef((props:any,ref:any)=>{
   if(page()&&props.className==='masonryContainer'&&typeof props.getDimensions==='function'&&typeof props.renderItem==='function'&&typeof props.getItemKey==='function'&&Array.isArray(props.items)&&(!props.items.length||typeof props.items[0]?.showcaseID==='string'&&props.getItemKey(props.items[0])===props.items[0].showcaseID)){
    if(writable()&&route===undefined)try{
     const useStore=context.i(422276).f,useUser=context.i(997843).f,api=context.i(442474).f,ordering=context.i(863376);
     route=[useStore,useUser].every(f=>typeof f==='function')&&nativeOrderBindings(api,ordering)?{useStore,useUser,api,ordering}:null;
    }catch{route=null}
    return jsx(route?Ordered:Adapted,{...props,forwardedRef:ref});
   }
   if(location.pathname==='/'&&!props.className&&typeof props.getItemKey==='function'&&typeof props.getDimensions==='function'&&
    typeof props.getExtraHeight==='function'&&typeof props.renderItem==='function'&&Array.isArray(props.items)&&
    typeof props.items[0]?.showcaseID==='string'&&props.getItemKey(props.items[0])===props.items[0].showcaseID)
    return jsx(HomeFeed,{...props,forwardedRef:ref});
   return jsx(original,{...props,ref});
  });
 };
 function intercept(entry:any){
  if(!Array.isArray(entry))return entry;
  const release=nativeChunkRelease(entry);if(!release)return entry;
  if(!provenOrderRoutes.has(release)&&nativeOrderRoute(entry))provenOrderRoutes.add(release);
  entry=tapClientReviewChatChunk(tapClientReviewChunk(interceptNoticeChunk(entry,release)));
  const found=findMasonryFactory(entry);
  if(!found)return entry;
  const {id:moduleId,index:factoryIndex,factory}=found,slot=release+':'+moduleId;
  let registered=wrapped.get(factory);
  if(!registered){registered=new Map();wrapped.set(factory,registered)}
  let next=registered.get(slot);
  if(!next){
   next=function(context:any,...rest:any[]){
    let react:any;
    return factory(new Proxy(context,{get(base,key){
     if(key==='s')return (exports:any[],id?:number)=>{
      if((id===moduleId||id===undefined)&&exports.length===3&&exports[0]==='f'&&exports[1]===0&&exports[2]?.$$typeof===Symbol.for('react.forward_ref')){
       try{return base.s(['f',0,wrap(base,exports[2],()=>provenOrderRoutes.has(release))],id)}catch{}
      }
      return base.s(exports,id);
     };
     if(key==='i')return (id:number)=>{
      const module=base.i(id);if(id!==463044)return module;
      react??=base.i(191788);
      return new Proxy(Object.create(null),{get(_unused,k){
       if((k!=='s'&&k!=='V')||typeof module[k]!=='function')return module[k];
       return (options:any)=>{
        const instance=module[k](options),epoch=ordinal,homeEpoch=react.useContext(homeMeasureContext);
        react.useLayoutEffect(()=>{
         if(typeof instance?.measure!=='function')return;
         if(homeEpoch)instance.measure();
         else if(epoch&&page()&&lastOrder?.length===options.count&&options.count&&options.getItemKey(0)===lastOrder[0])instance.measure();
        },[epoch,homeEpoch,instance]);
        return instance;
       };
      }});
     };
     const value=base[key];return typeof value==='function'?value.bind(base):value;
    }}),...rest);
   };
    registered.set(slot,next);
  }
  const copy=entry.slice();copy[factoryIndex]=next;return copy;
 }
 const hook=(obj:any)=>{
  if(!obj||typeof obj.push!=='function'||seen.has(obj))return;
  seen.add(obj);
  if(Array.isArray(obj))for(let index=0;index<obj.length;index++)obj[index]=intercept(obj[index]);
  const push=obj.push;
  obj.push=function(this:unknown,...entries:unknown[]){return push.apply(this,entries.map(intercept))};
 };
 try{
  hook(loader);
  Object.defineProperty(win,'TURBOPACK',{configurable:true,enumerable:true,get:()=>loader,set(value){loader=value;hook(value)}});
 }catch{}
 return (next:Options)=>{
  const changed=(config.blockTitleTranslation!==false)!==(next.blockTitleTranslation!==false);
  const statsChanged=config.stats!==next.stats||config.labels?.views!==next.labels?.views||config.labels?.likes!==next.labels?.likes||config.labels?.locale!==next.labels?.locale||JSON.stringify(config.labels?.number)!==JSON.stringify(next.labels?.number);
  config=next;if(changed||statsChanged)notifyConfig(changed);toolbar?.sync();
  if(!next.enabled&&selected)void selected.finish();
 };
}

