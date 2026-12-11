import assert from 'node:assert/strict';
import test from 'node:test';
import {configWithDefaults} from '../src/core.ts';
import {chatKey,followsBoundary,matchChatText} from '../src/chat-records.ts';

test('旧紧凑布局设置迁移到默认原生气泡并保留其他偏好',()=>{
 const cfg=configWithDefaults({compact:true,keepUnread:true,showReadBadge:false,showSeen:false,showTimestamps:false});
 assert.equal(Object.hasOwn(cfg,'chatAppearance'),false);
 assert.equal(cfg.keepUnread,true);
 assert.equal(cfg.showReadBadge,false);
 assert.equal(cfg.showSeen,false);
 assert.equal(cfg.showTimestamps,false);
 assert.equal(configWithDefaults({chatAppearance:'bubbleless',chatCacheLimit:200000}).chatCacheLimit,20000);
});

test('会话边界忽略旧消息和重复事件，允许时间相同的真实新消息',()=>{
 const original={id:'original',time:100};
 assert.equal(followsBoundary({id:'original',time:101,live:true},original),false);
 assert.equal(followsBoundary({id:'different',time:99,live:true},original),false);
 assert.equal(followsBoundary({id:'different',time:100},original),false);
 assert.equal(followsBoundary({id:'different',time:100,live:true},original),true);
 assert.equal(followsBoundary({id:'different',time:101},original),true);
});

test('消息键按账号隔离，原文检索匹配中英文',()=>{
 assert.notDeepEqual(chatKey({account:'Alice',cid:'same',id:'same'}),chatKey({account:'Bob',cid:'same',id:'same'}));
 assert.equal(matchChatText('ＳＫＥＴＣＨ 猫猫','Sketch for 猫猫'), 'Sketch for 猫猫');
 assert.equal(matchChatText('猫狗','Sketch for 猫猫'),null);
});
import {conversationPreview,previewMessage,snapshotRow} from '../src/conversation-preview.ts';
import {createConversationLists} from '../src/conversation-lists.ts';

test('摘要区分收发、媒体、委托动态和空会话，跳过安全提醒',()=>{
 const base={id:'last',type:'regular',user:{id:'self',name:'Artist'},created_at:'2026-11-28T10:30:00Z'};
 const text={...base,text:'Hello! 😊'};
 const id='messaging:fixture';
 assert.equal(conversationPreview(id,'self',text,'Client').own,true);
 assert.equal(conversationPreview(id,'self',{...base,user:{id:'client'},text:'晚上好'},'Client').text,'晚上好');
 assert.equal(previewMessage([text,{...base,id:'notice',type:'system',activityCode:165}]).id,'last');
 assert.equal(previewMessage([text,{...base,id:'request',type:'system',activityCode:29,silent:true}]).id,'request');
 assert.equal(conversationPreview(id,'self',{...base,attachments:[{type:'file',title:'proof.png'}]},'Client').text,'proof.png');
 assert.equal(conversationPreview(id,'self',{...base,attachment:[],type:'system',activityCode:29},'Client').label,'request');
 assert.equal(conversationPreview(id,'self',undefined,'Client').kind,'empty');
 assert.equal(conversationPreview(id,'self',undefined,'Client','loading').status,'loading');
 assert.equal(Object.hasOwn(snapshotRow({latest:{text:'full message'},preview:{text:'short summary'}}),'latest'),false);
});

test('预取和首开复用请求，续页去重，切换保留默认列表',async()=>{
 const calls=[];
 let resolve;
 const lists=createConversationLists({
  page:(query,offset)=>{calls.push([query.filter,offset]);return new Promise(done=>resolve=done)},
  changed:()=>{},save:()=>{},unavailable:()=>{},records:()=>{},
 });
 const row=cid=>({cid,preview:{status:'ready'}});
 const primary=lists.primary();
 const first=lists.prefetch();
 assert.strictEqual(lists.ensure(primary),first);
 await Promise.resolve();
 resolve({rows:[row('first'),row('shared')],next:15});
 await first;
 primary.scroll=75;
 assert.equal(primary.rows.length,2);
 await lists.ensure(primary);
 assert.equal(calls.length,1);
 const next=lists.next(primary);await Promise.resolve();
 resolve({rows:[row('shared'),row('last')],next:null});await next;
 assert.deepEqual(primary.rows.map(row=>row.cid),['first','shared','last']);
 assert.equal(lists.get('requests').rows.length,0);
 assert.equal(lists.primary().scroll,75);
 assert.deepEqual(calls,[['all',0],['all',15]]);
});

test('原生成员置顶更新先于在途查询生效，并写入会话快照',async()=>{
 const row=(cid,pinned=0,time=10)=>({cid,pinned,time,archived:false,preview:{status:'ready'}});
 const ordinary=row('ordinary',0,20), target=row('target');
 const snapshots=[];
 let finish;
 const lists=createConversationLists({
  page:()=>new Promise(resolve=>finish=resolve),changed:()=>{},records:()=>{},unavailable:()=>{},
  save:snapshot=>snapshots.push(snapshot),
 });
 const list=lists.primary();
 lists.hydrate({rows:[ordinary,target],at:1,next:2});
 const refresh=lists.refresh(list);
 await Promise.resolve();
 lists.event(row('target',300),'target');
 finish({rows:[ordinary,target],next:2});
 await refresh;
 assert.deepEqual(list.rows.map(({cid,pinned})=>[cid,pinned]),[['target',300],['ordinary',0]]);
 assert.equal(snapshots.at(-1).rows[0].pinned,300);
 lists.event(target,'target');
 assert.deepEqual(list.rows.map(row=>row.cid),['ordinary','target']);
 assert.equal(snapshots.at(-1).rows[1].pinned,0);
});

test('主页私信使用包含归档的原生查询，新会话通过站点初始化再查询', async () => {
 const {openProfileConversation}=await import('../src/profile-chat');
 const calls=[];
 const existing={cid:'messaging:opaque',state:{members:{me:{},them:{}}}};
 let found=false;
 const result=await openProfileConversation({
  account:'me',target:'them',current:()=>true,
  query:async()=>{calls.push('query');return found?[existing]:[]},
  initiate:async()=>{calls.push('initiate');found=true;return true},
  open:channel=>{assert.equal(channel,existing);calls.push('open');return true},
 });
 assert.equal(result,'opened');
 assert.deepEqual(calls,['query','initiate','query','open']);
});
