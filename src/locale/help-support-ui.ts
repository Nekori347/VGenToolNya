import {helpSarasaFontFaces} from '../ui-appearance';
import type {HelpDisplay} from './help-projection';
import type {DisplayMode} from './contracts';

const frameKind=(title:string)=>toastTitles.has(title)?'toast':chatTitles.has(title)?'chat':null;
const toastTitles=new Set(['来自公司的消息','來自公司的訊息','Message from company','Message from the company']);
const chatTitles=new Set(['消息传送窗口','訊息傳送視窗','Messaging window']);
const mark='data-nya-help-widget-label', secondary='data-nya-help-widget-secondary';
const foreign='.immersive-translate-target-wrapper,.immersive-translate-target-translation-block-wrapper,.immersive-translate-target-translation-inline-wrapper,[data-immersive-translate-translation-element],[data-immersive-translate-translation-element-mark]';
const variant='data-nya-help-widget-layout';
const knownOptions=[
 ['I am an Artist+','我是 Artist+ 画师'],
 ["I'm a Client or Community Member",'我是客户或社区成员'],
 ['Platform Feedback or Reporting a VGen User','平台反馈或举报 VGen 用户'],
] as const;
const normalize=(s:string)=>s.trim().replace(/[\uFE0E\uFE0F]/g,'').replace(/[\u2018\u2019]/g,"'").replace(/\s+/g,' ');
const greeting="Hi there, I'm VG Bot 👋. Do you have a question? I'm here to help. Please select an option:";
type Fixed={node:Text;target:HTMLElement;source:string;translated:string;kind:'plain'|'bubble'|'reply'};
type RecordState=Fixed&{rendered:string;extra?:HTMLElement;translateAttr:string|null;notranslate:boolean};
type FrameState={observer?:MutationObserver;doc?:Document;style?:HTMLStyleElement;records:Map<Text,RecordState>;load:()=>void;scheduled:boolean};

