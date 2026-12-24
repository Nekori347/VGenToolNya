import assert from 'node:assert/strict';
import test from 'node:test';
import {orderBusinessRoute,orderManagerFor,settingsRoute,settingsSections} from '../entrypoints/options/settings-routing.ts';

test('settings keeps its navigation and a separate translation workspace',()=>{
 assert.deepEqual(Object.keys(settingsSections),['general','chat','translation','notices','browse','currency','orders','ai','portfolio','clients','data','about']);
 assert.deepEqual(settingsSections.chat.tabs,['list','conversation','input','communication']);
 assert.deepEqual(settingsSections.translation.tabs,['regions','preferences','cache']);
 assert.deepEqual(settingsRoute('translation/regions/background'),{domain:'translation',tab:'regions',detail:'background',selected:''});
 assert.equal(settingsRoute('translation/regions/portfolio').detail,'');
 assert.deepEqual(settingsSections.orders.tabs,['customers','scope','delivery','review','private']);
 assert.deepEqual(settingsSections.portfolio.tabs,['browse','publish']);
 assert.deepEqual(settingsSections.data.tabs,['manage','diagnostics']);
 assert.equal(settingsRoute('chat').tab,'list');
 assert.equal(settingsRoute('chat',new Map([['chat','conversation']])).tab,'conversation');
});
test('old settings window and deep links address the original subject',()=>{
 for(const [old,domain,tab,detail,selected] of [
  ['general/currency','currency','','',''],['general/packs','general','','packs',''],
  ['data/tools/locale','general','','packs',''],['data/tools','data','diagnostics','',''],['data/transfer','data','manage','',''],
  ['chat/behavior','chat','conversation','',''],['chat/display','chat','conversation','',''],
  ['chat/translation','translation','regions','chat',''],['chat/read','chat','conversation','',''],['chat/messages','chat','conversation','',''],['work/clients','clients','','',''],
  ['work/showcase','portfolio','publish','',''],['presets/modules','portfolio','publish','',''],
  ['presets/showcase','portfolio','publish','global',''],['presets/showcase/tags/sample-id','portfolio','publish','tags','sample-id'],
  ['presets/discovery','portfolio','publish','discovery',''],['presets/copy','portfolio','publish','global',''],
  ['portfolio/publish/title/sample-id','portfolio','publish','title','sample-id'],
  ['orders/presets/orderScope','orders','scope','presets',''],['orders/presets/orderDelivery','orders','delivery','presets',''],
  ['orders/presets/orderReview','orders','review','presets',''],['orders/presets/orderPrivateNote','orders','private','presets',''],
  ['orders/presets/reviewAiTag','orders','review','points',''],['orders/presets/privateWritingPoint','orders','private','points',''],
  ['orders/presets/deliveryWritingPoint','orders','delivery','points',''],['ai/models/delivery/points','ai','models','delivery','points'],
  ['orders/private/prompt','orders','private','prompt',''],['orders/scope/prompt','orders','scope','prompt',''],
 ])assert.deepEqual(settingsRoute(old),{domain,tab,detail,selected},old);
 assert.equal(orderManagerFor('scope','points'),'scopeWritingPoint');
 assert.equal(orderManagerFor('review','points'),'reviewAiTag');
 assert.equal(orderManagerFor('delivery','presets'),'orderDelivery');
 assert.equal(orderBusinessRoute('delivery','points'),'orders/delivery/points');
});
