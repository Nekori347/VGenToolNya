import {setIcon} from './icons';
import {anchoredTooltip} from './tooltip';
import {ownMarker} from './ai-translation-surfaces';
import {foreignTranslation,protectOwnUI,protectSurface} from './locale/isolation';
import {applyUITypography,ui,uiTypography,uiPackSignature} from './locale/ui-language';
import {editableNativeText,fillNativeText} from './native-textarea';
import {chatAiDockCSS,chatAiLayoutCSS} from './chat-ai-dock-style';

export type ChatAiIdentity={account:string;cid:string};
export type ChatAiResponse={answer:string;reply:string};
export type ChatAiTurn={instruction:string;quotes:string[];answer:string;reply:string};
export type ChatAiDockDeps={
 config:()=>{enabled:boolean;autoBack:boolean;contextTurns:number};
 locale?:()=>string;
 getContext:()=>ChatAiIdentity|null;
 generate:(input:{instruction:string;quotes:string[];history:ChatAiTurn[];replay?:true},signal:AbortSignal)=>Promise<ChatAiResponse>;
 back:(text:string,signal:AbortSignal,automatic?:boolean)=>Promise<string>;
 openSettings:()=>void;
 readQuote?:(row:HTMLElement)=>Promise<string>;
};

type Version=ChatAiResponse&{back:Record<string,string>;backErrorLocale?:string};
type Quote={id:string;text:string};
type Turn={id:number;instruction:string;quotes:Quote[];context:ChatAiTurn[];versions:Version[];selected:number;failed:boolean};
type Session={
 opened:boolean;instruction:string;turns:Turn[];quotes:Quote[];height?:number;rev:number;followTail?:boolean;
 request?:{turn:Turn;controller:AbortController};
 translation?:{version:Version;controller:AbortController;automatic:boolean};
};
type QuoteControl={button:HTMLButtonElement;anchor:HTMLElement;reaction:HTMLButtonElement;group:HTMLElement;tip:ReturnType<typeof anchoredTooltip>};
type NativeLayout={group:HTMLElement;main:HTMLElement;aside:HTMLElement;modal:HTMLElement};
type Choice={native:HTMLTextAreaElement;expected:string;text:string};
type Selected={turn:Turn;version:Version;text:string};
const newSession=():Session=>({opened:false,instruction:'',turns:[],quotes:[],rev:0});

const modalSel='[class*="ChatModal__Container"],.vg__sc-732b8377-0';
const sideSel='[class*="ChatModalInfoPanel__Container"],.vg__sc-8e92e62e-0';
const rowSel='.str-chat__message,.str-chat__message-simple';
const actionSel='.str-chat__message-options';
const reactionSel='button[data-testid="message-reaction-action"],button.str-chat__message-reactions-button';
const editorSel='.str-chat__message-input textarea.str-chat__message-textarea[data-testid="message-input"]';
const quoteTextSel='.str-chat__message-text';
const omittedQuoteText=[
 foreignTranslation,'[class*="ChatQuotedMessage__Container"]','.vg__sc-8b9bca8f-2',
 '.str-chat__quoted-message-preview','[data-vgen-nya-managed-read] .vgen-nya-chat-meta',
 '[data-nya-ai-translation]','[data-nya-ai-translation-output]','[data-nya-chat-translation]',
 'button','svg','[aria-hidden="true"]',
].join(',');
const maxVersions=5,maxSessions=20,maxTurns=30,maxLocalChars=160000,maxQuotes=10,maxQuoteLength=4000,maxOutput=12000,maxHistoryChars=18000;
const labels={
 title:['AI 沟通助手','AI Chat Assistant'], settings:['聊天 AI 设置','Chat AI settings'], quote:['引用至 AI 沟通助手','Quote to AI Chat Assistant'],
 remove:['取消引用','Remove quote'], undo:['撤回','Undo'], redo:['重做','Redo'], newTopic:['新建对话','New conversation'],
 regenerate:['重新生成','Regenerate'], copy:['复制回答','Copy answer'], copyReply:['复制待发送正文','Copy reply'], copied:['已复制','Copied'], copyError:['未能复制。','Could not copy.'],
 reply:['参考回复','Suggested reply'], back:['回译','Back-translation'], refresh:['获取回译','Back-translate'],
 prompt:['输入内容、提问或调整要求…','Ask a question or write an instruction…'], submit:['发送给 AI','Send to AI'],
 generating:['正在回答…','Thinking…'], backPending:['回译中…','Translating…'], fill:['填入聊天框','Fill message box'], fillAnswer:['将回答填入聊天框','Fill answer into message box'], fillSelection:['填入所选文字','Fill selected text'],
 existing:['输入框已有草稿。如何填入？','The message box has a draft. How should this be added?'],
 append:['追加','Append'], replace:['替换','Replace'], cancel:['取消','Cancel'],
 changed:['原生草稿已变化，请重新选择。','The native draft changed. Choose again.'],
 done:['已填入聊天框','Added to the message box'], fillError:['当前输入框不可用或内容过长。','The message box is unavailable or the text is too long.'],
 generateError:['未能回答，请重试。','Could not answer. Try again.'], backError:['回译未完成，可重试。','Back-translation failed. Try again.'],
 emptyQuote:['未找到可引用的消息正文。','No message text to quote.'], maxQuote:['每次最多引用 10 条消息。','Up to ten messages can be quoted.'],
 resize:['高度调节','Panel height'], newConfirm:['新建对话将结束当前 AI 交流。','Start a new conversation and clear this topic?'],
 empty:['可以直接提问、分析引用消息，或拟一条回复。','Ask a question, discuss a quote, or draft a reply.'],
 transcript:['AI 对话记录','AI conversation'], ready:['待发送正文','Reply text'],
} as const;
type Label=keyof typeof labels;
const tr=(k:Label)=>{const id='chat.ai.dock.'+k,s=ui(id);return s!==id?s:labels[k][/^zh\b/i.test(uiTypography().lang)?0:1]};

