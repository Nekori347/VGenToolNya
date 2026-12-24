import test from 'node:test';
import assert from 'node:assert/strict';
import {parseNativeMoney,displayMoney,nativeMoneyText} from '../src/display-money';

test('Money slots keep native range marker, ISO identity and correct source units',()=>{
 assert.deepEqual(parseNativeMoney('From HK$1,175.08+'),{source:'HKD',amount:1175.08,prefix:'From ',suffix:'+',raw:'From HK$1,175.08+'});
 assert.equal(parseNativeMoney('$12.50').source,'USD');
 assert.equal(parseNativeMoney('¥4,599').source,'JPY');
 assert.equal(parseNativeMoney('CN¥78.24').source,'CNY');
 assert.equal(parseNativeMoney('12.50 EUR').source,'EUR');
 assert.equal(parseNativeMoney('US$12.30 CAD'),null);
 assert.equal(parseNativeMoney('30 sold'),null);
 assert.equal(parseNativeMoney('Free'),null);
 const localized=parseNativeMoney('起价 HK$78.00',[{before:'起价 ',after:''}]);
 assert.equal(localized.source,'HKD');assert.equal(localized.prefix,'起价 ');
 assert.equal(parseNativeMoney('Project title costs $12.00'),null);
});
test('Each row calculates both quotes from original value; matching selections do not duplicate',()=>{
 const v=parseNativeMoney('$100.00+'),columns={USD:{CNY:7.2,EUR:.9}};
 assert.deepEqual(displayMoney(v,{main:'EUR',secondary:'CNY',locale:'en-US',columns}),{main:'€90.00+',secondary:'≈ CN¥720.00+'});
 assert.deepEqual(displayMoney(v,{main:'EUR',secondary:'USD',locale:'en-US',columns}),{main:'€90.00+',secondary:'≈ $100.00+'});
 assert.deepEqual(displayMoney(v,{main:'',secondary:'CNY',locale:'en-US',columns}),{main:'$100.00+',secondary:'≈ CN¥720.00+'});
 assert.equal(displayMoney(v,{main:'USD',secondary:'USD',locale:'en-US',columns}),null);
 assert.equal(displayMoney(v,{main:'CAD',secondary:'TWD',locale:'en-US',columns}),null);
});

test('Foreign translation mutations do not become native price text',()=>{
 const text={nodeType:3,textContent:'From HK$78.00'};
 const foreign={nodeType:1,textContent:'¥78.00',matches:selector=>selector.includes('immersive-translate-target-wrapper')};
 const unrelated={nodeType:1,textContent:'900 sold',matches:()=>false};
 assert.equal(nativeMoneyText({childNodes:[text,foreign]}),'From HK$78.00');
 assert.equal(nativeMoneyText({childNodes:[text,unrelated]}),null);
});
