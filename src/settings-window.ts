import {uiLabel} from './locale/ui-language';
import {el,mount,theme} from './ui';
import {setIcon} from './icons';
import {nativeSettingsPaletteCSS} from './native-controls';
import type {Config} from './core';

type Mode='floating'|'order';
type ReturnPoint={opener?:HTMLElement;fallback?:HTMLElement;windowX:number;windowY:number;scroll:{node:HTMLElement;x:number;y:number}[]};
function returnPoint(opener?:HTMLElement):ReturnPoint{
 const scroll:ReturnPoint['scroll']=[];let fallback:HTMLElement;
 for(let node=opener;node;node=node.parentElement??((node.getRootNode() as ShadowRoot).host as HTMLElement|undefined)){
  if(node.scrollHeight>node.clientHeight||node.scrollWidth>node.clientWidth)scroll.push({node,x:node.scrollLeft,y:node.scrollTop});
  if(!fallback&&node.matches('[role="dialog"],.ReactModal__Content'))fallback=node;
 }
 return {opener,fallback,windowX:scrollX,windowY:scrollY,scroll};
}
function restore(point?:ReturnPoint){
 if(!point)return;
 const target=point.opener?.isConnected?point.opener:point.fallback?.isConnected?point.fallback:undefined;
 target?.focus({preventScroll:true});
 for(const {node,x,y} of point.scroll)if(node.isConnected){node.scrollLeft=x;node.scrollTop=y}
 if(scrollX!==point.windowX||scrollY!==point.windowY)window.scrollTo({left:point.windowX,top:point.windowY,behavior:'instant'});
}
const shellCSS=`
 :host(:not([data-nya-order-settings])){position:fixed;z-index:2147483645;display:flex;box-sizing:border-box;flex-direction:column;left:max(0px,calc(100vw - 1124px));top:max(0px,9vh);width:min(1100px,100vw);height:min(82vh,100vh);min-width:min(320px,100vw);min-height:min(280px,100vh);max-width:100vw;max-height:100vh;resize:both;overflow:hidden;border:1px solid var(--sf-rule);border-radius:14px;background:var(--sf-workspace);box-shadow:0 16px 48px rgb(12 12 16 / .39)}
 :host([data-nya-order-settings]){display:contents}
 :host([data-order-settings-covered]){display:none!important}
 :host([data-preset-view]) header{display:none}
 .nya-settings-order-modal{position:fixed;inset:0;margin:auto;padding:0;box-sizing:border-box;width:min(1020px,calc(100vw - 24px));height:clamp(min(220px,calc(100dvh - 24px)),var(--nya-order-height,760px),min(82dvh,calc(100dvh - 24px)));max-width:none;max-height:none;overflow:hidden;overscroll-behavior:contain;border:1px solid var(--sf-rule);border-radius:16px;color:inherit;background:var(--sf-workspace);box-shadow:0 18px 55px rgb(12 12 16 / .42)}
 .nya-settings-order-modal[open]{display:flex;flex-direction:column}
 .nya-settings-order-modal::backdrop{background:rgb(12 11 18 / .62)}
 header{position:absolute;z-index:2;inset:0 0 auto;box-sizing:border-box;height:40px;display:flex;align-items:center;gap:7px;padding:4px 9px 4px 13px;cursor:move;touch-action:none;border-bottom:1px solid var(--sf-rule);background:var(--sf-rail)}
 strong{margin-right:auto}button{cursor:pointer;padding:6px;border:0;border-radius:50%;background:transparent;color:inherit}button:hover{background:var(--sf-hover)}button:active{background:var(--sf-active)}iframe{display:block;width:100%;min-height:0;flex:1;border:0;background:var(--sf-workspace)}
`;

