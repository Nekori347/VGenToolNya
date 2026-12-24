'use strict';
const assert=require('node:assert/strict'), fs=require('node:fs'), path=require('node:path'), {spawnSync}=require('node:child_process');
const root=path.resolve(__dirname,'../..'), parent=path.join(root,'test-results','notifications');
fs.mkdirSync(parent,{recursive:true});const output=fs.mkdtempSync(path.join(parent,'run-'));
const names=['first17','families','orders','shop','contracts','inherited','extra'];
const counts=[22,33,20,9,56,46,74];const seen=new Set(), states=[], negatives=new Set(['wip-wrong-sub','deadline-wrong-sub','wrong-follow-phrase','wrong-milestone','wrong-title','foreign-title-same-text','wrong-checkpoint']);
for(const [i,name] of names.entries()){
 const f=path.join(output,name+'-results.json'), runner=i<5?path.join(__dirname,name+'.cjs'):path.join(root,'scripts','stage2-communication','notice-'+name+'.cjs');
 const env={...process.env,VGEN_TEST_OUTPUT:output,STAGE2_SOURCE:root,STAGE2_STRICT:'1',STAGE2_REQUIRE_ENTRY:'1',STAGE2_REUSE_PROBE:'1',STAGE2_REQUIRE_REUSE:'1',STAGE2_REVIEW_OUT:f};
 const r=spawnSync(process.execPath,[runner],{cwd:root,env,stdio:'inherit'});if(r.error)throw r.error;
 assert.equal(r.status,0,'failed '+name+'; diagnostics: '+output);
 const report=JSON.parse(fs.readFileSync(f));assert.equal(report.results.length,counts[i],name);
 for(const row of report.results){const id=row.activity??row.id, label=row.variant??row.label??row.key;assert.ok(Number.isInteger(id)&&label);seen.add(id);
 states.push({family:name,activity:id,label,protection:row.expected==='protected'||negatives.has(label)});}
 if(name==='inherited')assert.equal(report.bell.length,9);
 if(name==='extra')assert.ok(report.sameRawReuse,'same text identity changes must be exercised');
}
const actual=[...seen].sort((a,b)=>a-b), expected=require('../../tests/fixtures/notification-activities.json').cases.map(x=>x.activity).sort((a,b)=>a-b);
assert.deepEqual(actual,expected);assert.equal(actual.length,90);assert.equal(states.length,260);assert.equal(states.filter(x=>x.protection).length,20);
const summary={activityCount:actual.length,stateCount:states.length,protectionCount:20,bellCount:9,sameTextRebind:true,states};
fs.writeFileSync(path.join(output,'summary.json'),JSON.stringify(summary,null,2)+'\n');console.log('PASS: 90 activities, 260 states, 20 protection cases; 9 badge cases and same-text rebinding. Evidence: '+output);