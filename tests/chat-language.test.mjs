import test from 'node:test';
import assert from 'node:assert/strict';
import {configuredScripts,detectedScripts,needsLanguageWarning} from '../src/chat-language';
import {configWithDefaults} from '../src/core';
import {readUserData,persistUserSettings} from '../src/user-data';

test('Chat language reminder classifies scripts exactly and ignores neutral characters',()=>{
 assert.deepEqual([...detectedScripts('123 ? 👾 👩‍💻 and déjà vu')],['latin']);
 assert.deepEqual([...detectedScripts('…〇。😊')],[]); // Unicode numeral, not language
 assert.deepEqual([...detectedScripts('漢字＋ひらがな カタカナ')],['japanese']);
 assert.deepEqual([...detectedScripts('漢字')],['chinese']);
 assert.deepEqual([...detectedScripts('再见 bonjour 한글')],['chinese','latin','korean']);
 assert.equal(needsLanguageWarning('OK! 你好','allow',['latin']),true);
 assert.equal(needsLanguageWarning('Bonjour café','allow',['latin']),false);
 assert.equal(needsLanguageWarning('語 かな カナ','block',['chinese']),false);
 assert.equal(needsLanguageWarning('Bonjour Саша','block',['cyrillic']),true);
 assert.equal(needsLanguageWarning('7 😻 —','allow',[]),false);
 assert.equal(needsLanguageWarning('Greek Ελληνικά','block',['greek']),true);
 assert.deepEqual(configuredScripts(['chinese','bogus','chinese',4],['latin']),['chinese']);
 assert.deepEqual(configuredScripts({},['latin']),['latin']);
});

test('New defaults follow the active schema; explicitly saved toggle choices persist',()=>{
 const current=configWithDefaults();
 assert.equal(current.chatLanguageReminder,false);
 assert.equal(current.orderAutoTranslateAnswers,false);
 assert.deepEqual(current.chatAllowedScripts,['latin']);
 const patch={...current,chatLanguageReminder:true,orderAutoTranslateAnswers:true};
 const inherited=persistUserSettings(current);
 assert.ok(!Object.hasOwn(inherited,'chatLanguageReminder'));
 assert.ok(!Object.hasOwn(inherited,'orderAutoTranslateAnswers'));
 const userSettings=persistUserSettings(patch,inherited,{chatLanguageReminder:true,orderAutoTranslateAnswers:true},true);
 const reopened=readUserData({userSettings});
 assert.equal(reopened.chatLanguageReminder,true);
 const explicitOff=persistUserSettings({...patch,chatLanguageReminder:false},userSettings,{chatLanguageReminder:false},true);
 assert.equal(readUserData({userSettings:explicitOff}).chatLanguageReminder,false);
 assert.equal(readUserData({userSettings:{chatLanguageReminder:true}}).chatLanguageReminder,true);
 assert.equal(reopened.orderAutoTranslateAnswers,true);
});
