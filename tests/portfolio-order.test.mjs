import assert from 'node:assert/strict';
import test from 'node:test';
import {createPortfolioSession,moveByTarget,insertionIndex} from '../src/portfolio-order.ts';
import {insertionSlot} from '../src/portfolio-geometry.ts';
import {chunkModuleGroups,findMasonryFactory,replaceMasonryFactory} from '../src/portfolio-module.ts';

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
 assert.equal(session.open(),true);assert.equal(session.start('tall'),true);session.over(2);
 assert.deepEqual(session.get().preview,['short','small','tall','last']);assert.equal(count(),0);assert.deepEqual(actions,[]);
 const op=session.release();const duplicate=session.release();const finish=session.finish();
 assert.strictEqual(op,duplicate);assert.deepEqual(calls,[['tall',3]]);assert.deepEqual(actions,[]);
 unblock();assert.equal(await finish,true);assert.equal(session.get().status,'idle');
 assert.deepEqual(actions,[{kind:'set',ids:['short','small','tall','last']},{kind:'native-finish'}]);assert.equal(count(),1);
});
test('failed drop uses authoritative sequence; cancelling or changing authority never writes',async()=>{
 const {session,control,count,swapLocal}=setup();
 session.open();session.start('last');session.over(0);session.cancel();assert.equal(count(),0);
 session.start('last');session.over(0);control.reject=true;await session.release();assert.equal(session.get().status,'failed');assert.deepEqual(session.authority(),initial);
 session.start('last');session.over(0);swapLocal();await session.release();assert.equal(session.get().status,'failed');assert.equal(count(),1);
});
test('ambiguous outcome disables enhanced sorting until fresh page, retaining no preview',async()=>{
 const {session,control,actions,count}=setup();control.unreachable=true;
 session.open();session.start('last');session.over(0);await session.release();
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
 session.open();session.start('tall');session.over(2);const first=session.release();
 assert.equal(session.get().saving,true);
 assert.equal(session.start('last'),true);assert.equal(session.get().saving,true);
 session.over(0);assert.deepEqual(session.get().preview,['last','short','small','tall']);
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
 session.open();session.start('tall');session.over(2);const first=session.release();
 session.start('last');session.over(0);session.release();
 unblock();await first;
 assert.equal(session.get().status,'failed');assert.equal(session.get().preview,undefined);
 assert.deepEqual(session.authority(),initial);assert.deepEqual(calls,[['tall',3]]);assert.deepEqual(actions,[]);
});
test('pointer cancel drops only the unreleased gesture, not already accepted operations',async()=>{
 const {session,control,calls}=setup();let unblock;
 control.wait=new Promise(resolve=>unblock=resolve);
 session.open();session.start('last');session.over(0);const op=session.release();
 session.start('short');session.over(0);session.cancel();
 assert.equal(session.get().status,'saving');assert.deepEqual(session.get().preview,['last','tall','short','small']);
 unblock();await op;
 assert.equal(session.get().status,'active');assert.deepEqual(session.authority(),['last','tall','short','small']);assert.deepEqual(calls,[['last',0]]);
});

