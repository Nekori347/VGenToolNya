import test from 'node:test';
import assert from 'node:assert/strict';
import {currentClientIdentity,failedProfileRefresh,profileOutcome,shouldRefreshProfile,resolvedClient,replacementObserved,joinStoredClient,newImportedClient,visibleClientNote,applyClientChanges,retargetClient} from '../src/client-binding.ts';
import {PROFILE_CACHE_MS,PROFILE_RETRY_MS,refreshProfile} from '../src/client-profile.ts';
import {resourceChanges} from '../src/resource-changes.ts';
import {registerTrustedNativeWriteWorker} from '../src/trusted-native-write-worker.ts';
const raw={id:'fixture',username:'fixture',bindingRevision:'v1',userID:'old',note:'old private',noteOwnerID:'old'};
const profile=(at,userID='old')=>({username:'fixture',userID,profileFetchedAt:at,identityVerifiedAt:at});
test('separate positive identity lifetime, presentation lifetime, and failed read cooldown incl clock reversal and legacy proof',()=>{
 const t=1690000000000,row=resolvedClient(raw,raw,profile(t)),expiry=t+PROFILE_CACHE_MS;
 assert(currentClientIdentity(row,expiry-1));assert(!currentClientIdentity(row,expiry));assert(!currentClientIdentity(row,t-1));
 const failed=failedProfileRefresh(row,row,Error('offline'),expiry);assert.equal(failed.profileFetchedAt,t);assert.equal(failed.identityVerifiedAt,t);assert(!currentClientIdentity(failed,expiry));assert(!shouldRefreshProfile(failed,expiry));assert(shouldRefreshProfile(failed,expiry+PROFILE_RETRY_MS));
 assert(!currentClientIdentity({...row,identityVerifiedAt:undefined,profileFetchedAt:expiry},expiry));assert(!currentClientIdentity(newImportedClient(row),t));assert(currentClientIdentity(joinStoredClient(raw,row),t));
 const legacy=joinStoredClient(raw,{...row,identityVerifiedAt:undefined,refreshError:'offline'});assert.equal(legacy.profileFetchedAt,undefined);assert(!currentClientIdentity(legacy,t));assert.equal(legacy.note,raw.note);
 const conflict=profileOutcome(failed,failed,profile(expiry,'new'));assert.equal(conflict.userID,'old');assert.equal(visibleClientNote(conflict),'');assert(!currentClientIdentity(conflict,expiry));
 const accepted=resolvedClient(conflict,conflict,profile(expiry,'new'),true);assert.equal(accepted.noteOwnerID,'old');assert.equal(visibleClientNote(accepted),'');assert(currentClientIdentity(accepted,expiry));
 assert.throws(()=>applyClientChanges([conflict],resourceChanges([row],[failed])));assert.equal(profileOutcome(conflict,row,profile(expiry)),conflict);assert.equal(failedProfileRefresh(accepted,conflict,Error('late'),expiry),accepted);
 const newer=resolvedClient(row,row,profile(t+10));assert.equal(profileOutcome(newer,row,profile(t+5,'stale-id')),newer);assert.equal(profileOutcome(newer,row,profile(t+5)),newer);
 const edited=retargetClient(row,'other');assert.equal(profileOutcome(edited,row,profile(expiry)),edited);
});
test('cached public data cannot refresh identity time; an actual validated successful read can',async()=>{
 const t=1690000000000,f=async url=>({ok:true,json:async()=>url.includes('/user/')?{username:'fixture',userID:'old'}:url.includes('/services/')?[]:{showcases:[]}});
 const c=await refreshProfile(raw,f,true,t);assert.equal(c.identityVerifiedAt,t);const same=await refreshProfile(c,()=>{throw Error('unneeded')},false,t+3);assert.equal(same.identityVerifiedAt,t);
 const fresh=await refreshProfile(c,f,true,t+5);assert.equal(fresh.identityVerifiedAt,t+5);
});
test('worker at dispatch checks live contact and its own time, not caller time; queued old generations cannot run',async()=>{
 const oldGlobal=globalThis.chrome, id='bcnlejchifdbkmmbfgehcdoibdcmbnni',documentId='43A35A385C5202E7920EA196311678DB';
 const sender={id,documentId,frameId:0,tab:{id:12},url:'https://vgen.co/fixture'},now=Date.now();
 let live=resolvedClient(raw,raw,profile(now)),listener,executions=0,started,release;
 const inflight=new Promise(r=>started=r),barrier=new Promise(r=>release=r);
 globalThis.chrome={runtime:{id,onMessage:{addListener(fn){listener=fn}}},storage:{local:{get:async()=>({userResources:{clients:[raw]},clientProfileCache:{fixture:live}})}},scripting:{async executeScript(){executions++;started();await barrier;return [{documentId,frameId:0,result:'opened'}]}}};
 try{
 registerTrustedNativeWriteWorker();const proof=live.bindingProof,send=(payload={userID:'old',expectedAccount:'tester',contact:proof})=>new Promise(resolve=>listener({type:'native-profile-chat-open',payload},sender,resolve));
 live={...live,identityVerifiedAt:now-PROFILE_CACHE_MS,profileFetchedAt:now};assert.equal((await send()).value,'identity');
 assert.equal((await send({userID:'old',expectedAccount:'tester',contact:{...proof,identityVerifiedAt:now}})).value,'identity');
 delete live.identityVerifiedAt;assert.equal((await send()).value,'identity');assert.equal((await send({userID:'old'})).ok,false);assert.equal(executions,0);
 live={...live,identityVerifiedAt:now};const first=send();await inflight;const second=send();
 live=profileOutcome(live,live,profile(now,'other'));release();assert.equal((await first).value,'opened');assert.equal((await second).value,'identity');assert.equal(executions,1);
 }finally{globalThis.chrome=oldGlobal}
});

test('canonical handle mismatch from a public read revokes same/different UID without offering replacement; late or incomplete reads cannot overwrite newer proof',async()=>{
 const t=1690000000000,row=resolvedClient(raw,raw,profile(t)),mock=p=>async url=>({ok:true,json:async()=>url.includes('/user/')?p:url.includes('/services/')?[]:{showcases:[]}});
 for(const userID of ['old','new']){
  const v=await refreshProfile(row,mock({username:'canonical',userID}),true,t+10);
  assert.equal(v.identityVerifiedAt,undefined);
  const next=profileOutcome(row,row,v);assert(!currentClientIdentity(next,t+11));assert.notEqual(next.bindingRevision,row.bindingRevision);assert.equal(next.userID,'old');assert.equal(next.noteOwnerID,'old');
  assert.equal(resolvedClient(next,next,v,true),null);assert.equal(replacementObserved(next,v),false);
  const newer=resolvedClient(row,row,profile(t+20));assert.equal(profileOutcome(newer,row,v),newer);
 }
 const canonicalCase=await refreshProfile(row,mock({username:'FIXTURE',userID:'old'}),true,t+25);assert(currentClientIdentity(profileOutcome(row,row,canonicalCase),t+25));
 await assert.rejects(refreshProfile(row,mock({userID:'old'}),true,t+30));
 assert(currentClientIdentity(failedProfileRefresh(row,row,Error('incomplete'),t+30),t+30));
});