function visible(e:HTMLElement){return e.checkVisibility({visibilityProperty:true})&&!e.closest('[hidden],[inert],[aria-hidden="true"]')}
function same(a:ChatAiIdentity|null,b:ChatAiIdentity|null){return !!a&&!!b&&a.account===b.account&&a.cid===b.cid}

function locate():NativeLayout|null{
 const candidates:NativeLayout[]=[];
 for(const modal of document.querySelectorAll<HTMLElement>(modalSel)){
  if(!visible(modal))continue;
  for(const aside of modal.querySelectorAll<HTMLElement>(sideSel)){
   const group=aside.parentElement;
   if(!group?.matches('.bottomContentGroup')||!visible(group)||aside.closest(modalSel)!==modal)continue;
   const main=[...group.children].find((child):child is HTMLElement=>child instanceof HTMLElement&&child!==aside&&
    !child.hasAttribute('data-nya-chat-ai-dock')&&(child.matches('.str-chat__channel,.str-chat__container')||
    !!child.querySelector('.str-chat__list,.str-chat__message-input')));
   if(main&&(visible(aside)||visible(main)))candidates.push({modal,group,main,aside});
  }
 }
 return candidates.length===1?candidates[0]:null;
}

export function readChatAiQuote(row:HTMLElement){
 const body=[...row.querySelectorAll<HTMLElement>(quoteTextSel)].find(n=>n.closest(rowSel)===row&&!n.closest(omittedQuoteText));
 if(!body)return '';
 const copy=body.cloneNode(true) as HTMLElement;
 for(const node of copy.querySelectorAll(omittedQuoteText))node.remove();
 let out='';
 const add=(node:Node)=>{
  if(node.nodeType===Node.TEXT_NODE){out+=node.nodeValue||'';return}
  if(!(node instanceof HTMLElement))return;
  if(node.tagName==='BR'){out+='\n';return}
  const separate=/^(P|LI|DIV|PRE|BLOCKQUOTE)$/.test(node.tagName);
  if(separate&&out&&!out.endsWith('\n'))out+='\n';
  for(const child of node.childNodes)add(child);
  if(separate&&!out.endsWith('\n'))out+='\n';
 };
 for(const node of copy.childNodes)add(node);
 return out.trim();
}

function nativeEditor(layout:NativeLayout){
 const editors=[...layout.main.querySelectorAll<HTMLTextAreaElement>(editorSel)].filter(editableNativeText);
 return editors.length===1?editors[0]:null;
}

function icon(name:string){
 const e=document.createElement('span');
 e.setAttribute('aria-hidden','true');
 setIcon(e,name,'');
 e.removeAttribute('aria-label');e.removeAttribute('title');
 return e;
}

function element<K extends keyof HTMLElementTagNameMap>(tag:K,cls='',text=''){
 const e=document.createElement(tag);
 e.className=cls;
 if(text)e.textContent=text;
 return e;
}

function action(name:Label,fn:(e:MouseEvent)=>void,style='pill',glyph?:string){
 const button=element('button',style);
 button.type='button';
 if(glyph)setIcon(button,glyph,tr(name));
 else button.textContent=tr(name);
 button.addEventListener('click',e=>{if(!e.isTrusted)return; e.stopPropagation();fn(e)});
 return button;
}


function plane(name:Label,fn:(e:MouseEvent)=>void,cls='icon plane'){
 const b=action(name,fn,cls);
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('width','16');svg.setAttribute('height','16');svg.setAttribute('fill','none');svg.setAttribute('stroke','currentColor');svg.setAttribute('stroke-width','1.8');svg.setAttribute('stroke-linejoin','round');svg.setAttribute('stroke-linecap','round');svg.setAttribute('aria-hidden','true');
 const p=document.createElementNS(svg.namespaceURI,'path');p.setAttribute('d','M10 14 21 3m0 0-7 18-4-7-7-4 18-7Z');svg.append(p);
 b.replaceChildren(svg);b.title=tr(name);b.setAttribute('aria-label',tr(name));
 return b;
}
function sparkle(fn:(e:MouseEvent)=>void){
 const button=action('quote',fn,'');
 const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');
 for(const [name,value] of Object.entries({viewBox:'0 0 24 24',width:'16',height:'16',fill:'none',stroke:'currentColor','stroke-width':'1.75','stroke-linejoin':'round','aria-hidden':'true',focusable:'false'}))svg.setAttribute(name,value);
 const path=document.createElementNS(ns,'path');path.setAttribute('d','M12 2.8c.7 5.2 3.5 8 9.2 9.2-5.7 1.2-8.5 4-9.2 9.2-.7-5.2-3.5-8-9.2-9.2 5.7-1.2 8.5-4 9.2-9.2Z');svg.append(path);
 button.replaceChildren(svg);button.title=tr('quote');button.setAttribute('aria-label',tr('quote'));
 return button;
}
// Preserve the native action ordering. Received messages keep the quote to
// the right of the reaction; sent messages place it outside the whole strip.
function placeQuote(button:HTMLButtonElement,anchor:HTMLElement,row:HTMLElement){
 const group=anchor.parentElement;
 if(!group)return;
 const style=getComputedStyle(group);
 const reversed=(style.flexDirection==='row-reverse')!==(style.direction==='rtl');
 const outgoing=ownMarker(row)??ownMarker(row.closest('.str-chat__li,[data-nya-chat-own],[data-nya-comm-own]'));
 if(outgoing){
  const orders=[...group.children].filter(el=>el!==button&&getComputedStyle(el).display!=='none').map(el=>Number(getComputedStyle(el).order)||0);
  const order=String(orders.length?(reversed?Math.max(...orders):Math.min(...orders)):0);
  if(button.style.order!==order)button.style.order=order;
  if(reversed){if(group.lastElementChild!==button)group.append(button)}
  else if(group.firstElementChild!==button)group.prepend(button);
  return;
 }
 const order=getComputedStyle(anchor).order;
 if(button.style.order!==order)button.style.order=order;
 if(reversed){if(anchor.previousElementSibling!==button)anchor.before(button)}
 else if(anchor.nextElementSibling!==button)anchor.after(button);
}
function measureQuote(button:HTMLButtonElement,reaction:HTMLButtonElement){
 const mouse=reaction.getBoundingClientRect(),style=getComputedStyle(reaction),icon=reaction.querySelector('svg');
 const dimension=(axis:'width'|'height')=>{
  const sides=axis==='width'?['paddingLeft','paddingRight','borderLeftWidth','borderRightWidth'] as const:['paddingTop','paddingBottom','borderTopWidth','borderBottomWidth'] as const;
  const border=style.boxSizing==='border-box'?0:sides.reduce((n,p)=>n+(parseFloat(style[p])||0),0);
  const value=mouse[axis]||parseFloat(style[axis])+border;
  return value>=16&&value<=56?value:26;
 };
 const w=dimension('width'),h=dimension('height'),shape=icon?.getBoundingClientRect();
 const iconStyle=icon?getComputedStyle(icon):null;
 const preferred=(shape?.width||0)||(iconStyle?parseFloat(iconStyle.width):0)||16;
 button.style.setProperty('--nya-quote-width',w+'px');
 button.style.setProperty('--nya-quote-height',h+'px');
 button.style.setProperty('--nya-quote-icon',Math.min(w,h,26,preferred)+'px');
}

