import {notificationOf,notificationsOf,pureNoticeKind} from './notification-activity';
import {configureNoticePages,fillNoticePanel,noticePanelClosed,noticePanelOpened,noticeStoreFor,noticePanelState,reconnectNoticePages,retryNoticePanel,watchNoticePages} from './notification-pages';
import {createDrawerListState,drawerStateCSS,type DrawerStateLabels,type DrawerStatus} from './drawer-list-state';

import {appendNoticeGroupIcon,type NoticeGroupKind as Kind} from './notification-group-icon';
type Options={enabled:boolean,likes:boolean,follows:boolean,labels:{likes:string,follows:string,count:string,state:DrawerStateLabels},typography?:{lang:string,dir:string,family:string,synthesis:string}};
const panelSelector='.menuContainer:has([class*="NotificationList__Container"])';
const listSelector='[class*="NotificationList__Container"] .listContent';
const css=drawerStateCSS+`
[data-nya-notice-panel].menuContainer{position:fixed!important;inset:var(--nya-notice-top,64px) 12px 12px auto!important;width:min(440px,calc(100vw - 24px))!important;height:auto!important;max-height:none!important}
[data-nya-notice-panel] > .contentSections{border-radius:24px!important;filter:none!important;box-shadow:0 8px 30px #16142439;animation:nya-notice-in .18s ease-out both}
@keyframes nya-notice-in{from{opacity:0;translate:12px 0}to{opacity:1;translate:0 0}}
@media(prefers-reduced-motion:reduce){[data-nya-notice-panel] > .contentSections{animation:none}}
[data-nya-notice-panel] [class*="NotificationList__Container"]{height:auto!important;min-height:0;flex:1 1 auto;display:flex;flex-direction:column;padding-block-end:0!important}
[data-nya-notice-panel] .listContent{position:relative;min-height:0;anchor-scope:all}
[data-nya-notice-list]{display:flex;flex-direction:column;min-height:0;box-sizing:border-box;position:relative;overflow:clip;margin:0}
[data-nya-notice-list] > li{flex-shrink:0}
[data-nya-notice-list][data-nya-first]::before,[data-nya-notice-list][data-nya-second]::after{content:"";display:block;height:4.25rem;flex:none;pointer-events:none}
[data-nya-notice-list][data-nya-first]::before{anchor-name:--nya-notice-first;order:-4}
[data-nya-notice-list][data-nya-second]::after{anchor-name:--nya-notice-second;order:-2}
[data-nya-notice-row=first]{order:-3}[data-nya-notice-row=second]{order:-1}
[data-nya-notice-list] > li[data-nya-notice-row]:not([data-nya-folded]) .notificationContent{padding-inline-start:calc(1rem + clamp(.625rem,3vw,1rem))!important}
[data-nya-notice-list] > li[data-nya-folded]{position:absolute!important;top:100%!important;left:0;width:1px!important;height:2px!important;margin:0!important;padding:0!important;overflow:hidden;visibility:hidden;pointer-events:none}
button[data-nya-notice-group]{box-sizing:border-box;position:absolute!important;top:0;inset-inline:0;width:100%;height:4.25rem;display:grid;grid-template-columns:2.5rem minmax(0,1fr) auto;align-items:start;column-gap:1.5rem;padding:.75rem 1rem;color:inherit;background:transparent;border:0;border-radius:12px;cursor:pointer;text-align:start;font:inherit;line-height:1.25;z-index:1}
button[data-nya-notice-group][data-nya-rank=first]{top:anchor(--nya-notice-first top)}
button[data-nya-notice-group][data-nya-rank=second]{top:anchor(--nya-notice-second top)}
button[data-nya-notice-group]:hover,button[data-nya-notice-group]:focus-visible{background:color-mix(in srgb,currentColor 7%,transparent)}
button[data-nya-notice-group]:focus-visible{outline:2px solid currentColor;outline-offset:-3px}
[data-nya-notice-group] .nya-disc{position:relative;display:grid;place-items:center;width:2.5rem;height:2.5rem;margin-block-start:.25rem;border-radius:50%;color:white;background:var(--theme-ERROR,#fb4f69)}
[data-nya-notice-group=follows] .nya-disc{background:var(--theme-ACCENT-4,#8653da)}
/* VGen NotificationDot's small outlined variant: 9px core, 2px fixed white ring. */
[data-nya-notice-group][data-nya-unread] .nya-disc::after{content:"";box-sizing:content-box;position:absolute;right:-.125rem;top:-.125rem;width:.5625rem;height:.5625rem;border:.125rem solid white;border-radius:.5625rem;background:var(--theme-GRADIENT-MARGARITA,linear-gradient(225deg,#ff7e26 .52%,#f85458 31.25%,#ff45a5 100%));pointer-events:none}
[data-nya-notice-group] .nya-disc svg{display:block;width:21px;height:21px;fill:currentColor}
/* VGen Notification: inline body within title, followed by the date; both share the native text rail. */
[data-nya-notice-group] .nya-info{display:block;min-width:0;text-align:start}
[data-nya-notice-group] .nya-title{display:block;font-size:.875rem;line-height:1.125rem;font-weight:440;margin:0 0 .125rem}
[data-nya-notice-group] .nya-info strong{font-size:inherit;font-weight:640}
[data-nya-notice-group] .nya-summary,[data-nya-notice-group] .nya-meta{color:var(--theme-BLACK-LIGHTEST-2,color-mix(in srgb,currentColor 60%,transparent));font-weight:440}
[data-nya-notice-group] .nya-meta{display:block;font-size:.813rem;line-height:.9375rem;margin:0}
[data-nya-notice-group] .nya-arrow{align-self:center;width:8px;height:8px;border:solid currentColor;border-width:0 2px 2px 0;transform:rotate(-45deg);margin-inline:5px;opacity:.72}
[data-nya-notice-group][aria-expanded=true] .nya-arrow{transform:rotate(45deg)}
`;
const mark=(e:HTMLElement,k:string,v:string)=>{if(e.getAttribute(k)!==v)e.setAttribute(k,v)};
const cardFor=(row:HTMLElement)=>row.querySelector('[class*="Notification__Container"],.vg__sc-50fe9bb-1')??row;
const modelFor=(row:HTMLElement)=>row?notificationOf(cardFor(row)):null;
function clearRow(el:HTMLElement){el.removeAttribute('data-nya-folded');el.removeAttribute('data-nya-notice-row')}
function groupButton(kind:Kind){
 const b=document.createElement('button');b.type='button';b.dataset.nyaNoticeGroup=kind;b.dataset.nya='';
 const icon=document.createElement('span');icon.className='nya-disc';icon.setAttribute('aria-hidden','true');
 appendNoticeGroupIcon(icon,kind);
 const info=document.createElement('span');info.className='nya-info';const title=document.createElement('span'),label=document.createElement('strong'),body=document.createElement('span'),meta=document.createElement('span');title.className='nya-title';body.className='nya-summary';meta.className='nya-meta';title.append(label,body);info.append(title,meta);
 const arrow=document.createElement('i');arrow.className='nya-arrow';arrow.setAttribute('aria-hidden','true');b.append(icon,info,arrow);return {b,label,body,meta};
}

