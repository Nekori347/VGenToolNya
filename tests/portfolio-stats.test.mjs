import assert from 'node:assert/strict';
import test from 'node:test';
import {portfolioMetrics,compactCount} from '../src/portfolio-stats.ts';
import {configWithDefaults,mergeImport} from '../src/core.ts';
import {featureEdits} from '../src/user-data.ts';

const row={showcaseID:'a',userID:'artist',isDraft:false,viewCount:6000,likeCount:1201};
const state=(records,account='artist')=>({session:{userID:account},showcases:{showcases:records}});
test('only published, same-account, uniquely identified native records supply stats',()=>{
 const b={...row,showcaseID:'b',viewCount:0,likeCount:0,isFromVerifiedCommission:true};
 const records=[b,row];
 assert.deepEqual(portfolioMetrics(row,'a',state(records)),{views:6000,likes:1201});
 assert.deepEqual(portfolioMetrics(b,'b',state(records)),{views:0,likes:0});
 assert.equal(portfolioMetrics(row,'b',state(records)),undefined);
 assert.equal(portfolioMetrics(row,'a',state(records,'other')),undefined);
 assert.equal(portfolioMetrics(row,'a',state([row,row])),undefined);
 assert.equal(portfolioMetrics(row,'a',state([])),undefined);
 for(const update of [{isDraft:true},{isDraft:undefined},{viewCount:null},{likeCount:'0'},{likeCount:-1},{viewCount:NaN},{userID:'other'}]){
  const bad={...row,...update};
  assert.equal(portfolioMetrics(bad,'a',state([bad])),undefined);
 }
 assert.deepEqual(portfolioMetrics(row,'a',state([{...row,viewCount:7003}])),{views:7003,likes:1201});
});
test('brief counts preserve exact values for lower ranges',()=>{
 assert.deepEqual([0,39,999,1201,6000,2500000].map(compactCount),['0','39','999','1.2K','6K','2.5M']);
});
test('stats is an independent saved choice that also round-trips through imports',()=>{
 assert.equal(configWithDefaults({portfolioReorder:false}).portfolioStats,true);
 const patch=featureEdits({portfolioStats:false},'portfolioStats');
 assert.deepEqual(patch,{portfolioStats:false});
 assert.equal(mergeImport(configWithDefaults(),{config:patch}).portfolioStats,false);
});
