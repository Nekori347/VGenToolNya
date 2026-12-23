import test from 'node:test';
import assert from 'node:assert/strict';
import {createNotificationPages} from '../src/notification-pages.ts';
const settle=()=>new Promise(r=>setImmediate(r));
const item=(n,unread=true)=>({notificationID:'n'+n,created:new Date(1890000000000+n*30000).toISOString(),isUnread:unread});
function setup(){
 let s={notifications:[],activeCategory:'All',creationCutoffDate:null,requestMoreNotifications:false,noMoreNotifications:false,lastReadNotification:0,lastVisibleNotification:0,hasUnread:false},who='u',now=10000;
 const subs=new Set(),store={getState:()=>({session:{userID:who},notifications:s}),subscribe:f=>{subs.add(f);return()=>subs.delete(f)},dispatch:a=>{
  if(a.type==='NOTIFICATIONS/POPULATE')s={...s,notifications:a.notifications,hasUnread:a.notifications.some(n=>n.isUnread)};
  else{const{type,...data}=a;s={...s,...data}}subs.forEach(f=>f());return a;
 }};
 let exposed=true;const pending=[],pages=createNotificationPages(()=>exposed?store:undefined,()=>now);pages.configure(true);
 const call=async(cat='All',append=false,native=()=>{throw Error('unexpected passthrough')})=>{s={...s,activeCategory:cat,requestMoreNotifications:append};pages.invoke(native,url=>new Promise((resolve,reject)=>pending.push({url,resolve,reject})),[{notificationsState:s,dispatch:store.dispatch,shouldAppend:append}]);await settle()};
 const take=async(numbers,status=200,index=0)=>{const [r]=pending.splice(index,1);assert.ok(r);r.resolve({status,body:numbers.map(n=>item(n))});await settle()};
 const ids=()=>s.notifications.map(n=>n.notificationID);
 return{call,take,ids,pending,store,expose:value=>{exposed=value;},state:()=>s,tick:(ms=61000)=>now+=ms,account:n=>{who=n;subs.forEach(f=>f())},pages};
}
test('expired first page stays visible while refreshing, refresh merges overlapping historical suffix and real cursor',async()=>{
 const h=setup();await h.call();await h.take([10,9,8]);await h.call('All',true);await h.take([7,6]);await h.call('Shop');await h.take([22]);h.tick();
 await h.call();assert.deepEqual(h.ids(),['n10','n9','n8','n7','n6']);assert.equal(h.pending.length,1);
 await h.take([12,11,10]);assert.deepEqual(h.ids(),['n12','n11','n10','n9','n8','n7','n6']);assert.equal(h.state().creationCutoffDate,item(6).created);
});
test('nonoverlapping refreshed head exposes already-loaded older records, then bridges real cursor without skipping middle',async()=>{
 const h=setup();await h.call();await h.take([5,4]);await h.call('All',true);await h.take([3,2]);h.tick();await h.call();await h.take([11,10]);
 assert.deepEqual(h.ids(),['n11','n10','n5','n4','n3','n2']);assert.equal(h.state().creationCutoffDate,item(10).created);
 await h.call('All',true);await h.take([9,8,7,6,5]);assert.deepEqual(h.ids(),[11,10,9,8,7,6,5,4,3,2].map(n=>'n'+n));assert.equal(h.state().creationCutoffDate,item(2).created);
});
test('failed refresh keeps history and next cursor, explicit retry can succeed; never paint responses for prior account',async()=>{
 const h=setup();await h.call();await h.take([7,6]);h.tick();await h.call();await h.take([],503);assert.deepEqual(h.ids(),['n7','n6']);assert.equal(h.state().creationCutoffDate,item(6).created);
 await h.call();h.account('b');await h.call();await h.take([100]);assert.deepEqual(h.ids(),[]);await h.take([2]);assert.deepEqual(h.ids(),['n2']);
});

