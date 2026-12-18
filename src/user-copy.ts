import {creatorCopy,creatorCopyCss} from './creator-profile-copy';
import {nativeAccent} from './native-accent';
import {anchoredTooltip} from './tooltip';
import {englishPack} from './locale/packs';
import {renderMessage} from './locale/resources';
import {registerIconMarkup,setIcon} from './icons';
import {ui,nativeUI} from './locale/ui-language';
import {protectOwnUI} from './locale/isolation';
import copyProfileLink from './icon-assets/CopyProfileLink.svg?raw';
import copyUserID from './icon-assets/CopyUserID.svg?raw';

registerIconMarkup({copyProfileLink,copyUserID});

const selectors=[
 '[class*="CommissionModal__Container"] .commissionSideColumn .userDetailsContainer > .userDetails',
 '[class*="OrderModal__Container"] .orderInfo > .userInfo > a.userLinkWrapper',
 '[class*="ChatModalHeader__Container"] > .contentGroup:first-child > a.userInfoLinkContainer',
];
const selector=selectors.join(',');
const username=/^[A-Za-z0-9_-]+$/;
function identity(link:HTMLElement){
 const raw=link.matches('a')?link.getAttribute('href'):
  link.previousElementSibling?.matches('a')?link.previousElementSibling.getAttribute('href'):null;
 let canonical:string|undefined;
 if(raw)try{
  const url=new URL(raw,location.href), part=decodeURIComponent(url.pathname.split('/')[1]||'');
  if(url.origin==='https://vgen.co'&&username.test(part))canonical=part;
 }catch{/* The native identity can still provide its handle. */}
 const handle=[...link.querySelectorAll<HTMLElement>('span,div,p')].reverse().find(e=>!e.childElementCount&&/^@[A-Za-z0-9_-]+$/.test(e.textContent.trim()))
  ?.textContent.trim().slice(1);
 const original=handle||canonical;
 return original?{id:'@'+original,url:'https://vgen.co/'+encodeURIComponent(canonical?.toLowerCase()===original.toLowerCase()?canonical:original)}:undefined;
}

export const userCopyCSS=`
 [data-nya-user-copy]{box-sizing:border-box;display:grid;grid-template-rows:repeat(2,18px);flex:0 0 18px;width:18px;margin-inline-start:calc(6px - var(--nya-native-identity-gap,0px));
 align-self:center;position:relative;block-size:36px;color:var(--theme-BLACK,currentColor)}
 :is(a.userInfoLinkContainer,a.userLinkWrapper,.userDetails):has(+[data-nya-user-copy]){min-width:0;flex:0 1 auto;width:fit-content}
 a.userInfoLinkContainer:has(+[data-nya-user-copy]) .userText{min-width:0;width:auto}
 .userDetailsContainer:has(>[data-nya-user-copy]) > a,
 .contentGroup:has(>[data-nya-user-copy]) > a.userInfoLinkContainer{min-width:0}
 .sf-user-copy-tooltip{position:fixed;inset:auto;margin:0;pointer-events:none;z-index:2147483647;
  padding:4px 8px;border-radius:6px;border:0;max-width:calc(100vw - 12px);
  white-space:pre-line;font-family:var(--nya-ui-font);font-size:calc(12px * var(--nya-ui-scale,1));line-height:var(--nya-ui-line-height,1.35);background:var(--theme-WHITE,#252531);color:var(--theme-BLACK,#fff);box-shadow:0 2px 12px #0004}

 [data-nya-user-copy] button{box-sizing:border-box;display:grid;place-items:center;width:18px;height:18px;min-width:0;min-height:0;
 padding:0;margin:0;border:0;border-radius:5px;background:transparent;color:inherit;cursor:pointer}
 [data-nya-user-copy] button:hover{background:var(--theme-BLACK-LIGHTEST-0,color-mix(in srgb,currentColor 9%,transparent))}
 [data-nya-user-copy] button:active{background:var(--theme-BLACK-LIGHTEST-1,color-mix(in srgb,currentColor 17%,transparent))}
 [data-nya-user-copy] button:focus-visible{outline:2px solid currentColor;outline-offset:-2px}
 [data-nya-user-copy] button[data-copied]{color:color-mix(in srgb,${nativeAccent.vivid} 43%,var(--theme-BLACK,${nativeAccent.ink}))}
 [data-nya-user-copy] button[data-failed]{color:var(--theme-ERROR,#d94b65)}
 [data-nya-user-copy] svg{width:14px;height:14px}
 `;
