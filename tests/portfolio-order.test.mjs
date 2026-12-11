import assert from 'node:assert/strict';
import test from 'node:test';
import {createPortfolioSession,moveByTarget,moveBySlot,insertionIndex} from '../src/portfolio-order.ts';
import {insertionSlot} from '../src/portfolio-geometry.ts';
import {findMasonryFactory} from '../src/portfolio-module.ts';

const renamedMasonry=ctx=>{
 const virtualizer=ctx.i(463044),react=ctx.i(191788);
 const component=react.forwardRef(({getDimensions,getExtraHeight,estimateSize,getItemKey,columnCount,scrollMargin,renderItem})=>{
  const grid=virtualizer.s({getDimensions,getExtraHeight,estimateSize,getItemKey,columnCount,scrollMargin});
  grid.measure();return renderItem(grid.getVirtualItems(),grid.getTotalSize());
 });
 ctx.s(['f',0,component],681024);
};
const identicalExportUnderAnotherId=(ctx)=>{
 const virtualizer=ctx.i(463044),react=ctx.i(191788);
 const component=react.forwardRef(({getDimensions,getExtraHeight,estimateSize,getItemKey,columnCount,scrollMargin,renderItem})=>{
  const grid=virtualizer.s({getDimensions,getExtraHeight,estimateSize,getItemKey,columnCount,scrollMargin});
  grid.measure();return renderItem(grid.getVirtualItems(),grid.getTotalSize());
 });
 ctx.s(['f',0,component],681031);
};
test('Masonry discovery recognizes a renumbered exact layout export without invoking it',()=>{
 const unrelated=(ctx)=>ctx.s(['f',0,()=>null],584631);
 const record=['asset-chunk',584631,unrelated,681024,renamedMasonry];
 assert.deepEqual(findMasonryFactory(record),{id:681024,index:4,factory:renamedMasonry});
 assert.equal(findMasonryFactory(['asset-chunk',123,renamedMasonry]),undefined);
 assert.equal(findMasonryFactory(['asset-chunk',681024,renamedMasonry,681031,identicalExportUnderAnotherId]),undefined);
 assert.equal(findMasonryFactory(['asset-chunk',584631,unrelated]),undefined);
});

const initial=['tall','short','small','last'];
const setup=()=>{
 let remote=[...initial], subject='fixture-account', working=[...remote],writeCount=0;
 const actions=[], calls=[];
 const control={reject:false,unreachable:false,wait:undefined};
 const native={
  store:{getState:()=>({showcaseOrdering:{body:{showcaseIDs:working,tagOrdering:['example']}},showcases:{showcases:initial.map(showcaseID=>({showcaseID}))}}),
   dispatch:action=>{actions.push(action);if(action.kind==='set')working=action.ids}},
  user:()=>subject,
  save:async(id,index)=>{writeCount++;calls.push([id,index]);if(control.wait)await control.wait;if(control.reject)return {ok:false};const from=remote.indexOf(id);remote=moveByTarget(remote,id,remote[from<index?index-1:index]);return {ok:true}},
  read:async()=>{if(control.unreachable)throw Error();return {ok:true,body:{showcaseIDs:remote}}},
  set:ids=>({kind:'set',ids}),finish:()=>({kind:'native-finish'}),
 };
 return {session:createPortfolioSession(native),native,control,actions,calls,count:()=>writeCount,swapLocal:()=>working=['short','tall','small','last'],changeUser:()=>subject='changed'};
};
test('preview is temporary; canonical IDs and single native persistence precede finish',async()=>{
 const {session,control,actions,calls,count}=setup();let unblock;
 control.wait=new Promise(resolve=>unblock=resolve);
 assert.equal(session.open(),true);assert.equal(session.start('tall'),true);session.over({target:'small',side:'after'});
 assert.deepEqual(session.get().preview,['short','small','tall','last']);assert.equal(count(),0);assert.deepEqual(actions,[]);
 const op=session.release();const duplicate=session.release();const finish=session.finish();
 assert.strictEqual(op,duplicate);assert.deepEqual(calls,[['tall',3]]);assert.deepEqual(actions,[]);
 unblock();assert.equal(await finish,true);assert.equal(session.get().status,'idle');
 assert.deepEqual(actions,[{kind:'set',ids:['short','small','tall','last']},{kind:'native-finish'}]);assert.equal(count(),1);
});
test('failed drop uses authoritative sequence; cancelling or changing authority never writes',async()=>{
 const {session,control,count,swapLocal}=setup();
 session.open();session.start('last');session.over({target:'tall',side:'before'});session.cancel();assert.equal(count(),0);
 session.start('last');session.over({target:'tall',side:'before'});control.reject=true;await session.release();assert.equal(session.get().status,'failed');assert.deepEqual(session.authority(),initial);
 session.start('last');session.over({target:'tall',side:'before'});swapLocal();await session.release();assert.equal(session.get().status,'failed');assert.equal(count(),1);
});
test('ambiguous outcome disables enhanced sorting until fresh page, retaining no preview',async()=>{
 const {session,control,actions,count}=setup();control.unreachable=true;
 session.open();session.start('last');session.over({target:'tall',side:'before'});await session.release();
 assert.equal(session.get().status,'outdated');assert.equal(session.get().preview,undefined);assert.equal(session.open(),false);assert.equal(await session.finish(),false);
 assert.equal(count(),1);assert.deepEqual(actions,[]);
});
test('move index matches native ascending and descending drop, never swaps coordinates',()=>{
 assert.equal(insertionIndex(0,3),4);assert.equal(insertionIndex(3,0),0);
 assert.deepEqual(moveByTarget(initial,'tall','last'),['short','small','last','tall']);
 assert.strictEqual(moveByTarget(initial,'unknown','short'),initial);
});


