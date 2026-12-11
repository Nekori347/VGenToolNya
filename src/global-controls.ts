import {convertDisplayAmount,displayCurrencyCode,type DisplayExchangeRateTable} from './display-exchange-rates';
import {activePack} from './locale/packs';
import type {DisplayMode} from './locale/contracts';
import {applyUITypography, ui, uiDate, uiNumber} from './locale/ui-language';
import type {Config} from './core';
import {setIcon} from './icons';
import {anchoredPopover} from './popover';
import {button, el, mount, rpc} from './ui';

const legacyNavbar = ':is([class^="Navbar__Header-"],[class*=" Navbar__Header-"]) .main-nav > .inner-nav';
const commandGroups = [
 '[class*="CreatorNavbar__Header"] .headerContent > .right',
 '[class*="ProfileNavbar__Header"] .headerContent > .right',
 '[class*="UserDashboardNavbar__Header"] .headerContent > .right',
 'header [class*="DiscoveryNavbarActions__Container"]',
 '[class*="CharacterDiscoveryNavbar__Header"] .right',
 '[class*="DesktopNavbar__Content"].right',
 `${legacyNavbar} > .right`,
].join(',');
const navHeader = 'header,[class*="Navbar__Header"]';
const accountHeaderContent = '[class*="UserDashboardNavbar__Header"] .headerContent';
const nativeButton = 'button:is([class^="Button__ButtonElement-"],[class*=" Button__ButtonElement-"],[class*="IconButton__ButtonElement-"])';
const currency = 'select.formField:is(.currency *,[class*="CharacterDiscoveryNavbar__CurrencySelect"] *)';
export const currencySettingsRoute='currency';
const nativeThemeAttrs = ['class','style','data-theme','data-color-scheme','color-scheme'];
const compactNavbarLayout = `
 @media(max-width:890px){
  ${legacyNavbar}:has(> .right > [data-nya-controls]){
   display:grid;grid-template-columns:minmax(0,1fr) minmax(0,max-content) minmax(max-content,1fr);column-gap:8px
  }
  ${legacyNavbar}:has(> .right > [data-nya-controls]) > .center{grid-column:2;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  ${legacyNavbar}:has(> .right > [data-nya-controls]) > .right{grid-column:3;gap:8px}
 }
`;

const styles = `
 :host{display:inline-flex;flex:none;align-items:center;gap:clamp(4px,1vw,10px);container-type:normal;padding-inline-end:var(--nav-trailing-space,0px)}
 .nya-global-controls{display:flex;align-items:center;block-size:var(--nav-height,36px);border-radius:var(--nav-radius,44px);
  color:var(--nav-color,var(--theme-BLACK,var(--fg)));background:var(--nav-background,var(--theme-BLACK-LIGHTEST-0,transparent));
  background-blend-mode:var(--nav-background-blend,normal);mix-blend-mode:var(--nav-blend,normal);
  border:var(--nav-border,0);box-shadow:var(--nav-shadow,none);backdrop-filter:var(--nav-backdrop,none);
  filter:var(--nav-filter,none);opacity:var(--nav-opacity,1);transition:var(--nav-transition,none);overflow:hidden}
 .nya-global-controls:has(>button:hover){background-color:var(--nav-hover-color,var(--nav-background-color,transparent))}
 .nya-global-controls:has(>button:active){background-color:var(--nav-pressed-color,var(--nav-hover-color,var(--nav-background-color,transparent)))}
 .nya-global-controls button{display:inline-flex;align-items:center;justify-content:center;gap:5px;align-self:stretch;
  min-width:0;min-height:0;padding:0;border:0;border-radius:0;background:none;font:inherit;font-weight:var(--nav-weight,700);font-size:var(--nav-text-size,14px);white-space:nowrap}
 .nya-global-controls .language-trigger{padding-inline:var(--nav-inset,8px) 7px}
 button.nya-fx-rate{flex:none;display:grid;grid-template-rows:minmax(0,1fr) 6px minmax(0,1fr);place-items:center;align-self:center;
  block-size:var(--nav-height,36px);min-block-size:0;padding:2px clamp(8px,1vw,11px);margin:0;margin-inline-end:clamp(2px,.35vw,4px);border:0;border-radius:999px;background:none;
  color:var(--rate-ink,#f9f8fe);font-size:clamp(10px,1vw,12px);font-weight:630;line-height:1;letter-spacing:.005em;
  font-variant-numeric:tabular-nums;white-space:nowrap;text-shadow:var(--rate-shadow,0 1px 1px #000b);
  -webkit-text-stroke:var(--rate-stroke,.18px) var(--rate-edge,#0b0c18b0);paint-order:stroke fill}
 button.nya-fx-rate > :first-child{font-size:.88em;font-weight:560}
 button.nya-fx-rate > .nya-rate-approx{font-size:.73em;line-height:1;font-weight:400;-webkit-text-stroke:0}
 button.nya-fx-rate:is(:hover,:focus-visible){background:color-mix(in srgb,currentColor 15%,transparent)}
 button.nya-fx-rate:active{background:color-mix(in srgb,currentColor 24%,transparent)}
 button.nya-fx-rate:focus-visible{outline:1px solid currentColor;outline-offset:1px}
 .nya-global-controls .settings-trigger{position:relative;inline-size:var(--nav-height,36px)}
 .nya-global-controls .settings-trigger[data-available-update]::after{content:'';position:absolute;inset-block-start:7px;inset-inline-end:7px;inline-size:6px;block-size:6px;border-radius:50%;background:var(--theme-SUCCESS,#87a71d)}
 .nya-global-controls button:focus-visible{outline:2px solid currentColor;outline-offset:-3px;border-radius:var(--nav-radius,44px)}
 .nya-global-controls .separator{inline-size:1px;block-size:45%;background:color-mix(in srgb,currentColor 24%,transparent)}
 .nya-global-controls .caption{max-inline-size:19ch;overflow:hidden;text-overflow:ellipsis}
 .nya-global-controls .chevron{inline-size:12px;block-size:12px}
 .nya-language-menu{background:var(--theme-WHITE,var(--bg));color:var(--theme-BLACK,var(--fg));border-color:var(--theme-BLACK-LIGHTEST-1,var(--line))}
 .nya-language-menu button{color:inherit}
 .nya-language-menu button:is(:hover,:focus-visible){background:var(--theme-BLACK-LIGHTEST-0,var(--soft))}
 @media(max-width:890px){.nya-global-controls .caption{display:none}}
`;

