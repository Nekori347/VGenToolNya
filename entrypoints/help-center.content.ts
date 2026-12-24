import {detachExtensionListener} from '../src/extension-lifecycle';
import {helpSarasaFontFaces} from '../src/ui-appearance';
import {mountHelpSupportLabel} from '../src/locale/help-support-ui';
import {defineContentScript} from 'wxt/utils/define-content-script';
import {helpCenterMatches,helpCenterPublicRoute} from '../src/help-center-routes';
import {mountHelpCenter} from '../src/locale/help-center';
import {mountHelpTopbar,type HelpDisplay} from '../src/locale/help-topbar';
import {prepareHelpArticle} from '../src/locale/help-first-paint';

export default defineContentScript({
 matches:helpCenterMatches,
 runAt:'document_start',
 async main(ctx){
  if(!helpCenterPublicRoute(location.href))return;
  const initial=prepareHelpArticle(document);
  const rpc=async(msg:object)=>{
   const result=await chrome.runtime.sendMessage(msg);
   if(result?.ok!==true)throw Error('Help command unavailable');
   return result.value;
  };
  let reread:(()=>void)|undefined,changedDuringBoot=false;
  const invalidate=(msg:unknown,sender:chrome.runtime.MessageSender,reply:(response:unknown)=>void)=>{
   if(sender.id!==chrome.runtime.id||sender.tab||(msg as {type?:string})?.type!=='help-center-locale-invalidated')return;
   reply({ok:true});
   if(reread)reread();else changedDuringBoot=true;
  };
  // Listen before the first read. A change during document_start is coalesced
  // and re-read after mounting, not lost in the gap while the DOM is parsed.
  const messages=globalThis.chrome?.runtime?.onMessage;
  if(ctx.isInvalid||!messages)return;
  messages.addListener(invalidate);
  ctx.onInvalidated(()=>detachExtensionListener(()=>messages.removeListener(invalidate)));
  // Start the existing authorized read without waiting for the article to parse.
  const first=rpc({type:'help-center-locale'}).then((value:HelpDisplay)=>{
   if(!ctx.isInvalid)initial.confirm(value);
   return value;
  }).catch(()=>undefined);
  ctx.onInvalidated(initial.dispose);
  await initial.ready;
  if(ctx.isInvalid)return;
  const fonts=document.createElement('style');
  fonts.textContent=helpSarasaFontFaces(name=>chrome.runtime.getURL('fonts/'+name+'.woff2'));
  document.head.append(fonts);
  const center=mountHelpCenter(document);
  const support=mountHelpSupportLabel(document,name=>chrome.runtime.getURL('fonts/'+name+'.woff2'));
  let revision=0;
  const accept=async(value:HelpDisplay)=>{
   if(value.displayMode!=='localized'||!/^zh(?:-(?:CN|Hans)(?:-|$)|$)/i.test(value.locale))initial.dispose();
   for(const role of ['native','secondary','extension'] as const)for(const [key,raw] of Object.entries({
    family:value.roles?.[role]?.family,scale:value.roles?.[role]?.scale,line:value.roles?.[role]?.lineHeight,synthesis:value.roles?.[role]?.synthesis
   })){
    const property='--nya-help-'+role+'-'+key;
    if(raw===undefined||raw==='')document.documentElement.style.removeProperty(property);
    else document.documentElement.style.setProperty(property,String(raw));
   }
   document.documentElement.toggleAttribute('data-nya-help-native-line',!!value.roles?.native?.lineHeight);
   const paint=center.setMode(value);
   topbar.sync(value);
   support.set(/^zh(?:-(?:CN|Hans)(?:-|$)|$)/i.test(value.locale)?value.displayMode:'original',value.roles);
   await paint;
  };
  const topbar=mountHelpTopbar(document,async displayMode=>{
   initial.dispose();
   const request=++revision;
   const value=await rpc({type:'help-center-display-mode',displayMode});
   if(!ctx.isInvalid&&request===revision)await accept(value);
  },()=>rpc({type:'help-center-options'}));
  const refresh=async()=>{
   const request=++revision;
   try{
    const value=await rpc({type:'help-center-locale'});
    if(!ctx.isInvalid&&request===revision)await accept(value);
   }catch{/* Keep the native page available if settings cannot be read. */}
  };
  reread=()=>void refresh();if(changedDuringBoot)reread();
  ctx.onInvalidated(()=>{
   document.documentElement.removeAttribute('data-nya-help-native-line');
   for(const role of ['native','secondary','extension'])for(const key of ['family','scale','line','synthesis'])document.documentElement.style.removeProperty('--nya-help-'+role+'-'+key);
  });
  ctx.addEventListener(window,'focus',()=>void refresh());
  ctx.addEventListener(window,'pageshow',event=>{if(event.persisted)void refresh();});
  ctx.onInvalidated(()=>{topbar.dispose();center.dispose();support.dispose();fonts.remove()});
  try{
   const value=await first;
   if(value&&!ctx.isInvalid&&revision===0)await accept(value);
  }catch{/* The fail-open contract also covers mount/paint errors. */}
  finally{initial.dispose();}
 },
});
