import 'fake-indexeddb/auto';
import test from 'node:test';
import assert from 'node:assert/strict';
import {ChatStorage} from '../src/chat-storage.ts';
import {createConversationLists} from '../src/conversation-lists.ts';
const row=(cid,name)=>({cid,name,time:2,unread:false,archived:false,handle:'',avatar:'',boundary:{id:'x',time:2},preview:{kind:'text',status:'ready',text:name},pinned:0});
test('targeted native commit wins over a newer screen snapshot; old requests cannot overwrite unrelated rows or resurrect archive',async()=>{
 const store=new ChatStorage(),a=row('mail:a','old'),b=row('mail:b','fresh unrelated'),account='one';
 const local=createConversationLists({page:async()=>null,changed(){},save(){throw Error('membership cannot replace whole head')},unavailable(){},records(){}});
 local.hydrate({at:1000,next:null,rows:[a]});await store.saveDrawer(account,{at:2000,next:2,rows:[{...a,name:'new'},b]});
 const old=await store.drawerCheckpoint(account);
 await store.confirmedMembership(account,a.cid,3000,false);local.membership(a,{pinned:3000,archived:false});
 assert.equal(local.primary().rows[0].pinned,3000);
 let saved=(await store.drawer(account)).snapshot;assert.deepEqual(saved.rows.map(r=>[r.name,r.pinned]),[['new',3000],['fresh unrelated',0]]);assert.equal(saved.at,2000);assert.equal(saved.next,1);
 assert.equal(await store.saveDrawer(account,{generation:old,at:9000,next:1,rows:[a]}),false);
 const afterPin=await store.drawerCheckpoint(account);await store.confirmedMembership(account,a.cid,0,true);
 assert.equal(await store.saveDrawer(account,{generation:afterPin,at:10000,next:2,rows:[a,b]}),false);
 saved=(await store.drawer(account)).snapshot;assert.deepEqual(saved.rows.map(r=>r.cid),[b.cid]);assert(saved.stale);
 const fresh=await store.drawerCheckpoint(account);assert.equal(await store.saveDrawer(account,{generation:fresh,at:12000,next:null,rows:[b]}),true);
 assert(!((await store.drawer(account)).snapshot.stale));
 assert.equal(await store.drawerCheckpoint('other'),'');assert.equal((await store.drawer('other')).snapshot,undefined);
});
test('offscreen confirmed event fences an absent head; update cannot fabricate unknown rows',async()=>{
 const s=new ChatStorage();await s.confirmedMembership('new','mail:none',20,false);
 assert.equal(await s.saveDrawer('new',{at:100,next:null,rows:[row('mail:none','stale')]}),false);
 const head=(await s.drawer('new')).snapshot;assert.deepEqual(head.rows,[]);assert(head.stale);assert.equal(head.at,0);
});
test('a changed default filter never hydrates a different or unidentified filtered head',()=>{
 const lists=createConversationLists({page:async()=>null,changed(){},save(){},unavailable(){},records(){}});
 lists.reset('archived');const head={at:200,next:null,rows:[row('x','other filter')]};
 lists.hydrate(head);lists.hydrate({...head,filter:'all'});assert.equal(lists.primary().at,0);
 lists.hydrate({...head,filter:'archived'});assert.equal(lists.primary().at,200);
});