test('consecutive drags are projected immediately, native saves are strictly serialized, and Done waits',async()=>{
 const {session,control,actions,calls,count}=setup();let unblock;
 control.wait=new Promise(resolve=>unblock=resolve);
 session.open();session.start('tall');session.over({target:'small',side:'after'});const first=session.release();
 assert.equal(session.get().saving,true);
 assert.equal(session.start('last'),true);assert.equal(session.get().saving,true);
 session.over({target:'short',side:'before'});assert.deepEqual(session.get().preview,['last','short','small','tall']);
 assert.strictEqual(session.release(),first);assert.deepEqual(calls,[['tall',3]]);assert.deepEqual(actions,[]);
 const done=session.finish();assert.equal(session.start('short'),false);
 unblock();assert.equal(await done,true);
 assert.deepEqual(calls,[['tall',3],['last',0]]);assert.equal(count(),2);
 assert.deepEqual(session.authority(),['last','short','small','tall']);
 assert.deepEqual(actions.map(a=>a.kind),['set','set','native-finish']);
});
test('a failed predecessor discards pending drops and restores the server order',async()=>{
 const {session,control,actions,calls}=setup();let unblock;
 control.wait=new Promise(resolve=>unblock=resolve);control.reject=true;
 session.open();session.start('tall');session.over({target:'small',side:'after'});const first=session.release();
 session.start('last');session.over({target:'short',side:'before'});session.release();
 unblock();await first;
 assert.equal(session.get().status,'failed');assert.equal(session.get().preview,undefined);
 assert.deepEqual(session.authority(),initial);assert.deepEqual(calls,[['tall',3]]);assert.deepEqual(actions,[]);
});
test('pointer cancel drops only the unreleased gesture, not already accepted operations',async()=>{
 const {session,control,calls}=setup();let unblock;
 control.wait=new Promise(resolve=>unblock=resolve);
 session.open();session.start('last');session.over({target:'tall',side:'before'});const op=session.release();
 session.start('short');session.over({target:'last',side:'before'});session.cancel();
 assert.equal(session.get().status,'saving');assert.deepEqual(session.get().preview,['last','tall','short','small']);
 unblock();await op;
 assert.equal(session.get().status,'active');assert.deepEqual(session.authority(),['last','tall','short','small']);assert.deepEqual(calls,[['last',0]]);
});

test('one stable target supports both sides and reversing before release causes zero native calls',async()=>{
 const {session,calls}=setup();
 session.open();session.start('tall');
 assert.equal(session.over({target:'short',side:'after'}),true);
 assert.deepEqual(session.get().preview,['short','tall','small','last']);
 assert.equal(session.over({target:'short',side:'before'}),true);
 assert.deepEqual(session.get().preview,initial);
 await session.release();assert.deepEqual(calls,[]);
});
test('native changing lanes: a small reverse via the hidden source resolves to the real prior anchor',()=>{
 const card=(id,left,top,height)=>({id,left,right:left+320,top,bottom:top+height});
 const cards=[card('short',0,120,180),card('tall',330,120,450),card('small',660,120,200),card('last',0,312,450)];
 const ids=['short','tall','small','last'];
 const previous={target:'short',side:'after'};
 const input={cards,ids,source:'tall',previous,sinceChange:{x:490,y:220},scrolling:false};
 assert.equal(insertionSlot({...input,point:{x:489,y:219}}),undefined);
 assert.equal(insertionSlot({...input,point:{x:478,y:211},scrolling:true}),undefined);
 const reverse=insertionSlot({...input,point:{x:476,y:210}});
 assert.deepEqual(reverse,{target:'short',side:'before'});
 assert.deepEqual(moveBySlot(ids,'tall',reverse),initial);
 const next=insertionSlot({...input,point:{x:818,y:280}});
 assert.deepEqual(next,{target:'small',side:'after'});
});
test('tall adjacent cards use the same front/back slots and hysteresis as short cards',()=>{
 const cards=[{id:'tall',left:0,right:300,top:20,bottom:600},{id:'short',left:312,right:612,top:20,bottom:550}];
 const prev={target:'short',side:'after'};
 const base={cards,ids:['tall','short'],source:'tall',sinceChange:{x:460,y:350},previous:prev,scrolling:false};
 assert.deepEqual(insertionSlot({...base,point:{x:460,y:283}}),prev);
 assert.deepEqual(insertionSlot({...base,point:{x:445,y:209}}),{target:'short',side:'before'});
 assert.deepEqual(insertionSlot({...base,point:{x:470,y:400}}),{target:'short',side:'after'});
});