export function mountHelpSupportLabel(doc:Document,fontUrl?:(name:string)=>string){
 const frames=new Map<HTMLIFrameElement,FrameState>();
 let mode:DisplayMode='original',roles:HelpDisplay['roles'];
 function release(state:RecordState){
  if(state.node.data===state.rendered&&state.rendered!==state.source)state.node.data=state.source;
  state.extra?.remove();state.target.removeAttribute(mark);state.target.removeAttribute(variant);
  if(state.target.getAttribute('translate')==='no'){if(state.translateAttr===null)state.target.removeAttribute('translate');else state.target.setAttribute('translate',state.translateAttr)}
  if(!state.notranslate)state.target.classList.remove('notranslate');
 }
 function clear(item:FrameState){for(const rec of item.records.values())release(rec);item.records.clear();item.style?.remove();item.style=undefined}
 function get(item:FrameState,target:HTMLElement|null,expected:string,translated:string,kind:Fixed['kind']='plain'):Fixed|null{
  if(!target)return null;
  // Only direct copy nodes of known native roles; never descend into conversation text.
  for(const child of target.childNodes){
   if(child.nodeType!==3)continue;
   const node=child as Text,record=item.records.get(node);
   const source=record&&node.data===record.rendered?record.source:node.data;
   if(normalize(source)===expected)return {node,target,source,translated,kind};
  }
  return null;
 }
 function collect(frame:HTMLIFrameElement,item:FrameState){
  const fd=item.doc;if(!fd?.body)return[];
  const found:Fixed[]=[];
  const add=(x:Fixed|null)=>{if(x)found.push(x)};
  if(frameKind(frame.title)==='toast'){
   // Native proactive widget has no transcript. Keep .119 closed-launcher CTA working.
   const box=fd.createTreeWalker(fd.body,4);
   for(let n=box.nextNode(),left=80;n&&left--;n=box.nextNode()){
    const parent=n.parentElement;if(!parent||parent.closest('script,style,textarea,input,[contenteditable]'))continue;
    add(get(item,parent,'Contact support','联系支持'));
    if(found.length)break;
   }
   return found;
  }
  const shell=fd.querySelector<HTMLElement>('[role=dialog][aria-label="消息传送窗口"],[role=dialog][aria-label="訊息傳送視窗"],[role=dialog][aria-label="Messaging window"]');
  if(!shell)return found;
  add(get(item,shell.querySelector<HTMLElement>('section [role=region] > h2'),'VGen Support','VGen 客服'));
  const log=shell.querySelector<HTMLElement>('[role=log]');
  if(!log)return found;
  // Zendesk's VGen welcome flow: first native assistant group, its fixed sender,
  // fixed welcome text and exact 3-choice native action group that follows.
  const group=log.querySelector<HTMLElement>(':scope > [class*="sc-718zk8-0"] > [class*="sc-xd0vv3-0"]');
  const author=get(item,group?.querySelector<HTMLElement>(':scope > [class*="sc-xd0vv3-2"] > p[class*="sc-4xyz3r-0"]')??null,'VG Bot','VG 机器人');
  if(!author)return found;
  const message=group?.querySelector<HTMLElement>(':scope > [class*="sc-xd0vv3-3"] [class*="sc-8173l2-2"] [class*="sc-gn0wg3-1"] > span[class*="sc-gn0wg3-0"]')??null;
  const hello=get(item,message,greeting,'你好，我是 VG 机器人 👋。我可以帮你解答问题，请先选择一项：','bubble');
  if(!hello)return found;
  add(author);add(hello);
  const reader=group?.querySelector<HTMLElement>('[class*="sc-gn0wg3-1"] > span[class*="sc-fj8d9e-0"]')??null;
  add(get(item,reader,'VG Bot 说：','VG 机器人说：'));
  add(get(item,reader,'VG Bot says:','VG 机器人说：'));
  const actions=log.querySelector<HTMLElement>(':scope > [class*="sc-718zk8-0"] ul[class*="sc-1z0n023-0"]');
  const buttons=actions?.querySelectorAll<HTMLElement>(':scope > li > button[data-garden-id="buttons.button"]');
  if(!buttons||buttons.length!==knownOptions.length)return found;
  const labels=knownOptions.map(([source,translated],i)=>get(item,buttons[i],source,translated,'reply'));
  if(labels.some(x=>!x))return found;
  labels.forEach(add);
  return found;
 }
 function paint(frame:HTMLIFrameElement,item:FrameState){
  if(mode==='original'||!item.doc)return;
  const candidates=collect(frame,item), nodes=new Set(candidates.map(x=>x.node));
  for(const [node,state] of item.records)if(!nodes.has(node)||node.data!==state.rendered){release(state);item.records.delete(node)}
  if(!candidates.length)return;
  if(!item.style){
   const style=item.doc.createElement('style');
   style.textContent=(fontUrl?helpSarasaFontFaces(fontUrl):'')+`
    [${mark}=localized]{font-family:${roles?.native?.family||'inherit'}!important;zoom:${roles?.native?.scale??1};font-synthesis:${roles?.native?.synthesis??'auto'};${roles?.native?.lineHeight?'line-height:'+roles.native.lineHeight+';':''}}
    [${secondary}]{font-family:${roles?.secondary?.family||'inherit'}!important}
    [${mark}] :is(${foreign}){display:none!important}
    [${mark}]+:is(${foreign}){display:none!important}
    [${variant}=bubble],[${variant}=reply],[${secondary}]{white-space:normal!important;overflow-wrap:anywhere}
    [${variant}=reply]{height:auto!important;min-width:0;max-width:100%}
    [${secondary}]{display:block;line-height:${roles?.secondary?.lineHeight??1.45};opacity:.84;margin-top:.22em;font-size:calc(1em * ${roles?.secondary?.scale??.93});pointer-events:none}
   `;
   (item.doc.head||item.doc.documentElement).append(style);item.style=style;
  }
  for(const fixed of candidates){
   if(item.records.has(fixed.node))continue;
   const target=fixed.target, rec:RecordState={...fixed,translateAttr:target.getAttribute('translate'),notranslate:target.classList.contains('notranslate'),rendered:fixed.source};
   item.records.set(fixed.node,rec);
   target.setAttribute(mark,mode);target.setAttribute('translate','no');target.classList.add('notranslate');
   if(fixed.kind!=='plain')target.setAttribute(variant,fixed.kind);
   if(mode==='localized'){
    rec.rendered=fixed.source.replace(fixed.source.trim(),()=>fixed.translated);fixed.node.data=rec.rendered;
   }else if(fixed.target.tagName!=='SPAN'||!fixed.target.matches('[class*="sc-fj8d9e-0"]')){
    const hint=item.doc.createElement('span');hint.setAttribute(secondary,'');hint.lang='zh-CN';hint.translate=false;hint.textContent=fixed.translated;target.append(hint);rec.extra=hint;
   }
  }
 }
 function schedule(frame:HTMLIFrameElement,item:FrameState){
  if(item.scheduled||mode==='original')return;
  item.scheduled=true;queueMicrotask(()=>{item.scheduled=false;if(frames.get(frame)===item)paint(frame,item)});
 }
 function bind(frame:HTMLIFrameElement,item:FrameState){
  item.observer?.disconnect();item.observer=undefined;clear(item);item.doc=undefined;
  // Existing Zendesk same-origin about:blank only. Never attach to URLs or external frames.
  const src=frame.getAttribute('src');
  if(src&&src!=='about:blank'||frame.hasAttribute('srcdoc')||frame.hasAttribute('sandbox'))return;
  try{
   const fd=frame.contentDocument;if(!fd?.body)return;
   item.doc=fd;
   item.observer=new MutationObserver(records=>{
    if(records.some(r=>r.type==='characterData'?(item.records.has(r.target as Text)&&item.records.get(r.target as Text)?.rendered!==(r.target as Text).data):[...r.addedNodes,...r.removedNodes].some(n=>n.nodeType!==1||!(n as Element).matches('['+secondary+'],style'))))schedule(frame,item);
   });
   item.observer.observe(fd.body,{childList:true,characterData:true,subtree:true});schedule(frame,item);
  }catch{/* A widget navigated away from the native same-origin blank document. */}
 }
 function discover(){
  for(const [frame,item] of frames)if(!frame.isConnected||!frameKind(frame.title)){clear(item);item.observer?.disconnect();frame.removeEventListener('load',item.load);frames.delete(frame)}
  for(const frame of doc.querySelectorAll<HTMLIFrameElement>('iframe[title]')){
   if(!frameKind(frame.title)||frames.has(frame))continue;
   const item:FrameState={records:new Map(),scheduled:false,load:()=>bind(frame,item)};
   frames.set(frame,item);frame.addEventListener('load',item.load);item.load();
  }
 }
 const observer=new MutationObserver(mutations=>{
  if(mutations.some(m=>m.type==='attributes'?m.target instanceof HTMLIFrameElement:[...m.addedNodes,...m.removedNodes].some(n=>n instanceof HTMLIFrameElement||(n instanceof Element&&n.querySelector('iframe')))))discover();
 });
 observer.observe(doc.body,{childList:true,subtree:true,attributes:true,attributeFilter:['title']});
 return {
  set(next:DisplayMode,nextRoles?:HelpDisplay['roles']){if(next===mode&&JSON.stringify(nextRoles)===JSON.stringify(roles))return;mode=next;roles=nextRoles;for(const item of frames.values())clear(item);if(mode==='original')return;discover();for(const [frame,item] of frames)schedule(frame,item);},
  dispose(){observer.disconnect();mode='original';for(const [frame,item] of frames){frame.removeEventListener('load',item.load);item.observer?.disconnect();clear(item)}frames.clear()},
 };
}