export const userCopyActions=[['url','copyProfileLink'],['id','copyUserID']] as const;

export function createUserCopy(enabled:()=>boolean,mode:()=>string){
 const caption=(key:string)=>{
  const local=ui('userCopy.'+key), original=renderMessage(englishPack,'extension.userCopy.'+key)||local;
  return mode()==='original'?original:mode()==='bilingual'&&local!==original?original+'\n'+local:local;
 };
 const creator=creatorCopy(caption,()=>{
  const key='vsona.galleryEditor.viewPortfolio';
  const original=renderMessage(englishPack,key)||'View portfolio',local=nativeUI(key);
  return mode()==='original'?original:mode()==='bilingual'&&local!==original?original+'\n'+local:local;
 });
 const entries=new Map<HTMLElement,{host:HTMLElement;dispose:()=>void;labels:()=>void}>();
 const style=document.createElement('style');style.dataset.nya='';
 style.textContent=userCopyCSS+creatorCopyCss;document.head.append(style);
 function mount(link:HTMLElement){
  const host=protectOwnUI(document.createElement('span'));host.dataset.nya='';host.dataset.nyaUserCopy='';
  const gap=parseFloat(getComputedStyle(link.parentElement).columnGap);
  if(Number.isFinite(gap))host.style.setProperty('--nya-native-identity-gap',gap+'px');
  const timers:number[]=[];const labels:(()=>void)[]=[];
  for(const [index,[kind,icon]] of userCopyActions.entries()){
   const button=document.createElement('button');button.type='button';host.append(button);
   const tip=anchoredTooltip(button);
   let state:string=kind;
   const paint=()=>{
    const label=caption(state);
    setIcon(button,state==='copied'?'copyConfirmed':icon,label.replace('\n',' / '));
    button.removeAttribute('title');tip.set(label);
   };
   const normal=()=>{state=kind;delete button.dataset.copied;delete button.dataset.failed;paint();if(!tip.active())tip.hide()};
   normal();labels.push(paint);
   for(const event of ['pointerdown','pointerup','mousedown','mouseup','dblclick'])
    button.addEventListener(event,e=>e.stopPropagation());
   button.addEventListener('click',async e=>{
    e.preventDefault();e.stopPropagation();
    clearTimeout(timers[index]);normal();
    const value=identity(link)?.[kind];
    try{
     if(!value)throw Error();
     await navigator.clipboard.writeText(value);
     if(!host.isConnected)return;
     button.dataset.copied='true';state='copied';paint();
    }catch{if(host.isConnected){
     button.dataset.failed='true';state='failed';paint();tip.show();
    }}
    timers[index]=window.setTimeout(normal,1200);
   });
  }
  link.after(host);return {host,labels(){for(const update of labels)update()},dispose(){timers.forEach(clearTimeout);host.remove()}};
 }
 let queued=false;
 function sync(){
  queued=false;creator.sync(enabled());
  for(const [link,entry] of entries)if(!enabled()||!link.isConnected||!link.matches(selector)||link.nextElementSibling!==entry.host){
   entry.dispose();entries.delete(link);
  }
  if(enabled())for(const link of document.querySelectorAll<HTMLElement>(selector)){
   if(!entries.has(link)&&identity(link))entries.set(link,mount(link));else entries.get(link)?.labels();
  }
 }
 function changes(records:MutationRecord[]){
  if(queued)return;
  if(records.some(creator.changed)||enabled()&&records.some(r=>[...r.addedNodes,...r.removedNodes].some(n=>n instanceof Element&&!n.closest('[data-nya]')&&
   (n.matches(selector)||!!n.querySelector(selector)))||r.target instanceof Element&&!!r.target.closest(selector)&&
   [...r.addedNodes,...r.removedNodes].some(n=>!(n instanceof Element)||!n.closest('[data-nya]')))){
   queued=true;queueMicrotask(sync);
  }
 }
 return {sync,changes,dispose(){creator.sync(false,false);for(const entry of entries.values())entry.dispose();entries.clear();style.remove()}};
}