export function createSettingsWindow(config:()=>Config) {
 const extensionOrigin=chrome.runtime.getURL('').replace(/\/$/,'');
 type Surface={mode:Mode;view:ReturnType<typeof mount>;frame:HTMLIFrameElement;dialog?:HTMLDialogElement;resize?:ResizeObserver;events:AbortController;
  channel?:MessagePort;route?:string;detach?:boolean;opener?:HTMLElement;point?:ReturnPoint};
 const surfaces=new Map<Mode,Surface>();
 const events=new AbortController();
 const post=(s:Surface,type:string,extra:object={})=>s.channel?.postMessage({type,...extra});
 function close(s:Surface,returnFocus=true){
  if(surfaces.get(s.mode)!==s)return;
  surfaces.delete(s.mode);s.resize?.disconnect();s.events.abort();s.channel?.close();s.channel=undefined;
  if(s.dialog?.open)s.dialog.close();
  s.view.host.remove();
  if(s.mode==='order')surfaces.get('floating')?.view.host.removeAttribute('data-order-settings-covered');
  if(!returnFocus)return;
  if(s.mode==='order')restore(s.point);
  else if(s.opener?.isConnected)s.opener.focus({preventScroll:true});
 }
 function sync(s:Surface){
  theme(s.view.host,config());
  post(s,'nya-settings-theme',{dark:s.view.host.hasAttribute('data-dark')});
 }
 window.addEventListener('message',event=>{
  if(event.origin!==extensionOrigin||event.data?.type!=='nya-settings-ready'||event.ports.length!==1)return;
  const s=[...surfaces.values()].find(x=>event.source===x.frame.contentWindow);
  if(!s)return;
  s.channel?.close();const ready=event.ports[0];s.channel=ready;
  ready.onmessage=message=>{
   if(s.channel!==ready||surfaces.get(s.mode)!==s)return;
   const data=message.data;
   if(data?.type==='nya-settings-close')close(s);
   if(data?.type==='nya-settings-preset-view'&&typeof data.open==='boolean')s.view.host.toggleAttribute('data-preset-view',data.open);
   if(s.dialog&&data?.type==='nya-settings-order-size'&&Number.isFinite(data.height)&&data.height>0){
    s.dialog.style.setProperty('--nya-order-height',Math.min(10000,Math.ceil(data.height)+2)+'px');
   }
  };
  sync(s);if(s.route)post(s,'nya-settings-route',{route:s.route,returnToOrder:s.mode==='order'});
  if(s.detach)post(s,'nya-settings-detach');
  s.route=undefined;s.detach=false;
 },{signal:events.signal});
 function dismiss(s:Surface){
  if(s.channel)post(s,'nya-settings-dismiss');
  else close(s);
 }
 function fit(s:Surface){
  if(s.mode!=='floating')return;
  const host=s.view.host,rect=host.getBoundingClientRect();
  host.style.left=Math.max(0,Math.min(rect.left,innerWidth-rect.width))+'px';
  host.style.top=Math.max(0,Math.min(rect.top,innerHeight-rect.height))+'px';
 }
 window.addEventListener('resize',()=>{const s=surfaces.get('floating');if(s)fit(s)},{signal:events.signal});
 function open(route?:string,trigger?:HTMLElement,mode:Mode='floating'){
  if(mode==='floating'&&surfaces.has('order'))return;
  const prior=surfaces.get(mode);
  if(prior){
   if(trigger&&mode==='floating')prior.opener=trigger;
   if(route){if(prior.channel)post(prior,'nya-settings-route',{route,returnToOrder:mode==='order'});else prior.route=route}
   prior.frame.focus({preventScroll:true});return;
  }
  const point=mode==='order'?returnPoint(trigger):undefined;
  const view=mount(document.body),{host,root}=view;
  host.dataset.nyaSettingsWindow='';
  host.toggleAttribute('data-nya-order-settings',mode==='order');
  el('style',nativeSettingsPaletteCSS+shellCSS,root);
  const frame=el('iframe') as HTMLIFrameElement;
  frame.title=uiLabel('VGenToolNya 设置');
  frame.src=chrome.runtime.getURL('options.html')+'?embedded=1'+(mode==='order'?'&returnToOrder=1':'')+'#'+(route||'general');
  const s:Surface={mode,view,frame,opener:trigger,point,events:new AbortController()};
  surfaces.set(mode,s);
  if(mode==='order'){
   const dialog=el('dialog','',root) as HTMLDialogElement;
   s.dialog=dialog;dialog.className='nya-settings-order-modal';dialog.setAttribute('aria-label',uiLabel('VGenToolNya 设置'));dialog.append(frame);
   dialog.addEventListener('cancel',event=>{event.preventDefault();dismiss(s)},{signal:s.events.signal});
   // Native inert prevents click/focus through the backdrop. Wheel/touch events
   // in the parent can't move the order; the embedded document scrolls independently.
   const hold=(event:Event)=>{if(dialog.open&&event.cancelable)event.preventDefault()};
   for(const type of ['wheel','touchmove'])document.addEventListener(type,hold,{capture:true,passive:false,signal:s.events.signal});
   dialog.showModal();
   surfaces.get('floating')?.view.host.setAttribute('data-order-settings-covered','');
  }else{
   const title=el('header','',root) as HTMLElement;
   el('strong',uiLabel('VGenToolNya 设置'),title);
   const detach=el('button','',title) as HTMLButtonElement;
   setIcon(detach,'external',uiLabel('打开完整设置'));detach.onclick=()=>{if(s.channel)post(s,'nya-settings-detach');else s.detach=true};
   const closeButton=el('button','',title) as HTMLButtonElement;
   setIcon(closeButton,'close',uiLabel('关闭设置'));closeButton.onclick=()=>dismiss(s);
   root.append(frame);
   title.addEventListener('pointerdown',event=>{
    if(event.button!==0||(event.target as Element).closest('button'))return;
    const {left,top}=host.getBoundingClientRect(),x=event.clientX,y=event.clientY;
    title.setPointerCapture(event.pointerId);
    const move=(next:PointerEvent)=>{host.style.left=left+next.clientX-x+'px';host.style.top=top+next.clientY-y+'px';fit(s)};
    title.addEventListener('pointermove',move);
    title.addEventListener('lostpointercapture',()=>title.removeEventListener('pointermove',move),{once:true});
   });
   s.resize=new ResizeObserver(()=>fit(s));s.resize.observe(host);
   host.addEventListener('keydown',event=>{if(event.key==='Escape')dismiss(s)});
   closeButton.focus({preventScroll:true});
  }
  sync(s);
 }
 return {open,syncTheme:()=>{for(const s of surfaces.values())sync(s)},dispose:()=>{events.abort();for(const s of [...surfaces.values()])close(s,false)}};
}
