import assert from 'node:assert/strict';
import test from 'node:test';
import {chatReplyCaption} from '../src/locale/chat-reply-captions.ts';
import {chinesePack} from '../src/locale/packs.ts';
import {renderMessage} from '../src/locale/resources.ts';
test('Native reply direction and parameter identity, not the apparent text',()=>{
 const t=(source,mine,quoted,name)=>{const d=chatReplyCaption('chat-reply-heading',source,[{isCurrentMessageMine:mine,isQuotedMessageMine:quoted,message:{user:{name}}}]);return d&&renderMessage(chinesePack,d.messageId,d.values)};
 assert.equal(t('Replied to you',false,true),'回复了你的消息');
 assert.equal(t('Replied to themselves',false,false),'回复了自己的消息');
 assert.equal(t('You replied to yourself',true,true),'你回复了自己的消息');
 assert.equal(t('You replied to yourself',true,false,'yourself'),'你回复了 yourself 的消息');
 assert.equal(t('You replied to someone',true,false),'你回复了一条消息');
 assert.equal(t('You replied to someone',true,false,'someone'),'你回复了 someone 的消息');
 assert.equal(t('Replied to you',true,true),null);
 assert.equal(chatReplyCaption('chat-reply-heading','Replied to you',[]),null);
 const p={isQuotedMessageFromSelf:false,quotedMessage:{user:{username:'yourself'}},onCancelReply(){}};
 const d=chatReplyCaption('chat-reply-composer','Replying to @yourself',[p]);
 assert.equal(renderMessage(chinesePack,d.messageId,d.values),'正在回复 @yourself');
});
