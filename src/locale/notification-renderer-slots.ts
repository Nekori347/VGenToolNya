import {hostProps} from './react-source';
import {foreignTranslation} from './isolation';
import type {MessageDescriptor,MessageValues} from './resources';

export type NoticePlain=(key:string,original:string|undefined,values?:MessageValues,normalize?:boolean)=>MessageDescriptor|null;
export interface NoticePart {node:Node;raw:any;text:string|undefined}
export interface NoticeSlots {target:Text;scope:'title'|'inline'|'subtitle';parts:readonly NoticePart[];at:number;nested:boolean}

/** Align native JSX slots with the committed host. Never inspect sibling text as a caption,
 * never flatten user links or arbitrary components, and ignore our own bilingual nodes. */
export function noticeSlots(e:Element,index:number):NoticeSlots|null{
 const target=e.childNodes[index];if(target?.nodeType!==Node.TEXT_NODE)return null;
 const inline=e.closest('.inlineSubtitle'),subtitle=e.closest('.notificationSubtitle:not(.notificationDate)'),title=e.closest('.notificationTitle');
 let host:Element|null,source:any;let directTitle=false;
 const scope=inline?'inline':subtitle?'subtitle':title?'title':null;if(!scope)return null;
 if(scope==='title'&&title){
  const container=hostProps(title)?.children;if(!Array.isArray(container)||container.length!==2)return null;
  const content=container[0];
  if(content?.type==='span'){
   host=title.querySelector(':scope > span:not(.inlineSubtitle):not([data-nya-i18n])');
   if(!host||hostProps(host)?.children!==content.props.children)return null;source=content.props.children;
  }else{host=title;source=content;directTitle=true;}
 }else{host=inline??subtitle;if(!host)return null;source=hostProps(host)?.children;}
 if(!host.contains(target))return null;
 const raw:any[]=[];const walk=(item:any):void=>{
  if(Array.isArray(item)){for(const p of item)walk(p);return;}
  if(item?.type===Symbol.for('react.fragment')){walk(item.props.children);return;}
  if(item!=null&&typeof item!=='boolean'&&item!=='')raw.push(item);
 };walk(source);
 const nodes=Array.from(host.childNodes).filter(n=>n.nodeType!==Node.COMMENT_NODE&&!(n instanceof Element&&n.matches('[data-nya-i18n],'+foreignTranslation))&&!(directTitle&&n instanceof Element&&n.matches('.inlineSubtitle')));
 if(!raw.length||raw.length!==nodes.length)return null;
 const at=nodes.findIndex(n=>n===target||n.contains(target));if(at<0)return null;
 const parts:NoticePart[]=[];for(let i=0;i<raw.length;i++){
  const r=raw[i],n=nodes[i],primitive=typeof r==='string'||typeof r==='number';
  if(primitive?n.nodeType!==Node.TEXT_NODE:!(n instanceof Element)||r?.props==null)return null;
  const input=primitive?r:r.props.children,text=typeof input==='string'?input:typeof input==='number'?String(input):undefined;
  parts.push({node:n,raw:r,text});
 }
 return{target:target as Text,scope,parts,at,nested:nodes[at]!==target};
}
