import {responsiveCSS} from './responsive-style';
import {protectOwnUI,protectSurface,foreignTranslation} from './locale/isolation';
import type {Config} from './core';
import {applyUITypography} from './locale/ui-language';
import {css} from './style';
import {extraCSS,tagPanelCSS} from './extra-style';
import {legacyCSS,avatarMarkerCSS} from './legacy-ui';
import {softframeUI} from './ui-appearance';
export async function rpc(type:string,extra:any={}){const r=await chrome.runtime.sendMessage({type,...extra});if(!r?.ok)throw Error(r?.error||'扩展后台未响应');return r.value}
export function el(tag:string,text='',parent?:Node):any{const e=protectOwnUI(document.createElement(tag));e.dataset.nyaUi='';e.textContent=text;parent?.appendChild(e);return e}
export function button(parent:Node,text:string,action:()=>any){const b=el('button',text,parent);b.type='button';b.onclick=async()=>{b.disabled=true;try{await action()}catch(e){const p=el('p',String(e.message||e),parent);p.className='error'}finally{b.disabled=false}};return b}
export function field(parent:Node,title:string,value='',type='input'){const l=el('label',title,parent);const i=el(type,'',l);i.value=value;return i}
export function mount(parent:Node,mode:'public'|'private'='public'){const host=protectOwnUI(el('div','',parent));host.dataset.nya='';applyUITypography(host);const root=mode==='private'?protectSurface(host):host.attachShadow({mode:'open'});if(mode==='public')new MutationObserver(records=>{for(const r of records)for(const node of r.addedNodes)if(node instanceof Element){if(node.matches(foreignTranslation))node.remove();else node.querySelectorAll(foreignTranslation).forEach(n=>n.remove())}}).observe(root,{childList:true,subtree:true});el('style',css+extraCSS+legacyCSS+avatarMarkerCSS+tagPanelCSS+responsiveCSS+softframeUI,root);if(matchMedia('(prefers-color-scheme:dark)').matches)host.dataset.dark='';return {host,root}}
function nativeDark(host:HTMLElement){const primary=getComputedStyle(host).getPropertyValue('--theme-BLACK').match(/rgba?\(\s*(\d+)[, ]+(\d+)[, ]+(\d+)/);if(primary)return Number(primary[1])*.299+Number(primary[2])*.587+Number(primary[3])*.114>150;for(let e=host.parentElement;e;e=e.parentElement){const color=getComputedStyle(e).backgroundColor;const rgb=color.match(/rgba?\((\d+), (\d+), (\d+)/);if(rgb&&color!=='rgba(0, 0, 0, 0)')return Number(rgb[1])*.299+Number(rgb[2])*.587+Number(rgb[3])*.114<128}return matchMedia('(prefers-color-scheme:dark)').matches}
export function theme(host:HTMLElement,cfg:Config){applyUITypography(host);host.toggleAttribute('data-dark',cfg.theme==='dark'||cfg.theme==='auto'&&nativeDark(host))}