/** DOM order differs from flex order once like/follow children are elevated.
 * Cache the last painted row in each order rail after mount/layout, not per scroll. */
function paintedNoticeTails(rows:readonly HTMLElement[]){
 const tails=new Map<string,HTMLElement>();
 for(let i=rows.length-1;i>=0&&tails.size<3;i--){
  const row=rows[i],rail=row.dataset.nyaNoticeRow??'normal';
  if(tails.has(rail)||!row.isConnected||row.hidden||row.hasAttribute('data-nya-folded')||!row.getClientRects().length)continue;
  const visibility=getComputedStyle(row).visibility;
  if(visibility!=='hidden'&&visibility!=='collapse')tails.set(rail,row);
 }
 return [...tails.values()];
}

export function createNotificationDrawer(){
 let cfg:Options,style:HTMLStyleElement,observer:MutationObserver,unwatch:()=>void,scheduled=false,panels=new Map<HTMLElement,ReturnType<typeof attach>>();
 function attach(panel:HTMLElement){
  let activeList:HTMLElement,scroller:HTMLElement,expanded=new Set<Kind>(),heads=new Map<Kind,ReturnType<typeof groupButton>>(),touchY=0,lastIntent=0,fillFrame=0;
  let fillAccount='',fillCategory='',unsub:()=>void,burst=0,lastCursor='';
  const burstLimit=8;
  let stateUI:ReturnType<typeof createDrawerListState>;
  let committedRows:HTMLElement[]=[],tails:HTMLElement[]=[];
  const measure=new ResizeObserver(()=>{tails=paintedNoticeTails(committedRows);fillShortPage()});
  const resetBurst=()=>{burst=0;lastCursor=''};
  let store:ReturnType<typeof noticeStoreFor>,wasVisible=false;
  function bindStore(){
   const found=scroller&&noticeStoreFor(scroller);
   if(found===store)return;
   unsub?.();store=found;
   let rendered=store?.getState()?.notifications?.notifications;
   unsub=store?.subscribe(()=>{
    const rows=store.getState()?.notifications?.notifications;
    if(rows!==rendered){rendered=rows;schedule()}
    fillShortPage();
   });
  }
  const visibility=new IntersectionObserver(entries=>{
   const visible=entries.at(-1)?.isIntersecting===true;
   const opening=visible&&!wasVisible,closing=!visible&&wasVisible;wasVisible=visible;
   if(closing)noticePanelClosed(scroller??panel);
   if(opening){resetBurst();noticePanelOpened(panel.querySelector(listSelector)??panel);fillShortPage()}
  });visibility.observe(panel);
  function drop(){cancelAnimationFrame(fillFrame);fillFrame=0;for(const {b} of heads.values())b.remove();heads.clear();expanded.clear();if(activeList){activeList.querySelectorAll<HTMLElement>(':scope > [data-nya-notice-row],:scope > [data-nya-folded]').forEach(clearRow);
    for(const a of ['data-nya-notice-list','data-nya-first','data-nya-second'])activeList.removeAttribute(a)}
   activeList=null;committedRows=[];tails=[]}
  // If folding leaves no scrollbar, one deliberate downward gesture requests the next *native* page.
  // Never loop based on DOM changes or create a separate request/read transition.
  function pageIntent(){
   const native=scroller&&noticePanelState(scroller);
   if(native){if(burst>=burstLimit){resetBurst();fillShortPage()}return}
   if(!heads.size||!scroller||!activeList?.querySelector('[data-nya-folded]')||scroller.scrollHeight>scroller.clientHeight+1||Date.now()-lastIntent<1000)return;
   lastIntent=Date.now();scroller.dispatchEvent(new Event('scroll'))}
  // Continue only while the committed list still has spare height. Pagination uses the
  // native frontier (which can be newer than visible cached history after a live update).
  function fillShortPage(){
   if(fillFrame||!wasVisible||!scroller)return;
   fillFrame=requestAnimationFrame(()=>{
    fillFrame=0;if(!wasVisible||!panel.isConnected||!scroller?.clientHeight)return;
    paintStatus();if(!activeList?.isConnected)return;
    // Folded rows are absolutely positioned and can inflate scrollHeight. Compare
    // painted ends of the normal/like/follow rails, not the DOM's final child.
    const bound=scroller.getBoundingClientRect().bottom;
    if(!tails.length&&!heads.size)return;
    if(tails.some(row=>row.getBoundingClientRect().bottom>=bound-1)||
      [...heads.values()].some(({b})=>b.getBoundingClientRect().bottom>=bound-1))return;
    bindStore();
    const root=store?.getState?.(),state=root?.notifications,account=root?.session?.userID;
    if(!account||!state?.activeCategory)return;
    if(fillAccount!==account||fillCategory!==state.activeCategory){resetBurst();fillAccount=account;fillCategory=state.activeCategory}
    const cursor=state.creationCutoffDate;
    if(lastCursor&&cursor!==lastCursor){burst++;lastCursor=''}
    paintStatus();
    if(!cursor||state.requestMoreNotifications||state.noMoreNotifications||burst>=burstLimit||
      !Array.isArray(state.notifications)||!state.notifications.length)return;
    const first=activeList.firstElementChild as HTMLElement,last=activeList.lastElementChild as HTMLElement;
    if(modelFor(first)?.notificationID!==state.notifications[0]?.notificationID||
      modelFor(last)?.notificationID!==state.notifications.at(-1)?.notificationID)return;
    if(fillNoticePanel(scroller,cursor))lastCursor=cursor;
   });
  }
  function paintStatus(){
   if(!stateUI||!scroller||!cfg.labels.state)return;
   const state=noticePanelState(scroller);
   if(cfg.typography){
    const {lang,dir,family,synthesis}=cfg.typography,element=stateUI.element;
    mark(element,'lang',lang);mark(element,'dir',dir);
    if(element.style.fontFamily!==family)element.style.fontFamily=family;
    if(element.style.fontSynthesis!==synthesis)element.style.fontSynthesis=synthesis;
   }
   const stages={head:'loading',tail:'next',retrying:'retrying',failed:'failed',empty:'empty',end:'end',ready:'idle'} as const;
   const hasRows=!!(state?.rows||activeList?.querySelector('li.notification'));
   const stage:DrawerStatus=state?(state.stage==='ready'&&burst>=burstLimit?'continue':state.stage==='head'&&hasRows?'idle':stages[state.stage]):'idle';
   stateUI.render(stage,hasRows,cfg.labels.state,stage==='failed'?()=>retryNoticePanel(scroller):stage==='continue'?()=>{resetBurst();fillShortPage()}:undefined);
  }
  const wheel=(e:WheelEvent)=>{if(e.deltaY>0)pageIntent()},touch=(e:TouchEvent)=>{touchY=e.touches[0]?.clientY??0},end=(e:TouchEvent)=>{if(touchY-(e.changedTouches[0]?.clientY??touchY)>20)pageIntent()};
  function bind(next:HTMLElement){if(scroller===next)return;scroller?.removeEventListener('wheel',wheel);scroller?.removeEventListener('touchstart',touch);scroller?.removeEventListener('touchend',end);
   if(wasVisible&&scroller)noticePanelClosed(scroller);unsub?.();unsub=undefined;measure.disconnect();stateUI?.dispose();stateUI=undefined;store=undefined;scroller=next;if(next){stateUI=createDrawerListState(next);measure.observe(next);if(wasVisible)noticePanelOpened(next)}next?.addEventListener('wheel',wheel,{passive:true});next?.addEventListener('touchstart',touch,{passive:true});next?.addEventListener('touchend',end,{passive:true})}
  function update(){
   mark(panel,'data-nya-notice-panel','');
   const head=panel.closest('header')??document.querySelector('header');const bottom=head?.getBoundingClientRect().bottom;
   const top=Math.round(bottom&&bottom>0&&bottom<160?bottom+4:64)+'px';if(panel.style.getPropertyValue('--nya-notice-top')!==top)panel.style.setProperty('--nya-notice-top',top);
   bind(panel.querySelector(listSelector));bindStore();
   const list=scroller?.querySelector<HTMLElement>(':scope > ul')??null;if(list!==activeList){drop();activeList=list;measure.disconnect();if(scroller)measure.observe(scroller);if(list)measure.observe(list)}
   if(!list){paintStatus();return}
   const rows=Array.from(list.children).filter((e):e is HTMLElement=>e instanceof HTMLElement&&e.matches('li.notification'));
   // Match painted rows to current native data; a read receipt may not mutate their DOM.
   const source=store?.getState()?.notifications?.notifications;
   const nativeRows=Array.isArray(source)?new Map(source.map(n=>[n?.notificationID,n])):null;
   type Group={kind:Kind,items:HTMLElement[],count:number,time:number,first:number,date:string,unread:boolean};
   const groups=new Map<Kind,Group>(),seen=new Set<string|number>();
   const models=notificationsOf(rows.map(cardFor));
   for(const [i,row]of rows.entries()){
    const n=models[i];const kind=pureNoticeKind(n);
    if(!kind||!cfg[kind]||(nativeRows&&pureNoticeKind(nativeRows.get(n.notificationID))!==kind)){clearRow(row);continue}
    let g=groups.get(kind);if(!g){g={kind,items:[],count:0,time:-1,first:i,date:'',unread:false};groups.set(kind,g)}
    g.items.push(row);
    const current=nativeRows?nativeRows.get(n.notificationID):n;
    if(current?.activityCode===n.activityCode&&current.isUnread===true)g.unread=true;
    // Count the native parent and its batched events once even across append/re-render.
    const parentId=n.notificationID??row;const units=[n,...(Array.isArray(n.batchedNotifications)?n.batchedNotifications:[])];
    for(const [j,u]of units.entries()){const id=u?.notificationID??(typeof u==='string'?u:null)??(typeof parentId==='string'?parentId+':'+j:null);if(id!=null&&seen.has(id))continue;if(id!=null)seen.add(id);g.count++}
    const created=typeof n.created==='number'?n.created:Date.parse(n.created);if(g.date===''||Number.isFinite(created)&&created>g.time){g.time=Number.isFinite(created)?created:-1;g.date=row.querySelector('.notificationDate')?.textContent?.trim()??''}
   }
   const ordered=[...groups.values()].sort((a,b)=>a.time>=0&&b.time>=0?b.time-a.time||a.first-b.first:a.first-b.first);
   list.toggleAttribute('data-nya-notice-list',ordered.length>0);list.toggleAttribute('data-nya-first',!!ordered[0]);list.toggleAttribute('data-nya-second',!!ordered[1]);
   for(const [kind,h]of heads)if(!groups.has(kind)){h.b.remove();heads.delete(kind);expanded.delete(kind)}
   for(const [i,g]of ordered.entries()){
    const rank=i?'second':'first';let h=heads.get(g.kind);if(!h){const kind=g.kind;h=groupButton(kind);heads.set(kind,h);h.b.onclick=()=>{if(expanded.has(kind))expanded.delete(kind);else expanded.add(kind);update()};scroller.append(h.b)}
    if(cfg.typography){
     const {lang,dir,family,synthesis}=cfg.typography;
     mark(h.b,'lang',lang);mark(h.b,'dir',dir);
     // VGen declares its fallback stack directly on strong/span; inheritance from the button is insufficient.
     for(const text of [h.label,h.body,h.meta]){
      if(text.style.fontFamily!==family||text.style.getPropertyPriority('font-family')!=='important')text.style.setProperty('font-family',family,'important');
      if(text.style.fontSynthesis!==synthesis)text.style.setProperty('font-synthesis',synthesis,'important');
     }
    }
    h.b.toggleAttribute('data-nya-unread',g.unread);
    mark(h.b,'data-nya-rank',rank);mark(h.b,'aria-expanded',String(expanded.has(g.kind)));
    if(h.label.textContent!==cfg.labels[g.kind])h.label.textContent=cfg.labels[g.kind];
    const count=' • '+cfg.labels.count.replace('__count__',String(g.count));if(h.body.textContent!==count)h.body.textContent=count;
    if(h.meta.textContent!==g.date)h.meta.textContent=g.date;
    for(const row of g.items){mark(row,'data-nya-notice-row',rank);row.toggleAttribute('data-nya-folded',!expanded.has(g.kind))}
   }
   committedRows=rows;tails=paintedNoticeTails(rows);
   fillShortPage();
  }
  return {update,dispose(){visibility.disconnect();if(wasVisible)noticePanelClosed(scroller??panel);drop();bind(null);panel.removeAttribute('data-nya-notice-panel');panel.style.removeProperty('--nya-notice-top')}};
 }
 const flush=()=>{scheduled=false;if(!cfg?.enabled)return;
  for(const [p,handler]of panels)if(!p.isConnected||!p.matches(panelSelector)){handler.dispose();panels.delete(p)}
  for(const panel of document.querySelectorAll<HTMLElement>(panelSelector)){if(!panels.has(panel))panels.set(panel,attach(panel));panels.get(panel).update()}
 };
 const schedule=()=>{if(!scheduled){scheduled=true;queueMicrotask(flush)}};
 function configure(next:Options){
  configureNoticePages(!!next?.enabled);
  cfg=next;if(!cfg?.enabled){observer?.disconnect();observer=null;unwatch?.();unwatch=undefined;window.removeEventListener('online',reconnectNoticePages);window.removeEventListener('resize',schedule);
   for(const h of panels.values())h.dispose();panels.clear();style?.remove();style=null;return}
  if(!style){style=document.createElement('style');style.dataset.nya='';style.textContent=css;(document.head||document.documentElement).append(style)}
  if(!unwatch){unwatch=watchNoticePages(schedule);window.addEventListener('online',reconnectNoticePages)}
  if(!observer){observer=new MutationObserver(rs=>{for(const r of rs){
   const target=r.target instanceof Element?r.target:r.target.parentElement;
   if(target?.closest('[data-nya-notice-group],.nya-list-state'))continue;
   if(target?.closest('[data-nya-notice-panel]')||[...r.addedNodes,...r.removedNodes].some(n=>n instanceof Element&&(n.matches('.menuContainer,[class*="NotificationList__Container"]')||n.querySelector('.menuContainer,[class*="NotificationList__Container"]')))){schedule();break}
  }});observer.observe(document.documentElement,{childList:true,characterData:true,subtree:true,attributes:true,attributeFilter:['hidden','aria-hidden']});window.addEventListener('resize',schedule)}
  flush();
 }
 return {configure};
}
