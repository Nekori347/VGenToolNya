import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {chromium} from 'playwright';

// This loads the shared runtime against site-shaped order and chat surfaces,
// with deterministic review replies. Chrome never contacts an actual VGen account.
const result=await build({stdin:{contents:[
 "import {installClientReviewSignals} from './src/client-review-signals.ts';",
 "window.installClientReviewSignals=installClientReviewSignals;"
].join('\n'),resolveDir:process.cwd()},bundle:true,write:false,format:'iife'});
const browser=await chromium.launch({channel:process.env.VGEN_TEST_CHROME||'chrome',headless:true});
try{
 const page=await browser.newPage({viewport:{width:1050,height:670}});
 await page.setContent([
  '<style>body{font:16px system-ui;background:#292936;color:white}section{padding:22px;border-radius:14px;margin:18px;background:#313241}button{padding:8px 14px}.userInfo{display:inline-block;padding:12px}</style>',
  '<section class="CommissionModal__Container"><div class="userInfoGroup"><div class="userDetailsContainer">Order customer</div><div class="ClientReviewsPreview__Container"><button class="clientReviewStats"><span class="clientReviewsPercent"></span></button></div></div></section>',
  '<section class="ChatModal__Container"><div class="ChatModalHeader__Container"><span class="userInfo">Chat customer</span></div><div class="expandableSection"><div class="ChatModalInfoPanelUserDetails__Container"><button class="reviewStats"><span class="reviewPercent"></span></button></div></div></section>',
  '<div id="away">Outside</div>'
 ].join(''));
 await page.addScriptTag({content:result.outputFiles[0].text});
 await page.evaluate(()=>{
  const state={session:{userID:'artist'},notifications:{hasUnread:false,notifications:[],activeCategory:'All'}};
  const callbacks=new Set();
  const store={getState:()=>state,subscribe:fn=>{callbacks.add(fn);return ()=>callbacks.delete(fn);}};
  const peer=(id,rate)=>({userID:id,clientReviewStats:{totalReviews:1,percentagePositive:rate}});
  const native=(el,props)=>{el.__reactProps$fixture=props;el.__reactFiber$fixture={memoizedProps:props,return:{memoizedProps:{store}}};};
  window.calls=[];window.pending={};
  window.setOrder=(id,percent)=>{
   state.commission={isModalOpen:true,body:{commissionID:'order',clientUserID:id},clientUser:peer(id,percent)};
   native(document.querySelector('.ClientReviewsPreview__Container'),{children:[{}, {props:{isOpen:false,clientUserID:id,totalReviews:1,percentThumbsUp:percent}}]});
   const span=document.querySelector('.clientReviewsPercent');span.textContent=percent+'%';native(span,{children:span.textContent});
   callbacks.forEach(cb=>cb());
  };
  window.setChat=(id,percent)=>{
   const c={cid:'chat-'+id,state:{members:{artist:{user_id:'artist'},peer:{user_id:id}}}};
   const user=peer(id,percent);
   state.chat={isModalOpen:true,selectedChannel:c,chatData:{user}};
   native(document.querySelector('.ChatModalHeader__Container'),{channel:c,user});
   native(document.querySelector('.ChatModalInfoPanelUserDetails__Container'),{hideClientReviews:false,user});
   const span=document.querySelector('.reviewPercent');span.textContent=percent+'%';native(span,{children:span.textContent});
   callbacks.forEach(cb=>cb());
  };
  window.respond=(id,kind)=>pending[id]?.(kind==='failure'?{status:503,body:[]}:{status:200,body:kind==='empty'?[]:[
   {clientReviewID:'review-'+id,clientUserID:id,wouldRecommend:kind!=='negative',reviewText:'Feedback for '+id}
  ]});
  setOrder('all-positive',100);setChat('chat-negative',80);
  installClientReviewSignals(document,()=>({size:1,get:path=>{
   const id=path.match(/\/client\/([^?]+)/)[1];calls.push(id);
   return new Promise(resolve=>pending[id]=resolve);
  }})).configure({enabled:true,labels:{heading:'Not recommended',loading:'Loading',error:'Unavailable',empty:'No negative reviews',noText:'No written details'}});
 });
 const box=page.locator('[data-nya-client-review-popup]'),order=page.locator('button.clientReviewStats'),chat=page.locator('button.reviewStats');
 const out=page.locator('#away');
 const notMounted=async()=>{await page.waitForTimeout(110);assert.equal(await box.count(),0);};
 const respond=(id,kind)=>page.evaluate(([a,b])=>respond(a,b),[id,kind]);
 const orderTo=async(id,p)=>{await out.hover();await page.evaluate(([i,n])=>setOrder(i,n),[id,p]);await page.waitForTimeout(260);};
 const waitCall=id=>page.waitForFunction(x=>calls.includes(x),id);
 await page.waitForSelector('.clientReviewStats[data-nya-client-tone="positive"]');
 await page.waitForSelector('.ChatModalHeader__Container[data-nya-client-rating="header"]');
 await page.waitForSelector('.expandableSection[data-nya-client-rating="right"]');
 await page.locator('.ChatModalHeader__Container .userInfo').hover();
 await notMounted();assert.deepEqual(await page.evaluate(()=>calls),[]);
 await order.hover();await waitCall('all-positive');await notMounted();
 await respond('all-positive','positive');await notMounted();
 assert.equal(await order.getAttribute('data-nya-client-tone'),'positive');
 await out.hover();await order.hover();await notMounted();
 assert.equal(await page.evaluate(()=>calls.filter(id=>id==='all-positive').length),1);
 await chat.hover();await waitCall('chat-negative');await notMounted();
 await respond('chat-negative','negative');await box.waitFor();assert.match(await box.innerText(),/Feedback for chat-negative/);
 assert.equal(await chat.getAttribute('data-nya-client-tone'),'orange');
 if(process.env.VGEN_REVIEW_SHOT)await page.screenshot({path:process.env.VGEN_REVIEW_SHOT});
 await orderTo('failure',90);await order.hover();await waitCall('failure');await respond('failure','failure');await notMounted();
 await orderTo('empty',90);await order.hover();await waitCall('empty');await respond('empty','empty');await notMounted();
 await orderTo('old-peer',85);await order.hover();await waitCall('old-peer');
 await page.evaluate(()=>{setOrder('new-peer',85);respond('old-peer','negative');});
 await notMounted();await order.hover();await waitCall('new-peer');await notMounted();
 await respond('new-peer','negative');await box.waitFor();assert.match(await box.innerText(),/Feedback for new-peer/);assert.doesNotMatch(await box.innerText(),/old-peer/);
 await page.evaluate(()=>setOrder('departed',85));await notMounted();await order.hover();await waitCall('departed');
 await out.hover();await respond('departed','negative');await notMounted();
 await order.hover();await box.waitFor();assert.match(await box.innerText(),/Feedback for departed/);
 assert.equal(await page.evaluate(()=>calls.filter(id=>id==='departed').length),1);
 console.log('Shared review popup Chrome: order/chat, no mount while pending/positive/empty/error, hover-only, cache, customer switch, and pointer departure passed.');
}finally{await browser.close();}
