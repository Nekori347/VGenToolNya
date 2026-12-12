import type {Config} from './core';
import {ui} from './locale/ui-language';
import {el,mount,rpc,theme} from './ui';

const actions='[class*="CreatorPageHeading__Heading"] > [class*="CreatorPageHeading__Actions"]';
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
  const row=root?.querySelector<HTMLElement>(actions);
  if(!row){host?.remove();host=undefined;return}
  if(host?.parentElement===row)return;
  host?.remove();
  const widget=mount(row,'private');host=widget.host;host.dataset.nyaStatsSwitch='';
  el('style',`
   :host{display:inline-flex;align-items:center;flex:none;container-type:normal;inline-size:max-content}
   button{display:inline-flex;align-items:center;gap:6px;padding:5px 6px;font-size:14px;font-weight:600;white-space:nowrap;
     background:transparent;color:inherit;border:none;border-radius:18px}
   button:hover{background:var(--soft)}
   @media(max-width:800px){button span{display:none}button{padding-inline:2px}}
  `,widget.root);
  control=el('button','',widget.root);control.type='button';control.setAttribute('role','switch');
  label=el('span','',control);el('i','',control).setAttribute('aria-hidden','true');
  control.onclick=async e=>{
   if(!e.isTrusted||control.disabled||!host.isConnected||!/^\/creator\/portfolio\/?$/.test(location.pathname))return;
   const clicked=control;clicked.disabled=true;
   try{await rpc('save-patch',{config:{portfolioStats:!config().portfolioStats},featureChoice:'portfolioStats'})}
   finally{clicked.disabled=false}
  };
  row.prepend(host);refresh();
 }
 return {sync,refresh,dispose:()=>host?.remove()};
}
