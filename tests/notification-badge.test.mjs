import test from 'node:test';
import assert from 'node:assert/strict';
import {shouldSuppressNotificationBadge as hides} from '../src/notification-badge.ts';
const like={activityCode:76,isUnread:true},follow={activityCode:107,isUnread:true},commission={activityCode:29,isUnread:true};
const opts={enabled:true,likes:true,follows:true};
const snapshot=(notifications,extra={})=>({notifications,activeCategory:'All',hasUnread:true,noMoreNotifications:true,...extra});
test('keeps the native dot unless it is attributable only to individually enabled folded types',()=>{
 assert.equal(hides(snapshot([like,follow]),opts),true);
 assert.equal(hides(snapshot([like,{...commission,isUnread:false}]),opts),true);
 assert.equal(hides(snapshot([like,commission]),opts),false);
 assert.equal(hides(snapshot([like,follow]),{...opts,follows:false}),false);
 assert.equal(hides(snapshot([follow]),{...opts,likes:false}),true);
 assert.equal(hides(snapshot([like]),{...opts,enabled:false}),false);
});
test('retains original native dot for loading, filtered, unknown, inconsistent or stale evidence',()=>{
 for(const s of [undefined,snapshot([like],{noMoreNotifications:false}),snapshot([like],{noMoreNotifications:undefined}),snapshot([{...like,batchedNotifications:[{}]}]),snapshot([{...like,batchedNotifications:[{...like,batchedNotifications:[commission]}]}]),snapshot([]),snapshot([like],{activeCategory:'Commissions'}),snapshot([like],{requestMoreNotifications:true}),snapshot([like],{hasUnread:false}),snapshot([like,{activityCode:76}]),snapshot([{...like,batchedNotifications:[commission]}])])
  assert.equal(hides(s,opts),false);
});
