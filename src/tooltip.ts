import {protectOwnUI} from './locale/isolation';

export function anchoredTooltip(trigger:HTMLElement){
 const tip=protectOwnUI(document.createElement('span'));tip.className='sf-user-copy-tooltip';tip.id='nya-tooltip-'+crypto.randomUUID();
 tip.dataset.nya='';tip.popover='manual';tip.setAttribute('role','tooltip');trigger.after(tip);
 trigger.setAttribute('aria-describedby',tip.id);
 let hover=false,focus=false;
 const place=()=>{
  const a=trigger.getBoundingClientRect(), b=tip.getBoundingClientRect();
  tip.style.left=Math.max(6,Math.min(innerWidth-b.width-6,a.left+(a.width-b.width)/2))+'px';
  tip.style.top=(a.top>=b.height+10?a.top-b.height-5:a.bottom+5)+'px';
 };
 const show=()=>{if(!tip.matches(':popover-open'))tip.showPopover();place()};
 const hide=()=>{if(tip.matches(':popover-open'))tip.hidePopover()};
 trigger.addEventListener('pointerenter',()=>{hover=true;show()});
 trigger.addEventListener('pointerleave',()=>{hover=false;if(!focus)hide()});
 trigger.addEventListener('focus',()=>{focus=true;show()});
 trigger.addEventListener('blur',()=>{focus=false;if(!hover)hide()});
 trigger.addEventListener('keydown',e=>{if(e.key==='Escape'&&tip.matches(':popover-open')){e.preventDefault();e.stopPropagation();hide()}});
 return {set(label:string){tip.textContent=label;if(tip.matches(':popover-open'))place()},show,hide,active:()=>hover||focus};
}
