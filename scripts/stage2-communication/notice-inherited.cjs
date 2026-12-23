// Tests known, pre-existing typed paths independently of the new notification families.
// Source shape: captured public Notification renderer (module 127233); model values are synthetic.
// Runs actual React 19 committed DOM and production UI source reader/localizer and badge/drawer.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {buildSync}=require('esbuild'),{chromium}=require('playwright');
const lane=path.resolve(__dirname,'../..'),project=path.resolve(lane,'../../..');
const source=process.env.STAGE2_SOURCE?path.resolve(process.env.STAGE2_SOURCE):lane, out=process.env.STAGE2_REVIEW_OUT||path.join(__dirname,'notice-inherited-results.json');
const catalog=JSON.parse(fs.readFileSync(path.resolve(project,'AgentWorkspaces/lifecycle-20261222/evidence/reliability-037/translation-audit/notification/activity-slot-matrix.json'),'utf8')).cases;
const actor='Read their review',actor2='followed you',projectName='Guaranteed Delivery has passed',service='Follow back',character='tagged',concept='Save';
const user=displayName=>({displayName}),link=text=>({link:text}),fragment=(...children)=>({fragment:children});
const artistSub=projectName+' from '+actor,clientSub=actor+"'s "+projectName;
const deadline='After this, and only if they request one, your client will be entitled to a full refund.';
const deadlineTomorrow='After tomorrow, and only if they request one, your client will be entitled to a full refund.';
const rows=[];
const add=(id,key,title,match,model={},other={})=>rows.push({id,key,title,match,model,guards:[],...other});
add(1,'wip',[link(actor),' just marked your commission as WIP',' – '," they'll be in touch soon!"],['标为制作中','联系'],{}, {sub:artistSub,subMatch:['画师',projectName,actor]});
for(const [name,batch,guest,custom] of [['single',0,false,false],['guest-custom',0,true,true],['pair',1,false,false],['group',3,false,false]]){
 const a=guest?'– will you accept?':link(actor),tail=custom?'custom inquiry':'Request for '+projectName;
 const title=batch>1?[a,' and '+batch+' others submitted a '+tail+' ',' ','– will you accept?']:batch===1?[a,' and ',link(actor2),' submitted a '+tail+' ',' – will you accept?']:[a,' submitted a '+tail+' ',' – will you accept?'];
 add(29,'request-'+name,title,[custom?'自定义咨询':'委托申请','是否接受',...(custom?[]:[projectName]),...(batch>1?[String(batch)]:[])],{relatedCommissionData:{isCustomInquiry:custom},batchedNotifications:batch?Array.from({length:batch},()=>({activityCode:29})):undefined},{guards:guest?['– will you accept?']:[],singleCopy:batch>1?'和另外 3 人提交':undefined});
}
for(const isClient of [false,true])for(const instant of [false,true]){
 add(30,'confirmed-'+isClient+'-'+instant,[instant?'(Instant order) ':'',isClient?fragment('Your commission with ',link(actor),' is confirmed and in queue'):fragment(link(actor)," has confirmed their commission and it's now in your queue!")],['已确认','队列',...(instant?['直接下单']:[])],{relatedCommissionData:{isClient},commissions:[{projectName,requestProcess:instant?'INSTANT_ORDER':'STANDARD'}]},{inline:isClient?"You'll be notified when they mark it as WIP":'Be sure to mark as WIP when you start',inlineMatch:[isClient?'收到通知':'记得标为制作中'],sub:isClient?artistSub:clientSub,subMatch:[actor,projectName,isClient?'画师':'的']});
}
add(30,'confirmed-guest',['',fragment(actor," has confirmed their commission and it's now in your queue!")],['已确认','队列'],{relatedCommissionData:{isClient:false},users:[],commissions:[{projectName,clientName:actor}]},{guards:[actor],inline:'Be sure to mark as WIP when you start',inlineMatch:['标为制作中'],sub:clientSub,subMatch:[actor,projectName,'的']});
for(const isClient of [true,false]){
 add(47,'review-reminder-'+isClient,isClient?'5 days left to leave a review for '+actor:'Review period will end in 5 days',['5','评价',...(isClient?[actor]:[])],{relatedCommissionData:{isClient}},{sub:isClient?artistSub:clientSub,subMatch:[actor,projectName,isClient?'画师':'的']});
 add(48,'review-ended-'+isClient,'Review period for your commission with '+actor+' has ended',['评价期已结束',actor],{relatedCommissionData:{isClient}},{inline:'Read their review',inlineMatch:['查看对方的评价'],sub:isClient?artistSub:clientSub,subMatch:[actor,projectName,isClient?'画师':'的']});
}
add(82,'deadline-seven','7 days until Guaranteed Delivery (Dec 28)',['7','12月28日','保证交付'],{},{inline:deadline,inlineMatch:['全额退款'],sub:clientSub,subMatch:[actor,projectName,'的']});
for(const n of [1,2,4]){
 const word=n===1?'it':'them',caption=(n===1?service:n===2?service+' + 1 other service!':n+' services!');
 add(91,'service-'+n,[link(actor),' just opened commissions for '+caption+' ',n>2?' ':' –',n>2?'– ':' ',' request '+word+' while you can!'],['开放','委托','提交申请',...(n>2?[String(n)]:[service])],{followerUpdate:{services:[{serviceName:service}],batchedFollowerUpdates:Array.from({length:n-1},()=>({}))}});
}
for(const n of [0,1,3]) add(107,'follow-'+n,n>1?[link(actor2),' and '+n+' others followed you']:n===1?[link(actor2),' and ',link(actor),' followed you']:[link(actor2),' followed you'],['关注了你',...(n>1?[String(n)]:[])],{users:[user(actor2),user(actor)],batchedNotifications:n?Array.from({length:n},()=>({activityCode:107})):undefined},{cta:n===0,ctaMatch:n===0?'回关':null});
for(const held of [false,true])for(const guest of [false,true]){
 const amount=held?'':'€1,234.56';
 add(110,'boost-'+held+'-'+guest,[guest?actor:link(actor),' sent you a '+amount+' boost!'],['打赏',...(amount?[amount]:[])],{users:guest?[]:[user(actor)],relatedCommissionData:{isOnHold:held},commissions:[{clientName:actor,projectName}]},{sub:clientSub,subProtected:true,guards:guest?[actor]:[]});
}
for(const already of [false,true])for(const verified of [false,true]){
 const who=link(character+': '+concept+'’s'),kind=verified?'commission':'work';
 add(132,'featured-'+already+'-'+verified,already?['Your '+kind+' is now featured in ',who,' gallery']:[link(actor),' tagged and featured your '+kind+' in ',who,' gallery'],[verified?'委托':'作品','作品集',character+': '+concept+'的'],{relatedCharacterData:{wasShowcaseAlreadyTagged:already},showcase:{isFromVerifiedCommission:verified},character:{displayName:character},characterConcept:{displayName:concept},galleryPiece:{title:' gallery'}},{sub:' gallery',subProtected:true,possessive:true});
}
for(const [curator,triggered,verified] of [[false,false,false],[true,false,false],[true,false,true],[true,true,true]]){
 const tail=curator&&!triggered?' in a '+(verified?'verified':'')+' showcase':' in '+(curator?'their':'your')+' '+(verified?'commission':'work');
 add(134,'tagged-'+curator+'-'+triggered+'-'+verified,[link(actor),' tagged ',link(character+': '+concept),tail],['标注了',curator&&!triggered?'作品展示':verified?'委托':'作品'],{relatedCharacterData:{isCurator:curator,isTriggeredByArtist:triggered},showcase:{isFromVerifiedCommission:verified,title:' tagged '},character:{displayName:character},characterConcept:{displayName:concept}},{sub:' tagged ',subProtected:true});
}
for(const mode of ['profile','guest','deleted-product','named-like-fallback']){
 const productName=mode==='named-like-fallback'?'[Deleted Product]':'Read their review';
 add(140,'product-review-'+mode,[mode==='profile'?link(actor):actor,' left a Review for '+(mode==='deleted-product'?'[Deleted Product]':productName)+'!'],['评价！',mode==='deleted-product'?'[已删除的商品]':productName],{users:mode==='profile'?[user(actor)]:[],order:{clientName:actor},...(mode==='deleted-product'?{}:{product:{productName}})},{sub:mode==='deleted-product'?'[Deleted Product]':productName,subProtected:mode!=='deleted-product',subMatch:mode==='deleted-product'?['[已删除的商品]']:undefined,guards:mode==='profile'?[]:[actor]});
}
add(151,'deadline-one','1 day until Guaranteed Delivery (Dec 28)',['1','12月28日','保证交付'],{},{inline:deadlineTomorrow,inlineMatch:['全额退款'],sub:clientSub,subMatch:[actor,projectName,'的']});
add(91,'service-deleted',[link(actor),' just opened commissions for [Deleted Service] ',' –',' ',' request it while you can!'],['开放','委托','提交申请','[已删除的服务]'],{followerUpdate:{services:[]}});
add(91,'service-same-name',[link(actor),' just opened commissions for [Deleted Service] ',' –',' ',' request it while you can!'],['开放','委托','提交申请','[Deleted Service]'],{followerUpdate:{services:[{serviceName:'[Deleted Service]'}]}});
add(132,'featured-deleted-character',['Your work is now featured in ',{bold:'[Deleted Character]’s'},' gallery'],['你的作品','[已删除的角色]','作品集'],{relatedCharacterData:{wasShowcaseAlreadyTagged:true},showcase:{isFromVerifiedCommission:false}},{sub:' gallery',subProtected:true});
add(132,'featured-real-same-char',['Your work is now featured in ',link('[Deleted Character]’s'),' gallery'],['你的作品','[Deleted Character]的','作品集'],{relatedCharacterData:{wasShowcaseAlreadyTagged:true},showcase:{isFromVerifiedCommission:false},character:{displayName:'[Deleted Character]'}},{sub:' gallery',subProtected:true,possessive:true});
add(134,'tagged-deleted-character',[link(actor),' tagged ',{bold:'[Deleted Character]'},' in your work'],['标注了','[已删除的角色]','作品'],{showcase:{isFromVerifiedCommission:false,title:' tagged '}},{sub:' tagged ',subProtected:true});
add(1,'wip-wrong-sub',[link(actor),' just marked your commission as WIP',' – '," they'll be in touch soon!"],['标为制作中','联系'],{},{sub:projectName,subProtected:true});
add(151,'deadline-wrong-sub','1 day until Guaranteed Delivery (Dec 28)',['保证交付'],{},{inline:deadlineTomorrow,inlineMatch:['全额退款'],sub:projectName,subProtected:true});
// Guard against a coincident fixed sentence from a different activity, inserted as a real anchor value.
add(107,'wrong-follow-phrase',[link('Guaranteed Delivery has passed'),' delivery/review look-alike'],[],{},{protectedTitle:true});
const fixtures=rows.map(r=>({...r,shape:catalog.find(q=>q.activity===r.id)?.caseOffset??null,model:{activityCode:r.id,notificationID:r.key,users:[user(actor)],commissions:[{projectName,clientName:actor}],...r.model}}));
assert.equal(new Set(fixtures.map(r=>r.id)).size,13);assert.ok(fixtures.every(r=>r.shape));
const entry=
"import React from 'react';import {createRoot} from 'react-dom/client';import {flushSync} from 'react-dom';\n"+
"import {localize,disposeLocale} from './localize';import {installLocaleSourceReader} from './locale/native-source';\n"+
"import {createNotificationBadge} from './notification-badge';import {createNotificationDrawer} from './notification-drawer';\n"+
"const h=React.createElement;installLocaleSourceReader();window.reactVersion=React.version;\n"+
"const renderValue=(x,i)=>typeof x==='object'&&x!==null?(x.link!==undefined?h('a',{href:'#synthetic',key:i},x.link):x.bold!==undefined?h('span',{className:'bolded',key:i},x.bold):h(React.Fragment,{key:i},x.fragment.map(renderValue))):x;\n"+
"function Card({notification,r}){return h('div',{className:'Notification__Container-fixture',id:r.key},h('div',{className:'notificationContent'},h('div',{className:'textSection'},h('p',{className:'notificationTitle'},h('span',null,Array.isArray(r.title)?r.title.map(renderValue):r.title),r.inline?h('span',{className:'inlineSubtitle'},' • ',r.inline):null),r.sub?h('p',{className:'notificationSubtitle'},r.sub):null,h('p',{className:'notificationSubtitle notificationDate'},'Dec 28')),r.cta?h('div',{className:'ctaSection'},h('button',{className:'FollowButton__StyledButton-fixture'},h('span',{className:'text'},'Follow back'))):null))}\n"+
"const root=createRoot(document.querySelector('main'));window.start=rows=>flushSync(()=>root.render(h('div',{className:'NotificationList__Container-fixture'},rows.map(r=>h(Card,{key:r.key,r,notification:r.model})))));window.mode=localize;\n"+
"window.runBell=()=>{disposeLocale();const host=document.createElement('section');document.body.append(host);const rr=createRoot(host),listeners=new Set(),seen=[];let current;const store={getState:()=>({notifications:current}),subscribe(fn){listeners.add(fn);return()=>listeners.delete(fn)}};const likes={activityCode:76,notificationID:'like',isUnread:true},important={activityCode:29,notificationID:'next-page-order',isUnread:true},mixed={...likes,batchedNotifications:[important]};function Provider({store,children}){return children}function Badge({list}){return h(Provider,{store},h('button',{className:'notificationButtonContainer','aria-label':'Notifications'},h('span',{className:'notificationDot'})),h('div',{className:'menuContainer'},h('div',{className:'NotificationList__Container'},h('div',{className:'listContent'},h('ul',null,list.map(n=>h('li',{className:'notification',key:n.notificationID,'data-row':n.notificationID},h(Card,{r:{key:n.notificationID,title:'Synthetic'},notification:n}))))))))} const filters={enabled:true,likes:true,follows:true,labels:{likes:'Likes',follows:'Follows',count:'__count__ events',state:null}},badge=createNotificationBadge(document),drawer=createNotificationDrawer();function sample(name,list,more,category='All',loading=false){current={activeCategory:category,hasUnread:true,noMoreNotifications:more,requestMoreNotifications:loading,notifications:list};flushSync(()=>rr.render(h(Badge,{list})));badge.configure(filters);drawer.configure(filters);for(const cb of listeners)cb();let dot=host.querySelector('.notificationDot');seen.push({name,hide:dot.hasAttribute('data-nya-folded-notice-badge'),css:getComputedStyle(dot).display,folded:[...host.querySelectorAll('li[data-nya-folded]')].map(e=>e.dataset.row)});} const pure=[likes];sample('incomplete-page',pure,false);sample('loading-next-page',pure,false,'All',true);sample('important-on-later-page',[likes,important],true);sample('mixed-child',[mixed],true);sample('complete-only-like',pure,true);sample('filtered-category',pure,true,'Commissions');sample('same-filtered-list-on-close',pure,true);sample('fresh-complete-like',[likes],true);badge.configure({...filters,enabled:false});drawer.configure({...filters,enabled:false});seen.push({name:'disabled',hide:host.querySelector('.notificationDot').hasAttribute('data-nya-folded-notice-badge'),listeners:listeners.size});rr.unmount();host.remove();return seen;};\n";
const js=buildSync({stdin:{contents:entry,resolveDir:path.join(source,'src'),loader:'ts'},nodePaths:[path.join(project,'AgentWorkspaces/VGenToolNya-036-BusinessMedia/node_modules')],bundle:true,format:'iife',platform:'browser',write:false,define:{'process.env.NODE_ENV':'"production"','import.meta.env.DEV':'false'}}).outputFiles[0].text;
const expected=(v,f)=>f.every(x=>v.includes(x));
(async()=>{let browser;try{
 browser=await chromium.launch({headless:true,executablePath:path.join(project,'.cache/browsers/chromium-1254/chrome-win64/chrome.exe')});const ctx=await browser.newContext({viewport:{width:1060,height:920}});let other=0;await ctx.route('**/*',r=>r.request().isNavigationRequest()&&r.request().url()==='https://vgen.co/fixture'?r.fulfill({contentType:'text/html',body:'<!doctype html><main></main>'}):(other++,r.abort()));await ctx.routeWebSocket('**/*',w=>w.close());
 const p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.goto('https://vgen.co/fixture');await p.addScriptTag({content:js});await p.evaluate(rows=>start(rows),fixtures);
 const grab=()=>p.evaluate(()=>{const get=e=>{if(!e)return {full:'',primary:'',hint:''};const copy=e.cloneNode(true);copy.querySelectorAll('[data-nya-i18n]').forEach(x=>x.remove());return {full:e.textContent,primary:copy.textContent,hint:[...e.querySelectorAll('small[data-nya-i18n]')].map(x=>x.textContent).join(' ')}};
 return {react:window.reactVersion,rows:Object.fromEntries([...document.querySelectorAll('.Notification__Container-fixture')].map(e=>[e.id,{title:get(e.querySelector('.notificationTitle >span:not(.inlineSubtitle):not([data-nya-i18n])')),whole:get(e.querySelector('.notificationTitle')),inline:get(e.querySelector('.inlineSubtitle')),sub:get(e.querySelector('.notificationSubtitle:not(.notificationDate)')),date:get(e.querySelector('.notificationDate')),cta:get(e.querySelector('.ctaSection .text')),links:[...e.querySelectorAll('a')].map(a=>get(a).primary)}]))};});
 const {rows:original,react}=await grab(), modes={};
 for(const mode of ['localized','bilingual','original']){await p.evaluate(m=>window.mode(m),mode);await p.waitForTimeout(300);modes[mode]=(await grab()).rows;if(process.env.STAGE2_SCREENSHOTS==='1')await p.screenshot({path:path.join(path.dirname(out),'notice-inherited-'+mode+'.png'),fullPage:true});}
 const bell=await p.evaluate(()=>window.runBell());
 const results=fixtures.map(r=>{const o=original[r.key], cn=modes.localized[r.key], bi=modes.bilingual[r.key], end=modes.original[r.key];const exact=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
  const checks={restore:exact(end,o),title:r.protectedTitle?cn.whole.primary===o.whole.primary:expected(cn.title.primary,r.match),biTitle:r.protectedTitle?!bi.whole.hint:expected(bi.whole.hint,r.match.filter(x=>!o.links.includes(x)))&&bi.whole.primary===o.whole.primary,actorLinks:r.possessive?cn.links.every((a,i)=>a===o.links[i]||a===o.links[i].replace(/’s$/,'的')):exact(cn.links,o.links),biLinks:exact(bi.links,o.links),userValues:expected(cn.whole.primary,r.guards),date:cn.date.primary!==o.date.primary&&bi.date.primary===o.date.primary&&Boolean(bi.date.hint)};
  if(r.subMatch)checks.subtitle=expected(cn.sub.primary,r.subMatch)&&bi.sub.primary===o.sub.primary&&expected(bi.sub.hint,r.subMatch);
  if(r.subProtected)checks.subtitleProtected=exact(cn.sub,o.sub)&&exact(bi.sub,o.sub);
  if(r.inlineMatch)checks.inline=expected(cn.inline.primary,r.inlineMatch)&&bi.whole.primary===o.whole.primary&&expected(bi.whole.hint,r.inlineMatch)&&cn.inline.primary.startsWith(' • ');
  if(r.singleCopy)checks.singleCopy=cn.whole.primary.split(r.singleCopy).length===2&&bi.whole.hint.split(r.singleCopy).length===2;
  if(r.ctaMatch)checks.cta=cn.cta.primary.includes(r.ctaMatch)&&bi.cta.primary===o.cta.primary&&bi.cta.hint.includes(r.ctaMatch);
  return {id:r.id,key:r.key,shape:r.shape,checks,failed:Object.keys(checks).filter(k=>!checks[k])};
 });
 const sourceCommit=require('node:child_process').execFileSync('git',['-C',source,'rev-parse','HEAD'],{encoding:'utf8'}).trim();const sourceFiles=Object.fromEntries(['src/locale/notification-messages.ts','src/locale/notification-families.ts','locales/zh-CN.json'].flatMap(p=>{const f=path.join(source,p);return fs.existsSync(f)?[[p,require('node:crypto').createHash('sha256').update(fs.readFileSync(f)).digest('hex')]]:[]}));const output={sourceCommit,sourceFiles,scope:'Actual Chromium and React committed tree; public native-renderer-shaped synthetic data; no authenticated reads, network mutations, or test writes to fixed Demo.',source,react,browser:browser.version(),ids:[...new Set(fixtures.map(r=>r.id))],byMode:['localized','bilingual','original'],errors,otherNetworkAborted:other,results,bell,original,modes};
 fs.writeFileSync(out,JSON.stringify(output,null,2)+'\n');
 const expectedBells=[false,false,false,false,true,false,false,true,false];assert.deepEqual(bell.map(x=>x.hide),expectedBells);assert.equal(bell[2].folded.includes('next-page-order'),false);assert.equal(bell[3].folded.includes('like'),false);assert.equal(bell.at(-1).listeners,0);assert.deepEqual(errors,[]);
 const failing=results.filter(r=>r.failed.length);console.log(JSON.stringify({react,cases:results.length,passed:results.length-failing.length,failed:failing.map(x=>({id:x.id,key:x.key,failed:x.failed,localized:modes.localized[x.key],bilingual:modes.bilingual[x.key]})),bell}));
 if(process.env.STAGE2_STRICT==='1')assert.deepEqual(failing,[]);
 await ctx.close();
 }finally{await browser?.close()}})().catch(e=>{console.error(e);process.exitCode=1});
