import assert from 'node:assert/strict';
import test from 'node:test';
import {interceptNoticeChunk} from '../src/notification-pages.ts';
import {tapClientReviewChunk,nativeClientReviewReader} from '../src/client-review-data.ts';
import {tapClientReviewChatChunk,earlyChatReview,observeEarlyChatReview} from '../src/client-review-chat.ts';

// Each factory is a small, inert analogue of the page's own registration. These
// tests exercise native discovery and the original bridge, never prefill a reader.
function register(entry,imports){
 const exports=new Map(),lookups=[];
 const modules=entry[1] instanceof Array?entry[1]:entry.slice(1);
 let aliases=[];
 for(const val of modules){
  if(typeof val==='number'){aliases.push(val);continue}
  if(typeof val==='function'){
   val({
    i(id){lookups.push(id);if(!imports.has(id))throw Error('unexpected native import');return imports.get(id)},
    s(values,id){exports.set(id??aliases.at(-1),values)},
   });
  }
  aliases=[];
 }
 return {exports,lookups};
}
const flat=(ids,f)=>['https://assets.vgen.co/06d5031/_next/static/chunks/site.js',...ids,f];
const packed=(ids,f)=>[flat([],f)[0],[...ids,f],{other:true}];
function notice(ctx){
 const get=ctx.i(8102);
 const cats={All:"ALL",Commissions:"ARTIST",Shop:"SHOP","My Requests":"MY_REQUESTS","My Orders":"MY_ORDERS",Updates:"UPDATES",Characters:"CHARACTERS",Challenges:"CHALLENGES"};
 ctx.s(['f',0,function({notificationsState,dispatch,shouldAppend}){
  const {creationCutoffDate,activeCategory}=notificationsState;
  let url="/user/notifications/latest";
  url+='?'+(shouldAppend?'offsetDate='+creationCutoffDate+'&':'')+'notificationCategory='+cats[activeCategory];
  return (0,get.f)(url).then(({body})=>{
   dispatch({type:shouldAppend?'NOTIFICATIONS/APPEND':'NOTIFICATIONS/POPULATE',notifications:body});
   dispatch({type:'NOTIFICATIONS/UPDATE-CUT-OFF-DATE',creationCutoffDate:body.at(-1)?.created});
  });
 }]);
}
function reviewed(ctx){
 const opts=ctx.i(8104),get=ctx.i(8103);
 const displayName='ClientReviewsModal__Container';
 ctx.s(['f',0,async function({clientUserID,page}){
  if(displayName)return (0,get.f)('/discoverability/reviews/client/'+clientUserID+'?offset='+((page-1)*opts.U.REVIEW_PAGE_SIZE)+'&limit='+opts.U.REVIEW_PAGE_SIZE);
 }]);
}
function reviewChat(ctx){
 const api=ctx.i(8105).U.injectEndpoints({endpoints:e=>({fetchChatData:e.query({
  async queryFn(arg,api,extra,base){
   const {chatPartnerID:peer}=arg;
   const [user,block,commissions]=await Promise.all([base('/user/'+peer),base('/user/blocks/'+peer),base('/commission/all/'+peer)]);
   if(user.data?.clientReviewStats)return [user,block,commissions,await base('/discoverability/reviews/client/'+peer)];
   return [user,block,commissions];
  },
 })})});
 const matchPending=api.endpoints.fetchChatData.matchPending;
 const latestChatPartnerID='latestChatPartnerID', latestRequestId='latestRequestId';
 ctx.s(['f',0,{matchPending,latestChatPartnerID,latestRequestId}]);
}
function markAll(ctx){
 ctx.s(['f',0,async function({shouldMarkAllAsRead,notificationsToMarkAsRead,dispatch}){
  return ctx.i(8106).f('/user/notifications/unread',{method:'PATCH',shouldMarkAllAsRead,notificationsToMarkAsRead,dispatch});
 }]);
}
test('four review and notification hooks accept real flat/packed/alias wire shapes; exports keep wire metadata',()=>{
 for(const [source,tap,oldId,imports] of [
  [notice,interceptNoticeChunk,325528,new Map([[8102,{f:()=>Promise.resolve({body:[]})}]])],
  [markAll,interceptNoticeChunk,368560,new Map()],
  [reviewed,tapClientReviewChunk,408225,new Map([[8103,{f:()=>Promise.resolve({body:[]})}],[8104,{U:{REVIEW_PAGE_SIZE:3}}]])],
  [reviewChat,tapClientReviewChatChunk,397672,new Map([[8105,{U:{injectEndpoints(def){return {endpoints:def.endpoints({query:val=>val})}}}}]])],
 ]){
  for(const make of [flat,packed]){
   for(const id of [oldId,994020]){
    const wire=make([123400,id],source),next=tap(wire);
    assert.notEqual(next,wire,source.name+' '+make.name+' '+id);
    assert.deepEqual(wire,make([123400,id],source));
    const raw=register(wire,imports),hook=register(next,imports);
    assert.deepEqual(hook.lookups,raw.lookups,'discovery must not import any module the native factory did not use');
    assert.deepEqual([...hook.exports.keys()],[id]);
   }
  }
 }
});
test('unknown source, fake numeric module hints and ambiguous candidates preserve native registration',()=>{
 const unknown=function(){return '/user/notifications/latest creationCutoffDate'};
 const data=flat([325528],unknown);assert.equal(interceptNoticeChunk(data),data);
 const both=[data[0],[325528,notice],[915293,notice]];
 assert.equal(interceptNoticeChunk(both),both);
 const aliases=[data[0],[408225,reviewed],[915294,reviewed]];
 assert.equal(tapClientReviewChunk(aliases),aliases);
 const wrongName=flat([397672],unknown);
 assert.equal(tapClientReviewChatChunk(wrongName),wrongName);
});
test('client reader follows only the native factory import in a renamed packed registration',async()=>{
 const get=async path=>({status:200,body:[path]});
 const result=register(tapClientReviewChunk(packed([994021],reviewed)),new Map([[8103,{f:get}],[8104,{U:{REVIEW_PAGE_SIZE:33}}]]));
 assert.deepEqual(result.lookups,[8104,8103]);
 const reader=nativeClientReviewReader();
 assert.equal(reader.get,get);assert.equal(reader.size,33);
});
test('chat observes only existing native reads through the real chunk hook',async()=>{
 let load;
 register(tapClientReviewChatChunk(packed([994021],reviewChat)),new Map([[8105,{U:{injectEndpoints(def){
  const endpoints=def.endpoints({query:value=>value});load=endpoints.fetchChatData.queryFn;
  return {endpoints};
 }}}]]));
 const who='test-account',peer='test-peer';
 const state={session:{userID:who},chat:{isLoadingData:true,latestChatPartnerID:peer,latestRequestId:'r1'}};
 const getState=()=>state, calls=[], pending={};const observer=observeEarlyChatReview(()=>{});
 try{
  const req=load({chatPartnerID:peer},{getState,endpoint:'fetchChatData',type:'query'},undefined,path=>{
   calls.push(path);return path.includes('/discoverability/')?Promise.resolve({data:[]}):new Promise(resolve=>pending[path]=resolve);
  });
  assert.deepEqual(calls,['/user/'+peer,'/user/blocks/'+peer,'/commission/all/'+peer]);
  pending['/user/'+peer]({data:{userID:peer,moderation:{role:'BASIC'},clientReviewStats:{totalReviews:1,percentagePositive:75}}});
  pending['/user/blocks/'+peer]({data:{isOtherBlocked:false,isSelfBlocked:false}});
  await Promise.resolve();
  assert.equal(earlyChatReview(getState,peer)?.rating.id,peer);
  state.session.userID='other-account';
  assert.equal(earlyChatReview(getState,peer),undefined);
  pending['/commission/all/'+peer]({data:{}});await req;
  assert.equal(calls.length,4,'no extension-generated profile read');
 }finally{observer()}
});

