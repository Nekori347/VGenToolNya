import {styleSecondary} from './appearance';
import {fontStack,type TypographyRole} from './packs';
import type {LayoutOptions} from './contracts';
export type LayoutPolicy='heading'|'description'|'field'|'navigation'|'menu'|'action'|'status'|'modal-title'|'plain'|'compactBadge'|'notification'|'informationCard';
type Saved={before:string;priority:string;owned:string};
type Pair={parent:HTMLElement;node:Text;hint:HTMLElement;component:string;policy:LayoutPolicy;styles:Map<HTMLElement,Map<string,Saved>>;watched:Element[];options?:LayoutOptions;typography?:TypographyRole};
const pairs=new Map<HTMLElement,Pair>();const watchers=new Map<Element,number>();const widths=new WeakMap<Element,number>();let frame=0;
const observer=typeof ResizeObserver==='undefined'?null:new ResizeObserver(entries=>{let changed=false;for(const entry of entries){const size=entry.contentRect.width,previous=widths.get(entry.target);widths.set(entry.target,size);if(previous===undefined||Math.abs(previous-size)>.5)changed=true}if(changed)refreshPairs()});
function write(pair:Pair,e:HTMLElement,key:string,value:string){let props=pair.styles.get(e);if(!props){props=new Map();pair.styles.set(e,props)}if(!props.has(key))props.set(key,{before:e.style.getPropertyValue(key),priority:e.style.getPropertyPriority(key),owned:value});const state=props.get(key);state.owned=value;if(e.style.getPropertyValue(key)!==value)e.style.setProperty(key,value);state.owned=e.style.getPropertyValue(key)}
function restore(pair:Pair){for(const [e,props]of pair.styles)for(const [key,s]of props)if(e.style.getPropertyValue(key)===s.owned){if(s.before)e.style.setProperty(key,s.before,s.priority);else e.style.removeProperty(key)}}
let measurement:CanvasRenderingContext2D;
function measure(text:string,font:string){const c=measurement||(measurement=document.createElement('canvas').getContext('2d'));c.font=font;return c.measureText(text).width}
function arrange(pair:Pair){const {parent:p,node,hint,component}=pair;if(!p.isConnected)return;restore(pair);
 const oldDisplay=hint.style.display;hint.style.display='none';const native=getComputedStyle(p),font=parseFloat(native.fontSize)||16,kind=pair.policy;
 if(native.display==='none'||native.visibility==='hidden'||p.closest('[hidden],[aria-hidden=true]')||native.display!=='contents'&&!p.getClientRects().length){hint.style.display=oldDisplay;return}
 const control=p.closest<HTMLElement>('.linkInner,button,a,[role=menuitem],[class*="Badge__Container"]')||p,cs=getComputedStyle(control);
 let available=control.clientWidth-parseFloat(cs.paddingLeft||'0')-parseFloat(cs.paddingRight||'0');
 if(control!==p){const center=p.parentElement;available=Math.min(available||Infinity,center?.clientWidth||Infinity)}
 if(!Number.isFinite(available)||available<=0)available=p.parentElement?.clientWidth||p.clientWidth;
 const icons=[...control.querySelectorAll('svg')].filter(e=>!p.contains(e));available=Math.max(0,available-icons.reduce((n,e)=>n+e.getBoundingClientRect().width,0)-(icons.length?font*.45:0));
 const heading=kind==='heading',compact=kind==='compactBadge';
 const scale=Number(pair.options?.secondaryFontScale??pair.typography?.scale);
 const secondary=scale?font*scale:heading?Math.max(12,Math.min(28,font*.58)):compact?Math.max(8,font*.72):Math.max(9,Math.min(14,font*.76));
 const secondaryFamily=fontStack(pair.typography)||native.fontFamily;
 const primaryWidth=measure(node.data,`${native.fontStyle} ${native.fontWeight} ${font}px ${native.fontFamily}`),gap=font*.35,required=primaryWidth+measure(hint.textContent,`${secondary}px ${secondaryFamily}`)+gap;
 // Workflow's native pill has a content-sized green surface. Grow that pill for
 // two inline labels instead of stacking a second row inside its 28px height.
 const snackbar=component==='native-snackbar'||component==='native-error-snackbar';
 const workflowBadge=component==='workflow-publication'&&compact;
 const challengeBadge=component==='public-challenge-status'&&compact;
 if(workflowBadge){available=control.parentElement?.clientWidth||available;write(pair,control,'width','max-content');write(pair,control,'max-inline-size','100%')}
 const stackOnly=['heading','description','field','modal-title','notification','informationCard'].includes(kind);let inline=!stackOnly&&required<=available;
 if(pair.options?.displayMode==='inline'||challengeBadge)inline=true;
 if(pair.options?.displayMode==='stacked')inline=false;
 hint.style.display=oldDisplay;styleSecondary(hint,p);hint.style.fontSize=secondary+'px';hint.style.lineHeight='1.3';hint.style.fontWeight='400';hint.style.whiteSpace=inline?'nowrap':'normal';hint.style.flexShrink=inline?'0':'1';hint.style.gridColumn='';hint.style.gridRow='';hint.style.flexBasis='';
 const fields=!!p.querySelector('input,textarea,select,[contenteditable]'),peers=[...p.children].some(e=>e!==hint&&!e.hasAttribute('data-nya-i18n'));
 const alignment=native.textAlign==='center'?'center':native.textAlign==='right'?'flex-end':'flex-start';
 if(!fields){write(pair,p,'min-inline-size','0');write(pair,p,'max-inline-size','100%');write(pair,p,'height','auto');write(pair,p,'white-space',primaryWidth<=available?'nowrap':'normal');
  if(!peers){write(pair,p,'display',native.display==='block'||p.matches('h1,h2,h3,p')?'flex':'inline-flex');write(pair,p,'flex-direction',inline?'row':'column');write(pair,p,'align-items',inline?'baseline':alignment);write(pair,p,'gap',(inline?gap:font*.1)+'px')}
  else{write(pair,p,'display','flex');write(pair,p,'flex-wrap','wrap');write(pair,p,'align-items','center');write(pair,p,'gap',(inline?gap:font*.1)+'px');hint.style.flexBasis=inline?'auto':'100%'}
 }
 if(inline&&!challengeBadge&&!fields&&!peers&&p.scrollWidth>p.clientWidth+1&&pair.options?.displayMode!=='inline'){inline=false;hint.style.whiteSpace='normal';hint.style.flexShrink='1';write(pair,p,'flex-direction','column');write(pair,p,'align-items',alignment);write(pair,p,'gap',font*.1+'px')}
 const modal=p.closest<HTMLElement>('[class*="ModalHeader"] .center');if(modal){const header=modal.parentElement,sides=[...header.children].filter(e=>e!==modal).reduce((n,e)=>n+(e as HTMLElement).offsetWidth,0);write(pair,p,'max-inline-size',Math.max(font*3,header.clientWidth-sides-2*parseFloat(getComputedStyle(header).paddingLeft||'0'))+'px');write(pair,p,'margin-inline','auto');write(pair,p,'align-items','center')}
 if(!inline&&!challengeBadge&&control.matches('button,[role=menuitem],[class*="Badge__Container"]')){const height=p.scrollHeight+parseFloat(cs.paddingTop||'0')+parseFloat(cs.paddingBottom||'0');if(height>control.clientHeight){write(pair,control,'height','auto');write(pair,control,'min-height',Math.ceil(height)+'px')}}
 const filter=p.closest<HTMLElement>('[class*="NotificationNavMenu"] .filterMenuLink');if(filter){hint.style.whiteSpace='nowrap';hint.style.overflowWrap='normal';const fs=getComputedStyle(filter);write(pair,filter,'flex-shrink','0');write(pair,filter,'min-inline-size',Math.ceil(Math.max(primaryWidth,measure(hint.textContent,`${secondary}px ${native.fontFamily}`))+parseFloat(fs.paddingLeft||'0')+parseFloat(fs.paddingRight||'0'))+'px')}
 const privacy=p.closest<HTMLElement>('[class*="FollowListModal__Container"] .privateText');if(privacy){inline=false;write(pair,privacy,'display','flex');write(pair,privacy,'align-items','flex-start');write(pair,privacy,'gap',font*.25+'px');write(pair,p,'display','inline-flex');write(pair,p,'flex-direction','column');write(pair,p,'align-items','flex-start');write(pair,p,'inline-size','max-content');write(pair,p,'white-space','nowrap');hint.style.gridColumn='';hint.style.gridRow='';hint.style.flexBasis='auto';hint.style.whiteSpace='nowrap'}
 // Native InfoNote is a paragraph with a direct SVG and text, rather than a label
 // span. Keep its icon beside both language rows instead of wrapping it onto a line.
 if((p.matches('[class*="InfoNote__Text"]')||snackbar)&&p.querySelector(':scope > svg')){
  inline=false;write(pair,p,'display','grid');write(pair,p,'grid-template-columns',`${font*1.1}px minmax(0,1fr)`);write(pair,p,'column-gap',font*.4+'px');write(pair,p,'row-gap',font*.15+'px');write(pair,p,'align-items','start');write(pair,p,'white-space','normal');
  const icon=p.querySelector<HTMLElement>(':scope > svg');write(pair,icon,'grid-column','1');write(pair,icon,'grid-row',snackbar?'1':'1 / span 2');if(snackbar)write(pair,icon,'align-self','center');hint.style.gridColumn='2';hint.style.gridRow='2';hint.style.flexBasis='auto';
 }
 if(workflowBadge){hint.style.color='rgb(45, 50, 55)';hint.style.webkitTextFillColor=hint.style.color;write(pair,p,'padding-block','2px')}
 if(pair.options?.displayMode==='inline'){hint.style.whiteSpace='normal';hint.style.flexShrink='1';hint.style.minInlineSize='0'}
 if(pair.options?.lineHeight||pair.typography?.lineHeight)hint.style.lineHeight=String(pair.options?.lineHeight??pair.typography.lineHeight);
 p.dataset.nyaLocaleLayout=fields?'field':inline?'inline':'stack';p.dataset.nyaLocaleComponent=component;p.dataset.nyaLayoutProfile=kind;hint.dataset.nyaPairLayout=inline?'inline':'stack';hint.dataset.nyaPrimarySize=String(font);
}
export function registerPair(node:Text,hint:HTMLElement,component:string,policy:LayoutPolicy,options?:LayoutOptions,typography?:TypographyRole){const parent=node.parentElement;if(!parent)return;releasePair(hint);const control=parent.closest('.linkInner,button,a,[role=menuitem],[class*="Badge__Container"]')||parent;const watched=[...new Set([parent.parentElement,control.parentElement,parent.closest('[class*="ModalHeader"]')].filter(Boolean))];const pair:Pair={parent,node,hint,component,policy,styles:new Map(),watched,options,typography};pairs.set(hint,pair);for(const e of watched){const count=watchers.get(e)||0;if(!count)observer?.observe(e);watchers.set(e,count+1)}arrange(pair)}
export function releasePair(hint?:HTMLElement){const pair=pairs.get(hint);if(!pair)return;restore(pair);for(const e of pair.watched){const count=(watchers.get(e)||1)-1;if(count)watchers.set(e,count);else{watchers.delete(e);observer?.unobserve(e)}}delete pair.parent.dataset.nyaLayoutProfile;pairs.delete(hint);if(![...pairs.values()].some(p=>p.parent===pair.parent)){delete pair.parent.dataset.nyaLocaleLayout;delete pair.parent.dataset.nyaLocaleComponent}}
export function refreshPairs(){if(frame)return;frame=requestAnimationFrame(()=>{frame=0;for(const pair of pairs.values())arrange(pair)})}
export function bindPairLifecycle(signal:AbortSignal){window.addEventListener('resize',refreshPairs,{signal});document.fonts?.addEventListener('loadingdone',refreshPairs,{signal})}
export function disposePairs(){if(frame)cancelAnimationFrame(frame);frame=0;for(const hint of [...pairs.keys()])releasePair(hint);observer?.disconnect();watchers.clear()}
export const pairCSS=`[data-nya-i18n]{font-weight:400;letter-spacing:normal;text-transform:none;pointer-events:none;white-space:normal;overflow-wrap:anywhere;flex-shrink:1;min-inline-size:0}[data-nya-pair-layout="inline"]{display:inline}[data-nya-pair-layout="stack"],[data-nya-placeholder]{display:block}[data-nya-locale-layout="field"]>[data-nya-i18n]{display:block}[data-nya-locale-layout="rich"]{display:block}[data-nya-rich-caption]{display:block;width:100%;font-weight:400;line-height:1.3}[data-nya-rich-caption]>small{display:inline}`;
