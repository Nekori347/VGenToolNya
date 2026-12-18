import {applyUITypography} from './locale/ui-language';
import {protectOwnUI} from './locale/isolation';

export function anchoredTooltip(trigger:HTMLElement,anchor:HTMLElement=trigger,variant:'default'|'chat-action'='default'){
 const listeners=new AbortController(),prior=trigger.getAttribute('aria-describedby');
 const tip=protectOwnUI(document.createElement('span'));tip.className=variant==='chat-action'?'nya-chat-action-tooltip':'sf-user-copy-tooltip';tip.id='nya-tooltip-'+crypto.randomUUID();
 tip.dataset.nya='';tip.popover='manual';tip.setAttribute('role','tooltip');anchor.after(tip);
 trigger.setAttribute('aria-describedby',[prior,tip.id].filter(Boolean).join(' '));
 let hover=false,focus=false;
 const native=variant==='chat-action';
 const place=()=>{
  const a=trigger.getBoundingClientRect(), b=tip.getBoundingClientRect();
  tip.style.left=Math.max(6,Math.min(innerWidth-b.width-6,a.left+(a.width-b.width)/2))+'px';
  tip.style.top=(a.top>=b.height+10?a.top-b.height-5:a.bottom+5)+'px';
 };
 const show=()=>{if(native){const style=getComputedStyle(trigger);for(const key of ['--theme-GRAY-DARKER','--theme-WHITE']){const value=style.getPropertyValue(key).trim();if(value)tip.style.setProperty(key,value);else tip.style.removeProperty(key)}tip.toggleAttribute('data-nya-dark',!!trigger.closest('html[data-theme=dark],.str-chat__theme-dark'))}applyUITypography(tip);if(!tip.matches(':popover-open'))tip.showPopover();place()};
 const hide=()=>{if(tip.matches(':popover-open'))tip.hidePopover()};
 trigger.addEventListener('pointerenter',()=>{hover=true;show()},{signal:listeners.signal});
 trigger.addEventListener('pointerleave',()=>{hover=false;if(native&&!trigger.matches(':focus-visible'))focus=false;if(!focus)hide()},{signal:listeners.signal});
 trigger.addEventListener('focus',()=>{focus=!native||trigger.matches(':focus-visible');if(focus)show()},{signal:listeners.signal});
 trigger.addEventListener('blur',()=>{focus=false;if(!hover)hide()},{signal:listeners.signal});
 trigger.addEventListener('keydown',e=>{if(e.key==='Escape'&&tip.matches(':popover-open')){e.preventDefault();e.stopPropagation();hide()}},{signal:listeners.signal});
 return {set(label:string){applyUITypography(tip);if(tip.textContent!==label)tip.textContent=label;if(tip.matches(':popover-open'))place()},show,hide,active:()=>hover||focus,dispose(){
  listeners.abort();hide();tip.remove();
  if(prior===null)trigger.removeAttribute('aria-describedby');else trigger.setAttribute('aria-describedby',prior);
 }};
}
