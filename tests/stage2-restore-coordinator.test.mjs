import assert from 'node:assert/strict';
import test from 'node:test';
import {createRestoreCoordinator,journalKey} from '../src/user-restore-coordinator.ts';
const clone=structuredClone,A={account:'synthetic',cid:'A',conversation:'A',boundary:{time:1,id:'1'}},B={...A,cid:'B'};
function fixture(){
 const local={userSettings:{theme:'light'}};let hidden=[A],pause,signal,trace=[];
 const hooks={before:()=>{},after:()=>{}};
 const stage=async(name,op)=>{trace.push(name+':before');await hooks.before(name);const result=op();trace.push(name+':after');await hooks.after(name);return result};
 const io={get:async keys=>clone(Object.fromEntries(keys.filter(k=>k in local).map(k=>[k,local[k]]))),set:patch=>stage(patch[journalKey]?.phase??'write-local',()=>Object.assign(local,clone(patch))),remove:keys=>stage(keys.includes(journalKey)?'cleanup':'remove-local',()=>keys.forEach(k=>delete local[k])),hidden:async()=>clone(hidden),replace:rows=>stage('write-hidden',()=>{hidden=clone(rows)})};
 const coord=()=>createRestoreCoordinator(io,['userSettings','syntheticAi']);
 return {coord,local,hidden:()=>hidden,trace,hooks,io};
}
const desired={userSettings:{theme:'dark'},syntheticAi:{mode:'test'}};
for(const phase of ['prepared','write-hidden','hidden','write-local','local','done','cleanup'])for(const timing of ['before','after']){
 test('process termination '+timing+' '+phase+': completed state only',async()=>{
 const f=fixture(),w=f.coord();let hit,resolve;const waiting=new Promise(r=>resolve=r);
 f.hooks[timing]=async point=>{if(!hit&&point===phase){hit=true;resolve();await new Promise(()=>{})}};
 void w.exclusive(()=>w.restore(desired,[B]));await waiting; f.hooks[timing]=()=>{};
 const restarted=f.coord();await restarted.shared(async()=>{});
 const old=f.local.userSettings.theme==='light'&&f.hidden()[0].cid==='A'&&!f.local.syntheticAi;
 const target=f.local.userSettings.theme==='dark'&&f.hidden()[0].cid==='B'&&f.local.syntheticAi?.mode==='test';
 assert.ok(old||target);assert.equal(f.local[journalKey],undefined);
 });}
test('ordinary exception compensates and capacity refusal has zero business writes',async()=>{
 for(const failed of ['prepared','write-hidden','write-local']){
  const f=fixture(),w=f.coord();let hit=false;f.hooks.before=point=>{if(!hit&&point===failed){hit=true;throw Error('injected '+point)}};
  await assert.rejects(w.exclusive(()=>w.restore(desired,[B])));
  assert.equal(f.local.userSettings.theme,'light');assert.equal(f.hidden()[0].cid,'A');assert.equal(f.local.syntheticAi,undefined);assert.equal(f.local[journalKey],undefined);
 }
});
test('compensation interrupted and recovery interrupted both complete; no read of a mixed state',async()=>{
 const f=fixture(),w=f.coord();let hit,resolve;let gate=new Promise(r=>resolve=r);
 f.hooks.before=name=>{if(name==='write-local'&&!hit){hit=true;throw Error('ordinary failure')}};
 f.hooks.after=async name=>{if(name==='rollback'){resolve();await new Promise(()=>{})}};
 void w.exclusive(()=>w.restore(desired,[B]));await gate;
 f.hooks.before=()=>{};gate=new Promise(r=>resolve=r);f.hooks.after=async name=>{if(name==='write-hidden'){resolve();await new Promise(()=>{})}};
 void f.coord().shared(async()=>{});await gate;f.hooks.after=()=>{};
 await f.coord().shared(async()=>{});assert.equal(f.local.userSettings.theme,'light');assert.equal(f.hidden()[0].cid,'A');assert.ok(!(journalKey in f.local));
});
test('external third state or broken recovery copy blocks without overwriting',async()=>{
 for(const scenario of ['third','corrupt']){
 const f=fixture(),w=f.coord();let resolve;const gate=new Promise(r=>resolve=r);
 f.hooks.after=async name=>{if(name==='prepared'){resolve();await new Promise(()=>{})}};
 void w.exclusive(()=>w.restore(desired,[B]));await gate;f.hooks.after=()=>{};
 if(scenario==='third')f.local.userSettings.theme='auto';else f.local[journalKey].body.after.userSettings.theme='auto';
 await assert.rejects(f.coord().shared(async()=>{}),/暂停/);assert.ok(f.local[journalKey]);assert.equal(f.hidden()[0].cid,'A');
 }});
test('a second related writer and reader wait behind restore but unrelated fields are preserved',async()=>{
 const f=fixture(),w=f.coord();let resolve,block;const entered=new Promise(r=>resolve=r),hold=new Promise(r=>block=r);
 f.hooks.after=async name=>{if(name==='write-hidden'){resolve();await hold}};
 const op=w.exclusive(()=>w.restore(desired,[B]));await entered;
 let ran=false;const other=w.shared(async()=>{ran=true;assert.equal(f.local.userSettings.theme,'dark');assert.equal(f.hidden()[0].cid,'B');f.local.unrelated='safe'});
 await Promise.resolve();assert.equal(ran,false);block();await Promise.all([op,other]);assert.equal(f.local.unrelated,'safe');
});

test('quota preflight rejects predicted peak, before durable intent, IDB or business writes',async()=>{
 let writes=0;const old={userSettings:{theme:'light'}},huge={userSettings:{theme:'dark',label:'x'.repeat(500)}};
 const c=createRestoreCoordinator({capacity:async()=>({used:800,max:1000}),get:async keys=>Object.fromEntries(keys.filter(k=>k in old).map(k=>[k,old[k]])),set:async()=>{writes++},remove:async()=>{writes++},hidden:async()=>[A],replace:async()=>{writes++}},['userSettings']);
 await assert.rejects(c.exclusive(()=>c.restore(huge,[B])),/空间/);assert.equal(writes,0);
});
