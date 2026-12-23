import {committedHost} from './committed-host-fixture.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {creatorComparison,fieldAmount,tipSource} from '../src/creator-money';
const view={main:'EUR',secondary:'JPY',locale:'en-US',columns:{USD:{JPY:151.25},HKD:{JPY:20},KWD:{JPY:500}}};
test('creator comparisons keep 2 decimal places and price origin rather than using the display primary',()=>{
 assert.equal(creatorComparison(2,'USD',view),'≈ ¥302.50');
 assert.equal(creatorComparison(2,'HKD',view),'≈ ¥40.00');
 assert.equal(creatorComparison(0,'HKD',view),'≈ ¥0.00');
 assert.equal(creatorComparison(2,'JPY',view),null);
 assert.equal(creatorComparison(2,'CAD',view),null);
 assert.equal(creatorComparison(2,'HKD',{...view,secondary:''}),null);
});
test('numeric editor values and native signed receipt values remain distinct from empty/formatted text',()=>{
 for(const [s,v] of [['- 2.00',-2],['−1,021.50',-1021.5],['0',0],['',null],['—',null],['2026-12-08',null],['1,2',null]])assert.equal(fieldAmount(s),v);
});
test('boost annotations use only typed native money facts, with the exact VGen minor-unit schema',()=>{
 const host=(notification,props)=>committedHost({closest:()=>notification?{}:null},props);
 const n=(tipAmount,tipCurrency,extra={})=>host(true,{notification:{activityCode:110,relatedCommissionData:{tipAmount,tipCurrency,...extra}}});
 assert.deepEqual(tipSource(n(350,'USD')),{amount:3.5,source:'USD'});
 assert.deepEqual(tipSource(n(250,'JPY')),{amount:250,source:'JPY'});
 assert.deepEqual(tipSource(n(1234,'KWD')),{amount:1.234,source:'KWD'});
 assert.deepEqual(tipSource(n(45,'MGA')),{amount:45,source:'MGA'});
 assert.equal(tipSource(n(350,'USD',{isOnHold:true})),null);
 assert.equal(tipSource(host(true,{notification:{activityCode:29}})),null);
 assert.deepEqual(tipSource(host(false,{commission:{finalDelivery:{tip:{clientCurrency:'HKD',clientPaymentAmount:1500}}}})),{amount:15,source:'HKD'});
});
