import {test} from 'node:test';
import assert from 'node:assert/strict';
import {configWithDefaults} from '../src/core';
import {createUserBackup,inspectUserBackup,restoreUserBackup} from '../src/user-data';
import {decodeClientReview,reviewSignature} from '../src/review-preset-state';
import {resolveReviewAiTags,validReviewAiTag,writingPointResource} from '../src/review-ai-tag-resource';
import {matchingClientReviewPreset,matchingOrderPreset,orderPresetEntries,orderPresetTabs} from '../src/order-text-presets';
const makeTag=(id,text)=>({id,kind:'reviewAiTag',name:'',text,note:''});
const review={wouldRecommend:true,notables:['Helpful feedback'],difficulties:[],isAnonymous:false,reviewText:''};
const preset={id:'p',kind:'orderReview',name:'',text:JSON.stringify({...review,localTagIds:['tag-z','tag-a','tag-a']}),note:'Private marker'};
test('scope writing points and their preset references round-trip without sharing other business libraries',()=>{
 const scope={...makeTag('term-a','Only the specified formats.'),kind:writingPointResource.scope};
 const delivery={...makeTag('term-delivery','Delivery information'),kind:writingPointResource.delivery};
 const order={id:'quote-preset',kind:'orderScope',name:'',text:'',note:'',pointIds:['term-a']};
 const source=configWithDefaults({presets:[scope,delivery,order]});
 const restored=restoreUserBackup(configWithDefaults(),inspectUserBackup(createUserBackup(source,[],'0.3.0-dev.79')));
 assert.deepEqual(restored.presets,[scope,delivery,order]);
 assert.deepEqual(orderPresetTabs('orderScope'),['orderScope','scopeWritingPoint']);
 assert.deepEqual(resolveReviewAiTags(restored.presets,['term-delivery','term-a'],'scope'),['Only the specified formats.']);
 assert.equal(matchingOrderPreset(orderPresetEntries(restored.presets,'orderScope'),'',undefined,['term-a'],restored.presets,'orderScope')?.id,'quote-preset');
});
test('review tag library and references survive a roundtrip without migrating old review presets',()=>{
 const tags=[makeTag('tag-z','Quick handoff'),makeTag('tag-a','Accessible references')],legacy={...preset,id:'legacy',text:JSON.stringify(review)};
 const source=configWithDefaults({presets:[...tags,preset,legacy]});
 const backup=inspectUserBackup(createUserBackup(source,[],'0.3.0-dev.68'));
 const result=restoreUserBackup(configWithDefaults(),backup);
 assert.deepEqual(result.presets,[...tags,preset,legacy]);
 assert.deepEqual(decodeClientReview(preset.text).localTagIds,['tag-a','tag-z']);
 assert.equal(reviewSignature(decodeClientReview(legacy.text)),reviewSignature(review));
 assert.deepEqual(resolveReviewAiTags(result.presets,['tag-a','tag-z']),['Quick handoff','Accessible references']);
});
test('tag lookup is by stable id: rename, deletion and matching respect the current library',()=>{
 let resources=[preset,makeTag('tag-z','Updated handoff'),makeTag('tag-a','Accessible references')];
 let entries=orderPresetEntries(resources,'orderReview');
 assert.equal(matchingClientReviewPreset(entries,review,undefined,resources),undefined);
 assert.equal(matchingClientReviewPreset(entries,{...review,localTagIds:['tag-z','tag-a']},undefined,resources)?.id,'p');
 assert.equal(validReviewAiTag(' updated handoff ',resources),false);
 assert.equal(validReviewAiTag(' updated handoff ',resources,'tag-z'),true);
 resources=resources.filter(r=>r.id!=='tag-a');entries=orderPresetEntries(resources,'orderReview');
 assert.equal(matchingClientReviewPreset(entries,{...review,localTagIds:['tag-z']},undefined,resources)?.id,'p');
 assert.deepEqual(resolveReviewAiTags(resources,['tag-a','tag-z']),['Updated handoff']);
});


test('dev.69 preserves dev.68 review data and keeps three independent resource libraries and preset references',()=>{
 const oldTag=makeTag('legacy-point','Shared wording');
 const oldReview={...preset,text:JSON.stringify({...review,localTagIds:[oldTag.id]})};
 const privateTag={...makeTag('private-point','Shared wording'),kind:writingPointResource.private};
 const deliveryTag={...makeTag('delivery-point','Read the included guide'),kind:writingPointResource.delivery};
 const privatePreset={...preset,id:'private-preset',kind:'orderPrivateNote',text:'',pointIds:[privateTag.id]};
 const deliveryPreset={...preset,id:'delivery-preset',kind:'orderDelivery',text:'Open the folder',pointIds:[deliveryTag.id,privateTag.id]};
 const setup=[oldTag,oldReview,privateTag,deliveryTag,privatePreset,deliveryPreset];
 const restored=restoreUserBackup(configWithDefaults(),inspectUserBackup(createUserBackup(configWithDefaults({presets:setup}),[],'0.3.0-dev.69')));
 assert.deepEqual(restored.presets,setup);
 assert.deepEqual(resolveReviewAiTags(restored.presets,[oldTag.id,privateTag.id],'review'),['Shared wording']);
 assert.deepEqual(resolveReviewAiTags(restored.presets,[oldTag.id,privateTag.id],'private'),['Shared wording']);
 assert.deepEqual(resolveReviewAiTags(restored.presets,[oldTag.id,privateTag.id,deliveryTag.id],'delivery'),['Read the included guide']);
 assert.equal(validReviewAiTag('A unique one',restored.presets,undefined,'delivery'),true);
 assert.equal(validReviewAiTag('Shared wording',restored.presets,undefined,'delivery'),true);
 assert.equal(validReviewAiTag('Shared wording',restored.presets,undefined,'private'),false);
 assert.equal(matchingOrderPreset(orderPresetEntries(restored.presets,'orderPrivateNote'),'',undefined,[privateTag.id],restored.presets,'orderPrivateNote')?.id,privatePreset.id);
 assert.equal(matchingOrderPreset(orderPresetEntries(restored.presets,'orderPrivateNote'),'',undefined,[deliveryTag.id],restored.presets,'orderPrivateNote'),undefined);
 assert.match(orderPresetEntries(restored.presets,'orderDelivery')[0].value.description,/Read the included guide/);
 assert.doesNotMatch(orderPresetEntries(restored.presets,'orderDelivery')[0].value.description,/Shared wording/);
 assert.deepEqual(orderPresetTabs('privateWritingPoint'),['orderPrivateNote','privateWritingPoint']);
 assert.deepEqual(orderPresetTabs('deliveryWritingPoint'),['orderDelivery','deliveryWritingPoint']);
});
