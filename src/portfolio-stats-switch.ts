import {publicSurface,publicPortfolioRoute} from './public-portfolio-stats';
import type {Config} from './core';
import {ui} from './locale/ui-language';
import {el,mount,rpc,theme} from './ui';

const heading='[class*="CreatorPageHeading__Heading"]';
// One shared contour: left eye and pupil, right heart lobe and point.
export const portfolioStatMark='<svg width="26" height="23" viewBox="0 0 28 24" fill="none" aria-hidden="true"><path d="M13.4 5.4C8.2 5.4 4.6 8 1.6 12c3 4 6.6 6.6 11.8 6.6" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/><path fill="currentColor" d="M13.4 8a4 4 0 0 0 0 8V8ZM15 6.7C19.6-1.4 30.7 5 25 12.3L15 22Z"/></svg>';
export function portfolioStatsControl(root:Node){
 const button=el('button','',root) as HTMLButtonElement;
 button.type='button';button.setAttribute('role','switch');button.innerHTML=portfolioStatMark;
 const label=el('span','',button) as HTMLElement;
 el('i','',button).setAttribute('aria-hidden','true');
 return {button,label};
}
export function portfolioStatsSwitch(config:()=>Config){
 let host:HTMLElement,control:HTMLButtonElement,label:HTMLElement;
 function refresh(){
  if(!host)return;
  const cfg=config();
  theme(host,cfg);
  const title=ui('options57.item.portfolioStats');
  control.setAttribute('aria-label',title);control.title=title;
  control.setAttribute('aria-checked',String(cfg.portfolioStats));
  label.textContent=ui('portfolio.stats');
 }
 function sync(root:HTMLElement){
  if(publicPortfolioRoute(location.pathname)){schedule();return}
  if(activeTab||frame)detach();
  if(host?.isConnected&&root?.contains(host))return;
  const area=root?.querySelector<HTMLElement>(heading);
  const row=area?.querySelector<HTMLElement>(':scope > :is(h1,h2,h3,[role="heading"],[class*="__Title"])')??
   area?.querySelector<HTMLElement>(':scope > :first-child:not([class*="__Actions"]):not(button)');
  attach(row);
 }
 let activeTab:HTMLElement|undefined,scroller:HTMLElement|undefined,frame=0;
 function detach(){
  cancelAnimationFrame(frame);frame=0;
  resize.disconnect();scroller?.removeEventListener('scroll',align);
  host?.remove();host=activeTab=scroller=undefined;
 }
 function align(){
  if(!activeTab||!host?.isConnected)return;
  const parent=host.offsetParent as HTMLElement;
  if(!parent)return;
  // Follow horizontal tab scrolling, but keep the control in the original
  // header gap when the native sticky tab bar detaches from that gap.
  const tab=activeTab.getBoundingClientRect(),bounds=parent.getBoundingClientRect();
  const tabs=host.parentElement.getBoundingClientRect(),pad=parseFloat(getComputedStyle(activeTab).paddingTop)||0;
  const x=tab.left+tab.width/2-host.offsetWidth/2;
  const left=Math.round(Math.max(tabs.left,Math.min(tabs.right-host.offsetWidth,x))-bounds.left-parent.clientLeft)+'px';
  const top=Math.round(tabs.top-bounds.top-parent.clientTop+pad-3-host.offsetHeight)+'px';
  if(host.style.left!==left)host.style.left=left;
  if(host.style.top!==top)host.style.top=top;
 }
 const resize=new ResizeObserver(align);
 function schedule(){
  if(!publicPortfolioRoute(location.pathname)){if(activeTab||frame)detach();return}
  if(!frame)frame=requestAnimationFrame(()=>{
   frame=0;const surface=publicSurface();
   if(!surface){detach();return}
   const tabs=surface.row.parentElement;
   if(activeTab===surface.tab&&host?.parentElement===tabs){align();return}
   detach();activeTab=surface.tab;attach(tabs);
   host.dataset.nyaPublicStatsSwitch='';
   scroller=activeTab.parentElement.parentElement;
   for(const node of [activeTab,host,tabs,activeTab.parentElement,scroller])resize.observe(node);
   scroller.addEventListener('scroll',align,{passive:true});align();
  });
 }
 function attach(row:HTMLElement){
  if(!row){detach();return}
  if(host?.parentElement===row)return;
  host?.remove();
  const widget=mount(row,'private');host=widget.host;host.dataset.nyaStatsSwitch='';
  el('style',`
   :host{display:flex;align-items:center;flex:none;container-type:normal;inline-size:max-content;margin:4px 0 0;line-height:1;letter-spacing:normal}
   button{display:inline-flex;align-items:center;gap:7px;padding:3px 1px;font-size:14px;font-weight:600;white-space:nowrap;
     background:transparent;color:inherit;border:none;border-radius:18px}
   button:hover{background:var(--soft)}
   button svg{width:26px;height:23px;flex:none}
   :host([data-nya-public-stats-switch]){position:absolute;z-index:3;margin:0}
   :host([data-nya-public-stats-switch]) button{gap:5px;padding:0 2px;font-size:13px;height:20px;min-height:20px}
   :host([data-nya-public-stats-switch]) button svg{width:22px;height:19px}
   @media(max-width:800px){button span{display:none}button{padding-inline:2px}}
  `,widget.root);
  ({button:control,label}=portfolioStatsControl(widget.root));
  control.onclick=async e=>{
   if(!e.isTrusted||control.disabled||!host.isConnected||!(activeTab?publicSurface()?.tab===activeTab:/^\/creator\/portfolio\/?$/.test(location.pathname)))return;
   const clicked=control;clicked.disabled=true;
   try{await rpc('save-patch',{config:{portfolioStats:!config().portfolioStats},featureChoice:'portfolioStats'})}
   finally{clicked.disabled=false}
  };
  refresh();
 }
 return {sync,refresh,schedule,dispose:detach};
}
