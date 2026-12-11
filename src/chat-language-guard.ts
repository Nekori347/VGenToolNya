import {needsLanguageWarning,type ChatLanguageMode,type ScriptLanguage} from './chat-language';

const composerSelector='.str-chat__channel .str-chat__message-input';
const inputSelector='textarea.str-chat__message-textarea[data-testid="message-input"]';
const sendSelector=':scope > button.sendButton';
const innerSelector=':scope > .str-chat__message-input-inner';
const css=`
[data-nya-chat-language-anchor]{position:relative}
[data-nya-chat-language-warning]{position:absolute;z-index:4;box-sizing:border-box;display:grid;grid-template-columns:14px minmax(0,1fr);align-items:start;gap:5px;
 inline-size:max-content;max-inline-size:var(--nya-chat-warning-width);transform:translateY(calc(-100% - 2px));pointer-events:none;user-select:none;
 margin:0;padding:1px 4px 1px 0;border-radius:4px;color:var(--theme-BLACK,inherit);background:color-mix(in srgb,var(--theme-WHITE,transparent) 88%,transparent);
 font:inherit;font-size:.78rem;line-height:1.35;text-align:start;overflow-wrap:anywhere}
[data-nya-chat-language-warning] strong{font-weight:700}
[data-nya-chat-language-warning] svg{margin-block-start:1px;width:14px;height:14px;color:#9a6818}
[data-nya-chat-language-warning] .nya-chat-language-hint{font-weight:400;opacity:.85;margin-inline-start:.4em}
html[data-theme=dark] [data-nya-chat-language-warning] svg,.dark [data-nya-chat-language-warning] svg{color:#ecc16a}
`;
type Labels={notice:string;hint:string};
type GuardOptions={enabled:boolean;mode:ChatLanguageMode;scripts:ScriptLanguage[];labels:Labels};
type Composer={root:HTMLElement;inner:HTMLElement;channel:Element;editor:HTMLTextAreaElement;send:HTMLButtonElement};
type Pending=Composer&{text:string;identity:string;warning:HTMLElement;release:()=>void;reposition:()=>void};
const disabled=(e:HTMLElement)=>e.matches(':disabled,[readonly],[aria-disabled=true]')||!!e.closest('[inert]');
function findComposer(target:EventTarget|null):Composer|undefined{
 if(!(target instanceof Element))return;
 const root=target.closest<HTMLElement>(composerSelector);
 const channel=root?.closest('.str-chat__channel');
 const inner=root?.querySelector<HTMLElement>(innerSelector);
 const editor=inner?.querySelector<HTMLTextAreaElement>(inputSelector);
 const send=inner?.querySelector<HTMLButtonElement>(sendSelector);
 if(root&&channel&&inner&&editor&&send)return {root,channel,inner,editor,send};
}
function createWarning(document:Document,labels:Labels){
 const row=document.createElement('div');row.dataset.nya='';row.dataset.nyaChatLanguageWarning='';
 row.setAttribute('role','status');row.setAttribute('aria-live','polite');row.translate=false;
 const text=document.createElement('span'),primary=document.createElement('strong');
 primary.textContent=labels.notice;
 const icon=document.createElementNS('http://www.w3.org/2000/svg','svg');
 icon.setAttribute('viewBox','0 0 24 24');icon.setAttribute('fill','none');icon.setAttribute('stroke','currentColor');
 icon.setAttribute('stroke-width','1.8');icon.setAttribute('stroke-linecap','round');icon.setAttribute('stroke-linejoin','round');
 icon.setAttribute('aria-hidden','true');
 const path=document.createElementNS(icon.namespaceURI,'path');path.setAttribute('d','M10.3 4.5 3.1 17a2 2 0 0 0 1.7 3h14.4a2 2 0 0 0 1.7-3L13.7 4.5a2 2 0 0 0-3.4 0ZM12 9v4m0 3h.01');icon.append(path);
 const hint=document.createElement('span');hint.className='nya-chat-language-hint';hint.textContent=labels.hint;
 text.append(primary,' ',hint);row.append(icon,text);return row;
}
const stop=(event:Event)=>{event.preventDefault();event.stopImmediatePropagation()};

