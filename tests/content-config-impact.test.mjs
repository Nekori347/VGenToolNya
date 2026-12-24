import test from 'node:test';
import assert from 'node:assert/strict';
import {configWithDefaults} from '../src/core';
import {contentConfigImpact,sameConfigValue} from '../src/content-config-impact';
test('config compares object key ordering without ignoring ordered resources',()=>{
 assert.equal(sameConfigValue({a:1,b:{x:2,y:3}},{b:{y:3,x:2},a:1}),true);
 assert.equal(sameConfigValue([1,2],[2,1]),false);
 assert.equal(sameConfigValue({x:1},{y:1}),false);
});
test('only consuming domains react to effective settings',()=>{
 const a=configWithDefaults({currencySecondary:'CNY'});
 const impacts=b=>contentConfigImpact(a,{...a,...b});
 assert(Object.values(contentConfigImpact(a,structuredClone(a))).every(v=>v===false));
 const u=impacts({attachmentBatchDownloads:!a.attachmentBatchDownloads});assert(Object.values(u).every(v=>v===false));
 const currency=impacts({currencySecondary:'EUR'});assert.equal(currency.money,true);assert.equal(currency.native,false);assert.equal(currency.chatRecords,false);
 const read=impacts({keepUnread:!a.keepUnread});assert.equal(read.native,true);assert.equal(read.chatControls,true);assert.equal(read.chatRecords,false);
 const cache=impacts({chatMessageCache:!a.chatMessageCache});assert.equal(cache.chatRecords,true);assert.equal(cache.money,false);assert.equal(cache.native,false);
 const language=impacts({displayMode:'original'});assert.equal(language.locale,true);assert.equal(language.money,true);assert.equal(language.native,true);assert.equal(language.chatRecords,false);
});
