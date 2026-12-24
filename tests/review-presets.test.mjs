import test from 'node:test';
import assert from 'node:assert/strict';
import {blankClientReview,decodeClientReview,reviewSignature} from '../src/review-preset-state.ts';
import {changeOrderPreset,matchingClientReviewPreset,orderPresetEntries,orderPresetTabs} from '../src/order-text-presets.ts';
import {configWithDefaults} from '../src/core.ts';
import {createUserBackup,inspectUserBackup,restoreUserBackup} from '../src/user-data.ts';

const base={wouldRecommend:false,notables:['Very responsive','Respectful'],difficulties:['Payment issues'],reviewText:'',isAnonymous:true};
const record=(id,row=base)=>({id,kind:'orderReview',name:'',note:'A test note',text:JSON.stringify(row)});
test('matches a full review by structured values, not labels, note, or order',()=>{
 assert.equal(reviewSignature(blankClientReview()),undefined);
 const values=[record('a'),record('b',{...base,reviewText:'Draft\r\nline'})];
 const entries=orderPresetEntries(values,'orderReview');
 assert.equal(matchingClientReviewPreset(entries,{...base,notables:['Respectful','Very responsive']})?.id,'a');
 assert.equal(matchingClientReviewPreset(entries,{...base,reviewText:'Draft\nline'})?.id,'b');
 for(const row of [{...base,wouldRecommend:true},{...base,isAnonymous:false},{...base,difficulties:[]}])
  assert.equal(matchingClientReviewPreset(entries,row),undefined);
 assert.doesNotMatch(entries[0].value.description,/wouldRecommend/);
 assert.equal(decodeClientReview(values[0].text).reviewText,'');
});
test('rejects unknown controls and keeps ordered reviews, private notes and toggle choices in the shared personal backup',()=>{
 assert.equal(decodeClientReview(JSON.stringify({...base,notables:['an invented label']})),undefined);
 const privateNote={id:'note',kind:'orderPrivateNote',name:'',text:'Private\nmessage',note:'Separate note'};
 const rows=[record('a'),privateNote,record('b')];
 const config=configWithDefaults({presets:rows,orderReviewPresets:false});
 assert.deepEqual(orderPresetTabs('orderScope'),['orderScope','scopeWritingPoint']);
 assert.deepEqual(orderPresetTabs('orderReview'),['orderReview','reviewAiTag']);
 assert.deepEqual(changeOrderPreset(rows,'orderReview','b','a',false).order,['b','a']);
 const backup=inspectUserBackup(createUserBackup(config,[],'test'));
 assert.throws(()=>inspectUserBackup({...createUserBackup(config,[],'test'),presets:[record('bad',{...base,wouldRecommend:undefined})]}));
 const restored=restoreUserBackup(configWithDefaults(),backup);
 assert.deepEqual(restored.presets,rows);assert.equal(restored.orderReviewPresets,false);assert.equal(restored.orderPrivateNotePresets,true);
});

