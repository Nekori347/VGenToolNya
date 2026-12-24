import type {MessageDescriptor} from './resources';

/** VGen ChatQuotedMessage (4987da1, 1m-oj8ywhpgcm): fixed direction
 * plus either a native pronoun or an opaque user name. */
export function chatReplyCaption(role:string,source:string,owners:readonly any[]):MessageDescriptor|null{
 const bind=(messageId:string,expected:string,values?:MessageDescriptor['values'])=>
  source===expected?{messageId,expected,values}:null;
 if(role==='chat-reply-heading'){
  const p=owners.find(p=>typeof p.isCurrentMessageMine==='boolean'&&typeof p.isQuotedMessageMine==='boolean'&&p.message&&typeof p.message==='object');
  if(!p)return null;
  if(!p.isCurrentMessageMine)return p.isQuotedMessageMine?
   bind('chat.reply.fromOtherToYou','Replied to you'):bind('chat.reply.fromOtherToSelf','Replied to themselves');
  if(p.isQuotedMessageMine)return bind('chat.reply.fromYouToSelf','You replied to yourself');
  const name=p.message.user?.name;
  return typeof name==='string'?bind('chat.reply.fromYouToName','You replied to '+name,{name}):
   bind('chat.reply.fromYouToUnknown','You replied to someone');
 }
 if(role==='chat-reply-composer'){
  const p=owners.find(p=>typeof p.isQuotedMessageFromSelf==='boolean'&&typeof p.onCancelReply==='function'&&p.quotedMessage);
  if(!p)return null;
  if(p.isQuotedMessageFromSelf)return bind('chat.reply.composerSelf','Replying to yourself');
  const name=p.quotedMessage.user?.username;
  return typeof name==='string'?bind('chat.reply.composerName','Replying to @'+name,{name:'@'+name}):null;
 }
 return null;
}
