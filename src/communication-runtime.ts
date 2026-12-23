
import {createChatAiDock} from './chat-ai-dock';
import {createAiTranslationSurfaces} from './ai-translation-surfaces';
import {aiStorageKeys} from './ai-settings-store';
import {rpc} from './ui';
import {detachExtensionListener} from './extension-lifecycle';
import type {TranslationSurface,TranslationMode} from './ai-communication';
const enabledSurfaces=(p:Backend)=>Object.entries(p.translate).some(([key,v])=>key!=='chat'&&v==='ai');

type Identity={account:string;cid:string};
type Backend={enabled:boolean;contextTurns:number;autoBack:boolean;ready:boolean;autoTranslateChat:boolean;autoTranslateAuthorized:boolean;translateOwnChat:boolean;ownAutoTranslateAuthorized:boolean;
 translationReady?:boolean;autoTranslate?:Partial<Record<TranslationSurface,boolean>>;automaticAuthorized?:Partial<Record<TranslationSurface,boolean>>;
 translate:Partial<Record<TranslationSurface,TranslationMode>>};
const fallback:Backend={enabled:false,contextTurns:10,autoBack:false,ready:false,autoTranslateChat:false,autoTranslateAuthorized:false,translateOwnChat:false,ownAutoTranslateAuthorized:false,translate:{chat:'immersive',scope:'immersive',review:'immersive',private:'immersive'}};
const keys=['chatAiLocalV1',...aiStorageKeys];
export function installCommunication({bridge,locale,openSettings,scopeChanged}:{bridge:(op:string,extra?:any)=>Promise<any>;locale:()=>string;openSettings:(route?:string)=>void;scopeChanged:()=>void}){
 const active=new Map<string,AbortController>();
 let prefs=fallback,identity:Identity|null=null,account='',closed=false,epoch=0,scheduled=0,currentLocale=locale();
 const context=()=>identity&&document.querySelector('.str-chat__channel[data-nya-comm-active]')?.getAttribute('data-nya-chat-cid')===identity.cid?identity:null;
 async function run<T>(action:'write'|'back'|'translate',input:any,signal:AbortSignal){
  if(closed||signal.aborted)throw new DOMException('已取消','AbortError');
  const id=crypto.randomUUID(),job=new AbortController(),requestLocale=locale();
  active.set(id,job);
  const cancel=()=>job.abort();
  signal.addEventListener('abort',cancel,{once:true});job.signal.addEventListener('abort',()=>{void rpc('chat-ai-cancel',{id}).catch(()=>{})},{once:true});
  try{const text=await rpc('chat-ai-run',{id,action,input:{...input,locale:requestLocale}});job.signal.throwIfAborted();if(locale()!==requestLocale)throw new DOMException('Locale changed','AbortError');return text as T}
  finally{active.delete(id);signal.removeEventListener('abort',cancel)}
 }
 const dock=createChatAiDock({config:()=>prefs,getContext:context,locale,
  generate:(input,signal)=>run<{answer:string;reply:string}>('write',input,signal),
  back:(text,signal,automatic=false)=>run<string>('back',{text,automatic},signal),openSettings:()=>openSettings('chat/communication'),
  async readQuote(row){
   const expected=context();if(!expected)return '';
   const token=crypto.randomUUID();row.dataset.nyaCommQuote=token;
   try{const result=await bridge('communication-quote',{value:{token,...expected}});
    const now=context();return now?.cid===expected.cid&&now.account===expected.account&&typeof result==='string'?result:'';
   }finally{if(row.dataset.nyaCommQuote===token)delete row.dataset.nyaCommQuote}
  },
 });
 const translation=createAiTranslationSurfaces({config:()=>({...prefs,ready:prefs.translationReady??prefs.ready,targetLanguage:locale(),
  autoTranslateChat:prefs.autoTranslateChat&&prefs.autoTranslateAuthorized,
  autoTranslateSurfaces:Object.fromEntries(Object.entries(prefs.autoTranslate??{}).map(([surface,enabled])=>[surface,!!enabled&&!!prefs.automaticAuthorized?.[surface as TranslationSurface]]))}),
  account:()=>account,openSettings:surface=>openSettings('translation/regions/'+surface),translate:(input,signal)=>run<string|null>('translate',input,signal)});
 function sync(){
  if(closed)return;dock.sync();translation.sync();
 }
 async function refreshIdentity(){
  const request=++epoch;
  try{const value=await bridge('communication-context',{value:{markOwn:prefs.translate.chat==='ai'}});
   if(closed||request!==epoch)return;
   account=typeof value?.account==='string'?value.account:'';
   identity=account&&typeof value?.cid==='string'&&value.cid?{account,cid:value.cid}:null;
   sync();
  }catch{if(request===epoch){account='';identity=null;sync()}}
 }
 function needsNative(){
  return (prefs.enabled||prefs.translate.chat==='ai')&&!!document.querySelector('.str-chat__channel')||
   enabledSurfaces(prefs);
 }
 function schedule(){
  if(closed||scheduled)return;
  scheduled=window.setTimeout(()=>{scheduled=0;
   if(needsNative())void refreshIdentity();else{++epoch;account='';identity=null;sync()}
  },55);
 }
 let requested=0,loaded=false;
 async function settings(){
  const token=++requested;
  try{
   const v=await rpc('chat-ai-status');
   if(closed||token!==requested)return;
   const oldScope=scopeMode(),oldPrivate=privateImmersive(),oldReview=reviewImmersive(),oldProfile=profileImmersive();
   prefs=v;loaded=true;if(oldScope!==scopeMode()||oldPrivate!==privateImmersive()||oldReview!==reviewImmersive()||oldProfile!==profileImmersive())scopeChanged();sync();schedule();
  }catch{/* Existing features do not depend on the new AI service. */}
 }
 const changed:Parameters<typeof chrome.storage.onChanged.addListener>[0]=(delta,area)=>{if(area==='local'&&keys.some(k=>Object.hasOwn(delta,k)))void settings()};
 const receive:Parameters<typeof chrome.runtime.onMessage.addListener>[0]=(msg)=>{if(msg?.type==='chat-ai-settings-updated')void settings()};
 chrome.runtime.onMessage.addListener(receive);
 chrome.storage?.onChanged?.addListener(changed);
 const visibility=()=>{if(!document.hidden)schedule()};
 document.addEventListener('visibilitychange',visibility);
 void settings();
 function scopeMode(){return prefs.translate.scope==='ai'&&!(prefs.translationReady??prefs.ready)?'immersive':prefs.translate.scope??'immersive'}
 function regionImmersive(region:'private'|'review'|'profile'){if(!loaded)return false;return prefs.translate[region]==='immersive'||prefs.translate[region]==='ai'&&!(prefs.translationReady??prefs.ready)}
 const privateImmersive=()=>regionImmersive('private'),reviewImmersive=()=>regionImmersive('review'),profileImmersive=()=>regionImmersive('profile');
 return {schedule,scopeMode,privateImmersive,reviewImmersive,profileImmersive,localeChanged(){
  const next=locale();if(closed)return;
  if(next===currentLocale){dock.sync();return;}
  currentLocale=next;for(const job of active.values())job.abort();
  translation.localeChanged();dock.sync();
 },dispose(){
  if(closed)return;
  closed=true;++epoch;clearTimeout(scheduled);document.removeEventListener('visibilitychange',visibility);
  detachExtensionListener(()=>chrome.runtime?.onMessage?.removeListener(receive));
  detachExtensionListener(()=>chrome.storage?.onChanged?.removeListener(changed));
  dock.dispose();translation.dispose();for(const job of active.values())job.abort();active.clear();
 }};
}
