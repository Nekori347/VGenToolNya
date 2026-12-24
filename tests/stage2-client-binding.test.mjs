import test from 'node:test';import assert from 'node:assert/strict';
import {applyClientChanges,joinStoredClient,newImportedClient,retargetClient,resolvedClient,sameClientTarget,unverifyConflict,verifiedClient,visibleClientNote} from '../src/client-binding.ts';
import {resourceChanges} from '../src/resource-changes.ts';
const A={id:'row',username:'alice',userID:'old',note:'Alice private'},P={username:'alice',userID:'old',displayName:'Alice'},B={username:'bob',userID:'new',displayName:'Bob'};
test('old backup, changed handle, accepted and rejected identity; preserve original note',()=>{
 const a=joinStoredClient(A,{displayName:'wrong',bindingProof:{row:'other'}});assert.ok(!a.displayName&&!verifiedClient(a));assert.equal(visibleClientNote(a),'');
 const ok=resolvedClient(a,a,P);assert.equal(visibleClientNote(ok),'Alice private');const b=retargetClient(ok,'bob');
 assert.ok(!b.userID&&!b.displayName);assert.equal(b.note,'Alice private');assert.equal(b.noteOwnerID,'old');assert.equal(visibleClientNote(resolvedClient(b,b,B)),'');
 assert.equal(visibleClientNote(resolvedClient(b,b,{...B,userID:'old'})),'Alice private');
 const mismatch=newImportedClient({...A,username:'bob'});assert.equal(resolvedClient(mismatch,mismatch,B),null);assert.ok(!verifiedClient(mismatch));
});
test('A-B-A, delete/recreate, imported proof, stale response, concurrent independent edits',()=>{
 const a=joinStoredClient(A,{}),b=retargetClient(a,'bob'),a2=retargetClient(b,'alice'),p=resolvedClient(a,a,P);
 for(const c of [b,a2,newImportedClient(A)]){assert.ok(!sameClientTarget(c,a));assert.equal(resolvedClient(c,a,P),null);assert.throws(()=>applyClientChanges([c],resourceChanges([a],[p])));}
 assert.ok(!verifiedClient(newImportedClient(p)));assert.ok(!joinStoredClient(b,p).displayName);
 assert.equal(applyClientChanges([{...a,note:'edited'}],resourceChanges([a],[p]))[0].note,'edited');
 assert.equal(applyClientChanges([a],resourceChanges([a],[b]))[0].userID,undefined);
});

test('a confirmed recycled public handle invalidates a previously proven target; transport failures do not fabricate a replacement',()=>{
 const a=joinStoredClient(A,{}),p=resolvedClient(a,a,P);
 assert.equal(unverifyConflict(p,p,{}),null);assert.equal(unverifyConflict(p,p,{...P}),null);
 const q=unverifyConflict(p,p,{...P,userID:'different'});assert.ok(!verifiedClient(q));assert.equal(q.userID,'old');assert.equal(visibleClientNote(q),'');
 assert.ok(!sameClientTarget(q,p));assert.equal(resolvedClient(q,q,{...P,userID:'different'}),null);
});
