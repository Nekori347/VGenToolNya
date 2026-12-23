import {detachExtensionListener} from '../src/extension-lifecycle';
import {watchDynamicSurface} from '../src/dynamic-surface';
import {defineContentScript} from 'wxt/utils/define-content-script';
import {blockListFailure,findNativeBlockList,isNativeBlockListURL} from '../src/block-list-data';
import {blockListPanel} from '../src/block-list-ui';

export default defineContentScript({matches:['https://vgen.co/*'],runAt:'document_idle',main(ctx){
 const senderAllowed=(sender:chrome.runtime.MessageSender)=>sender.id===chrome.runtime.id&&sender.url?.split(/[?#]/)[0]===chrome.runtime.getURL('options.html');
 let context=crypto.randomUUID();
 const invalidateContext=()=>{
  const old=context;
  context=crypto.randomUUID();
  try{void chrome.runtime.sendMessage({type:'native-block-list',payload:{kind:'cancel'},context:old}).catch(()=>{})}catch{/* A reloaded extension no longer owns this scope. */}
 };
 const exec=async(payload:unknown)=>{
  const started=context;
  if(!mounted||!findNativeBlockList(document))throw Error('unavailable');
  const answer=await chrome.runtime.sendMessage({type:'native-block-list',payload,context:started});
  if(started!==context)throw Error('accountChanged');
  if(!answer?.ok||answer.value?.failure)throw Error(blockListFailure(answer?.value?.failure));
  return answer.value;
 };
 const listener=(message:any,sender:chrome.runtime.MessageSender,reply:(value:unknown)=>void)=>{
  if(!['block-list-read','block-list-plan','block-list-apply','block-list-cancel'].includes(message?.type)||!senderAllowed(sender))return;
  const kind=message.type.slice('block-list-'.length);
  void exec({kind,identities:kind==='read'?[]:message.identities,proof:message.proof}).then(value=>reply({ok:true,value}),error=>reply({ok:false,reason:blockListFailure(error?.message)}));
  return true;
 };
 chrome.runtime.onMessage.addListener(listener);
 let mounted=false;
 const layout='[class*="settings__Container"]';
 const fallback='main,[role="main"]';
 const surface=watchDynamicSurface({
  doc:document,route:()=>isNativeBlockListURL(location.href)?location.href:null,
  host:()=>document.querySelector(layout)??document.querySelector(fallback),
  bootstrap:()=>document.querySelector('#__next'),
  locate(host){
   const section=host.querySelector<HTMLElement>('#block-list');
   if(!section?.closest(layout))return null;
   const header=section.querySelector<HTMLElement>(':scope > div.accordionSectionHeader');
   const chevron=header?.querySelector(':scope > .directionIcon');
   return header&&chevron?{section,header,chevron}:null;
  },
  anchors:({section,header,chevron})=>[section,header,chevron],
  candidates:layout+','+fallback+',#block-list,.accordionSectionHeader,.directionIcon,[data-nya-block-panel]',
  attributes:['id','class','role'],
  mount({section,header,chevron},_,signal){
   const host=document.createElement('span');host.dataset.nya='';host.dataset.nyaBlockPanel='';host.translate=false;host.className='notranslate';
   host.addEventListener('click',event=>event.stopPropagation(),{signal});
   const root=host.attachShadow({mode:'open'});header.insertBefore(host,chevron);
   mounted=true;
   const run=async(payload:unknown)=>{
    if(signal.aborted||!section.isConnected||header.parentElement!==section||chevron.parentElement!==header||host.parentElement!==header)throw Error('accountChanged');
    const answer=await exec(payload);
    if(signal.aborted)throw Error('accountChanged');
    return answer;
   };
   const syncLabels=blockListPanel(root,{run,read:async()=>{
    const active=findNativeBlockList(document);
    if(active!==section||!section.checkVisibility())throw Error('Open the VGen Safety page first.');
    return await run({kind:'read',identities:[]});
   }});
   // Language lives on the extension controls and native document, outside
   // the Safety region. Track only those explicit owners, not body subtree.
   const labels=new MutationObserver(()=>{if(!signal.aborted)syncLabels();});
   const observeLabels=()=>{
    labels.disconnect();labels.observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
    const controls=document.querySelector('[data-nya-controls]');
    if(controls)labels.observe(controls,{attributes:true,attributeFilter:['lang']});
    syncLabels();
   };
   observeLabels();
   return {attached:()=>host.parentElement===header,dispose(){
    mounted=false;labels.disconnect();host.remove();
    try{invalidateContext();}catch{/* The extension context may already be gone. */}
   }};
  },
 });
 surface.refresh();
 ctx.onInvalidated(()=>{try{detachExtensionListener(()=>chrome.runtime.onMessage.removeListener(listener))}finally{surface.dispose()}});
}});

