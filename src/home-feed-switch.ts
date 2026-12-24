import type {Config} from './core';
import {ui} from './locale/ui-language';
import {el,rpc,theme} from './ui';
import {nativeFormControlsCSS} from './native-controls';
import {portfolioStatsControl} from './portfolio-stats-switch';
import {feedHome,feedTabs,feedBranch} from './home-feed-surface';

export function createHomeFeedSwitch(config:()=>Config){
 let layout:HTMLStyleElement|undefined;
 let frame=0, host:HTMLElement|undefined,button:HTMLButtonElement|undefined,label:HTMLElement|undefined;
 function paint(){
  if(!host||!button||!label)return;
  theme(host,config());
  const title=ui('portfolio.stats');
  button.title=title;button.setAttribute('aria-label',title);
  button.setAttribute('aria-checked',String(config().homeFeedStats));
  if(label.textContent!==title)label.textContent=title;
 }
 function refresh(){
  frame=0;
  const tabs=feedHome.test(location.pathname)&&document.querySelector(feedTabs);
  const right=tabs&&tabs.querySelector<HTMLElement>(':scope > .tabsHeaderContentRight');
  if(!right){host?.remove();return}
  if(!layout){
   layout=el('style',`${feedTabs} > .tabsHeaderContentRight:has(> [data-nya-home-feed-switch]){display:inline-flex;flex-direction:row;flex-wrap:nowrap;align-items:center;justify-content:flex-end;gap:6px;white-space:nowrap}`,document.head);
   layout.dataset.nya='';
  }
  if(!host){
   host=el('span');host.dataset.nya='';host.dataset.nyaHomeFeedSwitch='';host.translate=false;
   const root=host.attachShadow({mode:'open'});
   el('style',nativeFormControlsCSS+`
    :host{display:inline-flex;align-self:center;flex:none;vertical-align:middle}
    button{display:inline-flex;box-sizing:border-box;align-items:center;justify-content:center;gap:5px;height:32px;min-width:32px;padding:0 3px;border:0;border-radius:999px;background:transparent;color:var(--theme-BLACK,inherit);font:inherit;font-size:13px;font-weight:600;line-height:1;cursor:pointer;white-space:nowrap}
    button:hover{background:var(--theme-BLACK-LIGHTEST-1,#8884)}
    button:focus-visible{outline:2px solid currentColor;outline-offset:-3px}
    button svg{width:19px;height:17px}
    @media(max-width:850px){button{padding-inline:6px}button span{display:none}}
   `,root);
   const controlParts=portfolioStatsControl(root),control=controlParts.button;button=control;label=controlParts.label;
   control.onclick=async event=>{
    if(!event.isTrusted||control.disabled||!host?.isConnected||!feedHome.test(location.pathname))return;
    control.disabled=true;
    try{await rpc('save-patch',{config:{homeFeedStats:!config().homeFeedStats},featureChoice:'homeFeedStats'})}catch{paint()}finally{control.disabled=false}
   };
  }
  if(right.firstElementChild!==host)right.prepend(host);
  paint();
 }
 function schedule(){
  if(!feedHome.test(location.pathname)){host?.remove();return}
  if(!frame)frame=requestAnimationFrame(refresh);
 }
 function changes(records:MutationRecord[]){
  if(!feedHome.test(location.pathname)||frame)return;
  for(const rec of records){
   if(rec.type!=='childList'||(rec.target instanceof Element&&rec.target.closest('[data-nya]')))continue;
   if((rec.target instanceof Element&&rec.target.matches('.tabsHeaderContentRight'))||[...rec.addedNodes,...rec.removedNodes].some(n=>n instanceof Element&&!n.matches('[data-nya]')&&(n.matches(feedBranch)||(!host?.isConnected&&n.querySelector(feedTabs))))){schedule();return}
  }
 }
 return {schedule,paint,changes,dispose(){cancelAnimationFrame(frame);host?.remove();layout?.remove()}};
}
