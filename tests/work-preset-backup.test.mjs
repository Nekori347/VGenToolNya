import assert from 'node:assert/strict';
import test from 'node:test';
import {applyResourceChanges} from '../src/resource-changes.ts';
import {exportWorkPresetBackup,importWorkPresetBackup} from '../src/work-preset-backup.ts';
import {workFromPreset} from '../src/work-presets.ts';

const preset=(kind,id,text,note='',schema)=>({id,kind,name:id,text,note,...(schema===undefined?{}:{schema})});
const cfg=(presets=[],settings={})=>({
 presets,presetModules:{global:true,title:false,description:true,discovery:false,tags:true},
 autoCollapseDiscovery:false,groupExpanded:{},...settings
});
const schema=[{optionID:'style',label:'Style',allowMultipleSelections:false,variants:[{variantID:'cute',label:'Cute'},{variantID:'bold',label:'Bold'}]}];
const rich=JSON.stringify([{type:'paragraph',children:[{text:'A formatted line',bold:true},{type:'link',url:'https://example.test/credit',children:[{text:'Credit'}]}]}]);
const legacy=()=>{
 const value={
  type:'vgen-quick-presets',version:9,exportedAt:'2026-01-01T00:00:00Z',
  groups:[
   {id:'tags-b',name:'Folder B',tags:['VTuber',{tag:'Shared',note:'Keep this spelling'},{tag:'reactive icon',note:''}]},
   {id:'tags-a',name:'Folder A',tags:[{tag:'shared',note:'A second note'}]},
  ],
  copyPresets:{title:[{id:'t',name:'Legacy display name',value:'A portfolio title',note:'Note'}],description:[{id:'d',name:'Formatted',value:rich}]},
  discoveryPresets:[{id:'find',name:'Discovery',values:{style:'cute'},schema}],
  globalPresets:[
   {id:'g',name:'Existing global',title:'Original title',description:rich,tags:['public artwork'],discoveryValues:{style:'cute'},discoverySchema:schema},
   {id:'g2',name:'Second global',title:'Only title',tags:[]},
  ],
  settings:{modules:{title:false,tags:true,chatRead:true},autoCollapseDiscovery:false,groupExpanded:{'tags-a':false,notInFile:true},theme:'dark',clientsSettings:{collapsed:false}},
  hidden:['unrelated'],
 };
 return value;
};

test('v9 restores all resource categories, exact legacy tag data and only scoped settings',()=>{
 const input=legacy(), work=importWorkPresetBackup(JSON.stringify(input),cfg());
 assert.equal(work.source,'legacy-v9');
 assert.equal(work.added,7);
 assert.equal(work.ignored,0);
 assert.deepEqual(work.config,{presetModules:{title:false,tags:true},autoCollapseDiscovery:false,groupExpanded:{'tags-a':false}});
 assert.deepEqual(JSON.parse(JSON.stringify(work.discoverySchema)),schema);
 const applied=applyResourceChanges([],work.presetChanges);
 assert.deepEqual(applied.map(p=>p.id),['g','g2','t','d','find','tags-b','tags-a']);
 const title=applied.find(p=>p.id==='t');
 assert.equal(title.name,'A portfolio title');
 assert.equal(title.note,'Note\nLegacy display name');
 assert.equal(applied.find(p=>p.id==='d').text,rich);
 assert.deepEqual(JSON.parse(applied.find(p=>p.id==='tags-b').text),input.groups[0].tags);
 assert.deepEqual(JSON.parse(applied.find(p=>p.id==='tags-a').text),input.groups[1].tags);
 const global=workFromPreset(applied.find(p=>p.id==='g'));
 assert.deepEqual(global.tags,[{tag:'public artwork'}]);
 assert.ok(!Object.hasOwn(global,'linkedService')&&!Object.hasOwn(global,'sensitive')&&!Object.hasOwn(global,'visibility'));
 const only=workFromPreset(applied.find(p=>p.id==='g2'));
 assert.deepEqual(only,{title:'Only title',tags:[]});
 assert.deepEqual(importWorkPresetBackup(input,cfg(applied)).presetChanges,{items:[],order:undefined});
});

