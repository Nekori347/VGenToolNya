import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {chromium} from 'playwright';

const ext=path.resolve(process.argv[2]??'.output/chrome-mv3');
const profile=await fs.mkdtemp(path.join(os.tmpdir(),'nya-verified-work-'));
const fixture=await fs.readFile('tests/fixtures/work-presets-native.html','utf8');
const browser=await chromium.launchPersistentContext(profile,{headless:true,executablePath:process.env.VGEN_TEST_CHROME||chromium.executablePath(),viewport:{width:1250,height:1000},args:['--disable-extensions-except='+ext,'--load-extension='+ext]});
const base='https://vgen.co/creator/commissions?verified=';
const ordinary='https://vgen.co/creator/portfolio';
const variants=['existing','new','other-account','wrong-commission','wrong-showcase','closed'];
const combos={title:'Combined artwork',description:'Combined description',discoveryValues:{style:'cartoon',technique:'video',vibe:['dark']},tags:['combo tag'],sensitive:{enabled:false,warnings:{}},linkedService:{enabled:false,id:''},characters:{enabled:false,refs:[]},visibility:'public'};
const rich=JSON.stringify([{type:'paragraph',children:[{text:'Chosen rich text',bold:true}]}]);
const presets=Object.entries({title:'Standalone title',description:rich,discovery:JSON.stringify({style:'manga',technique:'video',vibe:['dark']}),tags:JSON.stringify(['sample leaf','group tag']),global:JSON.stringify(combos)}).map(([kind,text])=>({id:kind+'-fixture',kind,text,name:kind,note:''}));
const attrs=n=>Object.fromEntries(Array.from({length:(n.attributes?.length??0)/2},(_,i)=>n.attributes.slice(i*2,i*2+2)));
const children=n=>[...(n.children??[]),...(n.shadowRoots??[])];
const all=n=>[n,...children(n).flatMap(all)];
const cls=(a,name)=>String(a.class||'').split(' ').includes(name);
try{
 await browser.route(/^https?:/,route=>[ordinary,ordinary+'?ordinary=new',...variants.map(v=>base+v)].includes(route.request().url())?route.fulfill({contentType:'text/html',body:fixture}):route.abort());
 const opts=await browser.newPage();await opts.goto('chrome-extension://bcnlejchifdbkmmbfgehcdoibdcmbnni/options.html');
 await opts.locator('[data-settings-shell]').waitFor();
 assert.ok((await opts.evaluate(items=>chrome.runtime.sendMessage({type:'save-patch',config:{},presetChanges:{items:items.map(after=>({id:after.id,after}))}}),presets)).ok);
 const page=await browser.newPage(),cdp=await browser.newCDPSession(page);
 async function toolbar(kind){return all((await cdp.send('DOM.getDocument',{depth:-1,pierce:true})).root).find(n=>attrs(n)['data-nya-toolbar']===kind)}
 async function click(kind,find){
  for(let i=0;i<45;i++){
   const host=await toolbar(kind), node=host&&find(all(host));
   if(node)try{
    await cdp.send('DOM.scrollIntoViewIfNeeded',{nodeId:node.nodeId});
    const {quads}=await cdp.send('DOM.getContentQuads',{nodeId:node.nodeId});
    if(quads?.length){const q=quads[0];await page.mouse.click((q[0]+q[2]+q[4]+q[6])/4,(q[1]+q[3]+q[5]+q[7])/4);return}
   }catch{}
   await page.waitForTimeout(60);
  }
  throw Error('Cannot click '+kind);
 }
 async function choose(kind){
  await click(kind,nodes=>nodes.find(n=>cls(attrs(n),'wpk-trigger')));
  await click(kind,nodes=>{const row=nodes.find(n=>attrs(n)['data-entry-id']===kind+'-fixture');return row&&all(row).find(n=>attrs(n)['data-wpk-action']==='select')});
 }
 const verify=async(kind,condition)=>{
  try{await page.waitForFunction(condition,null,{timeout:2600})}catch{
   const host=await toolbar(kind), status=host&&all(host).find(n=>cls(attrs(n),'wp-message'));
   assert.fail(`${page.url()} ${kind} failed; ${status&&all(status).map(n=>n.nodeValue).filter(Boolean).join(' ')}; ${await page.evaluate(()=>JSON.stringify({writeActions:fixtureWrites.map(a=>a.type),stamp:!!document.querySelector('#showcase').dataset.nyaWorkStamp}))}`);
  }
 };
 const tag=()=>click('tags',nodes=>nodes.find(n=>cls(attrs(n),'wp-chip')&&children(n).some(n=>n.nodeValue==='sample leaf')));
 const bulk=action=>click('tags',nodes=>nodes.find(n=>attrs(n)['data-work-tag-bulk']===action));
 for(const v of variants.slice(0,2)){
  await page.goto(base+v);
  if(v==='new')await page.reload();
  await page.locator('[data-nya-toolbar=title]').waitFor();
  assert.equal(await page.evaluate(()=>fixtureState.showcase.isModalOpen),false);
  await choose('title');await verify('title',()=>document.querySelector('#title').value==='Standalone title');
  await choose('description');await verify('description',()=>document.querySelector('#description').textContent==='Chosen rich text'&&JSON.parse(fixtureState.showcase.body.description)[0].children[0].bold===true);
  await choose('discovery');await verify('discovery',()=>document.querySelector('input[name=style][value=manga]').checked&&fixtureDiscoveryValues().vibe.includes('dark'));
  await tag();await verify('tags',()=>fixtureState.showcase.body.tags.includes('sample leaf'));
  await tag();await verify('tags',()=>!fixtureState.showcase.body.tags.includes('sample leaf'));
  await bulk('addGroup');await verify('tags',()=>fixtureState.showcase.body.tags.includes('sample leaf')&&fixtureState.showcase.body.tags.includes('group tag'));
  await bulk('removeGroup');await verify('tags',()=>!fixtureState.showcase.body.tags.includes('sample leaf')&&!fixtureState.showcase.body.tags.includes('group tag')&&fixtureState.showcase.body.tags.includes('original'));
  if(v==='new')await page.evaluate(()=>document.querySelector('#native-service').disabled=true);
  await choose('global');await verify('global',()=>document.querySelector('#title').value==='Combined artwork'&&document.querySelector('#description').textContent==='Combined description'&&document.querySelector('input[name=style][value=cartoon]').checked&&fixtureState.showcase.body.tags.join()==='combo tag'&&!document.querySelector('#native-mature').checked);
  await verify('visibility',()=>fixtureState.showcase.body.isDraft===false);
  assert.deepEqual(await page.evaluate(()=>({service:fixtureState.showcase.body.linkedServiceID,commission:fixtureState.showcase.body.commissionID,character:fixtureState.showcase.body.taggedCharacterProfiles[0]?.characterID})),{service:v==='new'?'service-one':'',commission:'commission-fixture',character:'character-one'});
  assert.deepEqual(await page.evaluate(()=>({media:fixtureState.showcase.body.showcaseItems[0].id,draft:fixtureState.showcase.body.isDraft,forbidden:fixtureWrites.some(a=>a.type==='UNEXPECTED-PUBLISH'),network:fixtureRequests.filter(r=>r.method!=='GET').length})),{media:'do-not-replace',draft:false,forbidden:false,network:0});
  if(process.env.VGEN_PRESET_SHOTS){const dir=process.env.VGEN_PRESET_SHOTS;await fs.mkdir(dir,{recursive:true});await page.screenshot({path:path.join(dir,'verified-'+v+'.png'),fullPage:true})}
  console.log(v+': title, rich text, discovery, tag +/- single and bulk, global properties all committed to the native draft');
 }
 for(const v of variants.slice(2)){
  await page.goto(base+v);await page.locator('[data-nya-toolbar=title]').waitFor();
  await choose('title');
  for(let i=0;i<30;i++){
   const host=await toolbar('title');
   if(host&&all(host).some(n=>attrs(n)['data-error']==='true'))break;
   if(i===29)assert.fail(v+': stale binding not rejected');
   await page.waitForTimeout(60);
  }
  assert.equal(await page.evaluate(()=>document.querySelector('#title').value),'Original showcase');
  console.log(v+': no draft changes');
 }
 for(const url of [ordinary,ordinary+'?ordinary=new']){
  await page.goto(url);await page.locator('[data-nya-toolbar=title]').waitFor();
  assert.equal(await page.evaluate(()=>fixtureState.showcase.isModalOpen),true);
  await choose('title');await verify('title',()=>document.querySelector('#title').value==='Standalone title');
  await choose('global');await verify('global',()=>document.querySelector('#title').value==='Combined artwork'&&fixtureState.showcase.body.tags.join()==='combo tag');
  await verify('ordinary properties',()=>!fixtureState.showcase.body.isAvailableAsService&&!fixtureState.showcase.body.hasTaggedCharacterProfiles&&!fixtureState.showcase.body.isDraft);
  console.log((url===ordinary?'existing':'new')+' ordinary portfolio: title and combined draft worked');
 }
}finally{await browser.close()}
