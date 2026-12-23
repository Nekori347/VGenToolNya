import assert from 'node:assert/strict';
import test from 'node:test';
import {syncChallengeBrand} from '../src/locale/challenge-brand';
import {helpLocaleProjection} from '../src/locale/help-projection';
import {chinesePack} from '../src/locale/packs';

test('custom Help roles retain their fallback order, and absent roles do not silently become stock Chinese',()=>{
 const pack=structuredClone(chinesePack);pack.manifest.id='custom.type-order';
 pack.typography={native:{families:['Nya Sarasa UI SC','serif']},extension:{families:['cursive']}};
 const cfg={displayMode:'localized',activeLocalePack:pack.manifest.id,localePacks:{[pack.manifest.id]:pack}};
 const role=helpLocaleProjection(cfg).roles;
 assert.equal(role.native.family,'"Nya Sarasa UI SC", serif');
 assert.equal(role.secondary.family,'inherit');assert.equal(role.extension.family,'cursive');
 pack.typography.native.families.splice(1,0,'Nya Help Sans SC');
 assert.match(helpLocaleProjection(cfg).roles.native.family,/Nya Help Sans SC/);
});

test('only stock localized artwork uses the stock face; pack switch reuses the copy, original restores alt and releases observers',t=>{
 let mounted; const property=new Map(),flags=new Set();
 const parent={dataset:{},querySelector:()=>mounted};
 const img={parentElement:parent,alt:'Original',dataset:{},isConnected:true,offsetWidth:600,offsetHeight:100,offsetLeft:0,offsetTop:0,
  getAttribute:key=>key==='alt'?img.alt:'/img/vgen-challenge-logo.webp',setAttribute:(key,v)=>img[key]=v,
  after:el=>{mounted=el},addEventListener(){},removeEventListener(){}};
 const document={documentElement:{hasAttribute:key=>flags.has(key),toggleAttribute:(key,on)=>on?flags.add(key):flags.delete(key)},
  querySelector:sel=>sel==='img'?img:mounted,querySelectorAll:()=>[img],createElement:()=>({style:{getPropertyValue:k=>property.get(k),setProperty:(k,v)=>property.set(k,v)},dataset:{},setAttribute(){},remove:()=>{mounted=null}})};
 const loc={pathname:'/challenge'};let active=0;
 for(const [name,value] of Object.entries({document,location:loc,ResizeObserver:class{constructor(){active++}observe(){}disconnect(){active--}}})){
  const previous=Object.getOwnPropertyDescriptor(globalThis,name);
  Object.defineProperty(globalThis,name,{value,configurable:true});t.after(()=>previous?Object.defineProperty(globalThis,name,previous):delete globalThis[name]);
 }
 const selector='[data-nya-challenge-brand-copy]',root=document.documentElement;
 syncChallengeBrand(true,'Stock','Localized',{locale:'zh-CN',stock:true,family:'serif'});
 const logo=document.querySelector(selector);assert(logo);assert(root.hasAttribute('data-nya-challenge-stock-type'));assert.match(logo.style.getPropertyValue('--nya-challenge-family'),/NyaChallengeRounded/);
 syncChallengeBrand(true,'Custom','Custom alt',{locale:'zh-Hans',stock:false,family:'monospace'});
 assert.equal(document.querySelector(selector),logo);assert(!root.hasAttribute('data-nya-challenge-stock-type'));assert.equal(logo.style.getPropertyValue('--nya-challenge-family'),'monospace');assert.equal(logo.lang,'zh-Hans');assert.equal(active,1);
 syncChallengeBrand(false);assert(!document.querySelector(selector));assert.equal(img.alt,'Original');assert.equal(active,0);
});
