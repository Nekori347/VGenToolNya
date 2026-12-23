import assert from 'node:assert/strict';
import test from 'node:test';
import {configWithDefaults,presetEnabled,storedConfig} from '../src/core.ts';
import {resourceChanges,applyResourceChanges} from '../src/resource-changes.ts';
import {settingsRoute,settingsSections} from '../entrypoints/options/settings-routing.ts';

test('About occupies the last shared settings route with no secondary tabs',()=>{
 assert.equal(Object.keys(settingsSections).at(-1),'about');
 assert.equal(settingsSections.about.icon,'information');
 assert.deepEqual(settingsRoute('about/obsolete/detail'),{domain:'about',tab:'',detail:'',selected:''});
});

test('对话增强收纳旧链接，保留仍有效的聊天与作品预设入口',()=>{
 assert.deepEqual(settingsSections.chat.tabs,['list','conversation','input','communication']);
 for(const old of ['behavior','display','read','messages']){
  assert.deepEqual(settingsRoute('chat/'+old),{domain:'chat',tab:'conversation',detail:'',selected:''});
 }
 assert.equal(settingsRoute('chat',new Map([['chat','conversation']])).tab,'conversation');
 assert.equal(settingsRoute('chat',new Map([['chat','messages']])).tab,'list');
 assert.deepEqual(settingsRoute('presets/title/saved'),{domain:'portfolio',tab:'publish',detail:'title',selected:'saved'});
 assert.equal(settingsRoute('general/currency').domain,'currency');
});

test('旧门控继续生效，写回设置保留未启用的历史数据',()=>{
 const title={id:'title',kind:'title',name:'Title',text:'old',note:''};
 const chat={id:'chat',kind:'chat',name:'Chat',text:'old',note:''};
 const archived={id:'unrecognized-old',kind:'unrecognized-old',name:'Legacy',text:'old',note:''};
 const raw={modules:{chat:false,chatLayout:false,fields:false,orders:false},showStatusBar:false,keepUnread:true,
  ai:{mockFixture:'saved prior data'},presets:[title,chat,archived],chatAppearance:'bubbleless'};
 const active=configWithDefaults(raw);
 assert.equal(active.modules.chatRead,false);
 assert.equal(active.modules.chatJump,false);
 assert.equal(active.showTimestamps,false);
 assert.equal(active.showReadBadge,false);
 assert.equal(active.keepUnread,true);
 assert.equal(presetEnabled(active,'title'),false);
 assert.equal(Object.hasOwn(active,'ai'),false);
 assert.deepEqual(active.presets,[title,chat]);
 assert.deepEqual(configWithDefaults({...raw,chatQuickPhrases:false}).presets,[title,chat]);
 const next={...active,showTimestamps:true,presetModules:{...active.presetModules,title:true},presets:[]};
 const persisted=storedConfig(raw,next);
 assert.deepEqual(persisted.ai,raw.ai);
 assert.equal(persisted.chatAppearance,'bubbleless');
 assert.deepEqual(persisted.presets,[archived]);
 assert.equal(configWithDefaults(persisted).showTimestamps,true);
 assert.equal(presetEnabled(configWithDefaults(persisted),'title'),true);
});

test('两个设置宿主的资源修改按字段合并，同字段改动不会互相覆盖',()=>{
 const first={id:'1',name:'Initial',text:'Original'};
 const second={id:'2',name:'Concurrent addition',text:'Text'};
 const changes=resourceChanges([first],[{...first,name:'Renamed'}]);
 assert.deepEqual(applyResourceChanges([{...first,text:'Concurrent edit'},second],changes),[
  {...first,name:'Renamed',text:'Concurrent edit'},second,
 ]);
 assert.throws(()=>applyResourceChanges([{...first,name:'Concurrent rename'}],changes),/字段已在其他窗口变更/);
});
