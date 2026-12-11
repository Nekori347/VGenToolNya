import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {chromium} from 'playwright';

const ext=path.resolve(process.argv[2]??'.output/chrome-mv3');
const chrome=process.env.VGEN_TEST_CHROME||chromium.executablePath();
const profile=await fs.mkdtemp(path.join(os.tmpdir(),'nya-work-beta-'));
const fixture=await fs.readFile('tests/fixtures/work-presets-native.html','utf8');
const browser=await chromium.launchPersistentContext(profile,{headless:true,executablePath:chrome,viewport:{width:1250,height:900},args:['--disable-extensions-except='+ext,'--load-extension='+ext]});
const id='bcnlejchifdbkmmbfgehcdoibdcmbnni';
const target='https://vgen.co/creator/portfolio';
const evidence=process.env.VGEN_PRESET_SHOTS;
try{
 await browser.route(/^https?:/,route=>route.request().url()===target?route.fulfill({contentType:'text/html',body:fixture}):route.abort());
 const opts=await browser.newPage();await opts.goto('chrome-extension://'+id+'/options.html');
 await opts.locator('[data-settings-shell]').waitFor();
 const response=await opts.evaluate(items=>chrome.runtime.sendMessage({type:'save-patch',config:{},presetChanges:{items:items.map(after=>({id:after.id,after}))}}),[
  {id:'title-beta',name:'Title',kind:'title',text:'Beta draft example',note:''},
  {id:'all-beta',name:'Combined',kind:'global',text:JSON.stringify({title:'Combination draft example',tags:['example','safe'],description:'Style example'}),note:''},
 ]);
 assert.ok(response.ok);
 const page=await browser.newPage();await page.goto(target);
 const cdp=await browser.newCDPSession(page);
 const toMap=(n)=>Object.fromEntries(Array.from({length:(n.attributes?.length??0)/2},(_,i)=>n.attributes.slice(i*2,i*2+2)));
 const tree=async()=>((await cdp.send('DOM.getDocument',{depth:-1,pierce:true})).root);
 function descendants(node){return [node,...(node.children??[]).flatMap(descendants),...(node.shadowRoots??[]).flatMap(descendants)]}
 async function click(kind,predicate){
  for(let attempt=0;attempt<45;attempt++){
   const toolbar=descendants(await tree()).find(n=>toMap(n)['data-nya-toolbar']===kind);
   const hit=toolbar&&descendants(toolbar).filter(n=>predicate(toMap(n),n));
   for(const n of hit??[]){
    try{
     const {quads}=await cdp.send('DOM.getContentQuads',{nodeId:n.nodeId});
     if(!quads?.length)continue;
     const q=quads[0], [x,y]=[(q[0]+q[2]+q[4]+q[6])/4,(q[1]+q[3]+q[5]+q[7])/4];
     if(x<1||y<1||x>=1250||y>=900)continue;
     await page.mouse.click(x,y);return;
    }catch{}
   }
   await page.waitForTimeout(50);
  }
  throw Error('No visible '+kind+' target');
 }
 const klass=(a,k)=>String(a.class||'').split(' ').includes(k);
 const choose=async kind=>{
  await click(kind,a=>klass(a,'wpk-trigger'));
  await click(kind,a=>a['data-wpk-action']==='select');
 };
 await page.locator('[data-nya-toolbar=title]').waitFor();
 assert.equal(await page.evaluate(()=>fixtureState.showcase.body.title),'Original showcase');
 await choose('title');
 await page.waitForFunction(()=>fixtureState.showcase.body.title==='Beta draft example');
 await choose('global');
 await page.waitForFunction(()=>fixtureState.showcase.body.title==='Combination draft example'&&fixtureState.showcase.body.tags.includes('safe'));
 assert.equal(await page.evaluate(()=>fixtureWrites.filter(a=>a.type==='UNEXPECTED-PUBLISH').length),0);
 if(evidence){await fs.mkdir(evidence,{recursive:true});await page.screenshot({path:path.join(evidence,'beta-native-work-broker.png')})}
 console.log('Built extension worker: trusted native title and combined draft applied; no publishing.');
}finally{await browser.close()}

