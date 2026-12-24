import assert from 'node:assert/strict';
import {test} from 'node:test';
import {mergeImport,configWithDefaults} from '../src/core.ts';
import {workFromPreset,workEntries,normalizeWork,serializeWork,updateWorkChild,checkedTags,discoveryKeys,discoveryFromKeys,orderedWork} from '../src/work-presets.ts';
const resource=(id,kind,text)=>({id,kind,name:id,note:'keep',text});
test('old script 0.9.12 and previous plugin global presets keep absence separate from explicit blank and false',()=>{
 const older=mergeImport(configWithDefaults(),{globalPresets:[{id:'old',name:'Old',title:'Old title',tags:[],discoveryValues:{style:'cartoon'}}]});
 const imported=workFromPreset(older.presets[0]);
 assert.equal(imported.title,'Old title');assert.deepEqual(imported.tags,[]);
 for(const k of ['description','linkedService','characters','sensitive','visibility'])assert.equal(Object.hasOwn(imported,k),false,k);
 const blank=normalizeWork({title:'',description:'',tags:[],discoveryValues:{},linkedService:{enabled:false,id:''},characters:{enabled:false,refs:[]},sensitive:{enabled:false},visibility:'draft'});
 assert.deepEqual(JSON.parse(serializeWork('global',blank).text),JSON.parse(JSON.stringify(blank)));
 assert.equal(blank.sensitive.enabled,false);
});
test('field children are projected without making duplicates and edit only one property in their original global preset',()=>{
 const source=resource('preset','global',JSON.stringify({title:'old',description:'Body',tags:['hello'],unrecognizedFutureField:{keeping:true},linkedService:{enabled:true,id:'x',account:'author'}}));
 const title=resource('standalone','title','Independent title');const entries=workEntries([source,title],'title');
 assert.deepEqual(entries.map(entry=>[entry.id,entry.child,entry.value]),[['child:preset',true,{title:'old'}],['standalone',false,{title:'Independent title'}]]);
 const next=updateWorkChild(source,'title',entries[1].value);
 assert.equal(JSON.parse(next.text).description,'Body');assert.equal(JSON.parse(next.text).title,'Independent title');
 assert.equal(JSON.parse(next.text).linkedService.account,'author');assert.deepEqual(JSON.parse(next.text).unrecognizedFutureField,{keeping:true});
 assert.deepEqual(workFromPreset(title),{title:'Independent title'});
});
test('tag identities dedupe across groups; limit and syntax match the native input',()=>{
 assert.deepEqual(checkedTags(['Shared',{tag:'shared',note:'local only'},'two  spaces'],2),['shared','two spaces']);
 assert.throws(()=>checkedTags(['one','two','three'],2),/limitTags/);
 assert.throws(()=>checkedTags(['例'],20),/invalidTags/);
 assert.deepEqual(checkedTags([],20),[]);
});
test('discovery selections resolve only exact native IDs and ordering leaves chat resources in place',()=>{
 const schema=[{optionID:'category_if',label:'example',variants:[{variantID:'sub_id',label:'Example'}]}];
 assert.deepEqual(discoveryFromKeys(['category_if_sub_id','another_sub_id'],schema),{'category_if':'sub_id'});
 assert.deepEqual(discoveryKeys({category_if:'sub_id'}),['category_if_sub_id']);
 const items=[resource('title-1','title','a'),resource('quick','chat','Keep'),resource('title-2','title','b')];
 assert.deepEqual(orderedWork(items,'title','title-2','title-1').map(i=>i.id),['title-2','quick','title-1']);
 assert.strictEqual(orderedWork(items,'global','title-2','title-1'),items);
});
test('inactive preset values survive saving and remain invisible to active field matching and projections',()=>{
 const previous=resource('pool','global',JSON.stringify({unknown:{keep:true}}));
 const raw={title:'Enabled title',inactive:{description:'Held draft',tags:[{tag:'shared',note:'kept'}],discoveryValues:{style:'manga'},discoverySchema:[{optionID:'style',label:'Style',variants:[{variantID:'manga',label:'Manga'}]}]},fieldNotes:{description:'old source'}};
 const saved={...previous,...serializeWork('global',raw,previous)};
 const parsed=JSON.parse(saved.text),visible=workFromPreset(saved);
 assert.equal(Object.hasOwn(parsed,'description'),false);assert.equal(Object.hasOwn(parsed,'tags'),false);
 assert.deepEqual(parsed.unknown,{keep:true});assert.equal(visible.inactive.description,'Held draft');
 assert.deepEqual(visible.inactive.tags,raw.inactive.tags);assert.equal(visible.inactive.discoverySchema[0].optionID,'style');
 assert.equal(workEntries([saved],'description').length,0);assert.equal(workEntries([saved],'tags').length,0);
 const ready={...visible,description:visible.inactive.description};
 const enabled={...saved,...serializeWork('global',ready,saved)};
 assert.equal(workEntries([enabled],'description')[0].value.description,'Held draft');
 assert.equal(Object.hasOwn(workFromPreset(enabled).inactive,'description'),false);
 assert.equal(workEntries([{...enabled,text:JSON.stringify({...JSON.parse(enabled.text),tags:[{tag:'live'}]})}],'tags').length,0,'global tag combinations do not become independent groups');
});
