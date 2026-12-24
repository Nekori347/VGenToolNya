import assert from 'node:assert/strict';
import test from 'node:test';
import {exportAiConfigBackup,applyAiConfigBackup,inspectAiConfigBackup} from '../src/ai-config-backup.ts';
import {aiReviewKey,aiServiceKey} from '../src/ai-settings-store.ts';
import {chatAiStorageKey} from '../src/ai-communication.ts';
const target='deepseek|https://api.deepseek.com';
const input={
 [aiServiceKey]:{provider:'deepseek',providers:{deepseek:{key:'SYNTHETIC-ONLY-KEY',defaultModel:'fixture-writer',translationModel:'fixture-translation',catalog:{state:'connected',models:['internal-sample-model'],checkedAt:10}}}},
 [aiReviewKey]:{business:{review:{enabled:true,autoGenerate:false,autoTranslate:false},delivery:{enabled:true,autoGenerate:false,autoTranslate:false}},corePrompt:'Core preference',reviewPrompt:'Review voice',scopePrompt:'Scope voice',grants:{[target]:{review:{prefill:true,editBack:true}}}},
 [chatAiStorageKey]:{prefs:{enabled:true,contextTurns:15,prompt:'Chat voice',translationPrompt:'Specific words',autoBack:false,translate:{chat:'ai',scope:'ai'},autoTranslate:{chat:false,scope:true}},grants:{[target]:{business:{chat:true,scope:true}}}},
 communicationTranslationsV1:{example:'not exportable'},rawChat:{order:'not exportable'},
};
test('backup has only nonsecret AI settings and overrides, and cannot create automatic consent or enable dormant automation',()=>{
 const backup=exportAiConfigBackup(input),serialized=JSON.stringify(backup);
 assert.match(serialized,/Core preference|Review voice|Scope voice/);
 assert.match(serialized,/fixture-writer/);
 assert.doesNotMatch(serialized,/SYNTHETIC-ONLY-KEY|grants|catalog|internal-sample|not exportable/);
 const incoming=inspectAiConfigBackup({...backup,service:{...backup.service,models:{deepseek:{...backup.service.models.deepseek,key:'ignored'}}},
  writing:{...backup.writing,business:{review:{enabled:true,autoGenerate:true,autoTranslate:true}},grants:{[target]:{review:{prefill:true}}}},
  communication:{...backup.communication,autoTranslate:{chat:true,scope:true},autoBack:true}});
 const applied=applyAiConfigBackup(input,incoming);
 assert.equal(applied[aiServiceKey].providers.deepseek.key,'SYNTHETIC-ONLY-KEY');
 assert.equal(applied[aiReviewKey].business.review.autoGenerate,false);
 assert.equal(applied[aiReviewKey].business.review.autoTranslate,false);
 assert.equal(applied[chatAiStorageKey].prefs.autoBack,false);
 assert.equal(applied[chatAiStorageKey].prefs.autoTranslate.chat,false);
 assert.equal(applied[chatAiStorageKey].prefs.autoTranslate.scope,true,'already opted-in automation remains active');
 const newInstall=applyAiConfigBackup({},incoming);
 assert.equal(newInstall[aiServiceKey].providers.deepseek.key,'');
 assert.deepEqual(newInstall[aiReviewKey].grants,{});
 assert.deepEqual(newInstall[chatAiStorageKey].grants,{});
 assert.equal(newInstall[chatAiStorageKey].prefs.autoTranslate.scope,false);
});
test('only behavior is reset; model, key, prompts and existing consent records remain untouched',()=>{
 const out=applyAiConfigBackup(input,'reset');
 assert.equal(out[aiServiceKey].providers.deepseek.defaultModel,'fixture-writer');
 assert.equal(out[aiServiceKey].providers.deepseek.key,'SYNTHETIC-ONLY-KEY');
 assert.equal(out[aiReviewKey].scopePrompt,'Scope voice');
 assert.equal(out[aiReviewKey].corePrompt,'Core preference');
 assert.equal(out[aiReviewKey].business.delivery.enabled,false);
 assert.equal(out[chatAiStorageKey].prefs.enabled,false);
 assert.equal(out[chatAiStorageKey].prefs.contextTurns,10);
 assert.equal(out[chatAiStorageKey].prefs.prompt,'Chat voice');
 assert.equal(out[chatAiStorageKey].prefs.translationPrompt,'Specific words');
 assert.equal(out[chatAiStorageKey].prefs.translate.scope,'immersive');
 assert.deepEqual(out[aiReviewKey].grants,input[aiReviewKey].grants);
 assert.deepEqual(out[chatAiStorageKey].grants[target].business,input[chatAiStorageKey].grants[target].business);
 const partial=applyAiConfigBackup(input,inspectAiConfigBackup({schemaVersion:1,writing:{reviewPrompt:'Only this'}}));
 assert.equal(partial[aiReviewKey].reviewPrompt,'Only this');
 assert.deepEqual(partial[chatAiStorageKey].prefs,exportAiConfigBackup(input).communication);
 for(const bad of [{schemaVersion:2},{schemaVersion:1,service:{provider:'untrusted-host'}},{schemaVersion:1,communication:{contextTurns:21}},{schemaVersion:1,writing:{business:{review:{enabled:3}}}}])
  assert.throws(()=>inspectAiConfigBackup(bad),/invalidAiConfigBackup/);
});
