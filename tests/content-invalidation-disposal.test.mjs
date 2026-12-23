import assert from 'node:assert/strict';
import test from 'node:test';
import blockList from '../entrypoints/block-list.content.ts';
import {createReviewAi} from '../src/review-ai.ts';
import {detachExtensionListener} from '../src/extension-lifecycle.ts';

// Drive the real entry-point disposers. A retained website can outlive its old
// extension world; Chrome no longer exposes runtime.onMessage at this point.
function host(t) {
 let disconnected=0,rmStyle=0,removed=0;
 const win=new EventTarget(),doc=Object.assign(new EventTarget(),{
  head:{appendChild(){}},createElement:()=>({classList:{contains(){return false},add(){}},getAttribute(){},setAttribute(){},dataset:{},remove(){rmStyle++}}),
  querySelectorAll:()=>[],defaultView:win,
 });
 const api={id:'local-test',onMessage:{addListener(){},removeListener(){removed++}},sendMessage:async()=>({ok:false})};
 for(const [k,v] of Object.entries({window:win,document:doc,location:new URL('https://vgen.co/'),chrome:{runtime:api},matchMedia:()=>new EventTarget(),MutationObserver:class{observe(){}disconnect(){disconnected++}}})){
  const d=Object.getOwnPropertyDescriptor(globalThis,k);
  Object.defineProperty(globalThis,k,{configurable:true,writable:true,value:v});
  t.after(()=>d?Object.defineProperty(globalThis,k,d):delete globalThis[k]);
 }
 return {lost(){globalThis.chrome.runtime=undefined},get stats(){return {disconnected,rmStyle,removed}}};
}

for(const invalid of [true,false]){
 test('review AI teardown allows subsequent cleanup: runtime '+(invalid?'revoked':'active'),t=>{
  const h=host(t),feature=createReviewAi(()=>({}));if(invalid)h.lost();
  let next=false;feature.dispose();next=true;
  assert(next);assert.equal(h.stats.rmStyle,1);assert.equal(h.stats.removed,invalid?0:1);
 });
 test('block list disposes both DOM observers: runtime '+(invalid?'revoked':'active'),t=>{
  const h=host(t);let dispose;blockList.main({onInvalidated(fn){dispose=fn}});
  if(invalid)h.lost();dispose();assert.equal(h.stats.disconnected,2);assert.equal(h.stats.removed,invalid?0:1);
 });
}
test('only the browser invalidation error is expected; active-world defects remain visible',t=>{
 host(t);assert.doesNotThrow(()=>detachExtensionListener(()=>{throw Error('Extension context invalidated.')}));
 assert.throws(()=>detachExtensionListener(()=>{throw TypeError('wrong listener target')}),/wrong listener target/);
});
