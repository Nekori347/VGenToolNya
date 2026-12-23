const assert=require('node:assert/strict'),path=require('node:path'),base=path.resolve(__dirname,'..'),{chromium}=require(base+'/node_modules/playwright'),es=require(base+'/node_modules/esbuild');
const entry=es.buildSync({stdin:{contents:'export {installAttachmentDownloads} from "./attachment-download-ui"',resolveDir:base+'/src'},bundle:true,write:false,globalName:'Audit',platform:'browser',loader:{'.css':'text'}}).outputFiles[0].text;
(async()=>{const browser=await chromium.launch({headless:true,executablePath:process.env.VGEN_TEST_CHROME});try{
 for(const mode of ['replace','stale']){
 const context=await browser.newContext();await context.route('**/*',r=>r.request().isNavigationRequest()?r.fulfill({contentType:'text/html',body:'<div class="FileLinkUploadField__Container" data-request-form-screen-item><div class="References__Container"><button class="downloadAllButton">Download all</button></div></div>'}):r.abort());const page=await context.newPage();await page.goto('https://vgen.co/creator/orders');await page.addScriptTag({content:entry});
 await page.evaluate(()=>{window.owner='orderA';window.rec={permits:0,started:0,status:0,native:0,results:[]};let grant,latest;window.permit=new Promise(r=>grant=r);window.allow=()=>grant(true);window.done=new Promise(r=>latest=r);window.complete=()=>latest({items:[{index:0,state:'complete'},{index:1,state:'complete'}]});
 Object.defineProperty(window.chrome,'runtime',{configurable:true,value:{sendMessage:async({type,...msg})=>{let value;
 if(type==='attachment-download-permission'){rec.permits++;value=await permit}
 else if(type==='attachment-download-start'){rec.started++;rec.results.push(msg.source.order);value={batch:'ticket',items:msg.files.map((_,index)=>({index,state:'started'})),positions:[0,1]}}
 else if(type==='attachment-download-status'){if(++rec.status===1)throw Error('temporary receipt error');value=await done}
 return {ok:true,value};
 }}});
 document.addEventListener('click',()=>rec.native++);document.addEventListener('nya-attachment-field-read',e=>e.target.dispatchEvent(new CustomEvent('nya-attachment-field-result',{detail:{source:{account:'test',order:owner},buyerHandle:'@test',files:['A.png','B.png'].map(filename=>({filename,url:'https://storage.vgen.co/uploads/'+filename}))}})));Audit.installAttachmentDownloads(()=>true);
 });await page.locator('button').click();await page.evaluate(()=>document.querySelector('button').replaceWith(document.querySelector('button').cloneNode(true)));
 if(mode==='replace'){await page.locator('button').click();await page.evaluate(()=>allow());await page.waitForFunction(()=>rec.started===1);await page.locator('button').click();await page.evaluate(()=>complete());await page.waitForFunction(()=>rec.status>=2);await page.waitForTimeout(70);const r=await page.evaluate(()=>rec);assert.deepEqual([r.permits,r.started,r.native,r.results.join(',')],[1,1,0,'orderA']);await page.locator('button').click();await page.waitForFunction(()=>rec.started===2);assert.equal(await page.evaluate(()=>rec.native),0)}
 else{await page.evaluate(()=>{owner='orderB';allow()});await page.waitForTimeout(150);assert.deepEqual(await page.evaluate(()=>[rec.permits,rec.started,rec.native]),[1,0,0])}
 console.log(mode,await page.evaluate(()=>rec));await context.close()
 }
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
