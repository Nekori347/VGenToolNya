import {anchoredTooltip} from './tooltip';
import {protectOwnUI} from './locale/isolation';
import {registerIconMarkup,setIcon} from './icons';

// Public profile route /[username]/[tab]. The dashboard's /creator/portfolio
// link manages works and must never be used as a visitor-facing link.
const sidebar=':is([class*="CreatorSidebar__Container"],.vg__sc-2e1ee798-0)';
const entry=sidebar+' .upper > .buttons > a.left.buttonLink:not([data-nya-portfolio-open]):has(.profileLinkButton)';
function portfolioUrl(link:HTMLAnchorElement){
 const raw=link.getAttribute('href');if(!raw)return;
 try{
  const url=new URL(raw,location.href);
  if(url.origin!=='https://vgen.co'||url.username||url.password||!/^\/[\w-]+\/?$/.test(url.pathname)||/^\/creator\/?$/i.test(url.pathname))return;
  return url.origin+url.pathname.replace(/\/$/,'')+'/portfolio';
 }catch{return}
}

registerIconMarkup({copyPublicPortfolio:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
 <path d="M10 18H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11a2 2 0 0 1 2 2v5M3 14l4-4 3 3 2-2"/>
 <circle cx="13.5" cy="7.5" r="1"/>
 <path d="M13.5 17l-1 1a2.25 2.25 0 0 0 3.2 3.2l2.3-2.3a2.25 2.25 0 0 0 0-3.2m-1.7-.2 2.3-2.3a2.25 2.25 0 0 1 3.2 3.2l-1 1"/>
</svg>`});

export const creatorCopyCss=`
 ${sidebar} .upper > .buttons:has(> a[data-nya-portfolio-open]){--nya-portfolio-open-inset:.5rem;inline-size:calc(100% + var(--nya-portfolio-open-inset))}
 ${sidebar} .upper .buttons > a.left:has(+ [data-nya-portfolio-open]){min-width:0;margin-right:0;margin-inline-end:0;flex:1 1 auto}
 ${sidebar} .upper .buttons > a.left:has(+ [data-nya-portfolio-open]) .profileLinkButton{border-start-end-radius:0;border-end-end-radius:0;box-sizing:border-box;column-gap:.25rem;padding-inline:.35rem}
 ${sidebar} .upper .buttons > a.left:has(+ [data-nya-portfolio-open]) .profileLinkButton > .spacer{display:none}
 ${sidebar} .upper .buttons > a.left:has(+ [data-nya-portfolio-open]) .profileLinkButton .text{min-width:0;font-size:.875em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
 ${sidebar} .upper .buttons > a[data-nya-portfolio-open]{position:relative;display:flex;align-items:stretch;box-sizing:border-box;flex:0 0 calc(2rem + var(--nya-portfolio-open-inset));min-width:0;inline-size:calc(2rem + var(--nya-portfolio-open-inset));height:2.25rem;margin-inline-end:.5rem;text-decoration:none}
 a[data-nya-portfolio-open] > .profileLinkButton{display:grid;place-items:center;width:100%;height:100%;min-width:0;box-sizing:border-box;padding:0;border-start-start-radius:0;border-end-start-radius:0}
 a[data-nya-portfolio-open] > .profileLinkButton::before{content:"";position:absolute;inset-block:23%;inset-inline-start:0;width:1px;background:currentColor;opacity:.28;pointer-events:none;z-index:1}
 a[data-nya-portfolio-open]:focus-visible > .profileLinkButton{outline:2px solid currentColor;outline-offset:-3px}
 a[data-nya-portfolio-open] svg{width:1.16rem;height:1.16rem}
 ${sidebar} .upper .buttons > button.right:has(+ [data-nya-portfolio-copy]){border-radius:999px 0 0 999px}
 button[data-nya-portfolio-copy]{position:relative;display:grid;place-items:center;box-sizing:border-box;flex:0 0 2.25rem;height:2.25rem;width:2.25rem;padding:0;border:0;border-radius:0 999px 999px 0;cursor:pointer;
 color:var(--theme-BLACK,currentColor);background:var(--theme-BLACK-LIGHTEST-0,color-mix(in srgb,currentColor 8%,transparent));transition:background-color .4s}
 button[data-nya-portfolio-copy]::before{content:"";position:absolute;inset:25% auto 25% 0;width:1px;background:currentColor;opacity:.23}
 button[data-nya-portfolio-copy]:hover{background:var(--theme-BLACK-LIGHTEST-1,color-mix(in srgb,currentColor 15%,transparent))}
 button[data-nya-portfolio-copy]:active{background:color-mix(in srgb,currentColor 22%,transparent)}
 button[data-nya-portfolio-copy]:focus-visible,button.right:has(+ [data-nya-portfolio-copy]):focus-visible{outline:2px solid currentColor;outline-offset:-3px}
 button[data-nya-portfolio-copy] svg{height:1.25rem;width:1.25rem}
`;

// Keep the original button and React event path in place. Only the adjacent
// right half belongs to the extension. Never wrap or clone native controls.
export function creatorCopy(caption:(key:string)=>string,portfolioCaption:()=>string){
 const navigation=new Map<HTMLAnchorElement,ReturnType<typeof mountNavigation>>();
 function mountNavigation(native:HTMLAnchorElement){
  const link=protectOwnUI(document.createElement('a'));
  link.dataset.nya='';link.dataset.nyaPortfolioOpen='';
  link.rel='noopener';link.className='left buttonLink';native.after(link);
  const face=document.createElement('span');face.setAttribute('aria-hidden','true');
  const tip=anchoredTooltip(link,document.body);
  function paint(href:string){
   if(link.href!==href)link.href=href;
   link.target=native.target||'_self';
   const caption=portfolioCaption(),plain=caption.replace('\n',' / ');
   const nativeFace=native.querySelector<HTMLElement>('.profileLinkButton');
   if(nativeFace&&face.className!==nativeFace.className)face.className=nativeFace.className;
   if(link.getAttribute('aria-label')!==plain){setIcon(link,'image',plain);face.replaceChildren(...link.childNodes);link.append(face);link.removeAttribute('title')}
   tip.set(caption);
  }
  return {link,paint,dispose(){tip.dispose();link.remove()}};
 }
 const live=new Map<HTMLButtonElement,ReturnType<typeof mount>>();
 function mount(native:HTMLButtonElement,profile:HTMLAnchorElement){
  const button=protectOwnUI(document.createElement('button'));
  button.type='button';button.dataset.nya='';button.dataset.nyaPortfolioCopy='';
  native.after(button);
  const tip=anchoredTooltip(button);
  const ownLabel=!native.hasAttribute('aria-label');
  // Keep both buttons adjacent. Never replace a tooltip supplied by the site.
  const homeTip=native.hasAttribute('title')?null:anchoredTooltip(native,button);
  let state='portfolio',timer=0;
  function paint(){
   const label=caption(state),plain=label.replace('\n',' / '),home=caption('url').replace('\n',' / ');
   if(ownLabel)native.setAttribute('aria-label',home);
   homeTip?.set(caption('url'));
   if(button.disabled!==native.disabled)button.disabled=native.disabled;
   if(button.getAttribute('aria-label')!==plain){
    setIcon(button,state==='copied'?'copyConfirmed':'copyPublicPortfolio',plain);
    button.removeAttribute('title');
   }
   tip.set(label);
  }
  button.addEventListener('click',async event=>{
   event.preventDefault();event.stopPropagation();
   if(!event.isTrusted||native.disabled||native.nextElementSibling!==button)return;
   const url=portfolioUrl(profile);if(!url)return;
   clearTimeout(timer);
   try{await navigator.clipboard.writeText(url);state='copied'}
   catch{state='failed'}
   if(!button.isConnected)return;
   paint();tip.show();
   timer=window.setTimeout(()=>{state='portfolio';paint();if(!tip.active())tip.hide()},1200);
  });
  paint();
  return {button,profile,paint,dispose(){
   clearTimeout(timer);tip.dispose();homeTip?.dispose();button.remove();
   if(ownLabel)native.removeAttribute('aria-label');
  }};
 }
 let copyEnabled=false;
 const observeLink=new MutationObserver(()=>sync(copyEnabled));
 function sync(enabled:boolean,active=true){
  copyEnabled=enabled;
  observeLink.disconnect();
  if(active)for(const row of document.querySelectorAll(sidebar+' .upper > .buttons')){
   observeLink.observe(row,{subtree:true,attributes:true,attributeFilter:['href','disabled']});
  }
  for(const [profile,item] of navigation){
   if(!active||!profile.isConnected||!profile.matches(entry)||profile.nextElementSibling!==item.link||!portfolioUrl(profile)){item.dispose();navigation.delete(profile)}
  }
  if(active)for(const profile of document.querySelectorAll<HTMLAnchorElement>(entry)){
   const url=portfolioUrl(profile);if(!url)continue;
   const item=navigation.get(profile)??mountNavigation(profile);
   navigation.set(profile,item);item.paint(url);
  }
  for(const [native,item] of live){
   if(!enabled||!native.isConnected||native.nextElementSibling!==item.button||!portfolioUrl(item.profile)||native.previousElementSibling!==navigation.get(item.profile)?.link){
    item.dispose();live.delete(native);
   }else item.paint();
  }
  if(active&&enabled)for(const [profile,{link}] of navigation){
   const native=link.nextElementSibling;
   if(native instanceof HTMLButtonElement&&native.matches('button.right')&&!live.has(native))live.set(native,mount(native,profile));
  }
 }
 function changed(record:MutationRecord){
  if(record.type!=='childList')return false;
  return record.target instanceof Element&&!!record.target.closest(sidebar+' .upper')||record.target instanceof Element&&record.target.matches(sidebar)||
    [...record.addedNodes,...record.removedNodes].some(n=>n instanceof Element&&(n.matches(sidebar)||!!n.querySelector(sidebar)));
 }
 return {sync,changed};
}