test('delayed auth: genuine native prefetch is not reclassified or erased before confirmed response or on error',async()=>{
 const h=setup();h.account('');let original=0;
 await h.call('All',false,input=>{original++;input.dispatch({type:'NOTIFICATIONS/POPULATE',notifications:[item(22),item(21)]})});
 assert.equal(original,1);h.account('a');await h.call();assert.deepEqual(h.ids(),['n22','n21']);await h.take([],503);assert.deepEqual(h.ids(),['n22','n21']);
 h.account('b');await h.call();assert.deepEqual(h.ids(),[]);await h.take([11]);assert.deepEqual(h.ids(),['n11']);
});
test('native early append keeps its own paginated rows; no cache recreated from an ambiguous DOM',async()=>{
 const h=setup();h.store.dispatch({type:'NOTIFICATIONS/POPULATE',notifications:[item(22)]});let native=0;
 await h.call('All',true,()=>{native++});assert.equal(native,1);assert.deepEqual(h.ids(),['n22']);assert.equal(h.pending.length,0);
});
test('fresh empty accepts next real head while known nonempty cache repairs a native CLEAR with unchanged cursor',async()=>{
 const h=setup();await h.call();await h.take([]);await h.call();assert.equal(h.pending.length,1);await h.take([12,11]);
 const cursor=h.state().creationCutoffDate;h.store.dispatch({type:'NOTIFICATIONS/POPULATE',notifications:[]});await h.call();assert.equal(h.pending.length,0);assert.deepEqual(h.ids(),['n12','n11']);assert.equal(h.state().creationCutoffDate,cursor);
});
test('external short head arriving while history page is pending retains older rows, cursor and new notification',async()=>{
 const h=setup();await h.call();await h.take([10,9,8]);await h.call('All',true);await h.take([7,6]);await h.call('All',true);
 h.store.dispatch({type:'NOTIFICATIONS/POPULATE',notifications:[item(11),item(10)]});
 await settle();assert.deepEqual(h.ids(),[11,10,9,8,7,6].map(n=>'n'+n));
 await h.take([5,4]);assert.deepEqual(h.ids(),[11,10,9,8,7,6,5,4].map(n=>'n'+n));assert.equal(h.state().creationCutoffDate,item(4).created);
});

test('empty revalidation does not throw away previously loaded history or close its frontier',async()=>{
 const h=setup();await h.call();await h.take([7,6]);h.tick();await h.call();await h.take([]);
 assert.deepEqual(h.ids(),['n7','n6']);assert.equal(h.state().creationCutoffDate,item(6).created);assert.equal(h.state().noMoreNotifications,false);
});
test('automatic read-only fill keeps the native badge and uses an empty page to verify the terminal frontier',async()=>{
 const h=setup();await h.call();await h.take([7,6]);
 h.store.dispatch({type:'NOTIFICATIONS/HAS-UNREAD',hasUnread:false});
 const frontier=item(6).created;
 assert.equal(h.pages.fill(h.store,frontier),true);assert.equal(h.pages.fill(h.store,frontier),false);
 await settle();await h.take([5,4]);assert.equal(h.state().hasUnread,false);
 assert.equal(h.pages.fill(h.store,frontier),false);assert.equal(h.pages.fill(h.store,item(4).created),true);
 await settle();await h.take([]);assert.equal(h.state().noMoreNotifications,true);
 assert.equal(h.pages.fill(h.store,item(4).created),false);
});
test('a slower revalidation response does not overtake a newer disjoint native head',async()=>{
 const h=setup();await h.call();await h.take([7,6]);h.tick();await h.call();
 h.store.dispatch({type:'NOTIFICATIONS/POPULATE',notifications:[item(20),item(19)]});await settle();
 await h.take([8,7,6]);assert.deepEqual(h.ids(),['n20','n19','n8','n7','n6']);assert.equal(h.state().creationCutoffDate,item(19).created);
});

test('unbound native prefetch is not adopted without provenance but does receive one verified head on first reveal',async()=>{
 const h=setup();h.expose(false);let native;
 await h.call('All',false,input=>{native=input.dispatch});
 const head=[item(11),item(10)];native({type:'NOTIFICATIONS/POPULATE',notifications:head});
 native({type:'NOTIFICATIONS/UPDATE-CUT-OFF-DATE',creationCutoffDate:item(10).created});
 h.expose(true);h.pages.opened(h.store);await settle();
 assert.deepEqual(h.ids(),['n11','n10']);assert.equal(h.pending.length,1);
 await h.take([11,10]);assert.equal(h.pages.fill(h.store,item(10).created),true);
 await settle();await h.take([9,8]);assert.deepEqual(h.ids(),['n11','n10','n9','n8']);
});
test('filled to empty Shop then back restores the correct history even when a legacy empty read arrives late',async()=>{
 const h=setup();await h.call();await h.take([11,10,9]);await h.call('Commissions');await h.take([31,30]);
 await h.call('Shop');await h.take([]);assert.deepEqual(h.ids(),[]);
 await h.call('Commissions');assert.deepEqual(h.ids(),['n31','n30']);assert.equal(h.pending.length,0);
 h.expose(false);let stale;await h.call('Shop',false,input=>{stale=input.dispatch});
 h.expose(true);await h.call('All');assert.deepEqual(h.ids(),['n11','n10','n9']);
 stale({type:'NOTIFICATIONS/POPULATE',notifications:[]});
 stale({type:'NOTIFICATIONS/NO-MORE-NOTIFICATIONS',noMoreNotifications:true});
 assert.deepEqual(h.ids(),['n11','n10','n9']);assert.equal(h.state().noMoreNotifications,false);
 assert.equal(h.state().creationCutoffDate,item(9).created);
});