test('legacy merge restores authored old fields without erasing newer options, metadata, or resources',()=>{
 const newer={title:'Later note',tags:['something else'],linkedService:{enabled:true,id:'service-current'},sensitive:{enabled:true,warnings:{flashing:true}},visibility:'draft',fieldNotes:{title:'Keep field note'},extra:{future:true}};
 const first=preset('chat','phrase-first','Do not touch');
 const second=preset('chat','phrase-second','Also stay in place');
 const old=[first,preset('global','g',JSON.stringify(newer),'Later note'),second,preset('title','old-only','Retain absent resources')];
 const input=legacy(), output=importWorkPresetBackup(input,cfg(old));
 const merged=applyResourceChanges(old,output.presetChanges);
 const g=JSON.parse(merged.find(p=>p.id==='g').text);
 assert.equal(g.title,'Original title');
 for(const key of ['linkedService','sensitive','visibility','fieldNotes','extra'])assert.deepEqual(g[key],newer[key]);
 assert.deepEqual(merged.filter(p=>p.kind==='chat'),[first,second]);
 assert.ok(merged.some(p=>p.id==='old-only'));
 assert.deepEqual(importWorkPresetBackup(input,cfg(merged)).presetChanges,{items:[],order:undefined});
});

test('new native backup round-trips byte-exact presets, explicit false, omitted fields and relative order',()=>{
 const p1=preset('tags','new-first','[ " VTuber ", {"tag":"Cute","note":"One"} ]','Folder note');
 const p2=preset('global','central','{ "title": "", "tags": [], "sensitive": { "enabled": false, "warnings": {} }, "visibility": "draft" }','Global note');
 const p3=preset('description','new-last',rich,'Author note');
 const chat=preset('chat','chat-only','Not exported');
 const backup=exportWorkPresetBackup(cfg([p1,p2,chat,p3],{groupExpanded:{'new-first':false,'chat-only':true,__panel_tags:false},theme:'dark'}),schema);
 assert.equal(backup.format,'VGenToolNya-work-presets');
 assert.equal(backup.version,1);
 assert.deepEqual(backup.presets,[p1,p2,p3]);
 assert.deepEqual(JSON.parse(JSON.stringify(backup.discoverySchema)),schema);
 assert.deepEqual(backup.settings.groupExpanded,{'new-first':false,__panel_tags:false});
 for(const key of ['theme','currencyMain','keepUnread','clients'])assert.ok(!Object.hasOwn(backup.settings,key));
 const previous=[p3,chat,p2];
 const imported=importWorkPresetBackup(JSON.stringify(backup),cfg(previous));
 const restored=applyResourceChanges(previous,imported.presetChanges);
 assert.deepEqual(restored.filter(p=>p.kind!=='chat'),[p1,p2,p3]);
 assert.deepEqual(restored.filter(p=>p.kind==='chat'),[chat]);
 assert.equal(workFromPreset(restored.find(p=>p.id===p2.id)).sensitive.enabled,false);
 assert.ok(!Object.hasOwn(workFromPreset(restored.find(p=>p.id===p2.id)),'linkedService'));
});

test('rejects malformed, unrelated formats and duplicate IDs; refuses cross-category ID overwrite',()=>{
 assert.throws(()=>importWorkPresetBackup({format:'VGenToolNya-user-data',schemaVersion:1,presets:[]},cfg()),/invalidWorkPresetBackup/);
 assert.throws(()=>importWorkPresetBackup({...legacy(),groups:[{id:'g',name:'duplicate',tags:[]}]},cfg()),/invalidWorkPresetBackup/);
 assert.throws(()=>importWorkPresetBackup({...legacy(),groups:[{id:'bad',name:'bad',tags:{}}]},cfg()),/invalidWorkPresetBackup/);
 const chat=preset('chat','g','protected');
 const collision=importWorkPresetBackup(legacy(),cfg([chat]));
 assert.equal(collision.ignored,1);
 assert.deepEqual(applyResourceChanges([chat],collision.presetChanges).find(p=>p.id==='g'),chat);
});

test('native backup and old imports keep intentionally disabled fields unapplied, including exact per-tag notes',()=>{
 const record=preset('global','g',JSON.stringify({title:'Enabled title',inactive:{description:'Held draft',tags:[{tag:'Shared',note:'keep this note'}]}}),'Legacy draft');
 const native=exportWorkPresetBackup(cfg([record]));
 assert.equal(applyResourceChanges([],importWorkPresetBackup(native,cfg()).presetChanges)[0].text,record.text);
 const old=importWorkPresetBackup(legacy(),cfg([record]));
 const saved=workFromPreset(applyResourceChanges([record],old.presetChanges).find(p=>p.id==='g'));
 assert.equal(saved.title,'Original title');
 assert.equal(Object.hasOwn(saved,'description'),false);assert.equal(Object.hasOwn(saved,'tags'),false);
 assert.deepEqual(saved.inactive,{description:'Held draft',tags:[{tag:'Shared',note:'keep this note'}]});
});
