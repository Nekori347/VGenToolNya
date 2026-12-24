import {committedHost} from './committed-host-fixture.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {semanticState} from '../src/locale/semantic-state';
const active={heading:'Are you sure you want to update an active discount?',subHeading:'This will update all Services & Products that are currently using this discount.',confirmButtonLabel:'Save'};
const removed={heading:'Delete discount?',subHeading:'Deleting this discount will remove it from all Services & Products that are currently using it.',confirmButtonLabel:'Yes, delete'};
const host=p=>committedHost({},p);
test('native confirm components dispatch active update and deletion by matching owner props',()=>{
 for(const [p,button,ids] of [[active,'Save',['discount.confirmActive.title','discount.confirmActive.body','actions.save']],[removed,'Yes, delete',['discount.delete.title','discount.delete.description','discount.delete.confirm']]]){
  assert.deepEqual(['title','description','action'].map((kind,i)=>semanticState(host(p),'discount-delete-'+kind,[p.heading,p.subHeading,button][i])?.messageId),ids);
  assert.equal(semanticState(host(p),'discount-delete-action','Cancel')?.messageId,'actions.cancel');
 }
});
test('text lookalikes, missing owner or different native action do not consume discount captions',()=>{
 for(const p of [{},{...active,subHeading:'Other work'},{...active,confirmButtonLabel:'Other'}]){
  assert.equal(semanticState(host(p),'discount-delete-title',active.heading),null);
  assert.equal(semanticState(host(p),'discount-delete-action','Save'),null);
 }
 assert.equal(semanticState(host(removed),'discount-delete-action','Save'),null);
 assert.equal(semanticState(host(active),'discount-delete-action','Yes, delete'),null);
});