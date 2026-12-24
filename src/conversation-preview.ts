import type {ChatBoundary,ChatMessage} from './chat-records';

export type Preview={
 cid:string;id:string;time:number;sender:string;own:boolean;
 kind:'text'|'image'|'file'|'audio'|'video'|'attachment'|'system'|'empty';
 status:'ready'|'loading'|'unavailable';
 text:string;label?:string;values?:Record<string,string|number>;
};
export type Conversation={
 cid:string;name:string;handle:string;avatar:string;time:number;unread:boolean;archived:boolean;
 boundary:ChatBoundary;latest?:ChatMessage|null;preview:Preview;
 pinned?:number;orderTime?:number;clients?:boolean;requests?:boolean;
};
export type ChatFilter='all'|'unread'|'clients'|'requests'|'archived';
export type ChatConnection={account:string;filters:ChatFilter[];canArchive:boolean};
export type ChatPage={account:string;rows:Conversation[];next:number|null;generation:number};
export type ConversationSnapshot={rows:Conversation[];at:number;next:number|null;generation?:string;filter?:ChatFilter;stale?:boolean};

const systemLabels:Record<number,string>={
 1:'started',2:'proposal',3:'declined',13:'waitlisted',18:'payment',21:'delivered',22:'verified',23:'published',
 24:'review',29:'request',30:'queued',31:'cancelled',33:'paid',36:'review',44:'refund',47:'reviewDays',48:'reviewEnded',
 49:'waitlistRequest',78:'deliveryDate',110:'boost',114:'deliveryChange',118:'deliverable',120:'paymentChange',121:'paymentAccepted',184:'pinned',
};
const timeOf=(value:any)=>new Date(value||0).getTime()||0;
const fullText=(value:any)=>typeof value==='string'?value.trim():'';
export const isSystemPreview=(message:any)=>message?.type==='system'&&Number(message.activityCode)!==165;
const trimmed=(value:any)=>typeof value==='string'?value.trim().slice(0,320):'';
export function previewMessage(messages:any[]){
 return [...messages].reverse().find(message=>message?.id&&(!message.silent||message.type==='system')&&!message.deleted_at&&Number(message.activityCode)!==165&&
  !['deleted','error','ephemeral'].includes(message.type)&&!['sending','failed'].includes(message.status));
}
export function conversationPreview(cid:string,account:string,message:any,contact:string,state:'ready'|'loading'|'unavailable'='ready'):Preview{
 const sender=trimmed(message?.user?.name);
 const own=(message?.user?.id||message?.user_id)===account;
 const base={cid,id:message?.id||'',time:timeOf(message?.created_at),sender,own,status:state,text:''};
 if(!message)return {...base,kind:'empty'};
 if(isSystemPreview(message)){
  const code=Number(message.activityCode),data=message.additionalData||{};
  const artist=message.artistUserID===account;
  const name=code===184?(data.userID===account?'self':contact):
   [29,31,36,44,49,110].includes(code)?(artist?contact:'self'):(artist?'self':contact);
  const recipient=code===24?(artist?contact:'self'):(artist?'self':contact);
  const label=code===184&&data.action==='unpin'?'unpinned':systemLabels[code];
  const values={name:name==='self'?'':name,recipient:recipient==='self'?'':recipient,
   stage:trimmed(data.milestoneName),index:Number(data.milestoneIndex)||0,date:timeOf(data.guaranteedDeliveryDate),days:14};
  if(label)return {...base,kind:'system',label,values};
  const text=fullText(message.text);
  return {...base,kind:'system',text,label:text?undefined:'activity'};
 }
 const attachment=message.attachments?.[0], type=attachment?.type;
 if(attachment){
  const kind=['image','file','audio','video'].includes(type)?type:type==='voiceRecording'?'audio':'attachment';
  return {...base,kind,text:kind==='file'?trimmed(attachment.title||attachment.name||attachment.fallback):''};
 }
 const text=fullText(message.text);
 if(text)return {...base,kind:'text',text};
 return {...base,kind:'empty',status:'unavailable'};
}
export function compareConversations(a:Conversation,b:Conversation){
 return Number(!!b.pinned)-Number(!!a.pinned)||Number(b.unread)-Number(a.unread)||
  (a.pinned&&b.pinned?b.pinned-a.pinned:(b.orderTime||b.time)-(a.orderTime||a.time));
}
export function snapshotRow(row:Conversation):Conversation{
 const {latest,...snapshot}=row;
 // In-memory rows are complete. Keep the persisted drawer/shelf snapshot at
 // its original summary limit; this is not the independent chat history cache.
 if(snapshot.preview?.text?.length>320)return {...snapshot,preview:{...snapshot.preview,text:snapshot.preview.text.slice(0,320)}};
 return snapshot;
}

export function shelfFallback(item:{cid:string;conversation:string;boundary:ChatBoundary},status:Preview['status']='loading'):Conversation{
 const {cid,boundary}=item;
 return {cid,name:item.conversation,handle:'',avatar:'',time:boundary.time,unread:false,archived:false,boundary,
  preview:{cid,id:boundary.id,time:boundary.time,sender:'',own:false,kind:'empty',status,text:''}};
}
