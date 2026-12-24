import test from 'node:test';
import assert from 'node:assert/strict';
import {reorderQuickPhrase} from '../src/quick-phrase-order.ts';
import {applyResourceChanges} from '../src/resource-changes.ts';
const item=(id,kind='chat',note='')=>({id,kind,name:id,text:id,note});
const seed=[item('title','title'),item('a'),item('description','description'),item('b'),item('c')];
test('quick phrase reorder changes only the order within the existing chat slots',()=>{
 const delta=reorderQuickPhrase(seed,'c','a',false);
 assert.deepEqual(delta,{items:[],order:['c','a','b'],orderBefore:['a','b','c']});
 assert.deepEqual(applyResourceChanges(seed,delta).map(p=>p.id),['title','c','description','a','b']);
 assert.deepEqual(reorderQuickPhrase(seed,'a','c',true),{items:[],order:['b','c','a'],orderBefore:['a','b','c']});
 assert.equal(reorderQuickPhrase(seed,'a','b',false),undefined);
 assert.equal(reorderQuickPhrase(seed,'a','description',false),undefined);
 assert.equal(reorderQuickPhrase(seed,'does-not-exist','a',false),undefined);
});
test('order patch preserves parallel edits, deletions, and additions to shared presets',()=>{
 const delta=reorderQuickPhrase(seed,'c','a',false);
 const latest=[item('title','title'),item('a','chat','a new note'),item('description','description'),item('new'),item('c')];
 assert.deepEqual(applyResourceChanges(latest,delta),[item('title','title'),item('c'),item('description','description'),item('new'),item('a','chat','a new note')]);
});

test('a conflicting reorder rejects, same intent is idempotent, other-kind reorder survives',()=>{
 const p=reorderQuickPhrase(seed,'c','a',false);
 const different=[seed[0],seed[3],seed[2],seed[1],seed[4]];
 assert.throws(()=>applyResourceChanges(different,p),/同组顺序/);
 const done=applyResourceChanges(seed,p); assert.deepEqual(applyResourceChanges(done,p),done);
 const other=[seed[2],seed[1],seed[0],seed[3],seed[4]];
 assert.deepEqual(applyResourceChanges(other,p).map(x=>x.id),['description','c','title','a','b']);
});
