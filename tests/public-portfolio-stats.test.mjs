import assert from 'node:assert/strict';
import test from 'node:test';
import {publicCounts,publicPortfolioRoute} from '../src/public-portfolio-stats.ts';

test('public stats are local to the profile portfolio tab',()=>{
 for(const p of ['/my_artist/portfolio','/artist-2/portfolio/'])assert.ok(publicPortfolioRoute(p));
 for(const p of ['/creator/portfolio','/artist','/artist/portfolio/edit','/artist/shop','/portfolio'])assert.ok(!publicPortfolioRoute(p));
});
test('project only valid public counts from each unique native item',()=>{
 const row={showcaseID:'a',viewCount:0,likeCount:10,userID:'ignored',title:'ignored'};
 const map=publicCounts([row,{...row,showcaseID:'b',viewCount:123}]);
 assert.deepEqual(map.get('a'),{views:0,likes:10});
 assert.deepEqual(map.get('b'),{views:123,likes:10});
 assert.ok(!map.get('c'));
 assert.equal(publicCounts([row,row]).get('a'),null);
 for(const extra of [{viewCount:-1},{likeCount:NaN},{viewCount:null},{likeCount:'10'},{isDraft:true}])
  assert.equal(publicCounts([{...row,...extra}]).get('a'),null);
});
