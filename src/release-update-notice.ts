import type {Config} from './core';
import {setIcon} from './icons';
import {ui} from './locale/ui-language';
import {nativeSettingsPaletteCSS} from './native-controls';
import {el,mount,rpc,theme} from './ui';

type Target={targetTag:string;currentVersion:string;targetVersion:string};
const css=nativeSettingsPaletteCSS+`
 :host{display:block;position:fixed;z-index:2147483643;inset-block-start:clamp(76px,12dvh,104px);inset-inline-end:12px;width:min(328px,calc(100vw - 24px));pointer-events:none}
 :host([hidden]){display:none!important}
 .update-card{box-sizing:border-box;padding:14px 14px 12px;border:1px solid var(--sf-rule);border-radius:18px;background:var(--sf-rail);box-shadow:0 4px 20px #10101c26;display:grid;grid-template-columns:minmax(0,1fr) 30px;align-items:start;gap:10px;color:var(--sf-text);font:14px/1.4 var(--nya-ui-font,system-ui);overflow-wrap:anywhere}
 .update-card strong{display:block;font-size:15px;line-height:1.35}
 .update-card bdi{display:block;color:var(--sf-muted);margin-top:4px;font-variant-numeric:tabular-nums}
 .update-card button{pointer-events:auto;cursor:pointer;font:inherit;font-weight:650;border-radius:999px;min-height:30px;border:none;max-width:100%;white-space:normal;overflow-wrap:anywhere}
 .update-card .dismiss{padding:0;width:30px;background:transparent;color:var(--sf-muted);display:grid;place-items:center}
 .update-card .dismiss:hover{background:var(--sf-hover);color:var(--sf-text)}
 .update-card .view{grid-column:1/-1;justify-self:end;padding:6px 14px;color:#151817;background:var(--theme-PRIMARY,#b8ff26)}
 .update-card .view:hover{filter:brightness(.94)}
 .update-card button:focus-visible{outline:2px solid var(--sf-text);outline-offset:2px}
`;

// The worker owns per-release deduplication. A hidden tab never reserves a
// notice. If focus changes during the round trip, defer presentation here.
export function createUpdateNotice(config:()=>Config,open:()=>void){
 let target:Target|undefined,claimed=false,requested=false,disposed=false;
 let card:ReturnType<typeof render>|undefined;
 let delay=0,expiry=0;
 const life=new AbortController();
 const active=()=>document.visibilityState==='visible'&&document.hasFocus();
 const occupied=()=>document.activeElement?.matches('input,textarea,select,[contenteditable]:not([contenteditable=false]),iframe')
  ||document.querySelector('dialog[open],[aria-modal=true]:not([aria-hidden=true]),[data-nya-settings-window]');
 function dismiss(){
  clearTimeout(expiry);clearTimeout(delay);card?.host.remove();card=undefined;
 }
 function render(next:Target){
  const {host,root}=mount(document.body,'private');
  host.dataset.nyaUpdateNotice='';
  el('style',css,root);
  const box=el('section','',root);box.className='update-card';
  const message=el('div','',box);message.setAttribute('role','status');message.setAttribute('aria-atomic','true');
  const title=el('strong','',message);
  const pair=el('bdi',next.currentVersion+' → '+next.targetVersion,message);pair.dir='ltr';
  const close=el('button','',box);close.type='button';close.className='dismiss';
  const view=el('button','',box);view.type='button';view.className='view';
  close.onclick=dismiss;view.onclick=()=>{dismiss();open()};
  function sync(){
   theme(host,config());
   title.textContent='VGenToolNya · '+ui('releaseUpdate.notice');
   setIcon(close,'close',ui('releaseUpdate.dismiss'));
   view.textContent=ui('releaseUpdate.view');
  }
  function expire(){
   clearTimeout(expiry);
   expiry=window.setTimeout(()=>{if(root.activeElement||box.matches(':hover'))expire();else dismiss()},16000);
  }
  sync();expire();
  return {host,sync};
 }
 async function attempt(){
  const next=target;
  if(!next||disposed||card||!active())return;
  if(!document.body||occupied())return;
  if(!claimed){
   if(requested)return;
   requested=true;
   try{
    const result=await rpc('release-update-notice-claim',{tag:next.targetTag});
    if(disposed||target!==next||result?.claimed!==true)return;
    claimed=true;
   }catch{if(target===next)requested=false;return}
  }
  if(active()&&!occupied()){card=render(next);claimed=false}
 }
 function schedule(){
  clearTimeout(delay);
  if(!disposed&&target&&!card&&(!requested||claimed)&&active())delay=window.setTimeout(attempt,900);
 }
 for(const event of ['focus','focusout','visibilitychange','pageshow','close','pointerup','keyup']){
  window.addEventListener(event,schedule,{capture:true,signal:life.signal});
 }
 return {
  update(value:Partial<Target>&{available?:boolean}){
   const {targetTag,currentVersion,targetVersion}=value;
   if(!value.available||!targetTag||!currentVersion||!targetVersion){
    target=undefined;claimed=requested=false;dismiss();return;
   }
   if(target?.targetTag===targetTag){schedule();return}
   dismiss();target={targetTag,currentVersion,targetVersion};claimed=requested=false;schedule();
  },
  sync(){card?.sync();schedule()},
  dispose(){disposed=true;life.abort();dismiss()},
 };
}
