import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {chromium} from 'playwright';

const extension=path.resolve(process.argv[2]||'.output/chrome-mv3');
const trial=await fs.mkdtemp(path.join(os.tmpdir(),'vgen-chat-idle-'));
const browser=await chromium.launchPersistentContext(trial,{headless:true,executablePath:process.env.VGEN_TEST_CHROME||chromium.executablePath(),
 args:['--disable-extensions-except='+extension,'--load-extension='+extension,'--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND']});
const options='chrome-extension://bcnlejchifdbkmmbfgehcdoibdcmbnni/options.html#data/manage';
const site='https://vgen.co/lifecycle-fixture';
try{
 await browser.route(/^https?:/, route=>{
  if(route.request().url()!==site)return route.abort();
  return route.fulfill({contentType:'text/html',body:'<!doctype html><meta charset=utf-8><main>Anonymous lifecycle fixture</main>'});
 });
 await browser.addInitScript(()=>{
  window.chatRecordTimes=[];
  document.addEventListener('nya-command',event=>{if(event.detail?.op==='chat-records')window.chatRecordTimes.push(performance.now())});
 });
 const prefs=browser.pages()[0];await prefs.goto(options);await prefs.locator('[data-settings-shell]').waitFor();
 async function config(settings){
  for(const [featureChoice,value] of Object.entries(settings))await prefs.evaluate(async ({featureChoice,value})=>{
   const result=await chrome.runtime.sendMessage({type:'save-patch',featureChoice,config:{[featureChoice]:value}});
   if(!result.ok||result.value?.[featureChoice]!==value)throw Error(result.error||'Feature setting was not saved');
  },{featureChoice,value});
 }
 await config({chatListEnhanced:false,chatMessageCache:false,chatMessageSearch:false});
 const page=await browser.newPage();await page.goto(site);
 await page.waitForFunction(()=>window.chatRecordTimes.length>0); // configuration sync is explicit
 await page.waitForTimeout(220);
 const before=await page.evaluate(()=>window.chatRecordTimes.length);
 await page.waitForTimeout(3800);
 const idle=(await page.evaluate(()=>window.chatRecordTimes.length))-before;
 if(process.env.VGEN_EXPECT_CHAT_IDLE_FIX==='0')assert.ok(idle>=2);
 else assert.equal(idle,0,'disabled chat features do not need periodic native snapshots');
 await config({chatMessageCache:true});
 await page.bringToFront();
 await page.waitForTimeout(600);
 const enabledStart=await page.evaluate(()=>window.chatRecordTimes.length);
 await page.waitForTimeout(3800);
 const enabled=(await page.evaluate(()=>window.chatRecordTimes.length))-enabledStart;
 assert.equal(enabled,0,'enabled but static visible page must not collect periodic records');
 await page.evaluate(()=>{const chat=document.createElement('section');chat.className='str-chat__channel';chat.style='width:100px;height:100px';document.body.append(chat)});
 await page.waitForTimeout(350);
 const activeStart=await page.evaluate(()=>window.chatRecordTimes.length);
 await page.waitForTimeout(3800);
 const active=(await page.evaluate(()=>window.chatRecordTimes.length))-activeStart;
 assert.ok(active>=2,'visible chat surface keeps fallback snapshots');
 await page.evaluate(()=>document.querySelector('.str-chat__channel').remove());
 await page.waitForTimeout(350);
 const closedStart=await page.evaluate(()=>window.chatRecordTimes.length);
 await page.waitForTimeout(3800);
 const closed=(await page.evaluate(()=>window.chatRecordTimes.length))-closedStart;
 assert.equal(closed,0,'closed chat surface returns to zero periodic records');
 console.log(JSON.stringify({idle,enabled,active,closed,windowMs:3800,synthetic:true,result:'PASS'}));
}finally{await browser.close();await fs.rm(trial,{recursive:true,force:true,maxRetries:3,retryDelay:100})}