const active=(turn:Turn)=>turn.versions[turn.selected];
function clipContext(turn:ChatAiTurn,capacity:number):ChatAiTurn{
 const take=(s:string)=>{const fragment=s.slice(0,Math.max(0,capacity));capacity-=fragment.length;return fragment};
 const instruction=take(turn.instruction),answer=take(turn.answer),reply=take(turn.reply);
 return {instruction,answer,reply,quotes:turn.quotes.map(take).filter(Boolean)};
}
function previousTurns(state:Session,target:Turn,count:number):ChatAiTurn[]{
 const history:ChatAiTurn[]=[];
 let room=maxHistoryChars;
 const limit=Number.isFinite(count)?Math.round(Math.min(20,Math.max(0,count))):10;
 for(let i=state.turns.indexOf(target)-1;i>=0&&history.length<limit&&room>0;i--){
  const turn=state.turns[i],version=active(turn);if(!version)continue;
  const copied=clipContext({instruction:turn.instruction,quotes:turn.quotes.map(q=>q.text),answer:version.answer,reply:version.reply},room);
  room-=copied.instruction.length+copied.answer.length+copied.reply.length+copied.quotes.reduce((n,q)=>n+q.length,0);
  history.unshift(copied);
 }
 return history;
}
const questionCost=(turn:Turn)=>turn.instruction.length+turn.quotes.reduce((sum,q)=>sum+q.text.length,0);
const versionCost=(version:Version|undefined)=>version?version.answer.length+version.reply.length+Object.values(version.back).reduce((size,text)=>size+text.length,0):0;
function trimLocal(state:Session,expireTurns=false){
 while(expireTurns&&state.turns.length>maxTurns)state.turns.shift();
 let size=state.turns.reduce((sum,t)=>sum+questionCost(t)+t.versions.reduce((n,v)=>n+versionCost(v),0),0);
 // Trim inactive versions first. Selecting/regenerating a historical answer
 // must never rewrite or remove the visible responses that came after it.
 for(const turn of state.turns){
  while(size>maxLocalChars&&turn.versions.length>1){
   const i=turn.selected===0?1:0;
   size-=versionCost(turn.versions[i]);turn.versions.splice(i,1);
   if(i<turn.selected)turn.selected--;
  }
  if(size<=maxLocalChars)break;
 }
 while(expireTurns&&size>maxLocalChars&&state.turns.length>1){
  const removed=state.turns.shift()!;
  size-=questionCost(removed)+removed.versions.reduce((sum,v)=>sum+versionCost(v),0);
 }
}
const visibleCost=(state:Session,exclude?:Turn)=>state.turns.reduce((total,turn)=>total+questionCost(turn)+(turn===exclude?0:versionCost(active(turn))),0);
export function createChatAiDock(deps:ChatAiDockDeps){
 const sessions=new Map<string,Session>();
 const quoteButtons=new Map<HTMLElement,QuoteControl>();
 let widthModal:HTMLElement|null=null,widthViewport=-1;
 let layout:NativeLayout|null=null,identity:ChatAiIdentity|null=null,session:Session|null=null,panel:ReturnType<typeof mount>|null=null;
 let choice:Choice|null=null,selection:Selected|null=null,status:Label|null=null,clearing=false,disposed=false,scopeEpoch=0,frame=0,turnId=0;
 let wasAutoBack=false,paintedLocale='',layoutStyle:HTMLStyleElement|undefined;
 const effectiveLocale=()=>deps.locale?.()||uiTypography().lang;
 let lastLocale=effectiveLocale();
 const stateKey=(id:ChatAiIdentity)=>JSON.stringify([id.account,id.cid]);
 const sameLayout=(a:NativeLayout|null,b:NativeLayout|null)=>!!a&&!!b&&a.group===b.group&&a.main===b.main&&a.aside===b.aside;
 const getSession=(ctx:ChatAiIdentity)=>{
  const key=stateKey(ctx),state=sessions.get(key)||newSession();
  sessions.delete(key);sessions.set(key,state);
  if(sessions.size>maxSessions)sessions.delete(sessions.keys().next().value!);
  return state;
 };
 function schedule(){if(!disposed&&!frame)frame=requestAnimationFrame(()=>{frame=0;sync()})}
 function isCurrent(state:Session,epoch=scopeEpoch){
  return !disposed&&state===session&&epoch===scopeEpoch&&deps.config().enabled&&same(identity,deps.getContext());
 }
 function endBack(state:Session,automaticOnly=false){
  if(!state.translation||automaticOnly&&!state.translation.automatic)return;
  state.translation.controller.abort();state.translation=undefined;state.rev++;
 }
 function resetPending(state:Session){
  endBack(state);
  if(state.request){
   state.request.controller.abort();if(!active(state.request.turn))state.request.turn.failed=true;
   state.request=undefined;state.rev++;
  }
 }
 function resize(){
  if(!layout||!panel)return;
  const {group,main,aside}=layout;
  const both=visible(main)&&visible(aside);
  const desired=both?(group.clientWidth>=565?'side':'compact'):'stack';
  if(group.dataset.nyaChatAiLayout!==desired)group.dataset.nyaChatAiLayout=desired;
  const available=Math.max(106,group.clientHeight-(desired==='side'?100:210));
  panel.host.style.setProperty('--chat-ai-max-height',String(available)+'px');
 }
 const sizes=new ResizeObserver(()=>{resize();fitQuotes()});
 function clearQuoteWidth(){
  widthModal?.removeAttribute('data-nya-chat-ai-widened');widthModal?.style.removeProperty('--nya-chat-enhanced-width');widthModal=null;widthViewport=-1;
 }
 function widenChat(modal:HTMLElement){
  const viewport=document.documentElement.clientWidth;
  if(modal===widthModal&&viewport===widthViewport)return;
  clearQuoteWidth();widthModal=modal;widthViewport=viewport;
  const base=modal.offsetWidth;
  const next=Math.min(base+36,viewport-24);
  if(base>0&&next>base){modal.style.setProperty('--nya-chat-enhanced-width',next+'px');modal.dataset.nyaChatAiWidened=''}
 }
 function fitQuotes(only?:HTMLElement){
  if(!layout)return;
  const chatBounds=layout.main.getBoundingClientRect();
  for(const {group,button} of quoteButtons.values()){
   if(only&&group!==only)continue;
   const box=group.getBoundingClientRect();
   if(!box.width||box.bottom<chatBounds.top||box.top>chatBounds.bottom)continue;
   let left=4,right=document.documentElement.clientWidth-4;
   for(let parent=group.parentElement;parent;parent=parent.parentElement){
    const styles=getComputedStyle(parent);
    if(parent===layout.main||parent===layout.modal||/^(auto|scroll|hidden|clip)$/.test(styles.overflowX)){
     const rect=parent.getBoundingClientRect();
     left=Math.max(left,rect.left+parent.clientLeft+2);right=Math.min(right,rect.left+parent.clientLeft+parent.clientWidth-2);
    }
    if(parent===layout.modal)break;
   }
   const quote=button.getBoundingClientRect();
   if(!quote.width||right<=left)continue;
   const prior=parseFloat(group.style.getPropertyValue('--nya-quote-pull'))||0;
   const xMin=Math.min(box.left,quote.left)-prior,xMax=Math.max(box.right,quote.right)-prior;
   const shift=xMax-xMin<=right-left?Math.max(left-xMin,Math.min(0,right-xMax)):0;
   const value=Math.round(shift)+'px';
   if(group.style.getPropertyValue('--nya-quote-pull')!==value)group.style.setProperty('--nya-quote-pull',value);
  }
 }
 function removeQuote(item:QuoteControl){
  item.group.style.removeProperty('--nya-quote-pull');item.tip.dispose();item.button.remove();
 }
 function detach(){
  clearQuoteWidth();
  for(const item of quoteButtons.values())removeQuote(item);
  quoteButtons.clear();sizes.disconnect();panel?.host.remove();panel=null;selection=null;
  if(layout){
   layout.group.removeAttribute('data-nya-chat-ai-layout');layout.group.style.removeProperty('--nya-chat-ai-rail');
   layout.main.removeAttribute('data-nya-chat-ai-main');layout.aside.removeAttribute('data-nya-chat-ai-native-aside');
  }
  layout=null;
 }
 function originalId(row:HTMLElement){return row.getAttribute('data-message-id')||row.closest('[data-message-id]')?.getAttribute('data-message-id')||row.id||''}
 function syncQuotes(){
  if(!layout||!session)return;
  const state=session;
  for(const [row,item] of quoteButtons)if(!layout.main.contains(row)||!row.contains(item.button)||!row.contains(item.anchor)||!item.anchor.contains(item.reaction)||!item.reaction.matches(reactionSel)){
   removeQuote(item);quoteButtons.delete(row);
  }
  for(const group of layout.main.querySelectorAll<HTMLElement>(actionSel)){
   const row=group.closest<HTMLElement>(rowSel);
   if(!row||row.matches('.str-chat__message--system,.str-chat__message--deleted,.str-chat__message--error')||
    !row.querySelector(quoteTextSel)||quoteButtons.has(row))continue;
   const reaction=[...group.querySelectorAll<HTMLButtonElement>(reactionSel)].find(peer=>peer.closest(actionSel)===group&&peer.closest(rowSel)===row);
   if(!reaction)continue; // The native actions own availability, location and visibility.
   const anchor=[...group.children].find((el):el is HTMLElement=>el instanceof HTMLElement&&(el===reaction||el.contains(reaction)));
   if(!anchor)continue;
   const button=sparkle(()=>{void quote(row)});
   button.dataset.nyaChatAiQuote='';protectOwnUI(button);
   measureQuote(button,reaction);
   button.removeAttribute('title');
   const tip=anchoredTooltip(button,document.body,'chat-action');
   tip.set(tr('quote'));
   const onTip=()=>{measureQuote(button,reaction);for(const item of quoteButtons.values())if(item.button!==button)item.tip.hide();fitQuotes(group)};
   button.addEventListener('pointerenter',onTip);
   button.addEventListener('focus',onTip);
   quoteButtons.set(row,{button,anchor,reaction,group,tip});
  }
  for(const [row,{button,anchor}] of quoteButtons){
   placeQuote(button,anchor,row);
   const id=originalId(row),selected=!!id&&state.quotes.some(q=>q.id===id);
   const value=String(selected);if(button.getAttribute('aria-pressed')!==value)button.setAttribute('aria-pressed',value);
  }
  if(quoteButtons.size){widenChat(layout.modal);fitQuotes()}else clearQuoteWidth();
 }

 async function quote(row:HTMLElement){
  const state=session,epoch=scopeEpoch;
  if(!state||!layout?.main.contains(row)||!isCurrent(state,epoch))return;
  const previousId=originalId(row);
  let text:string;
  try{text=(deps.readQuote?await deps.readQuote(row):readChatAiQuote(row)).trim().slice(0,maxQuoteLength)}
  catch{text=''}
  if(!isCurrent(state,epoch)||!layout?.main.contains(row)||previousId!==originalId(row))return;
  const id=previousId||text,found=state.quotes.findIndex(q=>q.id===id);
  if(found>=0)state.quotes.splice(found,1);
  else if(state.quotes.length>=maxQuotes){status='maxQuote';state.opened=true;paint();return}
  else if(!text){status='emptyQuote';state.opened=true;paint();return}
  else state.quotes.push({id,text});
  state.opened=true;status=null;paint();syncQuotes();
 }
 function changed(state:Session){state.rev++;if(isCurrent(state))paint()}
 async function back(state:Session,turn:Turn,version:Version,automatic=false){
  const epoch=scopeEpoch,body=version.reply,locale=effectiveLocale();
  if(!body||!isCurrent(state,epoch)||!turn.versions.includes(version)||version.back[locale]||automatic&&!deps.config().autoBack)return;
  // A direct user action takes priority. Avoid starting duplicate model work.
  if(state.translation?.version===version||automatic&&state.translation&&!state.translation.automatic)return;
  endBack(state);
  const controller=new AbortController();state.translation={version,controller,automatic};version.backErrorLocale=undefined;changed(state);
  try{
   const value=await deps.back(body,controller.signal,automatic);
   if(!isCurrent(state,epoch)||locale!==effectiveLocale()||controller.signal.aborted||!state.turns.includes(turn)||!turn.versions.includes(version)||automatic&&!deps.config().autoBack)return;
   if(!value.trim())throw Error('Empty translation');
   const translation=value.trim().slice(0,maxOutput);
   if(active(turn)===version&&visibleCost(state)+translation.length>maxLocalChars)throw Error('Translation exceeds workspace capacity');
   version.back[locale]=translation;
   if(Object.keys(version.back).length>4)delete version.back[Object.keys(version.back)[0]];
   trimLocal(state);
  }catch{if(isCurrent(state,epoch)&&!controller.signal.aborted)version.backErrorLocale=locale}
  finally{if(state.translation?.controller===controller){state.translation=undefined;changed(state)}}
 }
 async function generate(state:Session,turn:Turn,replay=false){
  const epoch=scopeEpoch;
  if(!isCurrent(state,epoch)||state.request||!state.turns.includes(turn))return;
  const input={instruction:turn.instruction,quotes:turn.quotes.map(q=>q.text),history:structuredClone(turn.context),...(replay?{replay:true as const}:{})};
  const controller=new AbortController();state.request={turn,controller};turn.failed=false;choice=null;clearing=false;status=null;changed(state);
  let fresh:Version|undefined;
  try{
   const result=await deps.generate(input,controller.signal);
   if(!isCurrent(state,epoch)||controller.signal.aborted||!state.turns.includes(turn))return;
   const answer=result.answer.trim(),reply=result.reply.trim();
   if(!answer&&!reply||answer.length>maxOutput||reply.length>maxOutput)throw Error('Invalid answer');
   const isNew=!turn.versions.length&&state.turns.at(-1)===turn;
   if(!isNew&&visibleCost(state,turn)+answer.length+reply.length>maxLocalChars)throw Error('Reply exceeds workspace capacity');
   fresh={answer,reply,back:{}};
   turn.versions.splice(turn.selected+1,Infinity,fresh);
   if(turn.versions.length>maxVersions)turn.versions.shift();
   turn.selected=turn.versions.length-1;trimLocal(state,isNew);
  }catch{if(isCurrent(state,epoch)&&!controller.signal.aborted)turn.failed=true}
  finally{
   if(state.request?.controller===controller){state.request=undefined;changed(state)}
  }
  if(fresh?.reply&&isCurrent(state,epoch)&&deps.config().autoBack)void back(state,turn,fresh,true);
 }
 function submit(){
  const state=session;
  if(!state||!isCurrent(state)||state.request||!state.instruction.trim())return;
  const turn:Turn={id:++turnId,instruction:state.instruction.trim(),quotes:[...state.quotes],context:[],versions:[],selected:-1,failed:false};
  state.instruction='';state.quotes=[];state.turns.push(turn);
  // Regenerating this bubble must use the exact prefix from the original
  // action, even if the settings or a previous bubble's active version changed.
  turn.context=previousTurns(state,turn,deps.config().contextTurns);
  trimLocal(state,true);state.followTail=true;void generate(state,turn);syncQuotes();
 }
 function versionStep(state:Session,turn:Turn,offset:number){
  if(!isCurrent(state)||state.request?.turn===turn)return;
  const index=turn.selected+offset;
  if(index<0||index>=turn.versions.length)return;
  turn.selected=index;turn.failed=false;choice=null;status=null;changed(state);
 }
 function fill(text?:string,mode?:'replace'|'append'){
  const state=session;
  if(!state||!layout||!isCurrent(state))return;
  const native=nativeEditor(layout),body=mode?choice?.text:text;
  if(!body||!native){choice=null;status='fillError';paint();return}
  const expected=native.value;
  if(mode&&(choice?.native!==native||choice.expected!==expected)){
   // Keep the selected message bound to the confirmation, but never overwrite
   // an intervening native edit with the choice shown for an older draft.
   choice={native,expected,text:body};status='changed';paint();return;
  }
  if(!mode&&expected){choice={native,expected,text:body};status=null;clearing=false;paint();return}
  const out=mode==='append'&&expected?expected+(expected.endsWith('\n')||body.startsWith('\n')?'':'\n')+body:body;
  const ok=fillNativeText(native,out);choice=null;status=ok?'done':'fillError';paint();
  if(ok)native.focus({preventScroll:true});
 }
 function newTopic(){
  const state=session;
  if(!state||!isCurrent(state))return;
  scopeEpoch++;resetPending(state);Object.assign(state,newSession(),{opened:true,height:state.height,rev:state.rev+1});
  choice=null;clearing=false;selection=null;status=null;paint();syncQuotes();panel?.instruction.focus();
 }
 async function copy(state:Session,text:string){
  const epoch=scopeEpoch;
  if(!isCurrent(state,epoch)||!text)return;
  try{await navigator.clipboard.writeText(text);if(isCurrent(state,epoch))status='copied'}
  catch{if(isCurrent(state,epoch))status='copyError'}
  if(isCurrent(state,epoch))paint();
 }
 function updateSelection(){
  const view=panel;if(!view||!session)return;
  const selected=(view.shadow as ShadowRoot&{getSelection?:()=>Selection|null}).getSelection?.()||document.getSelection();
  if(!selected||selected.isCollapsed||!selected.rangeCount){selection=null;revealSelection();return}
  const range=selected.getRangeAt(0);
  const parent=(node:Node)=>node instanceof Element?node:node.parentElement;
  const first=parent(range.startContainer)?.closest('.answer-text,.reply-text');
  const last=parent(range.endContainer)?.closest('.answer-text,.reply-text');
  const text=selected.toString().trim();
  const turn=session.turns.find(t=>String(t.id)===first?.closest<HTMLElement>('.turn')?.dataset.turn);
  const version=turn&&active(turn);
  selection=first&&first===last&&turn&&version&&view.transcript.contains(first)&&text&&text.length<=maxOutput?{turn,version,text}:null;
  revealSelection();
 }
 function revealSelection(){
  panel?.transcript.querySelectorAll<HTMLButtonElement>('.selection-fill').forEach(button=>{
   button.hidden=String(selection?.turn.id||'')!==button.closest<HTMLElement>('.turn')?.dataset.turn||!layout||!nativeEditor(layout);
  });
 }


 function quoteCard(quote:Quote,remove?:()=>void){
  const e=element('blockquote','quote');
  e.append(element('span','quote-text',quote.text));
  if(remove)e.append(action('remove',remove,'icon small','close'));
  return e;
 }
 function renderTranscript(view:NonNullable<typeof panel>,state:Session){
  if(view.lastState===state&&view.shownRev===state.rev)return;
  const sameState=view.lastState===state;
  const viewport=view.transcript,oldTop=viewport.scrollTop,atEnd=viewport.scrollHeight-viewport.clientHeight-oldTop<24;
  const focused=(view.shadow.activeElement as HTMLElement|null)?.dataset.actionKey;
  view.lastState=state;view.shownRev=state.rev;selection=null;viewport.replaceChildren();
  if(!state.turns.length)viewport.append(element('p','empty subtle',tr('empty')));
  for(const turn of state.turns){
   const version=active(turn),busy=state.request?.turn===turn;
   const wrapper=element('article','turn');wrapper.dataset.turn=String(turn.id);
   const question=element('div','question');
   for(const q of turn.quotes)question.append(quoteCard(q));
   question.append(element('p','bubble-text',turn.instruction));
   wrapper.append(question);
   const ai=element('div','ai');
   if(version?.answer)ai.append(element('p','bubble-text answer-text',version.answer));
   if(version?.reply){
    const reply=element('div','reply');
    if(version.answer)reply.append(element('strong','subtle reply-caption',tr('reply')));
    reply.append(element('p','bubble-text reply-text',version.reply));
    const translation=element('div','back');
    const locale=effectiveLocale(),translated=version.back[locale];
    if(translated){const text=element('p','back-text',translated);text.lang=locale;translation.append(text)}
    else{
     const pending=state.translation?.version===version;
     translation.append(element('span','subtle',tr(pending?'backPending':version.backErrorLocale===locale?'backError':'back')));
     if(!pending)translation.append(action('refresh',()=>void back(state,turn,version),'icon small','refresh'));
    }
    reply.append(translation);ai.append(reply);
   }
   if(busy||turn.failed){
    const note=element('p','turn-status subtle',tr(busy?'generating':'generateError'));
    note.setAttribute('role','status');ai.append(note);
   }
   const tools=element('div','bubble-tools'),left=element('div','tool-left');
   const setKey=(button:HTMLButtonElement,key:string)=>{button.dataset.actionKey=turn.id+'-'+key;return button};
   const undo=setKey(action('undo',()=>versionStep(state,turn,-1),'icon undo','undo'),'undo');
   const redo=setKey(action('redo',()=>versionStep(state,turn,1),'icon redo','redo'),'redo');
   const regenerate=setKey(action('regenerate',()=>void generate(state,turn,true),'icon regenerate','refresh'),'regenerate');
   const duplication=setKey(action(version?.reply?'copyReply':'copy',()=>void copy(state,version?.reply||version?.answer||''),'icon copy','copy'),'copy');
   undo.disabled=turn.selected<=0||busy;redo.disabled=turn.selected<0||turn.selected>=turn.versions.length-1||busy;
   regenerate.disabled=Boolean(state.request);duplication.disabled=!version;
   const fillSelected=setKey(action('fillSelection',()=>{
    if(selection?.turn===turn&&selection.version===active(turn))fill(selection.text);
   },'icon selection-fill','use-preset'),'selection');
   fillSelected.hidden=true;
   // Selection may collapse on mousedown. The explicit button retains the
   // previous checked text only until its own trusted click.
   fillSelected.addEventListener('mousedown',e=>e.preventDefault());
   left.append(undo,redo,regenerate,duplication,fillSelected);tools.append(left);
   const transferable=version?.reply||version?.answer;
   if(version&&transferable){
    const fly=setKey(plane(version.reply?'fill':'fillAnswer',()=>{
     if(active(turn)===version)fill(transferable);
    },'icon plane fill-reply'),'fill');
    fly.disabled=!layout||!nativeEditor(layout);tools.append(fly);
   }
   ai.append(tools);wrapper.append(ai);viewport.append(wrapper);
  }
  const follow=state.followTail||!sameState||atEnd;
  state.followTail=false;
  viewport.scrollTop=follow?viewport.scrollHeight:oldTop;
  if(focused)viewport.querySelector<HTMLElement>('[data-action-key="'+CSS.escape(focused)+'"]:not(:disabled)')?.focus({preventScroll:true});
 }
 function mount(){
  const host=element('aside');host.dataset.nyaChatAiDock='';
  const shadow=protectSurface(host);
  const css=element('style');css.textContent=chatAiDockCSS;
  const dock=element('section','dock');dock.setAttribute('role','region');dock.setAttribute('aria-label',tr('title'));
  applyUITypography(dock);
  const bar=element('div','bar');
  const sizer=element('div','sizer');sizer.tabIndex=0;sizer.setAttribute('role','separator');sizer.setAttribute('aria-orientation','horizontal');sizer.setAttribute('aria-label',tr('resize'));
  const folded=action('title',()=>{
   if(!session||!isCurrent(session))return;
   session.opened=!session.opened;choice=null;clearing=false;selection=null;paint();
  },'fold');
  const chevron=icon('chevron-up');chevron.className='chevron';
  folded.replaceChildren(icon('chat'),element('span','caption',tr('title')),chevron);
  const start=action('newTopic',()=>{
   if(!session||!isCurrent(session))return;
   const state=session;
   if(!state.turns.length&&!state.instruction&&!state.quotes.length){state.opened=true;paint();panel?.instruction.focus();return}
   state.opened=true;choice=null;clearing=!clearing;paint();
  },'icon new-topic','add');
  const settings=action('settings',()=>{if(session&&isCurrent(session))deps.openSettings()},'icon settings','settings');
  bar.append(sizer,folded,start,settings);
  const guts=element('div','guts');
  const transcript=element('div','transcript');transcript.tabIndex=0;transcript.setAttribute('aria-label',tr('transcript'));
  transcript.addEventListener('mouseup',updateSelection);transcript.addEventListener('keyup',updateSelection);
  const footer=element('div','footer');
  const quotes=element('div','pending-quotes');
  const prompt=element('div','prompt');
  const instruction=element('textarea');
  instruction.rows=2;instruction.maxLength=6000;
  instruction.placeholder=tr('prompt');instruction.setAttribute('aria-label',tr('prompt'));
  const send=action('submit',submit,'icon submit','up');
  prompt.append(instruction,send);
  const options=element('div','choices native-choice');
  const optionText=element('p','',tr('existing'));
  const optionActions=element('div','actions');
  const cancel=action('cancel',()=>{choice=null;paint()},'text-action');
  const replace=action('replace',()=>fill(undefined,'replace'),'text-action choice-replace');
  const append=action('append',()=>fill(undefined,'append'),'text-action choice-append');
  optionActions.append(cancel,replace,append);options.append(optionText,optionActions);
  const topic=element('div','choices new-choice');
  const topicActions=element('div','actions');
  topicActions.append(action('cancel',()=>{clearing=false;paint()},'text-action'),action('newTopic',newTopic,'text-action choice-new'));
  topic.append(element('p','',tr('newConfirm')),topicActions);
  const statusLine=element('p','status');statusLine.role='status';
  footer.append(quotes,options,topic,prompt,statusLine);
  guts.append(transcript,footer);dock.append(bar,guts);shadow.append(css,dock);
  instruction.addEventListener('input',e=>{
   if(e.isTrusted&&session&&isCurrent(session)){session.instruction=instruction.value;status=null;paint()}
  });
  instruction.addEventListener('keydown',e=>{
   if(e.isTrusted&&e.key==='Enter'&&!e.altKey&&!e.shiftKey&&!e.isComposing&&e.keyCode!==229){
    e.preventDefault();e.stopPropagation();if(!e.repeat)submit();
   }
  });
  let startY=0,startHeight=0;
  const height=(height:number)=>{if(session&&isCurrent(session)){
   session.height=Math.max(116,Math.min(height,Math.max(116,(layout?.group.clientHeight||300)-100)));
   host.style.setProperty('--chat-ai-height',String(session.height)+'px');
  }};
  sizer.addEventListener('pointerdown',e=>{if(e.isTrusted&&e.button===0){startY=e.clientY;startHeight=dock.offsetHeight;sizer.setPointerCapture(e.pointerId)}});
  sizer.addEventListener('pointermove',e=>{if(sizer.hasPointerCapture(e.pointerId))height(startHeight+startY-e.clientY)});
  sizer.addEventListener('keydown',e=>{if(e.isTrusted&&(e.key==='ArrowUp'||e.key==='ArrowDown')){e.preventDefault();height(dock.offsetHeight+(e.key==='ArrowUp'?16:-16))}});
  return {host,shadow,dock,guts,sizer,folded,start,transcript,quotes,instruction,send,options,topic,statusLine,quoteSignature:'',shownRev:-1,lastState:null as Session|null};
 }
 function paint(){
  if(!panel||!session)return;
  const view=panel,state=session,opened=state.opened;
  view.dock.classList.toggle('open',opened);view.dock.toggleAttribute('data-empty',!state.turns.length);
  view.folded.setAttribute('aria-expanded',String(opened));view.guts.hidden=!opened;view.sizer.hidden=!opened;
  if(state.height)view.host.style.setProperty('--chat-ai-height',String(state.height)+'px');else view.host.style.removeProperty('--chat-ai-height');
  if(!opened)return;
  renderTranscript(view,state);
  const quoteSignature=JSON.stringify(state.quotes);
  if(view.quoteSignature!==quoteSignature){
   view.quoteSignature=quoteSignature;view.quotes.replaceChildren();
   for(const q of state.quotes)view.quotes.append(quoteCard(q,()=>{
    if(!isCurrent(state))return;
    state.quotes=state.quotes.filter(e=>e.id!==q.id);paint();syncQuotes();
   }));
  }
  view.quotes.hidden=!state.quotes.length;
  if(view.instruction.value!==state.instruction)view.instruction.value=state.instruction;
  view.options.hidden=!choice;view.topic.hidden=!clearing;
  view.send.disabled=!!state.request||!state.instruction.trim();view.send.setAttribute('aria-busy',String(!!state.request));
  const message=status?tr(status):'';
  if(view.statusLine.textContent!==message)view.statusLine.textContent=message;
  if(layout){
   const canFill=!!nativeEditor(layout);
   for(const b of view.transcript.querySelectorAll<HTMLButtonElement>('.fill-reply'))b.disabled=!canFill;
  }
 }

 function sync(){
  if(disposed)return;
  const cfg=deps.config(),context=cfg.enabled?deps.getContext():null;
  const activeLocale=effectiveLocale();
  if(activeLocale!==lastLocale){lastLocale=activeLocale;scopeEpoch++;if(session){resetPending(session);session.rev++}choice=null;selection=null;status=null;}
  const next=context?.account&&context?.cid?locate():null;
  const accountChanged=!!identity&&!!context&&identity.account!==context.account;
  if(!same(identity,context)||!next){
   if(session)resetPending(session);
   if(accountChanged)sessions.clear();
   scopeEpoch++;identity=next?context:null;session=identity?getSession(identity):null;
   choice=null;selection=null;status=null;clearing=false;
  }
  if(wasAutoBack&&!cfg.autoBack&&session)endBack(session,true);
  wasAutoBack=cfg.autoBack;
  if(!next||!session){if(layout)detach();if(!cfg.enabled){layoutStyle?.remove();layoutStyle=undefined}return}
  const language=uiPackSignature();
  if(!sameLayout(layout,next)||!panel?.host.isConnected||paintedLocale!==language){
   detach();layout=next;
   // Read native rail geometry before the dock becomes a third flex child.
   const nativeWidth=next.aside.getBoundingClientRect().width;
   if(next.group.clientWidth>=565&&nativeWidth>=180&&nativeWidth<=420)
    next.group.style.setProperty('--nya-chat-ai-rail',String(Math.round(nativeWidth))+'px');
   if(!layoutStyle||!layoutStyle.isConnected){
    layoutStyle=element('style');layoutStyle.textContent=chatAiLayoutCSS;document.head.append(layoutStyle);
   }
   layout.main.setAttribute('data-nya-chat-ai-main','');layout.aside.setAttribute('data-nya-chat-ai-native-aside','');
   panel=mount();paintedLocale=language;layout.group.append(panel.host);sizes.observe(layout.group);
  }
  resize();paint();syncQuotes();
 }
 const observer=new MutationObserver(records=>{
  if(records.some(r=>r.type==='attributes'
   ?r.target instanceof HTMLElement&&(r.target.matches([modalSel,sideSel,'.bottomContentGroup'].join(','))||r.target===layout?.main)
   :r.target instanceof HTMLElement&&!!r.target.closest(modalSel)||[...r.addedNodes,...r.removedNodes].some(node=>node instanceof HTMLElement&&(node.matches(modalSel)||node.querySelector(modalSel)))))schedule();
 });
 observer.observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['class','data-is-visible','hidden','aria-hidden','inert']});
 const teardown=()=>{if(!disposed){disposed=true;observer.disconnect();detach();layoutStyle?.remove();layoutStyle=undefined;if(frame)cancelAnimationFrame(frame);
  if(session)resetPending(session);sessions.clear();window.removeEventListener('resize',schedule);window.removeEventListener('pagehide',teardown);
 }};
 window.addEventListener('resize',schedule,{passive:true});window.addEventListener('pagehide',teardown);
 return {sync,dispose:teardown};
}










