import type {Config} from './core';
import {setIcon} from './icons';
import {ui} from './locale/ui-language';
import {nativeSettingsPaletteCSS} from './native-controls';
import {el,mount,rpc,theme} from './ui';

type Target={targetTag:string;currentVersion:string;targetVersion:string};
type Receipt={token:string;expiresAt:number};
async function acknowledgePresentation({token,expiresAt}:Receipt){
 // One transaction, retried only while its original lease is valid. It
 // outlives this card/component because a display already took place.
 for(const delay of [0,150,450,900]){
  if(Date.now()+delay>=expiresAt)return;
  if(delay)await new Promise(resolve=>window.setTimeout(resolve,delay));
  const remaining=expiresAt-Date.now();
  if(remaining<=0)return;
  let timeout=0;
  try{
   const reply=await Promise.race([
    rpc('release-update-notice-presented',{token}),
    new Promise<undefined>(resolve=>{timeout=window.setTimeout(resolve,Math.min(700,remaining))})
   ]);
   // Both committed and definitively expired/rejected replies are terminal.
   if(typeof reply?.settled==='boolean')return;
  }catch{/* Storage or messaging may be temporarily unavailable. */}
  finally{clearTimeout(timeout)}
 }
}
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

// The worker owns per-release deduplication. A lease only becomes a past
// notice when this active document presents the card and acknowledges it.
export function createUpdateNotice(config:()=>Config,open:()=>void){
 let target:Target|undefined,settled=false,requested=false,disposed=false;
 let card:ReturnType<typeof render>|undefined;
 type Held=Receipt&{frame:number};
 let held:Held|undefined,retryAt=0;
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
  const clicked=()=>{if(held)confirmPresented(held);dismiss()};
  close.onclick=clicked;view.onclick=()=>{clicked();open()};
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
 const release=(token:string)=>void rpc('release-update-notice-release',{token}).catch(()=>{});
 function revoke(){
  if(!held)return;
  const previous=held;held=undefined;cancelAnimationFrame(previous.frame);release(previous.token);
 }
 function confirmPresented(own:Held){
  if(held!==own)return;
  if(disposed||!active()||!card?.host.isConnected||Date.now()>=own.expiresAt){
   revoke();dismiss();schedule();return;
  }
  held=undefined;cancelAnimationFrame(own.frame);settled=true;
  void acknowledgePresentation(own);
 }
 async function attempt(){
  const next=target;
  if(!next||disposed||card||settled||requested||!active()||!document.body||occupied())return;
  requested=true;
  try{
   const result=await rpc('release-update-notice-claim',{tag:next.targetTag,prepare:true});
   const token=typeof result?.token==='string'?result.token:undefined;
   if(disposed||target!==next){if(token)release(token);return}
   if(result?.claimed!==true){
    if(typeof result?.retryAt==='number'&&Number.isFinite(result.retryAt)){
     retryAt=Math.min(Date.now()+8_100,result.retryAt);
    }else settled=true;
    return;
   }
   if(!active()||!document.body||occupied()){
    if(token)release(token);
    else settled=true; // Previous-version workers have already recorded a legacy claim.
    return;
   }
   if(!token){card=render(next);settled=true;return}
   if(typeof result.expiresAt!=='number'||Date.now()>=result.expiresAt){release(token);retryAt=Date.now();return}
   const own:Held={token,expiresAt:result.expiresAt,frame:0};
   held=own;card=render(next);
   // Reserve through the next paint, not simply until the RPC returns.
   own.frame=requestAnimationFrame(()=>{
    if(held===own)own.frame=requestAnimationFrame(()=>confirmPresented(own));
   });
  }catch{if(target===next){revoke();dismiss()}}
  finally{
   if(target===next){requested=false;if(retryAt)schedule()}
  }
 }
 function schedule(){
  if(held&&!active()){revoke();dismiss()}
  clearTimeout(delay);
  if(!disposed&&target&&!card&&!settled&&!requested&&active()){
   delay=window.setTimeout(()=>{retryAt=0;void attempt()},Math.max(900,retryAt-Date.now()+50));
  }
 }
 window.addEventListener('pagehide',()=>{if(held){revoke();dismiss()}},{capture:true,signal:life.signal});
 for(const event of ['focus','focusout','visibilitychange','pageshow','close','pointerup','keyup']){
  window.addEventListener(event,schedule,{capture:true,signal:life.signal});
 }
 return {
  update(value:Partial<Target>&{available?:boolean}){
   const {targetTag,currentVersion,targetVersion}=value;
   if(!value.available||!targetTag||!currentVersion||!targetVersion){
    target=undefined;settled=requested=false;retryAt=0;revoke();dismiss();return;
   }
   if(target?.targetTag===targetTag){schedule();return}
   revoke();dismiss();target={targetTag,currentVersion,targetVersion};settled=requested=false;retryAt=0;schedule();
  },
  sync(){card?.sync();schedule()},
  syncTheme(){if(card)theme(card.host,config())},
  dispose(){disposed=true;life.abort();revoke();dismiss()},
 };
}
