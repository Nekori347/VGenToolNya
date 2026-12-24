import {committedHost} from './committed-host-fixture.mjs';
import {test} from 'node:test';import assert from 'node:assert/strict';
import {extractUILiterals,publicAssetURL} from '../scripts/lib/source-extractor.ts';
import {message} from '../src/locale/resources.ts';
import {migrateOverrides} from '../src/locale/override-migration.ts';
import {semanticState} from '../src/locale/semantic-state.ts';
test('委托申请预览仅翻译原生系统事件，并保留申请人和链接槽位',()=>{
 const messageState={type:'system',activityCode:29};
 const root=committedHost({},{lastMessage:messageState});
 const slot={closest:()=>root};
 const translate=(text)=>{const result=semanticState(slot,'chat-system-preview',text);return result&&message(result.messageId,result.values)};
 assert.equal(translate('Guest Demo submitted a '),'Guest Demo 提交了');
 assert.equal(translate('Request'),'委托申请');
 assert.equal(translate('Guest Demo submitted a Request'),'Guest Demo 提交了委托申请');
 messageState.type='regular';
 assert.equal(translate('Guest Demo submitted a Request'),null);
 committedHost(slot,{message:{type:'system',activityCode:29}});
 assert.equal(translate('Guest Demo submitted a Request'),'Guest Demo 提交了委托申请');
});
test('聊天时间保留原生本地时刻，支持相对日期和列表缩写',()=>{
 const translate=(role,text)=>{const result=semanticState({},role,text);return result&&message(result.messageId,result.values)};
 assert.equal(translate('chat-thread-caption','Yesterday at 9:19 PM'),'昨天 21:19');
 assert.equal(translate('chat-thread-caption','Today at 12:01am'),'今天 00:01');
 assert.equal(translate('chat-preview-elapsed','5h'),'5 小时前');
});
test('开发工具离线提取公开源码的固定语言字段，不执行源码',()=>{const code='globalThis.secret="private";const v={children:"A newly shipped native action",title:`Manage records`,value:"Private title",label:user.name};';const terms=extractUILiterals(code);assert.deepEqual(terms.map(t=>t.text),['A newly shipped native action','Manage records']);assert.equal(message(terms[0].text),null);assert.equal(globalThis.secret,undefined);assert.deepEqual(extractUILiterals('let NativeCaption="A public native placeholder";jsx(Input,{placeholder:NativeCaption,value:user.text});').map(t=>t.text),['A public native placeholder']);assert.deepEqual(extractUILiterals('let Caption="Ambiguous first";function other(){let Caption="Ambiguous second"}jsx(Input,{placeholder:Caption});').map(t=>t.text),[]);assert.deepEqual(extractUILiterals('{TITLE:"A new native quest",NAME:"internal-identifier"}').map(t=>t.text),['A new native quest']);assert.deepEqual(extractUILiterals('{"title":ready?"Continue":"Wait","value":"private"}').map(t=>t.text),['Continue','Wait'])});
test('采集来源限制为无查询参数的本站公开构建资源',()=>{assert.ok(publicAssetURL('https://vgen.co/_next/static/chunks/public.js'));assert.ok(publicAssetURL('https://assets.vgen.co/build123/_next/static/chunks/public.js'));for(const url of ['https://api.vgen.co/private.json','https://vgen.co/_next/data/private.json','https://vgen.co/_next/static/a.js?token=x','https://example.com/_next/static/a.js'])assert.equal(publicAssetURL(url),null)});
test('正式语言资源只接受语义 ID，不以英文原文反查',()=>{assert.equal(message('Commission'),null);assert.equal(message('portfolio.showcaseCard.commissionBadge'),'委托');assert.equal(message('notification.like.group',{count:3}),'和另外 3 人赞了你的作品');assert.equal(message('portfolio.showcaseCard.commissionBadge',{}, {'commission.proposal.payment':'其他语义'}),'委托')});
test('旧覆盖配置只迁移明确组件槽位，模糊项完整保留',()=>{const raw={localeOverrides:{'portfolio|ShowcasesScreenHeader|Manage tags':'我的标签管理','portfolio|*|Commission':'不可自动套用','unknown|Widget|Save':'保留我'}};const next=migrateOverrides(raw);assert.equal(next.messageOverrides['portfolio.manageTags'],'我的标签管理');assert.deepEqual(next.legacyLocaleOverrides,{'portfolio|*|Commission':'不可自动套用','unknown|Widget|Save':'保留我'});assert.deepEqual(migrateOverrides(next),next);assert.equal(Object.keys(raw.localeOverrides).length,3)});



test('公开模块的文案携带所属组件证据，不收集嵌套回调中的非 UI 字符串',()=>{const terms=extractUILiterals('push([21,e=>{let x=styled.div.withConfig({displayName:"SafeToolbar__Container"});return jsx(x,{children:["Fresh action",jsx(Button,{onClick:()=>fetch("/private-endpoint"),children:"Open"})]})},22,e=>{return {children:"Other action"}}])');assert.deepEqual(terms.map(t=>t.text),['Fresh action','Open','Other action']);assert.deepEqual(terms[0].owners,['SafeToolbar']);assert.deepEqual(terms[2].owners,[]);assert.notEqual(terms[0].module,terms[2].module)});

import {VGenUploadAdapter} from '../src/upload-adapter.js';
test('发现标签只在组件初次挂载时自动折叠，后续扫描保留用户展开状态',()=>{let open=true,calls=0;const root={children:[],__reactProps$fixture:{onClick(){calls++;open=false}}};const content={parentElement:root,getAttribute:()=>open?'false':'true'};root.children=[content];const control={closest:()=>content,__reactFiber$fixture:{memoizedProps:{isDefaultHidden:false,onClickExpand(){}},memoizedState:{memoizedState:true,queue:{dispatch(){}}}}};root.querySelector=()=>control;const section={contains:e=>e===root,querySelectorAll:()=>[root]};const surface={querySelector:()=>section};new VGenUploadAdapter(surface).collapseDiscovery();assert.equal(open,false);open=true;new VGenUploadAdapter(surface).collapseDiscovery();assert.equal(open,true);assert.equal(calls,1)});

test('review prompt recognizes the native client and artist roles and preserves the deadline',()=>{
 for(const [role,count,unit,target] of [['client',14,'days','客户'],['artist',1,'hour','画师']]){
  const desc=semanticState({},'commission-review-prompt-body',`Submit your ${role} review to see it now or wait until the end of the review period in ${count} ${unit}.`);
  assert.equal(desc.values.count,String(count));
  assert.ok(message(desc.messageId,desc.values).startsWith('评价'+target));
 }
});
