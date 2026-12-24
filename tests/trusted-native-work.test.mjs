import test from 'node:test';
import assert from 'node:assert/strict';
import {checkedTrustedWorkWrite} from '../src/trusted-native-work.ts';

const expected={account:'fixture-user',showcaseId:'showcase-fixture',stamp:'09a1f6cd-c21e-41ca-89d0-43311c3c1ca0'};
const title={scopeId:'1',fieldId:'2',kind:'title',value:'Draft',expected};

test('accepts only fixed native draft kinds and ordinary bound field tokens',()=>{
 assert.deepEqual(checkedTrustedWorkWrite(title),title);
 assert.equal(checkedTrustedWorkWrite({...title,expected:{...expected,showcaseId:null}})?.expected.showcaseId,'');
 assert.equal(checkedTrustedWorkWrite({...title,expected:{...expected,showcaseId:''}})?.expected.showcaseId,'');
 assert.equal(checkedTrustedWorkWrite({...title,expected:{...expected,showcaseId:undefined}}),null);
 assert.equal(checkedTrustedWorkWrite({...title,expected:{...expected,commissionId:'commission-1'}})?.expected.commissionId,'commission-1');
 assert.equal(checkedTrustedWorkWrite({...title,expected:{...expected,commissionId:'commission/1'}}),null);
 for(const p of [{kind:'publish'},{fieldId:'1'},{scopeId:'2'},{value:'x'.repeat(251)},{expected:{...expected,stamp:'stale'}},{expected:{...expected,account:''}}]){
  assert.equal(checkedTrustedWorkWrite({...title,...p}),null);
 }
 assert.equal(checkedTrustedWorkWrite({...title,kind:'global',fieldId:'1'})?.kind,'global');
});

test('rejects unbounded native draft data before page execution',()=>{
 for(const [kind,fieldId,limit] of [['description','2',100000],['tags','2',100000],['discovery','2',100000],['global','1',320000]]){
  assert.equal(checkedTrustedWorkWrite({...title,kind,fieldId,value:'x'.repeat(limit+1)}),null);
 }
});


test('accepts field-scoped relative tag intent without broad editor locks',()=>{
 const tags={...title,kind:'tags',value:'["one","new"]',tagBefore:'["one"]'};
 assert.deepEqual(checkedTrustedWorkWrite(tags),tags);
 for(const tagBefore of ['null','[3]','not json',Array(100002).join(' ')])assert.equal(checkedTrustedWorkWrite({...tags,tagBefore}),null);
 assert.equal(checkedTrustedWorkWrite({...title,tagBefore:'[]'}),null);
});
