const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {build}=require('esbuild'),{chromium}=require('playwright');
const lane=path.resolve(__dirname,'../..'),project=path.resolve(lane,'../../..'),source=process.env.STAGE2_SOURCE||lane;
const matrix=JSON.parse(fs.readFileSync(path.resolve(project,'AgentWorkspaces/lifecycle-20261222/evidence/reliability-037/translation-audit/notification/activity-slot-matrix.json'),'utf8')).cases;
const actor='has requested to',other='Join the waitlist for',projectName='Update request forms',milestone='remove Milestone 2',service='[Deleted Service]',product='[Deleted Product]',prompt='removed',subPrompt='Final Submission',emoji='🎁',event='Check-in',nativeTime='11:59 PM PST';
const arr=(n,fn)=>Array.from({length:n},fn),a=text=>({kind:'a',children:text}),b=(...children)=>({kind:'bold',children:children.length===1?children[0]:children}),span=(...children)=>({kind:'span',children:children.length===1?children[0]:children}),frag=(...children)=>({kind:'fragment',children});
const user=(displayName,userID='A')=>({userID,displayName}), c0={clientUserID:'A',clientName:actor,projectName},c1={clientUserID:'B',clientName:other,projectName};
const model={users:[user(actor),user(other,'B')],commissions:[c0,c1]};
const cases=[];
function add(id,label,title,need,extra={},more={}){cases.push({id,label,title,need,model:{...model,...extra,activityCode:id,notificationID:label},guards:[],...more})}
for(const isClient of [true,false])for(const index of [1,3])for(const named of [true,false]){
 const m=named?milestone:'Milestone '+index,pct=62.5;
 const title=isClient?['Your '+m+' with ',a(actor),...(index===1?[' is confirmed and in queue']:[' has been unlocked ',' –',' ',' it is now '+pct+'% paid!'])]:[a(actor),index===1?' has confirmed their commission by funding '+m+'!':span(' has funded '+m,' –',' ','their commission is now '+pct+'% paid!')];
 const inline=index===1?(isClient?"You'll be notified when they mark it as WIP":'Be sure to mark as WIP when you start and request the next payment when ready'):undefined;
 add(33,'funding-'+isClient+'-'+index+'-'+named,title,[index===1?'确认':isClient?'已解锁':'已支付',named?milestone:'第 '+index+' 期款',...(index===3?[pct+'%']:[])],{relatedCommissionData:{isClient,milestoneIndex:index,...(named?{milestoneName:milestone}:{}),paymentPercentage:pct}},{inline,inlineNeed:inline?[isClient?'收到通知':'下一笔付款']:undefined,sub:isClient?projectName+' from '+actor:actor+"'s "+projectName,subNeed:[actor,projectName,isClient?'画师':'的'],guards:[actor]});
}
for(const n of [0,1,4])for(const custom of [false,true]){
 const name=custom?'custom inquiry':'Request for '+projectName,tail=' submitted a Waitlist '+name+' ';
 const title=n>1?[a(actor),' and '+n+' others submitted a Waitlist '+name+' ',' ','– check your Waitlist!']:n===1?[a(actor),' and ',a(other),tail,' – check your Waitlist!']:[actor,tail,' – check your Waitlist!'];
 add(49,'waitlist-'+n+'-'+custom,title,[custom?'自定义咨询':'候补申请','请查看',...(custom?[]:[projectName]),...(n>1?[String(n)]:[])],{users:n?model.users:[],batchedNotifications:arr(n,()=>({activityCode:49})),relatedCommissionData:{isCustomInquiry:custom}},{guards:[actor],once:n>1?'和另外 '+n+' 人':undefined});
}
for(const [n,hasService] of [[1,true],[2,true],[4,true],[1,false],[2,false]]){
 const tail=n>2?n+' services':service+(n===2?' + 1 other service':'');
 add(108,'open-waitlist-'+n+'-'+hasService,[a(actor),' just opened their waitlist for '+tail+'!'],['候补名单',n>2?String(n):hasService?service:'[已删除的服务]'],
 {followerUpdate:{services:hasService?[{serviceName:service}]:[],batchedFollowerUpdates:arr(n-1,()=>({}))}},{guards:[actor]});
}
for(const [label,ops] of [['add-named',[{operation:'ADD',name:milestone}]],['remove-default',[{operation:'REMOVE'}]],['mix',[{operation:'UPDATE'},{operation:'REMOVE',name:milestone}]],['generic',[{operation:'ADD'},{operation:'REMOVE'},{operation:'UPDATE'}]],['no-change',[{operation:'NO_CHANGE'}]]]){
 const operation=ops.map((x,j)=>x.operation==='NO_CHANGE'?'':x.operation.toLowerCase()+' '+(x.name||'Milestone '+(j+1))).filter(Boolean);
 const safe=ops.every(x=>['REMOVE','NO_CHANGE'].includes(x.operation));
 add(120,'plan-'+label,[actor,' has requested to ',operation.length===1||operation.length===2?operation.join(' and '):'update your payment plan'],['申请',({['add-named']:'新增',['remove-default']:'删除',mix:'调整',generic:'更新', ['no-change']:'更新'})[label],...(ops.some(x=>x.name)?[milestone]:[])],{relatedCommissionData:{milestoneChangeDetails:ops}},{inline:'If you don’t respond in 72 hrs, it will be '+(safe?'auto-approved':'auto-denied')+'.',inlineNeed:['72',safe?'自动通过':'自动拒绝'],sub:projectName+' from '+actor,subNeed:[actor,projectName,'画师'],guards:[actor]});
}
const contest={slug:'fixture',subPrompt,prompt,promptEmoji:emoji},stem=subPrompt+' #VGenChallenge: '+emoji;
add(144,'voting-start',[a(),'Voting for '+stem+' ',b(prompt),' has begun — get your ballots in!'],['投票已开始',subPrompt,emoji],{relatedContestData:contest},{guards:[prompt]});
for(const isVoter of [true,false])add(145,'voting-end-'+isVoter,[a(),'Voting for '+stem+' ',b(prompt),' has ended — ',isVoter?'thanks for voting!':'stay tuned for the winners!'],['投票已结束',isVoter?'感谢参与':'敬请期待'],{relatedContestData:{...contest,isVoter}},{guards:[prompt,subPrompt,emoji]});
for(const [isWinner,isHonorableMention,isVoter] of [[true,true,true],[false,true,false],[false,false,true],[false,false,false]]){
 add(146,'winner-'+isWinner+'-'+isHonorableMention+'-'+isVoter,[a(),isWinner?"CONGRATS!!! You've won ":'Winners are in for ',stem,b(prompt),isWinner?' !':' — ',isWinner?' Be sure to check out the rest of the amazing winners too~':isHonorableMention?' check out how you did~':isVoter?' did who you voted for win? 👀':' check them out!'],[isWinner?'恭喜':'获奖名单',isWinner?'其他精彩':isHonorableMention?'你的成绩':isVoter?'投票支持':'获奖作品'],{relatedContestData:{...contest,isWinner,isHonorableMention,isVoter}},{guards:[prompt,subPrompt,emoji]});
}
for(const id of [147,148])for(const state of ['none','one','many','deleted']){
 const missing=state==='deleted',productService=missing?undefined:{serviceName:service,availability:{slots:state==='none'?undefined:state==='one'?{length:1,totalRemaining:1}:{length:2,totalRemaining:7}}};
 const end=state==='one'?" – there's only 1 slot left! 👀":state==='many'?" – there's only 7 slots 👀":'!';
 const raise=state==='one'?" while slots last – there's only 1 slot left! 👀":state==='many'?" while slots last – there's only room for 7 👀":' while you can!';
 const title=id===147?frag(b(service),' just opened up for commissions – send a request to '+actor+' while you can'+end):frag('Join the waitlist for ',b(service),span(raise));
 add(id,'service-'+id+'-'+state,title,[id===147?'刚开放委托':'候补名单',...(id===147?[actor]:[]),...(state==='one'?['1 个名额']:state==='many'?['7 个名额']:[]),...(missing?['[已删除的服务]']:[])],{service:productService},{guards:missing?[]:[service]});
}
for(const [n,exists] of [[1,true],[2,false],[4,true]])add(149,'ping-service-'+n+'-'+exists,frag(b(actor),n>1?' and '+(n-1)+' other'+(n>2?'s':''):'',' joined the ping list for '+service+' – Open or Waitlist it now!'),['订阅了',exists?service:'[已删除的服务]',...(n>1?[String(n-1)]:[])],{users:arr(n,()=>user(actor)),service:exists?{serviceName:service}:undefined},{guards:[actor]});
for(const [n,exists] of [[1,true],[1,false],[3,true],[undefined,true]])add(150,'cart-'+n+'-'+exists,['You left ',(n??1)>1?a(n+' items'):exists?a(product):b(product),' from '+actor+'’s shop — don’t forget to checkout!'],['购物车','结账',...(n>1?[n+' 件商品']:exists?[product]:['[已删除的商品]'])],{relatedOrderData:{productCount:n},product:exists?{productName:product}:undefined},{guards:[actor,...(exists&&(n??1)===1?[product]:[])]});
for(const [isInitialReminder,daysLeft] of [[true,undefined],[false,1],[false,8]]){
 const initial=frag(b('Update request forms'),' with new standardized licensing to ensure your services are filterable');
 const later=frag(...(daysLeft===1?['Hurry! You only have 1 day left to ']:['You have ',daysLeft,' days left to ']),b('update request forms'),' with standardized licensing to ensure your services remain filterable');
 add(153,'licensing-'+isInitialReminder+'-'+daysLeft,frag(isInitialReminder?initial:false,!isInitialReminder&&daysLeft===1?later:false,!isInitialReminder&&daysLeft>1?later:false),['更新委托申请表','授权',...(daysLeft?[String(daysLeft)]:[])],{relatedServiceData:{isInitialReminder,daysLeft}},{guards:daysLeft>1?[String(daysLeft)]:[]});
}
for(const [rank,alt] of [['verification',true],['verification',false],['starSeller',true],['starSeller',false],['communityQuestion',false]]){
 const verified=rank==='verification',star=rank==='starSeller';
 const title=verified?(alt?['Congratulations! You’re a ',b('Verified Artist!'),' Enjoy your new badge and benefits~']:['You unlocked the ability to ',b('Get Verified!'),' Apply for your badge and benefits now~']):star?(alt?['Congrats! You’ve been reinstated as a ',b('Star Seller!'),' Isn’t it great to be back?']:['Congratulations! You’re a ',b('Star Seller!'),' Enjoy your new badge and benefits~']):['You completed the Quest: ',b(prompt,'!'),' Unknown upstream title tagline'];
 add(154,'quest-'+rank+'-'+alt,title,[verified?alt?'认证画师':'画师认证':star?'星级卖家':'完成任务'],{relatedQuestData:{questName:rank,isApplicationAccepted:verified&&alt,hasLostCompletion:star&&alt}},{guards:verified||star?[]:[prompt,'Unknown upstream title tagline']});
}
for(const [n,exists] of [[1,true],[2,false],[4,true]])add(157,'ping-product-'+n+'-'+exists,frag(b(actor),n>1?' and '+(n-1)+' other'+(n>2?'s':''):'',' joined the ping list for preview product, ',b(product),'.'),['订阅了',exists?product:'[已删除的商品]',...(n>1?[String(n-1)]:[])],{users:arr(n,()=>user(actor)),product:exists?{productName:product}:undefined},{guards:[actor,...(exists?[product]:[])]});
add(175,'removed',[a(),"Your entry to this month's #VGenChallenge: "+emoji+' ',b(prompt),' has been',' ',b('removed')],['参赛作品已被','移除'],{relatedContestData:contest},{sub:"Please update your submission & resubmit if you'd like",subNeed:['重新提交'],guards:[prompt,emoji]});
add(176,'edit-submission',["Please edit your submission for this month's #VGenChallenge: "+emoji+' ',b(prompt),' or it might get removed in the next ',b('48 hours!')],['请修改','48 小时内被移除'],{relatedContestData:contest},{guards:[prompt,emoji]});
for(const final of [true,false])for(const hasWarning of [true,false]){
 const title=final?[hasWarning?'Reminder:':'Reminder that',' ',b('Final Submission'),' for ',event,'is due tomorrow by ',nativeTime,hasWarning?' — be sure not to miss it!':'~']:['Reminder that a ',event,' ',b('Check-in ',2),' ','is due tomorrow by ',nativeTime,hasWarning?' — be sure not to miss this one!':'~'];
 add(192,'swap-due-'+final+'-'+hasWarning,title,['提醒',final?'最终提交':'进度检查', '明天',nativeTime,'前完成'],{relatedArtSwapData:{title:event,deliverableType:final?'FINAL':'CHECK_IN',checkpointIndex:1,deliverableDeadline:'2027-02-03T07:59:00.000Z',hasWarning}},{sub:hasWarning?"Since you've already missed one Check-in, this is your final warning before being kicked from the event for ghosting.":undefined,subNeed:hasWarning?['最后一次提醒']:undefined,guards:[event,nativeTime]});
}
for(const checkpointIndex of [0,1])for(const hasFeedback of [true,false]){
 const title=[hasFeedback?"Dear Santa, you've got some feedback for ":'Dear Santa, your ',event,"'s",' ',b(checkpointIndex?'second':'first',' Check-in'),hasFeedback?' — check it out~ 📫':' looks great✨ — keep up the good work~'];
 add(193,'swap-feedback-'+checkpointIndex+'-'+hasFeedback,title,['圣诞老人',checkpointIndex?'第二次':'第一次','进度检查',hasFeedback?'反馈':'做得很棒'],{relatedArtSwapData:{title:event,checkpointIndex,hasFeedback}},{sub:hasFeedback?undefined:'Thanks for staying on track with your gift',subNeed:hasFeedback?undefined:['按时推进'],guards:[event]});
}
add(33,'wrong-milestone',[a(actor),' has confirmed their commission by funding other person!'],[],{relatedCommissionData:{isClient:false,milestoneIndex:1,milestoneName:milestone}},{untouched:true});
add(154,"quest-catalog-personalizeProfile",["You completed the Quest: ",b("Personalize your profile","!")," Start your Grand Opening journey now~"],["完善个人资料","开启你的开业之旅吧～"],{relatedQuestData:{questName:"personalizeProfile"}});
add(154,"quest-catalog-discovery",["You completed the Quest: ",b("Commission Grand Opening","!")," Congratulations, you're live!"],["委托正式开张","恭喜，你已正式上线！"],{relatedQuestData:{questName:"discovery"}});
add(154,"quest-catalog-shopDiscovery",["You completed the Quest: ",b("Shop Grand Opening","!")," Congratulations, you're live!"],["商店正式开张","恭喜，你已正式上线！"],{relatedQuestData:{questName:"shopDiscovery"}});
add(144,'wrong-title',['Voting for '+stem+' ',b(prompt),' has begun — get your ballots in!'],[],{relatedContestData:contest},{untouched:true});
add(175,'foreign-title-same-text',[a(),"Your entry to this month's #VGenChallenge: "+emoji+' ',b(prompt),' has been',' ',b('removed')],[],{relatedContestData:{...contest,prompt:'different'}},{untouched:true});
add(193,'wrong-checkpoint',["Dear Santa, you've got some feedback for ",event,"'s",' ',b('first',' Check-in'),' — check it out~ 📫'],[],{relatedArtSwapData:{title:event,checkpointIndex:1,hasFeedback:true}},{untouched:true});
const ids=[...new Set(cases.map(r=>r.id))]; assert.equal(ids.length,18); assert.ok(ids.every(n=>matrix.find(q=>q.activity===n)));
const code=`
import React from 'react';import {createRoot} from 'react-dom/client';import {flushSync} from 'react-dom';
import {localize} from './localize';import {installLocaleSourceReader} from './locale/native-source';
const h=React.createElement;installLocaleSourceReader();
const draw=(x,i)=>!x||typeof x!=='object'?x:Array.isArray(x)?x.map(draw):x.kind==='a'?h('a',{key:i,href:'#fixture'},x.children):h(x.kind==='fragment'?React.Fragment:'span',x.kind==='bold'?{key:i,className:'bolded'}:{key:i},draw(x.children,0));
function Card({notification,r}){const title=Array.isArray(r.title)?h('span',null,draw(r.title,0)):draw(r.title,0);
 return h('div',{className:'Notification__Container-fixture',id:r.label},h('div',{className:'textSection'},h('p',{className:'notificationTitle'},title,!!r.inline&&h('span',{className:'inlineSubtitle'},' • ',r.inline)),r.sub?h('p',{className:'notificationSubtitle'},r.sub):null,h('p',{className:'notificationSubtitle notificationDate'},'Dec 28')))}
const subscribers=new Set();let state={notifications:{activeCategory:'All',hasUnread:true,notifications:[]}};
const store={getState:()=>state,subscribe:listener=>{subscribers.add(listener);return()=>subscribers.delete(listener)}};
const publish=next=>{state=next;for(const listener of [...subscribers])listener()};
function Provider({store,children}){return children}
const root=createRoot(document.querySelector('main'));
const render=rows=>flushSync(()=>root.render(h(Provider,{store},rows.map((r,i)=>h(Card,{key:i,notification:r.model,r})))));
window.start=rows=>{publish({...state,notifications:{...state.notifications,notifications:rows.map(r=>r.model)}});render(rows)};
window.mode=localize;window.react=React.version;
window.startReuse=({old,current,control})=>{
 window.start([old,control]);localize('localized');
 const card=document.querySelector('.notificationTitle');
 const leaf=card.querySelector('.bolded')?.firstChild??card.querySelector('span')?.firstChild??card.firstChild;
 const events=[];
 document.addEventListener('nya-notice-locale-changed',e=>events.push(e.target.id));
 window.reuseStats=()=>({text:card.textContent,same:card===document.querySelector('.notificationTitle'),
  leafRetained:leaf.isConnected,subs:subscribers.size,events:[...events]});
 window.unrelated=()=>publish({...state,unrelated:true});
 window.changeReuse=(changed,delay)=>new Promise(resolve=>{
  const rows=[changed?{...current,label:old.label}:old,control];
  const observer=new MutationObserver(()=>{});
  observer.observe(card,{subtree:true,attributes:true,childList:true,characterData:true});
  publish({...state,notifications:{...state.notifications,notifications:rows.map(r=>r.model)}});
  const commit=()=>{render(rows);const mutations=observer.takeRecords().length;observer.disconnect();resolve(mutations)};
  if(delay)requestAnimationFrame(commit);else commit();
 });
 window.unmountReuse=()=>render([]);
};
`;
function adapterPlugin(){
 return {name:'register-in-isolated-test-if-integration-not-yet-registered',setup(b){b.onLoad({filter:/notification-messages\.ts$/},({path:p})=>{
 const v=fs.readFileSync(p,'utf8');
 const before='const family=familyMessage(model,e,index);';
 const families=fs.readFileSync(path.join(path.dirname(p),'notification-families.ts'),'utf8');
 const formal=v.includes(before)&&v.includes("import {familyMessage} from './notification-families'")&&
  families.includes("import {extraReviewMessage} from './notification-extra-review-families'")&&
  families.includes('extraReviewActivities.has(id)?extraReviewMessage:null')&&
  families.includes('dispatch(model,slots,plain)');
 if(process.env.STAGE2_REQUIRE_ENTRY==='1'){
  if(!formal||process.env.STAGE2_EXTRA_DISABLED==='1')throw Error('production notificationMessage → familyMessage → extraReviewMessage is not registered');
  return null;
 }
 if(formal||v.includes('extraReviewMessage')||process.env.STAGE2_EXTRA_DISABLED==='1')return null;
 if(!v.includes(before))throw Error('notification family call not found; integration changed');
 const pre="import {extraReviewMessage} from './notification-extra-review-families';\nimport {noticeSlots} from './notification-renderer-slots';\n";
 const added="const reviewSlots=noticeSlots(e,index);const extraReview=reviewSlots&&extraReviewMessage(model,reviewSlots,reviewPlain);if(extraReview)return extraReview;\n ";
 const i18n="\nimport {englishPack as reviewPack} from './packs';\nfunction reviewPlain(key,original,values={}){if(typeof original!=='string')return null;const messageId='notification.'+key, template=reviewPack.messages[messageId];if(typeof template!=='string')return null;const expected=template.replace(/\\{(\\w+)\\}/g,(t,k)=>typeof values[k]==='string'||typeof values[k]==='number'?String(values[k]):t);return original===expected?{messageId,values,expected:original}:null;}\n";
 return {contents:pre+v.replace(before,added+before)+i18n,loader:'ts',resolveDir:path.dirname(p)};
 });}};
}
const exact=(a,b)=>JSON.stringify(a)===JSON.stringify(b), includes=(s,words)=>words.every(w=>s.includes(w));
(async()=>{
 const js=(await build({stdin:{contents:code,resolveDir:path.join(source,'src'),loader:'ts'},nodePaths:[path.join(project,'AgentWorkspaces/VGenToolNya-036-BusinessMedia/node_modules')],bundle:true,write:false,format:'iife',platform:'browser',plugins:[adapterPlugin()],define:{'process.env.NODE_ENV':'"production"','import.meta.env.DEV':'false'}})).outputFiles[0].text;
 const browser=await chromium.launch({headless:true,executablePath:path.join(project,'.cache/browsers/chromium-1254/chrome-win64/chrome.exe')});
 try{
 const context=await browser.newContext({viewport:{width:1000,height:960}});const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));await context.route('**/*',r=>r.request().isNavigationRequest()&&r.request().url()==='https://vgen.co/fixture'?r.fulfill({contentType:'text/html',body:'<!doctype html><main></main>'}):r.abort());await context.routeWebSocket('**/*',w=>w.close());
 await page.goto('https://vgen.co/fixture');await page.addScriptTag({content:js});await page.evaluate(rows=>start(rows),cases);
 const grab=()=>page.evaluate(()=>{const get=e=>{if(!e)return {base:'',hint:''};const c=e.cloneNode(true);c.querySelectorAll('[data-nya-i18n]').forEach(n=>n.remove());return {base:c.textContent,hint:[...e.querySelectorAll('small[data-nya-i18n]')].map(n=>n.textContent).join(' ')}};
 return Object.fromEntries([...document.querySelectorAll('[class*="Notification__Container"]')].map(e=>[e.id,{title:get(e.querySelector('.notificationTitle')),sub:get(e.querySelector('.notificationSubtitle:not(.notificationDate)')),date:get(e.querySelector('.notificationDate')),anchor:[...e.querySelectorAll('a')].map(a=>[a.getAttribute('href'),get(a).base])}]))});
 const original=await grab(),modes={};
 const out=process.env.STAGE2_REVIEW_OUT||path.join(__dirname,'notice-extra-results.json');
 for(const mode of ['localized','bilingual','original']){await page.evaluate(m=>window.mode(m),mode);await page.waitForTimeout(300);modes[mode]=await grab();if(process.env.STAGE2_SCREENSHOTS==='1')await page.screenshot({path:path.join(path.dirname(out),'notice-extra-'+mode+'.png'),fullPage:true});}
 const results=cases.map(c=>{const o=original[c.label],z=modes.localized[c.label],y=modes.bilingual[c.label],r=modes.original[c.label];
 const checks={restore:exact(r,o),baseBilingual:y.title.base===o.title.base,protected:includes(z.title.base,c.guards),date:z.date.base!==o.date.base&&y.date.base===o.date.base&&!!y.date.hint};
 checks.template=c.untouched?exact(z.title,o.title)&&exact(y.title,o.title):includes(z.title.base,c.need)&&includes(y.title.hint,c.need.filter(x=>!c.guards.includes(x)));
 if(c.inlineNeed)checks.inline=includes(z.title.base,c.inlineNeed)&&includes(y.title.hint,c.inlineNeed);
 if(c.subNeed)checks.subtitle=includes(z.sub.base,c.subNeed)&&includes(y.sub.hint,c.subNeed)&&y.sub.base===o.sub.base;
 if(c.once)checks.once=z.title.base.split(c.once).length===2&&y.title.hint.split(c.once).length===2;
 checks.safeAnchors=z.anchor.every(([href,label],i)=>href===o.anchor[i]?.[0]&&(label===o.anchor[i]?.[1]||c.id===150&&/^[0-9]+ items$/.test(o.anchor[i][1])))&&exact(y.anchor,o.anchor);
 return {activity:c.id,label:c.label,checks,failed:Object.keys(checks).filter(k=>!checks[k])};});
 let sameRawReuse;
 if(process.env.STAGE2_REUSE_PROBE==='1'){
  const old=cases.find(x=>x.label==='service-147-deleted'),current=cases.find(x=>x.label==='service-147-none'),control=cases.find(x=>x.label==='service-149-live')||cases.find(x=>x.id===149);
  await page.evaluate(rows=>window.startReuse(rows),{old,current,control});await page.waitForTimeout(100);
  const before=await page.evaluate(()=>window.reuseStats());
  await page.evaluate(()=>window.unrelated());await page.waitForTimeout(100);
  const unrelated=await page.evaluate(()=>window.reuseStats());
  const nativeMutations=await page.evaluate(()=>window.changeReuse(true,false));await page.waitForTimeout(100);
  const after=await page.evaluate(()=>window.reuseStats());
  const delayedMutations=await page.evaluate(()=>window.changeReuse(false,true));await page.waitForTimeout(100);
  const delayed=await page.evaluate(()=>window.reuseStats());
  await page.evaluate(()=>mode('original'));await page.waitForTimeout(100);
  const original=await page.evaluate(()=>window.reuseStats());
  await page.evaluate(()=>mode('bilingual'));await page.waitForTimeout(100);
  const bilingual=await page.evaluate(()=>window.reuseStats());
  const bilingualMutations=await page.evaluate(()=>window.changeReuse(true,false));await page.waitForTimeout(100);
  const bilingualAfter=await page.evaluate(()=>window.reuseStats());
  await page.evaluate(()=>window.unmountReuse());await page.waitForTimeout(100);
  const unmounted=await page.evaluate(()=>window.reuseStats());
  sameRawReuse={before,unrelated,nativeMutations,after,delayedMutations,delayed,original,bilingual,bilingualMutations,bilingualAfter,unmounted};
 }
 const failed=results.filter(r=>r.failed.length), output={scope:'Real Chromium and current production React committed-owner/localization code; synthetic, public native-renderer-shaped data; network deliberately unavailable.',source,react:await page.evaluate(()=>window.react),errors,activities:ids,results,original,modes,sameRawReuse};
 fs.writeFileSync(out,JSON.stringify(output,null,2)+'\n');
 console.log(JSON.stringify({cases:results.length,n:ids.length,passed:results.length-failed.length,errors,sameRawReuse,failed:failed.map(r=>[r.activity,r.label,r.failed,modes.localized[r.label].title.base,modes.bilingual[r.label].title.hint,modes.localized[r.label].sub.base])}));
 if(process.env.STAGE2_STRICT==='1'){assert.deepEqual(errors,[]);assert.deepEqual(failed,[]);}
 if(process.env.STAGE2_REQUIRE_REUSE==='1'){
   const s=sameRawReuse;
   assert.ok(s.before.text.includes('[已删除的服务]')&&s.before.subs===1);
   assert.deepEqual(s.unrelated,s.before);
   assert.equal(s.nativeMutations,0);
   assert.ok(s.after.same&&s.after.leafRetained&&s.after.text.includes('[Deleted Service]')&&!s.after.text.includes('[已删除的服务]'));
   assert.deepEqual(s.after.events,['service-147-deleted']);
   assert.equal(s.delayedMutations,0);
   assert.ok(s.delayed.same&&s.delayed.text.includes('[已删除的服务]'));
   assert.deepEqual(s.delayed.events,['service-147-deleted','service-147-deleted']);
   assert.equal(s.original.subs,0);
   assert.ok(s.bilingual.subs===1&&s.bilingual.text.includes('[Deleted Service]')&&s.bilingual.text.includes('[已删除的服务]'));
   assert.equal(s.bilingualMutations,0);
   assert.ok(s.bilingualAfter.same&&s.bilingualAfter.text.includes('[Deleted Service]')&&!s.bilingualAfter.text.includes('[已删除的服务]'));
   assert.equal(s.unmounted.subs,0);
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
