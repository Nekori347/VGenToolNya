import type {Config} from './core';
import {ui} from './locale/ui-language';
import {el,mount,rpc,theme} from './ui';

const heading='[class*="CreatorPageHeading__Heading"]';
// One shared contour: left eye and pupil, right heart lobe and point.
const mark='<svg width="26" height="23" viewBox="0 0 28 24" fill="none" aria-hidden="true"><path d="M13.4 5.4C8.2 5.4 4.6 8 1.6 12c3 4 6.6 6.6 11.8 6.6" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/><path fill="currentColor" d="M13.4 8a4 4 0 0 0 0 8V8ZM15 6.7C19.6-1.4 30.7 5 25 12.3L15 22Z"/></svg>';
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
  if(host?.isConnected&&root?.contains(host))return;
  const area=root?.querySelector<HTMLElement>(heading);
  const row=area?.querySelector<HTMLElement>(':scope > :is(h1,h2,h3,[role="heading"],[class*="__Title"])')??
   area?.querySelector<HTMLElement>(':scope > :first-child:not([class*="__Actions"]):not(button)');
  if(!row){host?.remove();host=undefined;return}
  if(host?.parentElement===row)return;
  host?.remove();
  const widget=mount(row,'private');host=widget.host;host.dataset.nyaStatsSwitch='';
  el('style',`
   :host{display:flex;align-items:center;flex:none;container-type:normal;inline-size:max-content;margin:4px 0 0;line-height:1;letter-spacing:normal}
   button{display:inline-flex;align-items:center;gap:7px;padding:3px 1px;font-size:14px;font-weight:600;white-space:nowrap;
     background:transparent;color:inherit;border:none;border-radius:18px}
   button:hover{background:var(--soft)}
   button svg{width:26px;height:23px;flex:none}
   @media(max-width:800px){button span{display:none}button{padding-inline:2px}}
  `,widget.root);
  control=el('button','',widget.root);control.type='button';control.setAttribute('role','switch');
  control.innerHTML=mark;label=el('span','',control);el('i','',control).setAttribute('aria-hidden','true');
  control.onclick=async e=>{
   if(!e.isTrusted||control.disabled||!host.isConnected||!/^\/creator\/portfolio\/?$/.test(location.pathname))return;
   const clicked=control;clicked.disabled=true;
   try{await rpc('save-patch',{config:{portfolioStats:!config().portfolioStats},featureChoice:'portfolioStats'})}
   finally{clicked.disabled=false}
  };
  refresh();
 }
 return {sync,refresh,dispose:()=>host?.remove()};
}
