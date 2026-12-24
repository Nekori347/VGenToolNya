import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {inspectPack,chinesePack} from '../src/locale/packs.ts';
import {setUIPack,ui,uiLabel,uiList,uiDate} from '../src/locale/ui-language.ts';

const example=JSON.parse(fs.readFileSync('locales/examples/VGenToolNya.de-DE.json','utf8'));
test('attachment status, dynamic profile ID, and shared link action use the active language pack',()=>{
 const inspected=inspectPack(example);
 assert.ok(inspected.pack,JSON.stringify(inspected.errors));
 setUIPack(inspected.pack);
 try{
  assert.equal(ui('attachmentBatch.complete',{count:1}),'1 Datei wurde heruntergeladen.');
  assert.equal(ui('attachmentBatch.complete',{count:2}),'2 Dateien wurden heruntergeladen.');
  const filenames=['未提出.png','First & only.gif'];
  const list=uiList(filenames);
  assert.ok(filenames.every(name=>list.includes(name)));
  assert.equal(ui('attachmentBatch.partial',{ok:1,total:3,files:list}),'1/3 heruntergeladen. Fehlgeschlagen: '+list);
  assert.equal(ui('clientVisits.originalId',{handle:'@test-user'}),'Ursprüngliche ID: @test-user');
  assert.equal(uiLabel('添加链接'),'Link hinzufügen');
  assert.match(uiDate(new Date(2026,11,11,12,0),'date'),/Dezember/);
 }finally{setUIPack(chinesePack)}
});

test('partial third-party packs retain their formatter and fall back through the English catalog',()=>{
 const data={...example,manifest:{...example.manifest,id:'test.de-DE.partial'},messages:{}};
 const result=inspectPack(data);
 assert.ok(result.pack,JSON.stringify(result.errors));
 setUIPack(result.pack);
 try{
  assert.equal(ui('attachmentBatch.complete',{count:1}),'Downloaded 1 file.');
  assert.equal(uiLabel('添加链接'),'Add link');
  assert.equal(uiLabel('原样保留'),'原样保留');
  assert.match(uiDate(new Date(2026,11,11,12,0),'date'),/Dezember/);
 }finally{setUIPack(chinesePack)}
});
