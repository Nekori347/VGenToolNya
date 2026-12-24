import {isPagePluginNode} from './dom-safe';
import {displayCurrencyCode} from './display-exchange-rates';
import {hostFiber} from './locale/react-source';

const headers='header,[class*="CreatorNavbar__Header"],[class*="ProfileNavbar__Header"],[class*="UserDashboardNavbar__Header"],[class*="CharacterDiscoveryNavbar__Header"],[class*="DesktopNavbar__Content"],[class*="Navbar__Header"]';
type Store={getState():any;subscribe(listener:()=>void):()=>void};
const publishEvent='nya-native-display-currency';
const requestEvent='nya-request-native-display-currency';

function realStore(value:any):value is Store{
 if(!value||typeof value.getState!=='function'||typeof value.subscribe!=='function')return false;
 try{
  const native=value.getState()?.exchangeRates;
  return !!native&&!!displayCurrencyCode(native.primaryCurrency)&&native.rates&&typeof native.rates==='object';
 }catch{return false}
}
function nativeValue(store:Store|undefined){
 try{
  // Wait for the real native store rather than echoing the initial USD placeholder.
  const data=store?.getState()?.exchangeRates,code=displayCurrencyCode(data?.primaryCurrency);
  return code&&data.rates?.[code]&&Object.keys(data.rates[code]).length?code:null;
 }catch{return null}
}
function findStore(root:Element){
 for(let fiber=hostFiber(root),depth=0;fiber&&depth<80;fiber=fiber.return,depth++){
  for(const props of [fiber.memoizedProps,fiber.pendingProps]){
   for(const candidate of [props?.store,props?.value?.store])if(realStore(candidate))return candidate;
  }
  for(let context=fiber.dependencies?.firstContext;context;context=context.next){
   const candidate=context.memoizedValue?.store;if(realStore(candidate))return candidate;
  }
 }
}
export function installNativeDisplayCurrency(document:Document){
 let source:Store|undefined,unsubscribe:(()=>void)|undefined,key:string|null|undefined;
 let queued=false;
 function emit(force=false){
  const value=nativeValue(source);
  if(!force&&key===value)return;
  key=value;document.dispatchEvent(new CustomEvent(publishEvent,{detail:value}));
 }
 function scan(force=false){
  let found:Store|undefined;
  for(const node of document.querySelectorAll(headers)){
   if(node.closest('[data-nya],[hidden],[inert]'))continue;
   found=findStore(node);if(found)break;
  }
  if(found!==source){
   unsubscribe?.();source=found;
   unsubscribe=source?.subscribe(()=>emit());
  }
  emit(force);
 }
 function schedule(){
  if(!queued){queued=true;queueMicrotask(()=>{queued=false;scan()})}
 }
 const observer=new MutationObserver(records=>{
  if(records.some(record=>[...record.addedNodes,...record.removedNodes].some(node=>
   node instanceof Element&&!isPagePluginNode(node)&&['HEADER','DIV','NAV'].includes(node.tagName)&&!node.hasAttribute('data-nya')&&(node.matches(headers)||node.querySelector(headers))
  )))schedule();
 });
 observer.observe(document,{subtree:true,childList:true});
 const request=()=>scan(true);
 document.addEventListener(requestEvent,request);
 document.defaultView?.addEventListener('nya-route',schedule);
 document.defaultView?.addEventListener('pageshow',schedule);
 schedule();
 return ()=>{observer.disconnect();unsubscribe?.();document.removeEventListener(requestEvent,request);document.defaultView?.removeEventListener('nya-route',schedule);document.defaultView?.removeEventListener('pageshow',schedule)};
}
