import {test} from 'node:test';
import assert from 'node:assert/strict';
import {VGenUploadAdapter,committedDiscoveryProps} from '../src/upload-adapter.js';

function tree(depth){
 const root={tag:3,stateNode:{}};
 root.stateNode.current=root;
 let parent=root;
 for(let i=0;i<depth;i++)parent=parent.child={return:parent};
 return {root,parent};
}

test('discovery resolves the current branch across deep portals and shared React children',()=>{
 const live=tree(144),stale=tree(144);
 stale.root.stateNode=live.root.stateNode;
 const a=stale.parent.child={return:stale.parent,memoizedProps:{version:'old'}};
 const b=live.parent.child={return:live.parent,memoizedProps:{version:'new'},alternate:a};
 a.alternate=b;
 assert.equal(committedDiscoveryProps(a).version,'new');
 live.parent.child=a;
 stale.parent.alternate=live.parent;
 assert.equal(committedDiscoveryProps(b).version,'old');
 live.parent.child=null;
 assert.equal(committedDiscoveryProps(a),undefined);
});

test('folded discovery group waits for local state, rejects stale IDs, never falls back to Redux',async()=>{
 const {root,parent}=tree(120);
 const committed=parent.child={return:parent,memoizedProps:{formValues:{style:'old'},onFormValueChange(id,value){
  calls++;setTimeout(()=>{committed.memoizedProps={...committed.memoizedProps,formValues:{[id]:value}}},25);
 }}};
 const old={alternate:committed,memoizedProps:{formValues:{style:'old'},onFormValueChange(){assert.fail('stale callback')}}};
 committed.alternate=old;
 const group={__reactFiber$test:{return:old,memoizedProps:{option:{optionID:'style',variants:[{variantID:'old'},{variantID:'new'}]}}}};
 const section={__reactFiber$test:old,querySelectorAll:s=>s.includes('ExpandableSection')?[group]:[],querySelector:()=>null};
 const adapter=new VGenUploadAdapter({querySelector:()=>section});
 adapter.bridge=()=>assert.fail('must not fall back to Redux');
 let calls=0;
 await assert.rejects(()=>adapter.applyDiscovery({values:{style:'unknown'}}),/invalidDiscovery/);
 await adapter.applyDiscovery({values:{style:'new'}});
 assert.equal(committed.memoizedProps.formValues.style,'new');
 root.stateNode.current=null;
 await assert.rejects(()=>adapter.applyDiscovery({values:{style:'old'}}),/unavailable/);
 assert.equal(calls,1);
});
