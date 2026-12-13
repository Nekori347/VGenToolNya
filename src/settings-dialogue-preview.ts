import type {Config} from './core';
import {el} from './ui';
import {setIcon} from './icons';
import {chatCSS} from './chat-style';
import {decorateChatMessage} from './stream-chat-adapter';
import {ui,uiLabel,uiDate,uiDateSettings} from './locale/ui-language';

const previewCSS=`
[data-nya-dialogue-preview]{--theme-BLACK:var(--sf-text);--theme-BLACK-LIGHTER:var(--sf-muted);--theme-RED_DARK:#ec526b;min-inline-size:0;position:relative;border:1px solid var(--sf-rule);border-radius:16px;background:var(--sf-surface);color:var(--sf-text);overflow:hidden}
[data-nya-dialogue-preview] .str-chat__list{block-size:205px;overflow:auto;padding:16px 57px 16px 18px;box-sizing:border-box;scrollbar-gutter:stable}
[data-nya-dialogue-preview] .str-chat__message-simple{display:flex;align-items:flex-end;gap:8px;margin-block:0 17px}
[data-nya-dialogue-preview] .str-chat__message-simple--me{justify-content:flex-end}
[data-nya-dialogue-preview] .str-chat__avatar{display:grid;place-items:center;flex:none;inline-size:32px;block-size:32px;border-radius:50%;background:linear-gradient(130deg,#73b6ca,#6b68b4);color:white}
[data-nya-dialogue-preview] .str-chat__message-bubble-group{min-inline-size:0;max-inline-size:calc(100% - 45px)}
[data-nya-dialogue-preview] .str-chat__message-bubble{inline-size:fit-content;max-inline-size:100%;box-sizing:border-box;border-radius:16px 16px 16px 4px;background:var(--sf-selected);padding:8px 12px;color:var(--sf-text)}
[data-nya-dialogue-preview] .str-chat__message-simple--me .str-chat__message-bubble{margin-inline-start:auto;color:#fff;background:linear-gradient(105deg,#8057db,#9944ee);border-radius:16px 16px 4px 16px}
[data-nya-dialogue-preview] .str-chat__message-text{font-size:14px;line-height:1.45;overflow-wrap:anywhere}
[data-nya-dialogue-preview] .str-chat__date-separator{color:var(--sf-muted);text-align:center;font-size:12px;margin-block:2px 15px}
[data-nya-dialogue-preview] .str-chat__jump-to-latest-message{position:absolute;inset:auto 16px 12px auto;inline-size:33px;block-size:33px;display:grid;place-items:center;border:0;border-radius:50%;background:var(--sf-selected);color:var(--sf-text);box-shadow:0 2px 8px #0003;cursor:pointer}
[data-nya-dialogue-preview] .vgen-nya-read-marker[data-status="read"]{opacity:1}
[data-nya-dialogue-preview] .str-chat__jump-to-latest-message[hidden]{display:none}
[data-nya-dialogue-preview] .str-chat__jump-to-latest-message:focus-visible{outline:2px solid currentColor}
`;

export function mountDialoguePreview(parent:HTMLElement,config:Config,changes:EventTarget){
 el('style',chatCSS+previewCSS,parent);
 const surface=el('div','',parent) as HTMLElement;surface.dataset.nyaDialoguePreview='';surface.className='str-chat__channel';surface.setAttribute('role','region');surface.setAttribute('aria-label',ui('options58.preview.dialogue'));
 const timeline=el('div','',surface);timeline.className='str-chat__list';timeline.tabIndex=0;timeline.setAttribute('aria-label',ui('options58.preview.sampleConversation'));
 const date=new Date(2026,5,12,18,24);
 const messages:{element:HTMLElement;message:{id:string;created_at:string};direction:'incoming'|'outgoing';demoUnread:boolean}[]=[];
 const add=(id:string,body:string,direction:'incoming'|'outgoing',minute:number,demoUnread=false)=>{
  const element=el('div','',timeline);element.className='str-chat__message-simple'+(direction==='outgoing'?' str-chat__message-simple--me':'');
  if(direction==='incoming'){const avatar=el('span','',element);avatar.className='str-chat__avatar';setIcon(avatar,'person','');avatar.setAttribute('aria-hidden','true')}
  const group=el('div','',element);group.className='str-chat__message-bubble-group';
  const bubble=el('div','',group);bubble.className='str-chat__message-bubble';
  el('span',body,bubble).className='str-chat__message-text';
  const created=new Date(date);created.setMinutes(minute);
  messages.push({element,message:{id,created_at:created.toISOString()},direction,demoUnread});
 };
 add('previous',ui('options58.preview.previous'),'incoming',24);
 const separator=el('div','',timeline);separator.className='str-chat__date-separator';
 add('reply',ui('options58.preview.reply'),'outgoing',26);
 add('last',ui('options58.preview.last'),'incoming',27,true);
 const jump=el('button','',surface) as HTMLButtonElement;jump.type='button';jump.className='str-chat__jump-to-latest-message';
 setIcon(jump,'down',ui('options58.preview.jump'));
 const goLatest=()=>{timeline.scrollTop=timeline.scrollHeight;updateJump()};
 const updateJump=()=>{jump.hidden=timeline.scrollHeight-timeline.clientHeight-timeline.scrollTop<6};
 jump.onclick=goLatest;timeline.addEventListener('scroll',updateJump);
 let readSample=false,wasHolding=config.keepUnread,lastInit=config.modules.chatJump;
 function paint(){
  if(wasHolding!==config.keepUnread){readSample=false;wasHolding=config.keepUnread}
  separator.textContent=ui('options58.preview.todayTime',{time:uiDate(new Date(messages[1].message.created_at),'time')});
  const settings={dateFormats:uiDateSettings(),keepUnread:config.keepUnread,showReadBadge:config.modules.chatRead&&config.showReadBadge,
   showSeen:config.modules.chatRead&&config.showSeen,showTimestamps:config.showTimestamps,
   labels:{seen:config.displayMode==='original'?'[seen]':ui('chat.seen'),'readByMe':uiLabel('我已读'),readByOther:uiLabel('对方已读'),unread:uiLabel('未读 · 点击标记为已读')}};
  for(const row of messages)decorateChatMessage(row.element,row.message,settings,{direction:row.direction,
   status:row.demoUnread&&config.keepUnread&&!readSample?'unread':'read'},()=>{readSample=true;paint()});
  if(!lastInit&&config.modules.chatJump)goLatest();
  lastInit=config.modules.chatJump;updateJump();
 }
 changes.addEventListener('change',paint);paint();
}

