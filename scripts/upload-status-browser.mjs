// Isolated, shipped MV3 scripts + a small React contract fixture. No real VGen session.
import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {chromium} from 'playwright';
import path from 'node:path';
import fs from 'node:fs/promises';
const ext=path.resolve('.output/chrome-mv3');
const url='https://vgen.co/fixture';
const fixture=`
import React,{useState as state} from 'react';import {createRoot} from 'react-dom/client';
const pause=ms=>new Promise(r=>setTimeout(r,ms));
let sequence=0;
async function upload(f,endpoint='commission/final-delivery-file'){
 if(window.dry)return null;
 const data=new FormData();data.append('file',f);
 const res=await fetch('/api/'+endpoint,{method:'POST',body:data}).catch(()=>null);
 if(!res)return null;
 if(res.status===401){await pause(400);return upload(f,endpoint)}
 const {delay,error,id,noId,noWrite}=await res.json();
 await pause(delay);
 return error||noId||noWrite?null:id;
}
function FileUploader({items,addFile}){
 const [busy,set]=state(false),[pending,name]=state(null);
 async function start(input){
  if(input.files.length===1){name(input);return}
  set(true);await Promise.all(Array.from(input.files).map(addFile));set(false);
 }
 return <div className="fileUploader">
 {items.map(x=><p key={x.fileID}>✓ Artwork.zip</p>)}
 <div className="addButtons"><input type="file" hidden multiple onChange={e=>start(e.target)}/>
 <button className="uploadButton" disabled={busy}>↑ Upload file</button><button disabled={busy}>Add link</button></div>
 {pending&&<aside><button id="save" disabled={busy} onClick={async()=>{set(true);await addFile(pending.files[0]);pending.value='';name(null);set(false)}}>Save</button><button id="cancel" onClick={()=>{pending.value='';name(null)}}>Cancel</button></aside>}
 </div>
}
function Area({id}){const [files,write]=state([]);if(id==='initial')window.foreign=()=>write(p=>[...p,{type:'FILE',fileID:'foreign'}]);
 return <section id={id}><h3>{id==='initial'?'Final delivery':'Additional files'}</h3><FileUploader items={files} addFile={async file=>{const fileID=await upload(file);if(fileID){const commit=()=>write(prev=>[...prev,{type:'FILE',fileID}]);if(window.late)setTimeout(commit,380);else commit()}}}/></section>
}
function Card({media,disableEditing,galleryIndex,handleUpload,isInBulkUpload,handleBulkUpload}){
 const [one,set]=state(false);
 async function start(files){if(disableEditing)return;if(files.length>1)return handleBulkUpload(galleryIndex,Array.from(files));set(true);await handleUpload(files[0]);set(false)}
 return <div onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();start(e.dataTransfer.files)}}>
 <div className="galleryItem"><div className="loadingAnimationContainer">{(one||isInBulkUpload)&&<svg/>}</div>
 <div className="topControls"><button>⠿</button><button>×</button></div>
 {media.url?'Preview':'Drop media here'}<input type="file" hidden multiple disabled={disableEditing} onChange={e=>start(e.target.files)}/></div></div>
}
function Gallery({galleryItems,handleUpload,add}){
 const [busy,set]=state(new Set);
 async function bulk(index,files){
  const indices=files.map((f,i)=>i===0?index:galleryItems.length+files.length-1-i);
  add(files.length-1);set(new Set(indices));
  await Promise.all(files.map(async(f,i)=>{await handleUpload(indices[i],f);set(old=>{let n=new Set(old);n.delete(indices[i]);return n})}));
 }
 return <div className="selectorGrid">{galleryItems.map((media,i)=><Card key={media.id} galleryItemID={media.id} galleryIndex={i} disableEditing={!!media.locked} media={media} isInBulkUpload={busy.has(i)} handleUpload={f=>handleUpload(i,f)} handleBulkUpload={bulk}/>)}</div>
}
function Media(){const [items,write]=state([{id:1,locked:true,url:'locked'},{id:2},{id:3}]);
 return <section><h3>Verified media</h3><Gallery galleryItems={items} add={n=>write(old=>[...old,...Array.from({length:n},()=>({id:++sequence+3}))])} handleUpload={async(index,file)=>{const url=await upload(file,index===1?'commission/verified-media':'discoverability/portfolio/media');if(url)write(old=>old.map((m,i)=>i===index?{...m,url}:m))}}/></section>}
const root=createRoot(document.getElementById('app'));let key=0;
window.mount=()=>root.render(<main key={++key}><Area id="initial"/><Area id="additional"/><Media/></main>);window.mount();
`;
const js=(await build({stdin:{contents:fixture,resolveDir:process.cwd(),loader:'jsx'},nodePaths:[process.env.VGEN_TEST_REACT],bundle:true,write:false,define:{'process.env.NODE_ENV':'"production"'}})).outputFiles[0].text;
const html=`<!doctype html><meta charset="utf-8"><style>*{box-sizing:border-box}html{overflow-y:scroll}body{background:#f4f4f8;color:#232336;font:15px system-ui;margin:12px}main{max-width:610px;margin:auto}section{padding:14px;border-radius:14px;background:#fff;margin-bottom:12px}h3{font-size:16px;margin:0 0 10px}button{padding:7px 12px;border-radius:20px;border:0;background:#ededf5;color:#292739;font-weight:600}.addButtons,.topControls{display:flex;gap:8px}.selectorGrid{display:grid;grid-template-columns:1fr 1fr;gap:12px}.galleryItem{background:#a9afc444;position:relative;display:grid;place-items:center;aspect-ratio:1.5;border-radius:12px;overflow:hidden;font-size:13px}.loadingAnimationContainer{position:absolute;inset:0;pointer-events:none}.loadingAnimationContainer svg{width:100%;height:100%}.topControls{position:absolute;inset:4px 4px auto;justify-content:space-between}.topControls button{padding:2px 6px}.dark body{background:#191923;color:white}.dark section{background:#30303c}</style><div id="app"></div>`;
const browser=await chromium.launchPersistentContext('',{executablePath:process.env.VGEN_TEST_CHROME,headless:true,viewport:{width:780,height:755},args:['--load-extension='+ext,'--disable-extensions-except='+ext,'--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND']});
try{
 let id=0;const queue=[];
 await browser.route(/^https?:/,async r=>{
  if(r.request().url()===url)return r.fulfill({contentType:'text/html',body:html});
  if(r.request().url().startsWith('https://vgen.co/api/')){
   const spec=queue.shift()||{delay:850};
   if(spec.network){id++;return r.abort('failed')}
   return r.fulfill({json:{...spec,id:++id,fileID:spec.noId?undefined:id},status:spec.retry?401:spec.error?500:200});
  }
  return r.abort();
 });
 const opts=await browser.newPage();opts.setDefaultTimeout(4500);
 await opts.goto('chrome-extension://bcnlejchifdbkmmbfgehcdoibdcmbnni/options.html#orders/scope');await opts.locator('[data-settings-shell]').waitFor();
 const page=await browser.newPage();page.setDefaultTimeout(3500);
 page.on('pageerror',e=>console.error(e.message));
 await page.goto(url);await page.addScriptTag({content:js});await page.waitForTimeout(550);
 const wait=ms=>page.waitForTimeout(ms),file={name:'same.bin',mimeType:'application/octet-stream',buffer:Buffer.from('test')};
 const select=(loc,n=1)=>loc.setInputFiles(Array(n).fill(file));
 const initial=page.locator('#initial input'),other=page.locator('#additional input'),cards=page.locator('.galleryItem'),media=page.locator('.galleryItem input');
 const state=page.locator('[data-nya-upload-status]'),fileState=page.locator('#initial [data-nya-upload-status]'),shot=async n=>{if(process.env.VGEN_PRESET_SHOTS){await fs.mkdir(process.env.VGEN_PRESET_SHOTS,{recursive:true});await page.screenshot({path:path.join(process.env.VGEN_PRESET_SHOTS,n+'.png')})}};
 const reset=async()=>{await page.evaluate(()=>window.mount());await wait(170);assert.equal(await state.count(),0)};
 await select(initial);await page.click('#cancel');assert.equal(await state.count(),0);assert.equal(id,0);
 await page.evaluate(()=>window.dry=true);await select(initial);await page.click('#save');await wait(120);assert.equal(await state.count(),0);assert.equal(id,0);await page.evaluate(()=>window.dry=false);
 await select(initial);await page.click('#save');await fileState.waitFor();await wait(150);
 assert.equal(await page.locator('#initial p').count(),0);assert.ok(!(await fileState.innerText()).includes('%'));
 await page.locator('#initial p').waitFor();await wait(140);console.log('single',await fileState.textContent());await fileState.waitFor({state:'detached'});
 await reset();
 const dimensions=await cards.nth(1).boundingBox();
 queue.push({delay:180},{delay:80},{delay:2350},{delay:1520,error:true},{delay:2150},{delay:1900},{delay:2000},{delay:1800},{delay:1750});
 await select(initial,5);await select(other,2);await select(media.nth(1),2);await wait(420);
 console.log('batch',await state.allTextContents());assert.match(await fileState.innerText(),/2\/5/);assert.equal(await state.count(),4);
 assert.equal(await cards.nth(0).locator('[data-nya-upload-status]').count(),0);assert.equal(await cards.nth(2).locator('[data-nya-upload-status]').count(),0);
 assert.equal((await cards.nth(1).boundingBox()).height,dimensions.height);
 await shot('upload-light');await page.setViewportSize({width:350,height:760});await page.evaluate(()=>document.documentElement.className='dark');await shot('upload-dark');
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
 await page.locator('#initial [data-error]').waitFor();assert.match(await fileState.innerText(),/4\/5/);await shot('upload-error');
 await reset();
 const drop=async index=>cards.nth(index).evaluate(el=>{const dataTransfer=new DataTransfer();dataTransfer.items.add(new File(['test'],'same.bin'));el.dispatchEvent(new DragEvent('drop',{bubbles:true,cancelable:true,dataTransfer}))});
 queue.push({delay:480,error:true});await drop(1);await page.locator('.galleryItem [data-error]').waitFor();
 await drop(1);await wait(200);assert.equal(await page.locator('.galleryItem [data-error]').count(),0);
 await wait(880);assert.equal(await state.count(),0);
 await select(media.nth(2));await wait(200);assert.equal(await state.count(),1);
 await reset();await wait(980);assert.equal(await state.count(),0);
 const option=opts.getByText(/^(Upload status|上传状态增强)$/).first();await option.waitFor();console.log('setting',await option.textContent());
 await option.click();await wait(460);await select(initial,2);await wait(240);assert.equal(await state.count(),0);
 await wait(950);assert.equal(await page.locator('#initial p').count(),2);
 await option.click();await wait(500);await select(other,2);await state.first().waitFor();await option.click();await wait(400);assert.equal(await state.count(),0);
 await option.click();await wait(400);await reset();await select(initial,2);await fileState.waitFor();
 await page.evaluate(()=>window.foreign());await wait(200);assert.ok(!(await fileState.count())||!(await fileState.innerText()).includes('1/2'));await reset();
 queue.push({network:true});await select(initial);await page.click('#save');await page.locator('#initial [data-error]').waitFor();await reset();
 for(const variant of [{noId:true},{noWrite:true}]){
  queue.push({delay:450,...variant});await select(initial);await page.click('#save');await wait(200);
  assert.equal(await page.locator('#initial p').count(),0);assert.equal(await fileState.locator('i').count(),1);
  await wait(variant.noWrite?2080:480);assert.equal(await state.count(),0);assert.equal(await page.locator('#initial p').count(),0);await reset();
 }
 await page.evaluate(()=>window.late=true);queue.push({delay:50});await select(initial);await page.click('#save');await wait(200);
 assert.equal(await fileState.locator('i').count(),1);await page.locator('#initial p').waitFor();await wait(120);assert.match(await fileState.innerText(),/上传完成/);
 await page.evaluate(()=>window.late=false);await reset();
 queue.push({retry:true},{delay:120},{delay:650});await select(initial,2);await wait(290);assert.match(await fileState.innerText(),/1\/2/);
 await wait(330);assert.match(await fileState.innerText(),/1\/2/);await wait(630);assert.match(await fileState.innerText(),/2\/2/);await reset();
 await opts.evaluate(async()=>{const {userSettings}=await chrome.storage.local.get('userSettings');await chrome.storage.local.set({userSettings:{...userSettings,activeLocalePack:'builtin.en-US',displayMode:'original',keepUnread:false,modules:{...userSettings.modules,chatRead:false}}})});
 await page.goto(url);await page.addScriptTag({content:js});await wait(600);
 await select(initial,2);await drop(1);await wait(200);assert.match(await fileState.textContent(),/Uploading/);await shot('upload-en');
 await page.evaluate(()=>history.pushState(null,'','/other'));await wait(100);assert.equal(await state.count(),0);
 console.log('PASS native callbacks, delayed commit, same names, overlap, initial + additional, gallery, drop, retry, lock, remount, toggle; requests',id);
}finally{await browser.close()}
