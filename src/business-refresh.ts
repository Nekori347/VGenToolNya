const surfaces='input,textarea,[contenteditable],[data-slate-editor],.ReactModal__Content,.str-chat__channel,.str-chat__message,[class*="SidebarFooter"],.sidebarLinks,[class*="Navbar__"],[class*="ChatModalHeader__Container"],[class*="ChatChannelList__Container"]';
const own='[data-nya],[data-vgen-nya-ui],[data-nya-i18n]';
/** Localization mutations are handled independently; only native business structure invalidates field discovery. */
export function needsBusinessScan(records:MutationRecord[]){return records.some(r=>{
 const e=r.target instanceof Element?r.target:r.target.parentElement;
 if(e?.closest(own))return false;
 if(r.type==='characterData')return false;
 if(r.type==='attributes')return ['disabled','readonly','contenteditable','aria-disabled','data-slate-readonly','name','type'].includes(r.attributeName)&&e?.matches(surfaces);
 return [...r.addedNodes,...r.removedNodes].some(n=>n instanceof Element&&!n.matches(own)&&(n.matches(surfaces)||!!n.querySelector(surfaces)));
})}
