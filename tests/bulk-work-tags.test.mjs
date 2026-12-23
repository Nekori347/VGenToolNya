import test from 'node:test';
import assert from 'node:assert/strict';
import {bulkDiscoveryPlan,bulkSearchPlan} from '../src/bulk-work-tags.ts';
import {checkedTrustedWorkWrite} from '../src/trusted-native-work.ts';
const schema=[
 {optionID:'style',allowMultipleSelections:true,variants:[{variantID:'a'},{variantID:'b'}]},
 {optionID:'type',allowMultipleSelections:false,variants:[{variantID:'x'},{variantID:'y'}]},
];
test('validate all discovery groups before applying any, including legacy compact keys',()=>{
 assert.deepEqual(bulkDiscoveryPlan(['style_a','style_b','type_y'],schema),[['style',['a','b']],['type','y']]);
 assert.deepEqual(bulkDiscoveryPlan({type:'x'},schema),[['type','x']]);
 for(const bad of [{},{type:'z'},{type:['x']},{style:[]},{type:'y',missing:'x'},['type_x','type_y'],['style_a','missing_y'],['style_a','style_a'],{style:['a','a']},{style:'a'},{style:['a','b'],type:null}])
  assert.throws(()=>bulkDiscoveryPlan(bad,schema));
 assert.throws(()=>bulkDiscoveryPlan({style:['a']},schema.slice(1)));
});
test('preflight per-work union including promotion from an individual tag',()=>{
 assert.deepEqual(bulkSearchPlan(['fox'],[['cat'],[]],2,['fox','cat']),{added:['cat'],removed:[]});
 assert.deepEqual(bulkSearchPlan(['fox'],[['cat'],['tan']],2,[]),{added:[],removed:['fox']});
 assert.throws(()=>bulkSearchPlan(['fox'],[['cat'],['tan']],2,['fox','cat']),/limitTags/);
 assert.throws(()=>bulkSearchPlan([],[],20,['!']),/invalidTags/);
});
test('bulk command binds only exact tags/discovery on same field with unique IDs',()=>{
 const expected={account:'artist',showcaseId:'',stamp:'09a1f6cd-c21e-41ca-89d0-43311c3c1ca0',bulk:{ids:['a','b'],before:'[]'}};
 const p={scopeId:'1',fieldId:'1',kind:'tags',value:'[]',expected};
 assert.deepEqual(checkedTrustedWorkWrite(p),p);
 for(const invalid of [{kind:'title'},{kind:'global'},{fieldId:'2'},{expected:{...expected,showcaseId:'abc'}},{expected:{...expected,commissionId:'x'}},{expected:{...expected,bulk:{ids:['a','a'],before:'[]'}}}])
  assert.equal(checkedTrustedWorkWrite({...p,...invalid}),null);
});
