import test from 'node:test';
import assert from 'node:assert/strict';
import {configWithDefaults} from '../src/core.ts';
import {changeOrderPreset,matchingOrderPreset,orderPresetEntries,orderPresetEnabled} from '../src/order-text-presets.ts';
import {createUserBackup,inspectUserBackup,persistUserSettings,restoreUserBackup,settingsPatch} from '../src/user-data.ts';
import {applyResourceChanges} from '../src/resource-changes.ts';

const text='First line\n\nSecond line';
const pool=[
 {id:'a',name:'',kind:'orderScope',text,note:'Untouched note'},
 {id:'b',name:'',kind:'orderDelivery',text,note:'Same body in another category'},
 {id:'c',name:'',kind:'chat',text:'Existing quick reply',note:'Old note'},
 {id:'d',name:'',kind:'orderScope',text:'Second resource',note:''},
];
test('order text groups match exact native textarea values without merging notes or groups',()=>{
 const scope=orderPresetEntries(pool,'orderScope');
 assert.equal(matchingOrderPreset(scope,text.replaceAll('\n','\r\n')).id,'a');
 assert.equal(matchingOrderPreset(scope,text+' '),undefined);
 assert.equal(matchingOrderPreset(scope,'  '),undefined);
 assert.equal(matchingOrderPreset(orderPresetEntries(pool,'orderDelivery'),text).id,'b');
 assert.deepEqual(scope.map(item=>item.id),['a','d']);
});
test('moving a text preset changes only its own group and stale cross-kind pairs do nothing',()=>{
 assert.equal(changeOrderPreset(pool,'orderScope','a','b',true),undefined);
 const patch=changeOrderPreset(pool,'orderScope','a','d',true);
 assert.deepEqual(applyResourceChanges(pool,patch).map(row=>row.id),['d','b','c','a']);
});
test('both order preset toggles default on and backup round trips independent explicit choices and multiline resources',()=>{
 const fresh=configWithDefaults();
 assert.equal(orderPresetEnabled(fresh,'orderScope'),true);
 assert.equal(orderPresetEnabled(fresh,'orderDelivery'),true);
 const chosen=settingsPatch(configWithDefaults({presets:pool}),{orderScopePresets:false});
 const saved=persistUserSettings(chosen,{}, {orderScopePresets:false},true);
 assert.equal(saved.orderScopePresets,false);assert.equal(saved.orderDeliveryPresets,undefined);
 const restored=restoreUserBackup(fresh,inspectUserBackup(createUserBackup(chosen,[],'dev.59',saved)));
 assert.equal(restored.orderScopePresets,false);assert.equal(restored.orderDeliveryPresets,true);
 assert.deepEqual(restored.presets,pool);
});

