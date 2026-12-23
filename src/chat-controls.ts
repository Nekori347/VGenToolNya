import {setIcon} from './icons';
import {anchoredPopover} from './popover';
import {protectOwnUI} from './locale/isolation';
import {applyUITypography,ui} from './locale/ui-language';

export const chatLabel=(key:string,params={})=>ui('chat.'+key,params);
export function part<K extends keyof HTMLElementTagNameMap>(tag:K,parent:ParentNode,classname='') {
 const item=document.createElement(tag);item.className=classname;parent.append(item);return item;
}
export function own<T extends HTMLElement>(item:T) {
 item.dataset.nya='';applyUITypography(item);return protectOwnUI(item);
}
export function iconButton(parent:ParentNode,icon:string,label:string,run?:(event:MouseEvent)=>unknown) {
 const button=part('button',parent,'nya-chat-icon');button.type='button';
 setIcon(button,icon,label);
 button.onclick=event=>{event.stopPropagation();void run?.(event)};
 return button;
}
export function chatMenu(trigger:HTMLElement, parent:HTMLElement, label:string) {
 const surface=anchoredPopover(trigger,parent,label);
 surface.panel.classList.add('nya-chat-menu');own(surface.panel);
 return surface;
}
export function menuItem(parent:HTMLElement,icon:string,label:string,run:(event:MouseEvent)=>unknown,checked?:boolean) {
 const item=iconButton(parent,icon,label,run);
 item.className='nya-chat-menu-item';
 item.setAttribute('role',checked===undefined?'menuitem':'menuitemradio');
 if(checked!==undefined)item.setAttribute('aria-checked',String(checked));
 part('span',item).textContent=label;
 return item;
}
