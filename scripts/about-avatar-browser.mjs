import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {chromium} from 'playwright';

const extension=path.resolve(process.argv[2]||'.output/chrome-mv3');
const {id}=JSON.parse(await fs.readFile('extension-identity.json','utf8'));
const settings='chrome-extension://'+id+'/options.html';
const avatarURL='https://raw.githubusercontent.com/Nekori347/VGenToolNya/main/public/about/avatar.jpg';
const key='aboutAvatarV1';
const fallback=new URL('about/avatar.jpg',settings).href;
const jpg=await fs.readFile('public/about/avatar.jpg');
const context=await chromium.launchPersistentContext('',{
 headless:true,executablePath:process.env.VGEN_TEST_CHROME||chromium.executablePath(),
 args:['--disable-extensions-except='+extension,'--load-extension='+extension],
 viewport:{width:1180,height:820}
});
const requested=[];
let mode='pending',release;
const gate=new Promise(resolve=>{release=resolve});
const snapshot=async(page,name)=>{
 if(!process.env.VGEN_VISUAL_DIR)return;
 await fs.mkdir(process.env.VGEN_VISUAL_DIR,{recursive:true});
 await page.screenshot({path:path.join(process.env.VGEN_VISUAL_DIR,name+'.png')});
};
try{
 await context.route(/^https?:/,async route=>{
  const request=route.request(),url=request.url();
  requested.push(url);
  if(url!==avatarURL)return route.abort();
  const headers={'access-control-allow-origin':'*'};
  assert.equal(request.method(),'GET');
  for(const name of ['cookie','authorization','referer'])assert.equal(await request.headerValue(name),null,name);
  if(mode==='pending')await gate;
  if(mode==='live')return route.continue();
  if(mode==='offline'||mode==='timeout')return mode==='offline'?route.abort():undefined;
  if(mode==='404')return route.fulfill({status:404,contentType:'text/plain',headers,body:'not found'});
  if(mode==='redirect')return route.fulfill({status:302,headers:{...headers,location:'https://space.bilibili.com/17409970'}});
  if(mode==='type')return route.fulfill({contentType:'text/html',headers,body:jpg});
  if(mode==='dimensions'){
   const oversized=Buffer.from(jpg);
   for(let i=2;i+8<oversized.length;){
    assert.equal(oversized[i++],255);
    const marker=oversized[i++],length=oversized.readUInt16BE(i);
    if([192,193,194].includes(marker)){oversized.writeUInt16BE(65535,i+5);break}
    i+=length;
   }
   return route.fulfill({contentType:'image/jpeg',headers,body:oversized});
  }
  if(mode==='size')return route.fulfill({contentType:'image/jpeg',headers,body:Buffer.alloc(513*1024,255)});
  if(mode==='invalid')return route.fulfill({contentType:'image/jpeg',headers,body:'not a JPEG'});
  return route.fulfill({contentType:'image/jpeg',headers,body:jpg});
 });
 const page=await context.newPage();
 const read=()=>page.evaluate(async key=>(await chrome.storage.local.get(key))[key],key);
 const set=value=>page.evaluate(async ({key,value})=>chrome.storage.local.set({[key]:value}),{key,value});
 const visit=async()=>{
  await page.locator('a[href="#about"]').click();
  await page.locator('.sf-about-avatar').waitFor();
 };
 const restart=async()=>{await page.goto(settings+'#translation');await page.reload();await page.locator('a[href="#about"]').waitFor()};
 const image=page.locator('.sf-about-avatar');
 const waitChecked=async error=>{
  for(let i=0;i<115;i++){
   const entry=await read();
   if(entry?.checkedAt>0&&entry.error===error)return;
   await new Promise(resolve=>setTimeout(resolve,75));
  }
  assert.fail('Avatar did not reach expected cache state: '+JSON.stringify((({checkedAt,error}={})=>({checkedAt,error}))(await read()))+', mode='+mode+', requests='+requested.length);
 };
 await restart();
 const priorUpdate={releaseUpdateAutoV1:false,releaseUpdateResultV1:{at:123456,error:true,index:{schema:1,stable:null,beta:null}}};
 await page.evaluate(value=>chrome.storage.local.set(value),priorUpdate);
 assert.deepEqual(requested,[],'settings startup does not request an avatar');
 await visit();
 assert.equal(await image.getAttribute('src'),fallback);
 await image.evaluate(img=>img.decode());
 await snapshot(page,'01-bundled-before-fetch');
 await page.evaluate(async()=>{
  const r=await chrome.runtime.sendMessage({type:'save-patch',config:{activeLocalePack:'builtin.en-US'}});
  if(!r.ok)throw Error(r.error);
 });
 await page.getByRole('button',{name:'Check for updates',exact:true}).waitFor();
 await page.waitForTimeout(180);
 assert.deepEqual(requested,[avatarURL],'a language remount joins the current avatar request');
 release();
 await waitChecked(false);
 const saved=(await read()).data;
 assert.match(saved,/^data:image\/jpeg;base64,/);
 await image.evaluate((img,data)=>new Promise((resolve,reject)=>{
  if(img.src===data)return resolve();
  const timer=setTimeout(()=>reject(Error('updated avatar not displayed after language remount')),3000);
  img.addEventListener('load',()=>{if(img.src===data){clearTimeout(timer);resolve()}},{once:true});
 }),saved);
 assert.equal(await image.getAttribute('src'),saved);
 assert.equal(await image.evaluate(img=>img.naturalWidth),192);
 assert.equal(await page.locator('.sf-about-avatar-link').getAttribute('href'),'https://space.bilibili.com/17409970');
 await snapshot(page,'02-github-avatar');
 await restart();await visit();
 await image.evaluate((img,data)=>new Promise((resolve,reject)=>{
  if(img.src===data)return resolve();
  const timer=setTimeout(()=>reject(Error('cache not displayed')),2500);
  img.addEventListener('load',()=>{if(img.src===data){clearTimeout(timer);resolve()}},{once:true});
 }),saved);
 assert.deepEqual(requested,[avatarURL],'fresh cache causes no HTTP request after reload');
 for(const failure of ['offline','404','redirect','type','invalid','dimensions','size','timeout']){
  mode=failure;
  await set({data:saved,checkedAt:0,error:false});
  await restart();await visit();await waitChecked(true);
  assert.equal((await read()).data,saved,failure);
  assert.equal(await image.getAttribute('src'),saved,failure);
 }
 for(const failure of ['404','offline']){
  mode=failure;
  await set({data:null,checkedAt:0,error:false});
  await restart();await visit();await waitChecked(true);
  assert.equal(await image.getAttribute('src'),fallback,failure);
 }
 assert.ok(requested.every(url=>url===avatarURL),'no Bilibili, release index, or redirected request');
 const updater=await page.evaluate(()=>chrome.storage.local.get(['releaseUpdateAutoV1','releaseUpdateResultV1']));
 assert.deepEqual(updater,priorUpdate,'avatar does not alter updater state');
 if(process.argv.includes('--live')){
  mode='live';
  await set({data:null,checkedAt:0,error:false});
  await restart();await visit();await waitChecked(false);
  assert.equal(await image.getAttribute('src'),(await read()).data);
  console.log('PASS live GitHub raw avatar in standalone Chrome settings');
 }
 console.log('PASS About-only fetch, bundled pending/fallback, cached reload, expiry/offline/HTTP/MIME/size/dimensions/redirect/timeout, unchanged update state and no Bilibili requests');
}finally{await context.close()}
