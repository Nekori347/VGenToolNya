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
  let revision=0,starting=true;
  const accept=async(value:HelpDisplay)=>{
   if(value.displayMode!=='localized'||!/^zh(?:-(?:CN|Hans)(?:-|$)|$)/i.test(value.locale))initial.dispose();
   const paint=center.setMode(value);
   topbar.sync(value);
   support.set(/^zh(?:-(?:CN|Hans)(?:-|$)|$)/i.test(value.locale)?value.displayMode:'original');
   await paint;
  };
  const topbar=mountHelpTopbar(document,async displayMode=>{
   initial.dispose();
   const request=++revision;
   const value=await rpc({type:'help-center-display-mode',displayMode});
   if(!ctx.isInvalid&&request===revision)await accept(value);
  },()=>rpc({type:'help-center-options'}));
  const refresh=async()=>{
   if(starting)return;
   const request=++revision;
   try{
    const value=await rpc({type:'help-center-locale'});
    if(!ctx.isInvalid&&request===revision)await accept(value);
   }catch{/* Keep the native page available if settings cannot be read. */}
  };
  ctx.addEventListener(window,'focus',()=>void refresh());
  ctx.addEventListener(window,'pageshow',event=>{if(event.persisted)void refresh();});
  ctx.onInvalidated(()=>{topbar.dispose();center.dispose();support.dispose();fonts.remove()});
  try{
   const value=await first;
   if(value&&!ctx.isInvalid&&revision===0)await accept(value);
  }catch{/* The fail-open contract also covers mount/paint errors. */}
  finally{starting=false;initial.dispose();}
 },
});
