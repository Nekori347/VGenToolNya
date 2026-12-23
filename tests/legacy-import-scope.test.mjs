import assert from 'node:assert/strict';
import {test} from 'node:test';
import {defaults} from '../src/core.ts';
import {importData,legacyImportCanReplace} from '../src/migration.ts';
const make=(id,kind)=>({id,kind,name:id,text:kind==='tags'?'[]':'fixture',note:''});
const cfg={...defaults,presets:[make('tags-local','tags'),make('title-local','title'),make('description-local','description'),make('chat-local','chat'),make('order-local','orderScope')]};
const check=async (data,expected,replace=true)=>assert.deepEqual((await importData(cfg,JSON.stringify(data),replace)).presets.map(p=>p.id).sort(),expected.sort());
test('tag and copy overwrite is scoped to explicitly present sections',async()=>{
 await check({groups:[{id:'tags-new',name:'new',tags:[]}]},['tags-new','title-local','description-local','chat-local','order-local']);
 await check({copyPresets:{title:[]}},['tags-local','description-local','chat-local','order-local']);
 await check({groups:[]},['title-local','description-local','chat-local','order-local']);
 await check({legacy:{'vgen-tag-presets-v1':[]},'vgen-tag-presets-v1':null},cfg.presets.map(x=>x.id));
 await check({groups:[],config:{}},cfg.presets.map(x=>x.id));
 await check({presets:[]},cfg.presets.map(x=>x.id));
});
test('merge is idempotent for genuine presets with stable IDs and cross-kind IDs reject',async()=>{
 const text=JSON.stringify({groups:[{id:'tags-new',name:'new',tags:[]}]});
 const next=await importData(cfg,text);
 assert.equal(next.presets.length,6);
 assert.deepEqual((await importData(next,text)).presets,next.presets);
 await assert.rejects(importData(cfg,JSON.stringify({groups:[{id:'chat-local',name:'new',tags:[]}]}),true),/another preset category/);
 assert.equal(cfg.presets.length,5);
 assert.equal(await legacyImportCanReplace(JSON.stringify({groups:[]})),true);
 assert.equal(await legacyImportCanReplace(JSON.stringify({presets:[]})),false);
});
