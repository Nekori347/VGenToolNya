import assert from 'node:assert/strict';
import test from 'node:test';
import {moveGroup,nextGroupMove,createPortfolioSession} from '../src/portfolio-order.ts';

test('every selection and gap through 8 cards preserves order with minimum selected-only moves',()=>{
 let cases=0;
 for(let n=2;n<=8;n++){
  const ids=Array.from({length:n},(_,i)=>String(i));
  for(let mask=1;mask<(1<<n)-1;mask++){
   const picked=new Set(ids.filter((_,i)=>mask&(1<<i)).reverse()),rest=ids.filter(id=>!picked.has(id));
   for(let gap=0;gap<=rest.length;gap++){
    const goal=moveGroup(ids,picked,gap);
    assert.deepEqual(goal,[...rest.slice(0,gap),...ids.filter(id=>picked.has(id)),...rest.slice(gap)]);
    const min=ids.filter((id,i)=>picked.has(id)&&ids.slice(0,i).filter(x=>!picked.has(x)).length!==gap).length;
    let now=ids;const seen=new Set();
    for(let i=0;i<min;i++){
     const step=nextGroupMove(now,goal,picked);
     assert(picked.has(step.id)&&!seen.has(step.id));seen.add(step.id);
     const next=[...now];const from=next.indexOf(step.id);
     next.splice(step.index,0,step.id);next.splice(from>=step.index?from+1:from,1);
     assert.deepEqual(next,step.expected);now=next;
    }
    assert.deepEqual(now,goal);assert(!nextGroupMove(now,goal,picked));cases++;
   }
  }
 }
 assert(cases>2000);
});
function mock(fail=0){
 const source=['a','b','c','d','e','f','g','h'];
 let server=[...source],local=[...server],count=0,reads=0;
 const session=createPortfolioSession({
  user:()=> 'owner',store:{getState:()=>({showcaseOrdering:{body:{showcaseIDs:local}},showcases:{showcases:source.map(showcaseID=>({showcaseID}))}}),dispatch:action=>{if(action.ids)local=action.ids}},
  save:async(id,index)=>{if(++count===fail)return {ok:false};const from=server.indexOf(id);server.splice(from,1);server.splice(from<index?index-1:index,0,id);return {ok:true}},
  read:async()=>{reads++;return {ok:true,body:{showcaseIDs:[...server]}}},set:ids=>({ids}),finish:()=>({})
 });
 session.open();return {session,writes:()=>count,reads:()=>reads,server:()=>server};
}
test('selection order, range, drag untouched, cancel, locked group and repeated move',async()=>{
 const {session:s,writes,reads}=mock();
 s.syncSelection(['c','d','e','a']);
 assert.deepEqual([...s.get().selected],['c','d','e','a']);
 s.start('b');assert.equal(s.get().moving.size,1);s.cancel();
 s.start('e');assert(!s.over(-1));s.over(3);
 assert.deepEqual(s.get().preview,['b','f','g','a','c','d','e','h']);assert.equal(writes(),0);
 const run=s.release();assert(!s.start('a'));assert(!s.syncSelection(['h']));assert(!s.syncSelection([]));await run;
 assert.equal(reads(),writes());assert.equal(s.get().selected.size,4);
 s.start('c');s.over(0);await s.release();
 assert.deepEqual(s.authority(),['a','c','d','e','b','f','g','h']);await s.finish();assert.equal(s.get().selected.size,0);
});
for(const fail of [1,2])test('stop on failed native step '+fail+' and show confirmed order only',async()=>{
 const {session:s,writes,reads,server}=mock(fail);
 s.syncSelection(['a','c','d']);
 s.start('c');s.over(5);await s.release();
 assert.equal(s.get().status,'failed');assert.equal(s.get().partial,fail===2);
 assert.equal(writes(),fail);assert.equal(reads(),fail);assert.deepEqual(s.authority(),server());
 assert.equal(s.get().preview,undefined);assert(s.syncSelection([]));
});

test('native selection rejects unknown or duplicate IDs and does not leak into the next session',async()=>{
 const {session:s}=mock();
 for(const bad of [['a','invalid'],['a','a']]){
  assert(s.syncSelection(['a','b']));assert(s.syncSelection(bad));assert.equal(s.get().selected.size,0);
 }
 s.syncSelection(['a','b']);await s.finish();s.open();assert.equal(s.get().selected.size,0);
});
