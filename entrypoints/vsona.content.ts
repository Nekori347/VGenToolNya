import {defineContentScript} from 'wxt/utils/define-content-script';
import {bilingualCSS,configureLocale,disposeLocale,localize} from '../src/localize';
import type {DisplayMode} from '../src/locale/contracts';
import type {LocalePack} from '../src/locale/packs';

export default defineContentScript({
 matches:['https://vsona.vgen.co/*'],
 runAt:'document_idle',
 async main(ctx){
  let revision=0;
  const style=document.createElement('style');
  style.dataset.nya='';
  style.textContent=bilingualCSS;
  (document.head||document.documentElement).append(style);
  const refresh=async()=>{
   const request=++revision;
   try{
    const response=await chrome.runtime.sendMessage({type:'vsona-locale'});
    if(ctx.isInvalid||request!==revision||response?.ok!==true)return;
    const value=response.value as {displayMode:DisplayMode;pack:LocalePack};
    configureLocale(value.pack);
    localize(value.displayMode);
   }catch{/* Remain on the website's original text if the settings are unavailable. */}
  };
  const listener=(msg:{type?:string},sender:chrome.runtime.MessageSender)=>{
   if(sender.id===chrome.runtime.id&&msg.type==='vsona-locale-updated')void refresh();
  };
  chrome.runtime.onMessage.addListener(listener);
  ctx.onInvalidated(()=>{chrome.runtime.onMessage.removeListener(listener);style.remove();disposeLocale()});
  await refresh();
 },
});
