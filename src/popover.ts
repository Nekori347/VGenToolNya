import {el} from './ui';

export function anchoredPopover(trigger:HTMLElement, parent:Node, label:string, role='menu') {
 const panel=el('div','',parent) as HTMLElement;
 panel.className='sf-popover';
 panel.setAttribute('popover','auto');
 panel.setAttribute('role',role);
 panel.setAttribute('aria-label',label);
 trigger.setAttribute('aria-haspopup',role);
 trigger.setAttribute('aria-expanded','false');
 const position=()=>{
  const anchor=trigger.getBoundingClientRect();
  const width=panel.offsetWidth;
  const height=panel.offsetHeight;
  panel.style.left=Math.max(8,Math.min(anchor.left,innerWidth-width-8))+'px';
  const below=anchor.bottom+5;
  panel.style.top=Math.max(8,below+height<=innerHeight-8?below:anchor.top-height-5)+'px';
 };
 const stop=()=>{window.removeEventListener('resize',position);window.removeEventListener('scroll',position,true)};
 panel.addEventListener('toggle',()=>{
  const open=panel.matches(':popover-open');
  trigger.setAttribute('aria-expanded',String(open));
  stop();
  if(open){
   position();
   window.addEventListener('resize',position);
   window.addEventListener('scroll',position,true);
   panel.querySelector<HTMLElement>('button:not(:disabled),input,textarea')?.focus();
  }else if(panel.getRootNode() instanceof ShadowRoot&&(panel.getRootNode() as ShadowRoot).activeElement===panel)trigger.focus();
 });
 panel.addEventListener('keydown',event=>{
  if(event.key==='Escape'){event.preventDefault();panel.hidePopover();trigger.focus();return}
  if(role!=='menu'||!['ArrowDown','ArrowUp','Home','End'].includes(event.key))return;
  const options=[...panel.querySelectorAll<HTMLButtonElement>('button:not(:disabled)')];
  if(!options.length)return;
  const current=options.indexOf(event.target as HTMLButtonElement);
  const offset=event.key==='ArrowDown'?1:-1;
  const index=event.key==='Home'?0:event.key==='End'?options.length-1:(current+offset+options.length)%options.length;
  options[index].focus();event.preventDefault();
 });
 return {panel,open:()=>{panel.showPopover();position()},close:()=>panel.hidePopover()};
}
