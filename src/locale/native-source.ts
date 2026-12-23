import {notificationOf} from '../notification-activity';
import {semanticState} from './semantic-state';
import {hostProps} from './react-source';
import {notificationLocaleWatch,noticeLocalePrune,noticeLocaleReset} from './notification-watch';
/** Only return caption descriptors/primitive UI metadata, never fibers, account models, IDs or handlers. */
export function installLocaleSourceReader(){const notices=notificationLocaleWatch(),receive=((event:CustomEvent)=>{
 const e=event.composedPath()[0];if(!(e instanceof Element)||!e.isConnected)return;const q=event.detail;if(!q||!Number.isSafeInteger(q.request))return;let result:any;
 if(q.kind==='semantic'&&typeof q.role==='string'&&typeof q.original==='string'&&q.original.length<20000)result=q.role==='notification'&&!notices.canTranslate(e)?null:semanticState(e,q.role,q.original,q.index);
 else if(q.kind==='attribute'&&['title','aria-label','placeholder'].includes(q.name)){const value=hostProps(e)?.[q.name];result=typeof value==='string'?value:null}
 else if(q.kind==='text-slot'){const node=e.childNodes[q.index],raw=hostProps(e)?.children;if(node?.nodeType===Node.TEXT_NODE){if(typeof raw==='string'||typeof raw==='number')result={original:String(raw)};else if(Array.isArray(raw)){const children=raw.filter(v=>v!==null&&v!==undefined&&typeof v!=='boolean'),nodes=[...e.childNodes].filter(n=>n.nodeType!==Node.COMMENT_NODE&&!(n instanceof Element&&n.hasAttribute('data-nya-i18n'))),value=children[nodes.indexOf(node)];if(typeof value==='string'||typeof value==='number')result={original:String(value)}}}}
 else if(q.kind==='notification-activity'){result=notificationOf(e)?.activityCode}
 else if(q.kind==='notification-locale-watch'){result=notices.watch(e)}
 else return;
 document.dispatchEvent(new CustomEvent('nya-ui-source-result',{detail:{request:q.request,result}}));
 }) as EventListener;document.addEventListener('nya-ui-source-read',receive);document.addEventListener(noticeLocalePrune,notices.prune);document.addEventListener(noticeLocaleReset,notices.reset);document.dispatchEvent(new Event('nya-native-ui-ready'));
 return ()=>{document.removeEventListener('nya-ui-source-read',receive);document.removeEventListener(noticeLocalePrune,notices.prune);document.removeEventListener(noticeLocaleReset,notices.reset);notices.reset()}}
