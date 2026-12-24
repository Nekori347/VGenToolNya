/** An open popover owns its window listeners and tracks only its two ancestor
 * chains. A removed host/ShadowRoot cannot rely on Chromium delivering toggle. */
export function anchoredPopover(trigger:HTMLElement,parent:Node,label:string,role='menu'){
 const doc=trigger.ownerDocument,win=doc.defaultView!;
 const panel=doc.createElement('div');parent.appendChild(panel);
 panel.className='sf-popover';panel.popover='auto';
 panel.setAttribute('role',role);panel.setAttribute('aria-label',label);
 trigger.setAttribute('aria-haspopup',role);trigger.setAttribute('aria-expanded','false');
 let disposed=false,session:AbortController|undefined,owners:MutationObserver|undefined;
 const connected=()=>trigger.isConnected&&panel.isConnected;
 const stop=()=>{owners?.disconnect();owners=undefined;session?.abort();session=undefined;trigger.setAttribute('aria-expanded','false')};
 const close=()=>{stop();if(panel.matches(':popover-open'))panel.hidePopover()};
 const position=()=>{
  if(disposed||!connected()||!panel.matches(':popover-open')){close();return}
  const anchor=trigger.getBoundingClientRect(),width=panel.offsetWidth,height=panel.offsetHeight;
  panel.style.left=Math.max(8,Math.min(anchor.left,win.innerWidth-width-8))+'px';
  const below=anchor.bottom+5;panel.style.top=Math.max(8,below+height<=win.innerHeight-8?below:anchor.top-height-5)+'px';
 };
 const bindOwners=()=>{
  owners!.disconnect();
  const seen=new Set<Node>();
  for(const end of [trigger,panel]){let n:Node|null=end;
   while(n){const p:Node|null=n.parentNode??(n instanceof ShadowRoot?n.host:null);
    if(!p||seen.has(p))break;seen.add(p);owners!.observe(p,{childList:true});n=p;
   }
  }
 };
 const toggle=()=>{
  if(!panel.matches(':popover-open')||!connected()){stop();return}
  if(session)return;
  session=new AbortController();
  owners=new MutationObserver(()=>{if(!connected())close();else if(owners)bindOwners()});bindOwners();
  const {signal}=session;win.addEventListener('resize',position,{signal});win.addEventListener('scroll',position,{signal,capture:true});
  trigger.setAttribute('aria-expanded','true');position();
  panel.querySelector<HTMLElement>('button:not(:disabled),input,textarea')?.focus();
 };
 const keydown=(event:KeyboardEvent)=>{
  if(event.key==='Escape'){event.preventDefault();close();if(trigger.isConnected)trigger.focus();return}
  if(role!=='menu'||!['ArrowDown','ArrowUp','Home','End'].includes(event.key))return;
  const options=[...panel.querySelectorAll<HTMLButtonElement>('button:not(:disabled)')];
  if(!options.length)return;
  const current=options.indexOf(event.target as HTMLButtonElement),offset=event.key==='ArrowDown'?1:-1;
  const index=event.key==='Home'?0:event.key==='End'?options.length-1:(current+offset+options.length)%options.length;
  options[index].focus();event.preventDefault();
 };
 panel.addEventListener('toggle',toggle);panel.addEventListener('keydown',keydown);
 return {panel,open:()=>{if(!disposed&&connected()){panel.showPopover();toggle()}},close,dispose(){
  if(disposed)return;disposed=true;close();panel.removeEventListener('toggle',toggle);panel.removeEventListener('keydown',keydown);panel.remove();
 }};
}
