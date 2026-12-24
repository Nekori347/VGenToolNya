import test from 'node:test';
import assert from 'node:assert/strict';
import {helpLocaleProjection} from '../src/locale/help-projection';
import {chinesePack,englishPack} from '../src/locale/packs';
import {createHelpSubscriptions} from '../src/help-center-subscriptions';
test('Help projects a bounded public language UI but never arbitrary resources or a Chinese fallback for non-Chinese',()=>{
 const pack=structuredClone(englishPack);Object.assign(pack.manifest,{id:'local.qa.fr',locale:'fr-FR',direction:'rtl'});pack.typography={extension:{families:['serif']},native:{families:['system-ui']},secondary:{families:['monospace']}};pack.messages['private.sentinel']='not for Help';pack.messages['extension.settings.title']='Réglages';
 const q=helpLocaleProjection({displayMode:'bilingual',activeLocalePack:pack.manifest.id,localePacks:{[pack.manifest.id]:pack}});
 assert.deepEqual(Object.keys(q).sort(),['dir','displayMode','labels','locale','roles']);assert.equal(q.labels.settings,'Réglages');assert.equal(q.dir,'rtl');assert.equal(q.roles.native.family,'system-ui');assert.equal(q.roles.secondary.family,'monospace');assert.equal(q.roles.extension.family,'serif');assert(!JSON.stringify(q).includes('not for Help'));assert(!JSON.stringify(q).includes('Sarasa'));
 const zh=helpLocaleProjection({displayMode:'localized',activeLocalePack:chinesePack.manifest.id,localePacks:{}});assert(zh.roles.native.family.includes('Nya Help Sans SC'));assert(!zh.roles.extension.family.includes('Nya Help Sans SC'));
});
test('Help receives updates after worker restart; obsolete documents cannot intercept or delete replacements',async()=>{
 const prior=globalThis.chrome,db={},sends=[],closed=[];
 try{globalThis.chrome={storage:{session:{get:async k=>({[k]:structuredClone(db[k])}),set:async d=>Object.assign(db,structuredClone(d))}},tabs:{onRemoved:{addListener:f=>closed.push(f)},sendMessage:async(tab,m,t)=>{sends.push([tab,t.documentId,m.type]);if(t.documentId==='obsolete')throw Error('gone')}}};
 const first=createHelpSubscriptions();await first.remember(4,'obsolete');await first.remember(7,'active');const next=createHelpSubscriptions();await next.invalidate();
 assert.deepEqual(sends,[[4,'obsolete','help-center-locale-invalidated'],[7,'active','help-center-locale-invalidated']]);assert.deepEqual(db.helpPublicDocuments,[[7,'active']]);
 await next.remember(7,'replacement');await next.remember(2,undefined);sends.length=0;await next.invalidate();assert.deepEqual(sends,[[7,'replacement','help-center-locale-invalidated']]);
 }finally{globalThis.chrome=prior}
});
