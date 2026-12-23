import {test} from 'node:test';
import assert from 'node:assert/strict';
import {adaptChallengeHallChunk,shouldNormalizeChallengeHall} from '../src/native-compat/challenge-hall.ts';
const props={className:'masonryContainer',overscan:400,rowGap:24,items:[{contestSubmissionID:'fixture'}],getDimensions(){},getExtraHeight(){},renderItem(){},getItemKey:x=>x.contestSubmissionID};
test('Hall shape only, including corrected overscan and SPA leaving/reentering',()=>{
 assert.equal(shouldNormalizeChallengeHall('/challenge',props),true);
 for(const route of ['/challenge/dec-2026','/commission','/','/someone/portfolio','/creator/portfolio'])assert.equal(shouldNormalizeChallengeHall(route,props),false);
 for(const data of [{overscan:15},{overscan:4000},{rowGap:12},{className:''},{items:[{showcaseID:'fixture'}]},{getItemKey:x=>x.id}])assert.equal(shouldNormalizeChallengeHall('/challenge',{...props,...data}),false);
 assert.equal(shouldNormalizeChallengeHall('/challenge',props),true);
 assert.equal(props.overscan,400);
});
test('old and relocated official asset addresses do not prove an unknown or adjacent caller',()=>{
 const bomb=()=>{throw Error('factory executed')};
 const url='https://assets.vgen.co/12614a2/_next/static/chunks/3fnt47r_fqlf6.js';
 for(const entry of [[url,604100,bomb],[url,[604100,bomb]],['https://assets.vgen.co/06d5031/_next/static/chunks/3fnt47r_fqlf6.js',604100,bomb],[url,584631,bomb]]){assert.equal(adaptChallengeHallChunk(entry),entry);assert.equal(adaptChallengeHallChunk(adaptChallengeHallChunk(entry)),entry);}
});

test('Hall fails closed outside top-level route or known legacy item shape',()=>{
 const valid={...props};
 for(const path of ['/challenge/foo','/challenge-old','/challenge//','/'])assert.equal(shouldNormalizeChallengeHall(path,valid),false);
 for(const subset of [{items:[]},{items:[{contestSubmissionID:42}]},{renderItem:null},{getExtraHeight:null},{overscan:15}])assert.equal(shouldNormalizeChallengeHall('/challenge',{...valid,...subset}),false);
 assert.equal(shouldNormalizeChallengeHall('/challenge/',valid),true);
});