test('one stable target supports both sides and reversing before release causes zero native calls',async()=>{
 const {session,calls}=setup();
 session.open();session.start('tall');
 assert.equal(session.over(1),true);
 assert.deepEqual(session.get().preview,['short','tall','small','last']);
 assert.equal(session.over(0),true);
 assert.deepEqual(session.get().preview,initial);
 await session.release();assert.deepEqual(calls,[]);
});
test('the same slot always has one anchor across two neighbouring edges and lanes',()=>{
 const cards=[{id:'a',left:5,right:205,top:12,bottom:400},{id:'b',left:217,right:417,top:120,bottom:301},{id:'c',left:5,right:205,top:412,bottom:522}];
 const positions=new Map(['a','b','c'].map((id,i)=>[id,i]));
 const at=(x,y,previous)=>insertionSlot({positions,cards,point:{x,y},previous});
 assert.deepEqual(at(204,138),at(219,270));assert.equal(at(204,138).gap,1);
 assert.deepEqual(at(414,210),at(8,430));assert.equal(at(414,210).gap,2);
 assert.equal(at(5,15).gap,0);assert.equal(at(205,520).gap,3);assert.equal(at(400,500),undefined);
 assert.equal(at(317,211,1).gap,1);assert.equal(at(317,209,2).gap,2);
 assert.equal(insertionSlot({positions,cards:[...cards,{...cards[0],id:'old'}],point:{x:5,y:15}}),undefined);
});
test('single drag replaces previous native choice only for the transaction, cancel restores it',async()=>{
 const {session:s,count}=setup();s.open();s.syncSelection(['last','short']);s.start('tall');
 assert.deepEqual([...s.get().selected],['tall']);s.cancel();assert.deepEqual([...s.get().selected],['last','short']);
 s.start('tall');s.over(0);await s.release();assert.equal(count(),0);
 s.start('tall');s.over(2);await s.release();assert.deepEqual([...s.get().selected],['tall']);assert.equal(count(),1);
});
test('packed Turbopack groups preserve shape and wrap only the exact Masonry export',()=>{
 const unchanged=()=>42, packed=[800927,unchanged,681024,renamedMasonry], meta={separate:true};
 const record=['asset',packed,98908,unchanged,meta];
 const found=findMasonryFactory(record);assert.deepEqual(found,{id:681024,index:3,factory:renamedMasonry,groupIndex:1});
 const replaced=replaceMasonryFactory(record,found,unchanged);
 assert.notEqual(replaced,record);assert.notEqual(replaced[1],packed);
 assert.deepEqual(replaced,['asset',[800927,unchanged,681024,unchanged],98908,unchanged,meta]);
 assert.strictEqual(packed[3],renamedMasonry);
 assert.equal(chunkModuleGroups(record).length,2);
 assert.equal(findMasonryFactory(['asset',packed,[681031,identicalExportUnderAnotherId]]),undefined);
 assert.equal(findMasonryFactory(['asset',{record:packed}]),undefined);
});

test('lost acknowledgement never repeats a confirmed native reorder',async()=>{
 const {session:s,native,calls,actions}=setup(),persist=native.save;
 native.save=async(...args)=>{await persist(...args);throw Error('reply lost')};
 s.open();s.start('last');s.over(0);await s.release();
 assert.equal(s.get().status,'active');assert.deepEqual(calls,[['last',0]]);assert.equal(await s.finish(),true);
 assert.deepEqual(actions.map(x=>x.kind),['set','native-finish']);
});
test('done does not swallow rejection; explicit retry rereads before one new write',async()=>{
 const {session:s,native,control,calls,actions}=setup();control.reject=true;
 s.open();s.start('last');s.over(0);await s.release();assert.equal(await s.finish(),false);
 assert.equal(s.get().recoverable,true);assert.equal(s.start('small'),false);assert.deepEqual(actions,[]);
 control.reject=false;assert.equal(await s.retry(),true);assert.equal(calls.length,2);assert.equal(await s.finish(),true);
});
test('when readback recovers, match after ambiguous write is confirmed without replay',async()=>{
 const {session:s,control,calls,actions}=setup();control.unreachable=true;
 s.open();s.start('last');s.over(0);await s.release();assert.equal(s.get().recoverable,true);
 assert.equal(await s.retry(),false);assert.equal(calls.length,1);control.unreachable=false;
 assert.equal(await s.retry(),true);assert.equal(calls.length,1);assert.equal(await s.finish(),true);
});
test('unmount while saving cancels finish and ignores late work; abandoning a failure does not dispatch finish',async()=>{
 const {session:s,control,actions}=setup();let release;control.wait=new Promise(r=>release=r);
 s.open();s.start('last');s.over(0);const save=s.release(),finish=s.finish();s.detach();release();
 await save;assert.equal(await finish,false);assert.deepEqual(actions,[]);
 const m=setup();m.control.reject=true;m.session.open();m.session.start('last');m.session.over(0);await m.session.release();
 assert(m.session.abandon());assert.deepEqual(m.actions,[]);assert.equal(m.session.get().status,'idle');
});
