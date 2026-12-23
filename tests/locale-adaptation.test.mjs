import test from 'node:test';
import assert from 'node:assert/strict';
import {activePack,builtinPacks,chinesePack,englishPack,initialLocalePackId,installedLocalePacks,migrateLocalePreferences} from '../src/locale/packs';
import {setUIPack,ui,websiteModeLabel,uiDate,uiTypography} from '../src/locale/ui-language';
import {activeUserLocale} from '../src/active-ai-locale';
import {localizedCompactCount} from '../src/portfolio-stats';
const examples=(locale,name,direction='ltr')=>({...englishPack,manifest:{...englishPack.manifest,id:'community.'+locale,locale,name,direction},messages:{}});
test('fresh locale negotiation uses language and script without forcing Traditional Chinese to Hans',()=>{
 for(const [browser,expected] of [['en-GB','builtin.en-US'],['zh-Hans','builtin.zh-CN'],['zh-SG','builtin.zh-CN'],['zh-TW','builtin.en-US'],['fr-FR','builtin.en-US'],['not_a_locale','builtin.en-US']])assert.equal(initialLocalePackId(browser),expected);
 const de=examples('de-DE','Deutsch'), ar=examples('ar','العربية','rtl');
 const packs=installedLocalePacks({[de.manifest.id]:de,[ar.manifest.id]:ar});
 assert.equal(initialLocalePackId('de-AT',packs),de.manifest.id);
 assert.equal(initialLocalePackId('ar-SA',packs),ar.manifest.id);
});
test('keep independent modes and chosen installed pack; invalid nonlocal pack safely falls back',()=>{
 const ar=examples('ar','العربية','rtl');
 const saved=migrateLocalePreferences({activeLocalePack:ar.manifest.id,displayMode:'bilingual',localePacks:{[ar.manifest.id]:ar}});
 assert.equal(activeUserLocale(saved),'ar');assert.equal(saved.displayMode,'bilingual');
 for(const localePacks of [{},{[ar.manifest.id]:{...ar,manifest:{...ar.manifest,locale:'?'}}}]){
  const invalid=migrateLocalePreferences({...saved,localePacks});assert.equal(activePack(invalid),englishPack);assert.equal(invalid.displayMode,'bilingual');
 }
 assert.deepEqual(migrateLocalePreferences({language:'en'}),{displayMode:'original',activeLocalePack:chinesePack.manifest.id,localePacks:{}});
 assert.equal(migrateLocalePreferences({activeLocalePack:chinesePack.manifest.id,displayMode:'original'}).activeLocalePack,chinesePack.manifest.id);
 assert.equal(installedLocalePacks({[englishPack.manifest.id]:ar})[englishPack.manifest.id],builtinPacks[englishPack.manifest.id]);
});
test('separate translated mode label and target, then apply pack time, numbering and direction',()=>{
 const ar=examples('ar-EG','العربية','rtl');
 ar.messages['extension.language.localized']='مترجم';
 ar.formats={time:{hourCycle:'h23',hour:'2-digit',minute:'2-digit'},number:{numberingSystem:'arab'}};
 try{
  setUIPack(englishPack);assert.equal(websiteModeLabel('localized',true),'Localized');assert.equal(websiteModeLabel('original'),'Original');
  setUIPack(ar);assert.equal(websiteModeLabel('localized'),'مترجم');assert.equal(websiteModeLabel('localized',true),'العربية');assert.equal(websiteModeLabel('original'),'Original');
  assert.equal(uiTypography().dir,'rtl');assert.equal(uiTypography().lang,'ar-EG');
  assert.match(ui('options58.preview.todayTime',{time:uiDate(new Date(2026,5,12,18,26),'time')}),/١٨:٢٦/);
  assert.equal(localizedCompactCount(42,'ar-EG',ar.formats.number),'٤٢');
 }finally{setUIPack(englishPack)}
});

