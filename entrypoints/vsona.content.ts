import {defineContentScript} from 'wxt/utils/define-content-script';
import {bilingualCSS,configureLocale,disposeLocale,localize} from '../src/localize';
import type {DisplayMode} from '../src/locale/contracts';
import type {LocalePack} from '../src/locale/packs';
import {detachExtensionListener} from '../src/extension-lifecycle';
import {registerReleasePageVersion} from '../src/release-runtime-status';

export default defineContentScript({
 matches:['https://vsona.vgen.co/*'],
 runAt:'document_start',
 async main(ctx){
  registerReleasePageVersion(ctx);
  let revision=0;
  const style=document.createElement('style');
  style.dataset.nya='';
  style.textContent=bilingualCSS;
  const rootReady=new Promise<void>(resolve=>{
   if(document.documentElement){resolve();return;}
   const watch=new MutationObserver(()=>{if(document.documentElement){watch.disconnect();resolve();}});
   watch.observe(document,{childList:true});
   ctx.onInvalidated(()=>{watch.disconnect();resolve();});
  });
  const refresh=async()=>{
   const request=++revision;
   try{
    const response=await chrome.runtime.sendMessage({type:'vsona-locale'});
    await rootReady;
    if(ctx.isInvalid||request!==revision||response?.ok!==true)return;
    if(!style.isConnected)(document.head||document.documentElement).append(style);
    const value=response.value as {displayMode:DisplayMode;pack:LocalePack};
    configureLocale(value.pack);
    localize(value.displayMode);
   }catch{/* Remain on the website's original text if the settings are unavailable. */}
  };
  const listener=(msg:{type?:string},sender:chrome.runtime.MessageSender)=>{
   if(sender.id===chrome.runtime.id&&msg.type==='vsona-locale-updated')void refresh();
  };
  chrome.runtime.onMessage.addListener(listener);
  ctx.onInvalidated(()=>{detachExtensionListener(()=>chrome.runtime?.onMessage?.removeListener(listener));style.remove();disposeLocale()});
  await refresh();
 },
});
