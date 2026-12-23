import {test} from 'node:test';
import assert from 'node:assert/strict';
import {committedOwnerPath,committedOwnerCursor} from '../src/react-committed.ts';
test('shared host children follow the committed parent; portal, root change, and detach fail closed',()=>{
 const store={},ra={tag:3,stateNode:store},rb={tag:3,stateNode:store,alternate:ra};ra.alternate=rb;
 const a=ra.child={return:ra,memoizedProps:{id:'a'}},b=rb.child={return:rb,alternate:a,memoizedProps:{id:'b'}};a.alternate=b;
 const p=a.child=b.child={tag:4,return:a}, el={isConnected:true};
 const host=p.child={return:p,stateNode:el};el.__reactFiber$x=host;
 for(const [root,id] of [[ra,'a'],[rb,'b'],[ra,'a'],[rb,'b']]){store.current=root;assert.equal(committedOwnerPath(el)[2].memoizedProps.id,id);assert.equal(committedOwnerCursor(el).return.return.memoizedProps.id,id)}
 b.child=null;assert.deepEqual(committedOwnerPath(el),[]);b.child=p;el.isConnected=false;assert.deepEqual(committedOwnerPath(el),[]);
});
