import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs';
import {configWithDefaults,mergeImport} from '../src/core.ts';
import {chinesePack,defaultPackId,customChineseId,inspectPack,makeTemplate,messageIds} from '../src/locale/packs.ts';
import {componentCatalog} from '../src/locale/contracts.ts';
import {renderMessage} from '../src/locale/resources.ts';

const sample=JSON.parse(fs.readFileSync(new URL('../locales/examples/VGenToolNya.de-DE.json',import.meta.url),'utf8').replace(/^\uFEFF/,''));
test('完整模板与独立语言包进行协议验证，ICU 数量和 Intl 日期按目标语言呈现',()=>{
 const template=makeTemplate();
 assert.deepEqual(Object.keys(template.messages).sort(),[...messageIds].sort());
 assert.deepEqual(Object.keys(chinesePack.messages).sort(),[...messageIds].sort());
 assert.equal(Object.keys(template.layout).length,Object.keys(componentCatalog).length);
 assert.deepEqual(inspectPack(template).errors,[]);
 assert.deepEqual(inspectPack(makeTemplate(chinesePack)).errors,[]);
 const {pack,validLayouts}=inspectPack(sample);
 assert.equal(validLayouts,2);
 assert.equal(renderMessage(pack,'notification.follow.group',{count:1}),' und eine weitere Person folgt dir');
 assert.equal(renderMessage(pack,'notification.follow.group',{count:'2'}),' und 2 weitere Personen folgen dir');
 assert.equal(renderMessage(pack,'date.calendarYear',{year:'2025',month:10,day:'3'}),'3. Oktober 2025');
 assert.equal(renderMessage(pack,'basket.empty.title'),'Dein Warenkorb ist leer');
 assert.equal(renderMessage(pack,'basket.empty.shop',{unused:'actor'}),sample.messages['basket.empty.shop']);
 assert.equal(renderMessage(pack,'layout.noCaption'),null);
 assert.equal(renderMessage(chinesePack,'layout.noCaption'),'');
});
test('未知 ID 跳过，当前目录的无效参数和 CSS 值报告准确位置',()=>{
 const value=structuredClone(sample);
 value.messages['removed.from.old.release']='Retired';
 value.layout['removed.widget']={localized:{inlineSize:'8em'}};
 assert.deepEqual(inspectPack(value).unknown,['messages.removed.from.old.release','layout.removed.widget']);
 value.messages['basket.heading']='{actor}';
 value.layout['basket.empty.shopButton'].localized.minInlineSize='100px; background:red';
 const errors=inspectPack(value).errors;
 assert.ok(errors.some(e=>e.includes('basket.heading: unknown argument actor')));
 assert.ok(errors.some(e=>e.includes('basket.empty.shopButton.localized.minInlineSize')));
 assert.equal(inspectPack(value).pack,undefined);
});
test('旧显示模式和自定义 Message ID 迁移，扩展备份同时恢复语言包和选择',()=>{
 for(const [language,mode] of [['zh','localized'],['en','original'],['bilingual','bilingual']]){
  const state=configWithDefaults({language});
  assert.equal(state.activeLocalePack,defaultPackId);
  assert.equal(state.displayMode,mode);
 }
 const old=configWithDefaults({language:'en',messageOverrides:{'basket.heading':'旧自定义'}});
 assert.equal(old.activeLocalePack,customChineseId);
 assert.equal(old.localePacks[customChineseId].messages['basket.heading'],'旧自定义');
 const restored=mergeImport(configWithDefaults(),{config:{activeLocalePack:sample.manifest.id,displayMode:'bilingual',localePacks:{[sample.manifest.id]:sample}}});
 assert.equal(restored.activeLocalePack,sample.manifest.id);
 assert.equal(restored.displayMode,'bilingual');
 assert.equal(restored.localePacks[sample.manifest.id].messages['basket.heading'],'Warenkörbe');
});