export function createGlobalControls(config:()=>Config, openSettings:(trigger:HTMLElement,route?:string)=>void) {
 const {host,root}=mount(document.createDocumentFragment());
 host.dataset.nyaControls='';
 const layoutStyle=el('style',compactNavbarLayout,document.head);
 el('style',styles,root);
 const rate=button(root,'',()=>openSettings(rate,currencySettingsRoute)) as HTMLButtonElement;
 rate.className='nya-fx-rate';rate.dataset.nyaCurrencySettings='';rate.hidden=true;
 rate.dir='ltr';
 const rateBase=el('span','',rate),approx=el('span','≈',rate),rateQuote=el('span','',rate);
 approx.className='nya-rate-approx';
 for(const row of [rateBase,approx,rateQuote])row.setAttribute('aria-hidden','true');
 const bar=el('div','',root);
 bar.className='nya-global-controls';
 const language=el('button','',bar) as HTMLButtonElement;
 language.type='button';
 language.className='language-trigger';
 setIcon(language,'world',ui('language.menu'));
 const caption=el('span','',language);
 caption.className='caption';
 const chevron=el('span','',language);
 setIcon(chevron,'collapse','').querySelector('svg')?.classList.add('chevron');
 chevron.setAttribute('aria-hidden','true');
 const divider=el('span','',bar);
 divider.className='separator';
 divider.setAttribute('aria-hidden','true');
 const gear=button(bar,'',()=>openSettings(gear));
 gear.className='settings-trigger';
 let hasReleaseUpdate=false;
 function paintUpdateBadge(){
  gear.toggleAttribute('data-available-update',hasReleaseUpdate);
  const label=ui('settings.title')+(hasReleaseUpdate?' · '+ui('releaseUpdate.notice'):'');gear.setAttribute('aria-label',label);gear.title=label;
 }
 setIcon(gear,'settings',ui('settings.title'));
 const receiveUpdate=(message:any,sender:chrome.runtime.MessageSender)=>{if(sender.id===chrome.runtime.id&&!sender.tab&&message?.type==='release-update-availability'){
  hasReleaseUpdate=message.available===true;paintUpdateBadge();
 }};
 chrome.runtime.onMessage.addListener(receiveUpdate);
 void rpc('release-update-badge').then(value=>{hasReleaseUpdate=value?.available===true;paintUpdateBadge()}).catch(()=>{});
 const menu=anchoredPopover(language,root,ui('language.menu'));
 menu.panel.classList.add('nya-language-menu');
 const closeMenu=()=>{if(menu.panel.matches(':popover-open'))menu.close()};
 language.onclick=()=>menu.open();
 const modes:DisplayMode[]=['original','localized','bilingual'];
 const items=modes.map(displayMode=>{
  const item=button(menu.panel,'',async()=>{
   await rpc('save-patch',{config:{displayMode}});
   menu.close();
   language.focus();
  });
  item.setAttribute('role','menuitemradio');
  return item;
 });

 let rateTable:DisplayExchangeRateTable|null=null;
 let verifiedNativeCurrency:string|null=null;
 function renderRate(){
  const cfg=config(),secondary=cfg.currencySecondary;
  const picker=group&&[...group.querySelectorAll<HTMLSelectElement>(currency)].find(e=>e.getClientRects().length>0&&getComputedStyle(e).visibility==="visible");
  const main=displayCurrencyCode(cfg.currencyMain)||verifiedNativeCurrency||displayCurrencyCode(picker?.value);
  const next=rateTable&&main&&secondary&&main!==secondary?convertDisplayAmount(1,main,secondary,rateTable):null;
  rate.hidden=next===null;
  if(next===null){rate.removeAttribute('title');rate.removeAttribute('aria-label');return}
  if(!rateTable)return;
  const locale=activePack(cfg).manifest.locale;
  const base=uiNumber(1)+' '+main,quote=uiNumber(next,{minimumFractionDigits:2,maximumFractionDigits:2})+' '+secondary;
  if(rateBase.textContent!==base)rateBase.textContent=base;
  if(rateQuote.textContent!==quote)rateQuote.textContent=quote;
  const hint=ui('currency.rateSettings');
  rate.setAttribute('aria-label',base+' ≈ '+quote+' · '+hint);
  rate.title=hint+'\n'+ui('currency.rateUpdated',{date:uiDate(rateTable.quoteAt??rateTable.fetchedAt)});
 }
 function syncRate(next:DisplayExchangeRateTable|null){rateTable=next;renderRate()}
 function syncNativeCurrency(value:unknown){verifiedNativeCurrency=displayCurrencyCode(value);renderRate()}
 function syncLanguage(){
  const cfg=config();
  const label=(mode:DisplayMode)=>mode==='localized'?activePack(cfg).manifest.name:ui('language.'+mode);
  caption.textContent=label(cfg.displayMode);
  language.setAttribute('aria-label',ui('language.menu'));
  language.title=ui('language.menu');
  paintUpdateBadge();
  menu.panel.setAttribute('aria-label',ui('language.menu'));
  applyUITypography(host);renderRate();
  items.forEach((item,i)=>{
   item.textContent=label(modes[i]);
   item.setAttribute('aria-checked',String(modes[i]===cfg.displayMode));
  });
 }

 function tuneRateSurface(header:HTMLElement|undefined,dark:boolean){
  const background=(e:Element)=>{
   const raw=getComputedStyle(e).backgroundColor;
   const channels=raw.match(/[\d.]+/g)?.map(Number);
   if(!channels||channels.length<3)return null;
   return {light:channels[0]*.299+channels[1]*.587+channels[2]*.114,alpha:channels[3]??1};
  };
  let surface=header?background(header):null;
  const artwork=!!header?.matches('[class*="ProfileNavbar__Header"]')&&(!surface||surface.alpha<.88);
  if(!artwork&&(!surface||surface.alpha<.88)){
   for(let node=header?.parentElement;node;node=node.parentElement){
    const next=background(node);
    if(next&&next.alpha>=.88){surface=next;break}
   }
  }
  const light=!artwork&&(surface&&surface.alpha>=.88?surface.light>=150:!dark);
  const style=artwork?['#fff','#121224', '.62px','0 1px 2px #050513,0 0 5px #111226e8']:
   light?['#202333','#fffdf6','.33px','0 1px 2px #fffdf6ed,0 0 3px #ffffff80']:
   ['#f9f8fe','#0b0c18b0','.22px','0 1px 2px #000a'];
  for(const [i,key] of ['ink','edge','stroke','shadow'].entries()){
   if(host.style.getPropertyValue('--rate-'+key)!==style[i])host.style.setProperty('--rate-'+key,style[i]);
  }
  rate.dataset.nyaRateSurface=artwork?'artwork':light?'light':'dark';
 }
 let group:HTMLElement|undefined;
 let frame=0;
 const scheme=matchMedia('(prefers-color-scheme:dark)');
 const resize=new ResizeObserver(schedule);
 const changes=new MutationObserver(records=>{
  if(records.some(r=>r.type==='attributes'||[...r.addedNodes,...r.removedNodes].some(n=>n!==host&&n instanceof Element)))schedule();
 });
 function schedule(){
  if(!frame)frame=requestAnimationFrame(()=>{frame=0;refresh()});
 }
 function refresh(){
  const visible=(e:HTMLElement)=>e.getClientRects().length>0;
  const commands=[...document.querySelectorAll<HTMLElement>(commandGroups)].find(visible);
  // Account settings hide their native right group at the mobile breakpoint.
  // Its header row still provides a right edge without showing the hidden commands.
  const next=commands||[...document.querySelectorAll<HTMLElement>(accountHeaderContent)].find(visible);
  const header=next?.closest<HTMLElement>(navHeader);
  if(next!==group){
   closeMenu();
   group?.removeEventListener('transitionend',surfaceTransition);
   group?.removeEventListener('change',schedule);
   changes.disconnect();
   resize.disconnect();
   group=next;
   if(header){
    changes.observe(header,{subtree:true,childList:true,attributes:true,attributeFilter:nativeThemeAttrs});
    for(let parent=header.parentElement;parent;parent=parent.parentElement)
     changes.observe(parent,{attributes:true,attributeFilter:nativeThemeAttrs});
    resize.observe(header);
   }
   if(group){resize.observe(group);group.addEventListener('transitionend',surfaceTransition);group.addEventListener('change',schedule)}
   else host.remove();
  }
  if(!group)return;
  renderRate();
  if(group===commands){
   if(group.firstElementChild!==host)group.prepend(host);
  }else if(group.lastElementChild!==host)group.append(host);

  const controls=[...group.querySelectorAll<HTMLElement>(`${currency},${nativeButton}`)];
  const candidates=controls.filter(e=>visible(e)&&!e.closest('[role="menu"],.menuContainer'));
  const sample=candidates.find(e=>e.matches(currency))||candidates[0];
  const groupStyle=getComputedStyle(group);
  const style=sample?getComputedStyle(sample):groupStyle;
  const token=(name:string)=>style.getPropertyValue('--theme-'+name).trim();
  // Select's light and neutral-light variants keep their material on hover and press.
  // When there is no currency control, native neutral Button / IconButton use
  // BLACK_LIGHTEST_0 at rest and BLACK_LIGHTEST_1 for hover and press.
  const resting=token('BLACK_LIGHTEST_0');
  const hover=token('BLACK_LIGHTEST_1');
  const nativeBlack=token('BLACK').replace(/^rgba\((.+),\s*1\)$/,'rgb($1)');
  const neutralButton=sample?.matches(nativeButton)&&style.backgroundImage==='none'&&
   style.color===nativeBlack&&(style.backgroundColor===resting||
    (sample.matches(':hover,:active')&&style.backgroundColor===hover));
  const adjacent=[...group.children].find(e=>e!==host&&e instanceof HTMLElement&&visible(e));
  const spacing=[groupStyle.columnGap,getComputedStyle(host).marginInlineEnd,adjacent&&getComputedStyle(adjacent).marginInlineStart];
  const trailing=group===commands&&adjacent&&!spacing.some(value=>parseFloat(value||'')>0)?'0.5rem':'0px';
  const values={
   height:sample&&style.height,radius:sample&&style.borderRadius,
   color:sample&&style.color,background:sample&&(neutralButton?resting:style.background),
   'background-color':sample?(neutralButton?resting:style.backgroundColor):'var(--theme-BLACK-LIGHTEST-0,transparent)',
   'hover-color':neutralButton&&hover,'pressed-color':neutralButton&&hover,
   'background-blend':sample&&style.backgroundBlendMode,blend:sample&&style.mixBlendMode,
   border:sample&&style.border,shadow:sample&&style.boxShadow,backdrop:sample&&style.backdropFilter,
   filter:sample&&style.filter,opacity:sample&&style.opacity,transition:neutralButton&&style.transition,
   inset:sample&&`clamp(8px, ${style.paddingInlineStart}, 14px)`,weight:sample&&style.fontWeight,'text-size':sample&&style.fontSize,
   'trailing-space':trailing,
  };
  for(const [key,value] of Object.entries(values)){
   const property='--nav-'+key;
   if(host.style.getPropertyValue(property)!==(value||''))host.style.setProperty(property,value||'');
  }
  const foreground=style.getPropertyValue('--theme-BLACK').match(/[\d.]+/g)?.map(Number);
  const dark=foreground&&foreground.length>=3?(foreground[0]*.299+foreground[1]*.587+foreground[2]*.114)>150:scheme.matches;
  host.toggleAttribute('data-dark',dark);
  tuneRateSurface(header,!!dark);
 }
 function surfaceTransition(event:TransitionEvent){
  if(event.target!==host&&['background-color','color','backdrop-filter'].includes(event.propertyName))schedule();
 }
 scheme.addEventListener('change',schedule);
 return {syncLanguage,syncRate,syncNativeCurrency,schedule,dispose(){
  cancelAnimationFrame(frame);
  chrome.runtime.onMessage.removeListener(receiveUpdate);
  changes.disconnect();
  resize.disconnect();
  scheme.removeEventListener('change',schedule);
  group?.removeEventListener('transitionend',surfaceTransition);
  group?.removeEventListener('change',schedule);
  closeMenu();
  host.remove();
  layoutStyle.remove();
 }};
}