test('opening does not wait forever on a native head without a completion signal',async()=>{
 const h=setup();h.pages.configure(false);let legacy;
 await h.call('All',false,input=>{legacy=input.dispatch});
 h.pages.configure(true);h.pages.opened(h.store);await settle();
 assert.equal(h.pending.length,1);
 await h.take([8,7]);legacy({type:'NOTIFICATIONS/POPULATE',notifications:[]});
 legacy({type:'NOTIFICATIONS/NO-MORE-NOTIFICATIONS',noMoreNotifications:true});await settle();
 assert.deepEqual(h.ids(),['n8','n7']);assert.equal(h.state().noMoreNotifications,false);
});

test('same-category native clear during close and navigation restores both entries and cursor at first reopen',async()=>{
 const h=setup();await h.call();await h.take([10,9,8]);await h.call('All',true);await h.take([7,6]);
 h.pages.closed(h.store);
 h.store.dispatch({type:'NOTIFICATIONS/POPULATE',notifications:[item(10)]});
 h.store.dispatch({type:'NOTIFICATIONS/UPDATE-CUT-OFF-DATE',creationCutoffDate:item(10).created});
 h.pages.opened(h.store);await settle();
 assert.deepEqual(h.ids(),[10,9,8,7,6].map(n=>'n'+n));assert.equal(h.state().creationCutoffDate,item(6).created);
});
test('failed fill is eligible at the same cursor without closing; the retry waits and no error implies end',async()=>{
 const h=setup();await h.call();await h.take([10,9,8]);const cursor=item(8).created;
 assert.equal(h.pages.fill(h.store,cursor),true);await settle();await h.take([],503);
 assert.equal(h.pages.fill(h.store,cursor),false);assert.equal(h.state().noMoreNotifications,false);
 assert.deepEqual(h.ids(),['n10','n9','n8']);h.tick(1000);
 assert.equal(h.pages.fill(h.store,cursor),true);await settle();await h.take([7,6]);
 assert.deepEqual(h.ids(),['n10','n9','n8','n7','n6']);
 assert.equal(h.state().creationCutoffDate,item(6).created);
});
test('late empty category completes offscreen and can then be selected without touching loaded All history',async()=>{
 const h=setup();await h.call();await h.take([10,9]);await h.call('All',true);await h.take([8]);
 await h.call('Shop');await h.call('Commissions');await h.take([21],200,1);
 await h.call('All');await h.take([]);assert.deepEqual(h.ids(),['n10','n9','n8']);await h.call('Shop');
 assert.deepEqual(h.ids(),[]);assert.equal(h.state().noMoreNotifications,true);
 await h.call('Commissions');assert.deepEqual(h.ids(),['n21']);
});

test('explicitly marked notifications keep cached history in other categories and native stale responses cannot revive unread',async()=>{
 const h=setup();await h.call();await h.take([10,9,8]);await h.call('All',true);await h.take([7,6]);
 await h.call('Commissions');await h.take([10,8]);await h.call('Commissions',true);
 h.pages.invalidateAfterMarkAll(h.store.dispatch);await h.call('All');
 await h.take([5,4]);assert.deepEqual(h.ids(),['n10','n9','n8','n7','n6']);
 assert.ok(h.state().notifications.every(n=>!n.isUnread));
});
test('authoritative overlapping head can remove an invalid row only within its observed range',async()=>{
 const h=setup();await h.call();await h.take([10,9,8]);await h.call('All',true);await h.take([7,6]);
 h.tick();await h.call();await h.take([12,10,8]);
 assert.deepEqual(h.ids(),['n12','n10','n8','n7','n6']);
 assert.equal(h.state().creationCutoffDate,item(6).created);
});