export function installChatLanguageGuard(document:Document,channelIdentity:(root:Element)=>string,desktop=true){
 let settings:GuardOptions={enabled:false,mode:'allow',scripts:[],labels:{notice:'',hint:''}};
 let signature='';
 const pending=new Map<HTMLElement,Pending>();
 const composing=new WeakSet<HTMLTextAreaElement>();
 const authenticator=new WeakSet<HTMLButtonElement>();
 let style:HTMLStyleElement|undefined;
 const hosts=new Map<HTMLElement,{count:number;positioned:boolean}>();
 function mountWarning(composer:Composer,warning:HTMLElement){
  // Leave the Stream history list alone: the input's own borderTop is the divider.
  // Mount beside the composer, not inside it (a composer may clip overflowing children).
  const host=composer.root.closest<HTMLElement>('.str-chat__main-panel')||composer.channel as HTMLElement;
  const lead=composer.editor.closest<HTMLElement>('.str-chat__message-textarea-container')||composer.editor;
  let lease=hosts.get(host);
  if(!lease){
   lease={count:0,positioned:getComputedStyle(host).position==='static'};
   if(lease.positioned)host.dataset.nyaChatLanguageAnchor='';
   hosts.set(host,lease);
  }
  lease.count++;
  let frame=0;
  const place=()=>{
   if(!warning.isConnected||!host.contains(composer.root))return;
   const h=host.getBoundingClientRect(),input=lead.getBoundingClientRect(),divider=composer.root.getBoundingClientRect();
   warning.style.left=(input.left-h.left-host.clientLeft+host.scrollLeft)+'px';
   warning.style.top=(divider.top-h.top-host.clientTop+host.scrollTop)+'px';
   warning.style.setProperty('--nya-chat-warning-width',Math.max(0,input.width)+'px');
  };
  const queue=()=>{if(!frame)frame=requestAnimationFrame(()=>{frame=0;place()})};
  host.append(warning);place();
  const resize=new ResizeObserver(queue);
  for(const part of new Set([host,lead,composer.root]))resize.observe(part);
  return {reposition:queue,release(){
   resize.disconnect();cancelAnimationFrame(frame);warning.remove();
   if(--lease.count===0){if(lease.positioned)delete host.dataset.nyaChatLanguageAnchor;hosts.delete(host)}
  }};
 }
 const clear=(root:HTMLElement)=>{pending.get(root)?.release();pending.delete(root)};
 const reset=()=>{for(const root of pending.keys())clear(root)};
 const refresh=()=>{
  for(const [root,item] of pending){
   if(!root.isConnected||!root.contains(item.editor)||!root.contains(item.inner)||!item.warning.isConnected||
     item.text!==item.editor.value||channelIdentity(item.channel)!==item.identity)clear(root);
   else item.reposition();
  }
 };
 function gate(event:Event,composer:Composer,intentional:boolean,repeated=false){
  if(!settings.enabled||disabled(composer.editor)||disabled(composer.send))return;
  const text=composer.editor.value;
  const old=pending.get(composer.root);
  if(!needsLanguageWarning(text,settings.mode,settings.scripts)){if(old)clear(composer.root);return}
  const identity=channelIdentity(composer.channel);
  if(!identity)return; // The old warning cannot authorize an unresolved or different channel.
  if(old&&old.identity===identity&&old.editor===composer.editor&&old.text===text){
   if(intentional&&!repeated){clear(composer.root);return}
   stop(event);return;
  }
  stop(event);
  if(repeated||!intentional)return;
  if(old)clear(composer.root);
  if(!style){style=document.createElement('style');style.dataset.nya='';style.textContent=css;document.head?.append(style)}
  const warning=createWarning(document,settings.labels);
  pending.set(composer.root,{...composer,identity,text,warning,...mountWarning(composer,warning)});
 }
 const listeners=new AbortController(),options={capture:true,signal:listeners.signal};
 document.addEventListener('keydown',event=>{
  if(!settings.enabled||event.defaultPrevented)return;
  const composer=findComposer(event.target);
  if(!composer)return;
  if(event.target===composer.send&&(event.key===' '||event.key==='Enter')&&event.isTrusted&&!event.repeat){
   authenticator.add(composer.send);return;
  }
  if(!desktop||event.target!==composer.editor||event.key!=='Enter'||event.shiftKey||event.isComposing||
    event.keyCode===229||composing.has(composer.editor))return;
  gate(event,composer,event.isTrusted,event.repeat);
 },options);
 document.addEventListener('keyup',event=>{
  if(event.target instanceof HTMLButtonElement&&authenticator.has(event.target)){
   const button=event.target;setTimeout(()=>authenticator.delete(button),0);
  }
 },options);
 document.addEventListener('click',event=>{
  if(!settings.enabled||event.defaultPrevented)return;
  const composer=findComposer(event.target);
  if(!composer||!(event.target instanceof Element)||!composer.send.contains(event.target))return;
  const eligible=event.isTrusted&&(event.detail>0||authenticator.has(composer.send));
  authenticator.delete(composer.send);
  gate(event,composer,eligible);
 },options);
 for(const eventName of ['input','compositionstart','compositionend'] as const)document.addEventListener(eventName,event=>{
  const target=event.target;
  if(!(target instanceof HTMLTextAreaElement)||!target.matches(inputSelector))return;
  const root=target.closest<HTMLElement>(composerSelector);if(!root)return;
  if(eventName==='compositionstart')composing.add(target);
  if(eventName==='compositionend')composing.delete(target);
  // An edit invalidates confirmation even if the original text is typed back.
  clear(root);
 },options);
 return {
  configure(options:GuardOptions){
   const next=JSON.stringify(options);if(next===signature)return;signature=next;settings=options;reset();
  },refresh,reset,
  dispose(){listeners.abort();reset();style?.remove()},
 };
}

