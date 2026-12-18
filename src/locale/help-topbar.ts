import {helpSarasaFamily} from '../ui-appearance';
import {setIcon} from '../icons';
import type {DisplayMode} from './contracts';

export type HelpDisplay={displayMode:DisplayMode;locale:string};
const modes=['original','localized','bilingual'] as const;
const copy={
 en:{trigger:'Display language',settings:'VGenToolNya settings',original:'Original',localized:'Localized',bilingual:'Bilingual'},
 zh:{trigger:'显示语言',settings:'VGenToolNya 设置',original:'原文',localized:'本地化',bilingual:'双语'},
};
const css=`
 :host{display:inline-flex;align-items:center;flex:none;margin-inline-start:12px;color:inherit}
 :host([lang|="zh"]){font-family:${helpSarasaFamily}}
 .bar{display:inline-flex;align-items:center;border-radius:999px;background:color-mix(in srgb,currentColor 7%,transparent);block-size:36px}
 button{color:inherit;font:inherit;font-size:14px;transition:background .15s;background:none;border:0;cursor:pointer}
 .bar button{height:100%;display:inline-flex;align-items:center;justify-content:center;gap:5px;padding:0 9px}
 .language{border-radius:999px 0 0 999px}
 .settings{border-radius:0 999px 999px 0;min-inline-size:36px}
 .split{inline-size:1px;block-size:16px;background:color-mix(in srgb,currentColor 24%,transparent)}
 button:is(:hover,:focus-visible){background:color-mix(in srgb,currentColor 10%,transparent)}
 button:active{background:color-mix(in srgb,currentColor 18%,transparent)}
 button:focus-visible{outline:2px solid currentColor;outline-offset:-3px}
 .caption{max-inline-size:11em;white-space:nowrap;text-overflow:ellipsis;overflow:hidden}
 .chevron svg{width:12px;height:12px}
 .menu{position:fixed;inset:auto;min-inline-size:140px;max-inline-size:calc(100vw - 16px);margin:0;padding:4px;border-radius:16px;
  border:1px solid color-mix(in srgb,CanvasText 19%,transparent);background:Canvas;color:CanvasText;box-shadow:0 6px 20px #0002}
 .menu button{display:block;width:100%;text-align:start;padding:8px 12px;border-radius:12px;white-space:nowrap}
 .menu button[aria-pressed=true]{font-weight:700;background:color-mix(in srgb,currentColor 9%,transparent)}
 @media(max-width:680px){:host{margin-inline-start:6px}.caption,.chevron{display:none!important}.bar button{inline-size:36px}}
`;
const headerCss=`
 @media(max-width:680px){
  [data-nya-help-header] > :is(.logo,:has(>.logo)){min-inline-size:0;flex:0 1 auto;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  [data-nya-help-header] > :is(.logo,:has(>.logo)) img{max-inline-size:100%;object-fit:contain}
  [data-nya-help-header] > .nav-wrapper{flex:none}
 }
`;
export function mountHelpTopbar(doc:Document,apply:(mode:DisplayMode)=>Promise<void>,open:()=>Promise<void>){
 const host=doc.createElement('span');
 host.dataset.nyaHelp='topbar';host.translate=false;host.classList.add('notranslate');
 const root=host.attachShadow({mode:'open'});
 const headerStyle=doc.createElement('style');headerStyle.textContent=headerCss;doc.head.append(headerStyle);
 let mountedHeader:Element|null=null;
 const style=doc.createElement('style');style.textContent=css;root.append(style);
 const bar=doc.createElement('span');bar.className='bar';root.append(bar);
 const language=doc.createElement('button');language.type='button';language.className='language';bar.append(language);
 const caption=doc.createElement('span');caption.className='caption';
 const chevron=doc.createElement('span');chevron.className='chevron';
 setIcon(chevron,'collapse','');chevron.removeAttribute('aria-label');chevron.removeAttribute('title');chevron.setAttribute('aria-hidden','true');
 const split=doc.createElement('span');split.className='split';split.setAttribute('aria-hidden','true');bar.append(split);
 const gear=doc.createElement('button');gear.type='button';gear.className='settings';bar.append(gear);
 const menu=doc.createElement('div');menu.className='menu';menu.popover='auto';menu.id='nya-help-language';menu.setAttribute('role','group');root.append(menu);
 language.setAttribute('aria-controls',menu.id);language.setAttribute('aria-expanded','false');
 const reposition=()=>{
  const bounds=bar.getBoundingClientRect(),w=menu.offsetWidth;
  menu.style.top=Math.round(bounds.bottom+6)+'px';
  menu.style.left=Math.round(Math.max(8,Math.min(bounds.right-w,doc.documentElement.clientWidth-w-8)))+'px';
 };
 const buttons=modes.map(mode=>{
  const item=doc.createElement('button');item.type='button';menu.append(item);
  item.onclick=async()=>{try{await apply(mode);menu.hidePopover();language.focus()}catch{/* Retain the selected mode if saving fails. */}};
  return item;
 });
 language.onclick=()=>{if(menu.matches(':popover-open'))menu.hidePopover();else{menu.showPopover();reposition();(buttons.find(b=>b.getAttribute('aria-pressed')==='true')??buttons[0]).focus()}};
 menu.addEventListener('toggle',()=>language.setAttribute('aria-expanded',String(menu.matches(':popover-open'))));
 gear.onclick=()=>{void open().catch(()=>{})};
 function sync(value:HelpDisplay){
  const strings=/^zh(?:-|$)/i.test(value.locale)?copy.zh:copy.en;
  setIcon(language,'world',strings.trigger);language.append(caption,chevron);
  const canLocalize=/^zh(?:-(?:CN|Hans)(?:-|$)|$)/i.test(value.locale);
  host.lang=canLocalize&&value.displayMode!=='original'?'zh-CN':'en';
  caption.textContent=canLocalize&&value.displayMode==='localized'?strings.localized:canLocalize?strings[value.displayMode]:strings.original;
  setIcon(gear,'settings',strings.settings);
  menu.setAttribute('aria-label',strings.trigger);
  buttons.forEach((item,i)=>{item.textContent=strings[modes[i]];item.disabled=!canLocalize&&modes[i]!=='original';item.setAttribute('aria-pressed',String(modes[i]===(canLocalize?value.displayMode:'original')))});
 }
 function mount(){
  const header=doc.querySelector('header.header,header');
  if(mountedHeader!==header){mountedHeader?.removeAttribute('data-nya-help-header');mountedHeader=header;header?.setAttribute('data-nya-help-header','')}
  if(!header)return;
  // Zendesk has desktop/tablet and mobile nav groups; attach outside their collapsing list.
  const nav=header.querySelector('.nav-wrapper')??header;
  if(host.parentElement!==nav)nav.append(host);
 }
 sync({displayMode:'original',locale:'en'});mount();
 const observer=new MutationObserver(()=>mount());observer.observe(doc.body,{subtree:true,childList:true});
 const close=()=>{if(menu.matches(':popover-open'))menu.hidePopover()};
 doc.defaultView?.addEventListener('resize',close);
 return {sync,dispose(){observer.disconnect();doc.defaultView?.removeEventListener('resize',close);mountedHeader?.removeAttribute('data-nya-help-header');headerStyle.remove();host.remove()}};
}
