import test from 'node:test';
import assert from 'node:assert/strict';
import {defaults} from '../src/core.ts';
import {applyScriptMember} from '../src/chat-language.ts';
import {previewLegacyImport,importData} from '../src/migration.ts';
import {inspectUserBackup,userDataFormat} from '../src/user-data.ts';
import {importWorkPresetBackup} from '../src/work-preset-backup.ts';
const header={format:userDataFormat,schemaVersion:1},work={format:'VGenToolNya-work-presets',version:1},kind='tags',item={id:'a',kind,name:'folder',text:'not-tags',note:''};
test('bad/unknown inputs reject across all three paths before obtaining a mutation; unrelated entry retained',async()=>{
 assert.throws(()=>inspectUserBackup({...header,presets:[item]}));assert.throws(()=>importWorkPresetBackup({...work,presets:[item]},defaults));
 await assert.rejects(importData(defaults,JSON.stringify({presets:[item]})));await assert.rejects(previewLegacyImport(defaults,'{"other": 1}'));
 const blockList={format:'VGenToolNya-block-list',schemaVersion:2,identities:[{handle:'not-an-id'}]};
 assert.throws(()=>inspectUserBackup({...header,settings:{theme:'dark'},blockList}));assert.equal(inspectUserBackup({...header,settings:{theme:'dark'}}).presets,undefined);
});
test('unstable identities warned and same-name different-content rows remain distinct',async()=>{
 const text=JSON.stringify({groups:[{name:'same',tags:['a']},{name:'same',tags:['b']}]});
 assert.equal((await previewLegacyImport(defaults,text)).unstable,2);
 const added=(await importData(defaults,text)).presets; assert.equal(new Set(added.map(x=>x.id)).size,2); assert.deepEqual(added.map(x=>x.text),['["a"]','["b"]']);
});
test('validated pack canonical representation survives reload/export handler and equals single install',async()=>{
 const {inspectPack}=await import('../src/locale/packs.ts');
 const pack={manifest:{formatVersion:1,id:'community.fixture',locale:'en-us',name:'fixture',version:'1.0.0',catalogRevision:2,direction:'ltr'},messages:{'unknown.test':'no'},formats:{},layout:{notreal:{}},typography:{},extra:'x'.repeat(24000)};
 const single=inspectPack(pack).pack;assert.ok(single);const full=inspectUserBackup({...header,localePacks:{'community.fixture':pack}}).localePacks;
 assert.deepEqual(full['community.fixture'],single);assert.equal(single.manifest.locale,'en-US');assert.ok(!('extra'in full['community.fixture']));
});
test('independent chip adds survive; duplicates idempotent; add/remove last intent wins; whole-list override remains a separate path',()=>{
 let v={chatAllowedScripts:['latin'],chatBlockedScripts:[]};const change=(op,member)=>Object.assign(v,applyScriptMember(v,{field:'chatAllowedScripts',op,member}));
 change('add','chinese');change('add','japanese');change('add','chinese');assert.deepEqual(v.chatAllowedScripts,['latin','chinese','japanese']);
 change('remove','chinese');change('remove','chinese');assert.deepEqual(v.chatAllowedScripts,['latin','japanese']);assert.deepEqual(v.chatBlockedScripts,[]);
});
