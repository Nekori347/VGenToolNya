import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createConversationLists,presentedRows} from '../src/conversation-lists.ts';
const row=(cid,pinned=0)=>({cid,pinned,name:cid,time:10,orderTime:10,unread:false,archived:false,preview:{status:'ready',kind:'text',text:cid},boundary:{id:cid,time:10}});
const setup=()=>{
 let offer,finish,fail,writes=0;
 const lists=createConversationLists({page:(_q,_o,show)=>{offer=show;return new Promise((yes,no)=>{finish=yes;fail=no})},save:()=>writes++,changed(){},records(){},unavailable(){}});
 return {lists,offer:(...args)=>offer(...args),finish:(rows)=>finish({rows,next:null}),fail:()=>fail(Error('fixture')),writes:()=>writes};
};
test('an incomplete refresh keeps the complete cached view until both partitions are ready',async()=>{
 const x=setup(),cached=[row('pin',10),row('old')];x.lists.hydrate({rows:cached,next:1,at:5});
 const list=x.lists.primary(),job=x.lists.refresh(list);await Promise.resolve();x.offer('regular',[row('new')]);
 assert.deepEqual(presentedRows(list).map(r=>r.cid),['pin','old']);assert.deepEqual(list.rows,cached);assert.equal(list.next,1);assert.equal(x.writes(),0);
 x.finish([row('pin',10),row('new')]);await job;assert.equal(x.writes(),1);assert.equal(list.partial,undefined);
});
test('late results on failed or reset first pages cannot repopulate the drawer or cache',async()=>{
 const x=setup(),list=x.lists.primary(),job=x.lists.ensure(list);await Promise.resolve();x.offer('regular',[row('provisional')]);x.fail();await job;
 x.offer('pinned',[row('late',12)]);assert.deepEqual(presentedRows(list),[]);assert.equal(list.failed,'initial');assert.equal(x.writes(),0);
 const again=x.lists.retry(list);await Promise.resolve();x.lists.reset();x.offer('regular',[row('stale')]);x.finish([row('stale')]);await again;assert.deepEqual(presentedRows(x.lists.primary()),[]);assert.equal(x.writes(),0);
});
test('a remove event on a provisional row wins over the slower final snapshot',async()=>{
 const x=setup(),list=x.lists.primary(),job=x.lists.ensure(list);await Promise.resolve();x.offer('regular',[row('deleted'),row('keep')]);
 x.lists.event(undefined,'deleted',true);assert.deepEqual(presentedRows(list).map(r=>r.cid),['keep']);
 x.finish([row('deleted'),row('keep')]);await job;assert.deepEqual(list.rows.map(r=>r.cid),['keep']);
});

test('realtime insert and removal reconcile an older cold snapshot before either partition has returned',async()=>{
 const x=setup(),list=x.lists.primary(),job=x.lists.ensure(list);await Promise.resolve();
 const added={...row('arrived'),archived:false,unread:true,latest:{id:'through-event'}};
 x.lists.event(added,added.cid);x.lists.event(undefined,'deleted-before-first-page',true);
 assert.deepEqual(presentedRows(list).map(r=>r.cid),['arrived']);
 x.offer('regular',[row('deleted-before-first-page'),row('preexisting')]);
 assert.deepEqual(presentedRows(list).map(r=>r.cid),['arrived','preexisting']);
 x.finish([row('deleted-before-first-page'),row('preexisting')]);await job;
 assert.deepEqual(list.rows.map(r=>r.cid),['arrived','preexisting']);
 assert.equal(x.writes(),1);
});
