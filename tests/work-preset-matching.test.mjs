import {test} from 'node:test';
import assert from 'node:assert/strict';
import {matchedWork, workEntries, workMatches, workEntryNote, serializeWork, updateWorkChild} from '../src/work-presets.ts';

const p=(id,kind,value,note='',name='')=>({id,kind,note,name,...serializeWork(kind,value)});
const original={
  title:'Original',
  description:JSON.stringify([{type:'paragraph',children:[{text:'A',bold:true}]}]),
  discoveryValues:{style:['comic','render']},
  tags:[{tag:'Chibi Run',note:'legacy one'},{tag:'chibi run',note:'legacy two'}],
  linkedService:{enabled:false,id:'old-service-id',account:'artist-one'},
  characters:{enabled:true,refs:[{characterID:'first',characterConceptID:'main'},{characterID:'second',characterConceptID:'other'}],account:'artist-one'},
  fieldNotes:{title:'Use for a fast run'},
};
test('matches the actual native work values, ignoring order and explicitly excluded fields',()=>{
  const same={
    ...original,
    description:JSON.stringify([{children:[{bold:true,text:'A'}],type:'paragraph'}]),
    discoveryValues:['style_render','style_comic'],
    tags:[{tag:'chibi run'}],
    linkedService:{enabled:false,id:''},
    characters:{...original.characters,refs:[...original.characters.refs].reverse()},
    visibility:'draft',
  };
  assert.ok(workMatches(original,same));
  assert.ok(!workMatches(original,{...same,title:'Manual change'}));
  assert.ok(!workMatches(original,{...same,description:JSON.stringify([{type:'paragraph',children:[{text:'A'}]}])}));
  assert.ok(!workMatches(original,{...same,discoveryValues:['style_comic']}));
  assert.ok(!workMatches(original,{...same,tags:[{tag:'other'}]}));
  assert.ok(!workMatches(original,{...same,linkedService:{enabled:true,id:'old-service-id'}}));
  assert.ok(workMatches({description:''},{description:'[{"type":"paragraph","children":[{"text":""}]}]'}));
});
test('finds another exact match after editing, restores exact match, and checks every configured global field',()=>{
  const resources=[p('first','global',original),p('second','title',{title:'Another'})];
  const titles=workEntries(resources,'title'),globals=workEntries(resources,'global');
  assert.equal(matchedWork(titles,original)?.id,'child:first');
  assert.equal(matchedWork(titles,{title:'Another'})?.id,'second');
  assert.equal(matchedWork(titles,{title:'Edited'}),undefined);
  assert.equal(matchedWork(titles,original)?.id,'child:first');
  assert.equal(matchedWork(workEntries([...resources,p('same-title','title',{title:original.title})],'title'),original)?.id,'same-title');
  assert.equal(matchedWork(globals,original)?.id,'first');
  assert.equal(matchedWork(globals,{...original,characters:{...original.characters,account:'other-artist'}}),undefined);
  assert.equal(matchedWork(globals,{...original,title:'Another'}),undefined);
});
test('preserves legacy tags and global child notes when saving or copying fields',()=>{
  const initial=p('legacy-id','global',original,'Existing note','Different old label');
  const data=workEntries([initial],'global')[0],child=workEntries([initial],'title')[0];
  assert.equal(workEntryNote(data),'Existing note\nDifferent old label');
  assert.equal(workEntryNote(child),'Use for a fast run');
  assert.equal(workEntryNote(workEntries([initial],'description')[0]),'Existing note\nDifferent old label');
  const updated=updateWorkChild(initial,'title',{title:'Changed'},'Edited note');
  const actual=JSON.parse(updated.text);
  assert.deepEqual(actual.tags,original.tags);
  assert.deepEqual(actual.fieldNotes,{title:'Edited note'});
  assert.equal(actual.title,'Changed');
});
