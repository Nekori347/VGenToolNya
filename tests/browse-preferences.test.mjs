import {featureEdits,persistUserSettings,readUserData,settingsPatch} from '../src/user-data.ts';
import assert from 'node:assert/strict';
import test from 'node:test';
import {browseSensitiveKeys,configWithDefaults,mergeImport} from '../src/core.ts';
import {settingsRoute} from '../entrypoints/options/settings-routing.ts';
test('new browsing choices preserve native behavior when missing or invalid',()=>{
 const baseline=configWithDefaults();
 assert.equal(baseline.browseCardInfo,'always');
 assert.equal(configWithDefaults({browseCardInfo:'off'}).browseCardInfo,'off');
 assert.equal(configWithDefaults({browseCardInfo:'hover'}).browseCardInfo,'hover');
 assert.equal(baseline.homeFeedStats,false);
 assert.equal(configWithDefaults({homeFeedStats:true}).homeFeedStats,true);
 const invalid=configWithDefaults({browseCardInfo:'unknown',browseServiceOpen:42,browseSensitiveWork:true});
 assert.equal(invalid.browseServiceOpen,'native');
 assert.equal(invalid.browseProductOpen,'native');
 assert.equal(invalid.browseCardInfo,'always');
 for(const key of browseSensitiveKeys) assert.equal(invalid[key],'native');
});
test('restore valid browsing settings, without wiping stored choices on malformed values',()=>{
 const before=configWithDefaults({browseCardInfo:'hover',browseServiceOpen:'background',browseSensitiveWork:'hover'});
 const next=mergeImport(before,{config:{browseCardInfo:'always',browseProductOpen:'foreground',browseServiceOpen:'unknown',browseSensitiveWork:false,browseSensitiveService:'auto'}});
 assert.equal(next.browseCardInfo,'always');
 assert.equal(next.browseServiceOpen,'background');
 assert.equal(next.browseProductOpen,'foreground');
 assert.equal(next.browseSensitiveWork,'hover');
 assert.equal(next.browseSensitiveService,'auto');
 assert.equal(settingsRoute('browse').domain,'browse');
});
test('home feed stats persists only as an explicit switch choice and preserves card mode',()=>{
 const previous=configWithDefaults({browseCardInfo:'hover'});
 const edits=featureEdits({homeFeedStats:true},'homeFeedStats');
 const cfg=settingsPatch(previous,edits);
 const next=readUserData({userSettings:persistUserSettings(cfg,{},edits,true)});
 assert.equal(next.homeFeedStats,true);assert.equal(next.browseCardInfo,'hover');
});
