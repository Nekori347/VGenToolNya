import {test} from 'node:test';import assert from 'node:assert/strict';
import {clientRating,toneFor,readNegativeReviews} from '../src/client-review-data.ts';
const user={userID:'peer',clientReviewStats:{totalReviews:4,percentagePositive:50},artistReviewStats:{averageRating:3}};
test('native customer recommendation is independent of artist star ratings and absence',()=>{
 assert.equal(clientRating({...user,clientReviewStats:null}),undefined);
 assert.equal(clientRating({...user,clientReviewStats:{percentagePositive:0,totalReviews:0}}),undefined);
 assert.deepEqual([100,99.9,90,89.9,80,79,0].map(toneFor),['positive','yellow','yellow','orange','orange','red','red']);
});
test('read native customer pages on demand and display only explicit negative client reviews',async()=>{
 const paths=[],rows=[
 {clientReviewID:'a',clientUserID:'peer',wouldRecommend:true,rating:2},
 {clientReviewID:'b',clientUserID:'peer',wouldRecommend:false,reviewText:'verbatim\nsecond line',difficulties:['Slow replies'],created:'2026-12-01',service:{serviceName:'Public title',status:'OPEN'}},
 {clientReviewID:'c',clientUserID:'peer',wouldRecommend:true},
 {clientReviewID:'d',clientUserID:'peer',wouldRecommend:false,service:{serviceName:'Hidden',status:'UNLISTED'}}];
 const out=await readNegativeReviews(clientRating(user),{size:2,get:async p=>{paths.push(p);return {status:200,body:rows.slice(paths.length===1?0:2,paths.length===1?2:4)}}},()=>true);
 assert.deepEqual(paths,['/discoverability/reviews/client/peer?offset=0&limit=2','/discoverability/reviews/client/peer?offset=2&limit=2']);
 assert.deepEqual(out.map(x=>x.id),['b','d']);assert.equal(out[0].text,'verbatim\nsecond line');assert.equal(out[1].service,'');
});
test('identity changed, denied transport, partial pages and wrong review direction never look like success',async()=>{
 const owner=clientRating(user);
 for(const res of [{status:403,body:[]},{status:200,body:[]},{status:200,body:[{clientReviewID:'x',wouldRecommend:false,clientUserID:'another'}]},{status:200,body:[{reviewID:'artist',rating:1}]}])await assert.rejects(readNegativeReviews(owner,{size:3,get:async()=>res},()=>true));
 let calls=0;await assert.rejects(readNegativeReviews(owner,{size:2,get:async()=>{calls++;return {status:200,body:[]}}},()=>false));assert.equal(calls,0);
});