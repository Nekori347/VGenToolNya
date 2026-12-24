import {test} from 'node:test';
import assert from 'node:assert/strict';
import {adapters} from '../src/locale/adapters.ts';
import {semanticState} from '../src/locale/semantic-state.ts';
import {renderMessage} from '../src/locale/resources.ts';
import {chinesePack,englishPack} from '../src/locale/packs.ts';

test('verified following preferences preserve the display name and selected language',()=>{
 const name='NikoToto · アーティスト {name}';
 const original='Notify me every time '+name+'...';
 const result=semanticState({},'profile-follow-preferences-heading',original);
 assert.deepEqual(result.values,{name});
 assert.equal(renderMessage(englishPack,result.messageId,result.values),original);
 assert.equal(renderMessage(chinesePack,result.messageId,result.values),'当 '+name+' 有以下动态时通知我');
 assert.equal(semanticState({},'profile-follow-preferences-heading','Notify about this work'),null);
 const legacy=adapters.find(a=>a.id==='profile-follow-preferences');
 const modern=adapters.find(a=>a.id==='profile-follower-preferences');
 assert.match(legacy.roots,/FollowPreferencesModal__Container/);
 assert.match(modern.roots,/FollowerPreferences__InnerContainer/);
 for(const adapter of [legacy,modern])for(const slot of adapter.slots.filter(s=>s.messageId)){
  assert.equal(renderMessage(englishPack,slot.messageId),slot.expected);
  assert.ok(renderMessage(chinesePack,slot.messageId));
 }
});
test('duplicate-like message is exact, error-only, and other snackbar content is not adopted',()=>{
 const {roots,slots}=adapters.find(a=>a.id==='native-error-snackbar');
 assert.match(roots,/notistack-MuiContent-error/);
 assert.ok(slots.some(s=>s.state==='native-service-error'));
 const slot=slots.find(s=>s.state==='native-snackbar-showcase-already-liked');
 const resolved=semanticState({},slot.state,'Showcase already liked');
 assert.equal(semanticState({},slot.state,'Showcase already liked by another user'),null);
 assert.equal(renderMessage(chinesePack,resolved.messageId),'你已经为这件作品点过赞了');
 assert.equal(renderMessage(englishPack,resolved.messageId),'Showcase already liked');
});
