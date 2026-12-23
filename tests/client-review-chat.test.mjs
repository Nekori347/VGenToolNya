import assert from 'node:assert/strict';
import test from 'node:test';
import {earlyChatReview,observeChatReviewQuery,observeEarlyChatReview} from '../src/client-review-chat.ts';
const tick=()=>Promise.resolve();
const role=(r,required)=>r===required;
const profile=(userID='peer',count=4)=>({data:{userID,moderation:{role:'BASIC'},clientReviewStats:{totalReviews:count,percentagePositive:75}}});
function make(account='self',peer='peer'){
 const state={session:{userID:account},chat:{isLoadingData:true,latestChatPartnerID:peer,latestRequestId:account+'-1'}};
 const getState=()=>state,controller=new AbortController(),api={getState,endpoint:'fetchChatData',type:'query',signal:controller.signal};
 const calls=[],pending=new Map();
 const base=input=>{calls.push(input);return new Promise(resolve=>pending.set(input,resolve));};
 const done=async(input,response)=>{assert(pending.has(input));pending.get(input)(response);await tick();};
 const raw=async(arg,api,extra,fetch)=>{
  const [user,orders,blocks]=await Promise.all([fetch('/user/'+arg.chatPartnerID),fetch('/commission/all/'+arg.chatPartnerID),fetch('/user/blocks/'+arg.chatPartnerID)]);
  return {data:{user,orders,blocks,preview:await fetch('/discoverability/reviews/client/'+arg.chatPartnerID+'?offset=0&limit=1')}};
 };
 return {state,getState,controller,api,calls,done,run:()=>observeChatReviewQuery(raw,()=>role)({chatPartnerID:peer},api,undefined,base)};
}
test('observes exactly the two eligible native reads and publishes before the other native results',async()=>{
 const close=observeEarlyChatReview(()=>{});
 try{
  const h=make(),result=h.run();
  assert.deepEqual(h.calls,['/user/peer','/commission/all/peer','/user/blocks/peer']);
  const user=profile(),orders={data:[]},blocks={data:{isSelfBlocked:false,isOtherBlocked:false}},preview={data:[{id:'public-test'}]};
  await h.done('/user/peer',user);assert.equal(earlyChatReview(h.getState,'peer'),undefined);
  await h.done('/user/blocks/peer',blocks);assert.deepEqual(earlyChatReview(h.getState,'peer'),{rating:{id:'peer',percent:75,count:4},role:'BASIC',roles:role});
  assert.equal(h.calls.length,3,'observation causes no request');
  await h.done('/commission/all/peer',orders);await tick();
  await h.done('/discoverability/reviews/client/peer?offset=0&limit=1',preview);
  const settled=await result;assert.equal(settled.data.user,user);assert.equal(settled.data.blocks,blocks);assert.equal(settled.data.orders,orders);assert.equal(settled.data.preview,preview);
  h.state.chat.isLoadingData=false;assert.equal(earlyChatReview(h.getState,'peer'),undefined);
 }finally{close()}
});
test('blocked, failed, empty, wrong identity, other account, switched generation and aborted are not published',async()=>{
 const close=observeEarlyChatReview(()=>{});
 try{
  for(const [user,blocks] of [[profile(),{data:{isSelfBlocked:true}}],[profile(),{error:{status:500}}],[profile('peer',0),{data:{}}],[profile('not-peer'),{data:{}}]]){
   const h=make();void h.run();await h.done('/user/peer',user);await h.done('/user/blocks/peer',blocks);assert.equal(earlyChatReview(h.getState,'peer'),undefined);
  }
  const h=make();void h.run();await h.done('/user/peer',profile());await h.done('/user/blocks/peer',{data:{}});assert.ok(earlyChatReview(h.getState,'peer'));
  assert.equal(earlyChatReview(h.getState,'other'),undefined);
  h.state.chat.latestRequestId='self-2';assert.equal(earlyChatReview(h.getState,'peer'),undefined);
  h.state.chat.latestRequestId='self-1';h.state.session.userID='other';assert.equal(earlyChatReview(h.getState,'peer'),undefined);
  h.state.session.userID='self';h.controller.abort();assert.equal(earlyChatReview(h.getState,'peer'),undefined);
 }finally{close()}
});
