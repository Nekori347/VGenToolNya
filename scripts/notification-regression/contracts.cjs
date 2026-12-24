const fs=require('fs'),path=require('path'),{buildSync}=require('esbuild'),{chromium}=require('playwright'),assert=require('assert/strict');const base=path.resolve(__dirname,'../..'),dir=path.resolve(process.env.VGEN_TEST_OUTPUT||path.join(base,'test-results','notifications'));fs.mkdirSync(dir,{recursive:true});const mx=JSON.parse(fs.readFileSync(path.join(base,'tests/fixtures/notification-activities.json'))).cases;
const field=(id,sl='title')=>mx.find(x=>x.activity===id).slots[sl].text;
const staticStrings=(id,sl)=>field(id,sl).filter(s=>!s.startsWith('\x60'));
const markup=(id,key,title,opt={})=>({id,key,title,...opt});const actor='Synthetic Example',projectName='Save / 不翻译';
const f=[];
const ap=projectName+' from '+actor,cp=actor+"'s "+projectName, date='Feb 3, 2027',milestone='My own $milestone 01',evt='Secret Save 2027',amount='€1,234.56';
function add(id,key,title,need,other={}) {f.push(markup(id,key,title,{need,...other}))}
const related=props=>({relatedCommissionData:props});const ico=(title)=>[{bold:'ACTION REQUIRED:'},title];

const testRaw=(id,key,title,need,model={},more={})=>add(id,key,title,need,{model,...more});
const U=(displayName, userID)=>({displayName,userID}),A=U('Original actor',1),B=U('Safe target',2),C={displayName:'Custom gallery'},D={displayName:'Variant'},P={productName:'Custom title'},bundle={bundleName:'Custom set'};
const link=actor=>({actor}),bold=bold=>({bold}),span=span=>({span}),frag=(...fragment)=>({fragment});
const CHAR=(c,cc,poss=false)=>c?link(c.displayName+(cc?': '+cc.displayName:'')+(poss?'’s':'')):bold('[Deleted Character]'+(poss?'’s':''));
for(const [name,stem,cn] of [['used','All slots for {name} have been used.','名额已用完'],['end','Availability end time for {name} has been reached.','开放时段已结束'],['start','Availability start time for {name} has been reached.','已到开放时间']])for(const missing of [false,true]){
 const service=missing?null:{serviceName:'[Deleted Service]'},n=service?.serviceName??'[Deleted Service]';
 testRaw(123,'availability-'+name+'-'+missing,stem.replace('{name}',n)+' Its status has been updated to "UserStatus".',[cn,'UserStatus',missing?'已删除的服务':n],{service,relatedServiceData:{statusUponCompletion:'UserStatus'}},{sub:n,needSub:missing?'已删除的服务':n});
}
for(const missing of [false,true]){
 const c=missing?null:C,cc=missing?null:D,cf=CHAR(c,cc,true),cr=CHAR(c,null,true),guard=missing?'已删除的角色':C.displayName,mc={character:c,characterConcept:cc,users:[A]};
 testRaw(126,'fanwork-'+missing,[link(A.displayName),' submitted fanwork to ',cf,' gallery — will you publish it?'],[guard,'提交了同人作品'],mc);
 for(const v of ['curator','fanwork','featured']){
  const isCurator=v!=='featured',f=v==='fanwork';
  testRaw(127,'published-'+missing+'-'+v,isCurator?[link(A.displayName),f?' published Fanwork to ':' added a piece to ',cf,' gallery']:['Your fanwork is now featured in ',cf,' gallery'],[guard,isCurator?(f?'发布了同人作品':'添加了作品'):'你的同人作品已收录'],{...mc,relatedCharacterData:{isCurator,isFanworkSubmission:f}});
 }
 testRaw(129,'profile-'+missing,['Add more to ',cr,' profile such as gallery pieces, reference pictures, music, and more — there’s so much you can do!'],['丰富一下',guard,'参考图'],mc);
 testRaw(133,'credited-'+missing,['A piece you were credited for is now featured in ',cf,' gallery'],[guard,'署名的作品'],mc);
}
testRaw(135,'deleted-profile',[bold(C.displayName+"'s"),' character profile has been deleted by ',link(A.displayName)],[C.displayName,'角色资料已被',A.displayName],{relatedCharacterData:{characterDisplayName:C.displayName},users:[A]});
const roles={character:C,relatedCharacterData:{modifiedByUserID:1,userID:2,permissionGroup:'User defined role'},users:[A,B]};
for(const [id,key,txt,cn,who] of [[130,'made',' made you the Owner of ','所有权转交给你',A],[130,'owner',' is now the Owner of ','现为以下角色的所有者',B],[130,'credit',' credited you as the Creator of ','标注为以下角色的创作者',A],[130,'creator',' is now the Creator of ','现为以下角色的创作者',B]]){
 testRaw(id,'role-grant-'+key,[frag(link(who.displayName),txt),CHAR(C)],[cn,who.displayName,C.displayName],roles);
}
for(const self of [true,false]){
 testRaw(130,'curator-'+self,[link(A.displayName),' added ',self?'you':link(B.displayName),' as a Curator (User defined role) of ',CHAR(C,null,true),' character profile '],['设为策展人','User defined role',C.displayName],roles);
 for(const [k,txt,cn] of [['own',' no longer the Owner of ','不再是以下角色的所有者'],['create',' no longer the Creator of ','不再是以下角色的创作者'],['curate',' no longer a Curator (User defined role) of ','不再以策展人']]){
  const p=self?'You are':frag(link(B.displayName),' is'),set=k==='curate'?[p,txt,CHAR(C,null,true),' character profile ']:[p,txt,CHAR(C)];testRaw(131,'role-removed-'+k+'-'+self,set,[cn,C.displayName],roles);
 }
}
for(const [k,products,prod] of [['one',[1],P],['missing',[1],null],['many',[1,2],null]]){
 const n=products.length,sub=A.displayName+'’s shop',label=n===1?(prod?link(prod.productName):bold('[Deleted Product]')):link(n+' items');
 testRaw(137,'download-'+k,[label,n===1?' is ':' are ','ready for download — get your files now!'],['去领取文件',prod?P.productName:n===1?'已删除的商品':'2 件商品'],{users:[A],product:prod,order:{products}},{sub,needSub:A.displayName+' 的商店'});
}
for(const [k,prod,n] of [['live',P,12],['deleted',null,3]])testRaw(139,'review-'+k,[n+' days left to leave a review for',' ',link(prod?.productName??'[Deleted Product]')],['还可在 '+n+' 天内评价',prod?prod.productName:'已删除的商品'],{product:prod,relatedOrderData:{isInitialReminder:!!prod}});
for(const x of [true,false]){const name=x?'[Deleted Bundle]':'[已删除的组合]';testRaw(152,'removed-bundle-'+x,[bold('[Deleted Bundle]'),' is now inactive because a product in it is sold out — reconfigure your bundle now!'],['商品售罄',name],{bundle:x?{bundleName:'[Deleted Bundle]'}:null});}
testRaw(155,'badge-2',['You have 2 days left to meet all 4 requirements to keep your ',bold('Star Seller'),' ',' status.'],['2 天内满足全部 4 项要求','明星卖家','身份'],{relatedQuestData:{daysUntilMaintenancePeriodEnd:2}});
for(const x of [true,false])testRaw(156,'live-'+x,[bold(x?P.productName:'[Deleted Product]'),' is live and available for purchase! Check it out now.'],['已上架',x?P.productName:'已删除的商品'],{product:x?P:null});
for(const has of [true,false]){
 const rc=has?C:null,c=has?D:null,common={relatedUserIDs:[1],users:[A,B],userID:1,requesterCharacter:rc,character:c};
 testRaw(163,'request-rel-'+has,[link(A.displayName),' has requested a relationship between ',rc?CHAR(rc):'their character',' and ',c?CHAR(c):'your character',' - approve or deny?'],['请求关联','接受还是拒绝',has?C.displayName:'对方的角色'],common);
 for(const [status,message,cn] of [['ACCEPTED','approved','接受'],['DENIED','denied','拒绝'],['DELETED','deleted','删除']])
 testRaw(164,'status-'+status+'-'+has,[rc?CHAR(rc,null,true):"Their character's",' relationship with ',c?CHAR(c):'your character',' has been ',message,' by ',link(B.displayName)],['关系申请',cn,B.displayName],{...common,relatedRelationRequestData:{status}});
}
for(const n of [0,3])testRaw(165,'follow-'+n,[span(A.displayName),n?' and 3 others followed ':' followed ',link(C.displayName)],['关注了',A.displayName,C.displayName],{users:[A],character:C,batchedNotifications:Array(n).fill(1)});
testRaw(126,'incorrect-actor',[link(B.displayName),' submitted fanwork to ',CHAR(C,D,true),' gallery — will you publish it?'],[],{character:C,characterConcept:D,users:[A]},{negative:true});
testRaw(135,'incorrect-character',[bold('Wrong'+"'s"),' character profile has been deleted by ',link(A.displayName)],[],{relatedCharacterData:{characterDisplayName:C.displayName},users:[A]},{negative:true});
testRaw(155,'wrong-count',['You have 99 days left to meet all 4 requirements to keep your ',bold('Star Seller'),' ',' status.'],[],{relatedQuestData:{daysUntilMaintenancePeriodEnd:2}},{negative:true});
testRaw(163,'same-name-real-characters',[link(A.displayName),' has requested a relationship between ',link('their character'),' and ',link('your character'),' - approve or deny?'],['请求关联','their character','your character','拒绝'],{relatedUserIDs:[1],users:[A],requesterCharacter:{displayName:'their character'},character:{displayName:'your character'}});
testRaw(123,'service-status-mismatch','All slots for Safe Service have been used. Its status has been updated to "Different".',[],{service:{serviceName:'Safe Service'},relatedServiceData:{statusUponCompletion:'Original'}},{negative:true});
const entry=`
import React from 'react';import {createRoot} from 'react-dom/client';import {flushSync} from 'react-dom';import {localize,disposeLocale} from './localize';import {installLocaleSourceReader} from './locale/native-source';
const h=React.createElement;const end=installLocaleSourceReader();
function Card({notification:r}){const render=(item,i)=>typeof item==='string'||typeof item==='number'?item:item.fragment?h(React.Fragment,{key:i},item.fragment.map(render)):item.span?h('span',{key:i},item.span):item.bold?h('span',{className:'bolded',key:i},item.bold):h('a',{href:'#synthetic',key:i},item.actor);const children=Array.isArray(r.title)?r.title.map(render):r.title;return h('div',{className:'Notification__Container-audit',id:r.key},h('p',{className:'notificationTitle'},r.id===156?h(React.Fragment,null,children):h('span',null,children),r.inline?h('span',{className:'inlineSubtitle'},' • ',r.inline):null),h('p',{className:'notificationSubtitle'},r.subtitle),h('p',{className:'notificationSubtitle notificationDate'},'Just now'))}
window.start=(rows)=>{let root=createRoot(document.querySelector('main'));flushSync(()=>root.render(rows.map(r=>h(Card,{key:r.key,notification:r}))));window.mode=localize};
`;const baseline=false;const buildJob=require('esbuild').build({stdin:{contents:entry,loader:'ts',resolveDir:path.join(base,'src')},bundle:true,format:'iife',platform:'browser',write:false,define:{'process.env.NODE_ENV':'"production"','import.meta.env.DEV':'false'}});
(async()=>{let b;try{const js=(await buildJob).outputFiles[0].text;b=await chromium.launch({headless:true,executablePath:process.env.VGEN_TEST_CHROME});const ctx=await b.newContext({viewport:{width:940,height:900}});await ctx.route('**/*',r=>r.request().isNavigationRequest()&&r.request().url()==='https://vgen.co/fixture'?r.fulfill({contentType:'text/html',body:'<!doctype html><main></main>'}):r.abort());const p=await ctx.newPage();p.on('pageerror',e=>console.log(String(e)));await p.goto('https://vgen.co/fixture');await p.addScriptTag({content:js});await p.evaluate(rows=>start(rows),f.map(v=>({...v,activityCode:v.id,subtitle:v.sub!==undefined?v.sub:projectName,users:v.id===138?[]:[{displayName:actor}],relatedOrderID:v.id===138?'SAMPLE':undefined,order:v.id===138?{clientName:v.title[0],products:['one'],totalCost:300,taxesAndFees:0,currency:'USD'}:undefined,commissions:[{projectName,clientName:actor}],relatedCommissionData:{isClient:false,revisionStatus:v.status},relatedReportData:{type:v.report},...v.model})));const shot=()=>p.evaluate(()=>Object.fromEntries([...document.querySelectorAll('main > div')].map(e=>[e.id,{title:e.querySelector('.notificationTitle').textContent,subtitle:e.querySelector('.notificationSubtitle').textContent,date:e.querySelector('.notificationDate').textContent,links:[...e.querySelectorAll('a')].map(a=>[a.getAttribute('href'),a.textContent])}])));const original=await shot();let modes={};for(const mode of ['localized','bilingual','original']){await p.evaluate(v=>window.mode(v),mode);await p.waitForTimeout(450);modes[mode]=await shot();if(!baseline&&mode==="localized")await p.screenshot({path:path.join(dir,"contracts-verified.png"),fullPage:true});}
const results=f.map(v=>{const key=v.key,orig=original[key],cn=modes.localized[key],bi=modes.bilingual[key];return {activity:v.id,variant:key,expected:v.negative?'protected':'decoded',body:v.negative?cn.title===orig.title:cn.title!==orig.title,contents:v.need.every(x=>cn.title.includes(x)),bilingual:v.negative?bi.title===orig.title:bi.title!==orig.title,date:cn.date!==orig.date,restore:JSON.stringify(modes.original[key])===JSON.stringify(orig),links:cn.links.length===orig.links.length&&orig.links.every(([href,t],i)=>{const [to,shown]=cn.links[i];if(href!==to)return false;if(v.negative)return shown===t;
 if(v.id===137&&v.model.order.products.length!==1)return shown===v.model.order.products.length+' 件商品';
 if(v.id===139&&v.model.product==null)return shown==='[已删除的商品]';
 if([126,127,129,130,131,133,164].includes(v.id)&&t.endsWith('’s')&&[C.displayName,C.displayName+': '+D.displayName].includes(t.slice(0,-2)))return shown===t.slice(0,-2)+'的';
 return shown===t;}),subtitle:v.needSub?cn.subtitle.includes(v.needSub):[ap,cp].includes(v.sub)?cn.subtitle!==orig.subtitle&&cn.subtitle.includes(projectName)&&cn.subtitle.includes(actor):cn.subtitle===orig.subtitle}});if(baseline){fs.writeFileSync(path.join(dir,'contracts-baseline.json'),JSON.stringify(results.map(r=>({activity:r.activity,variant:r.variant,body:r.body,contents:r.contents})),null,2));console.log('baseline',results.filter(r=>r.expected!=='protected'&&!r.contents).length);return;}fs.writeFileSync(path.join(dir,'contracts-results.json'),JSON.stringify({scope:'Isolated synthetic React 19 official JSX slots and public activity; three modes, no account.',results,original,modes},null,2));const failed=results.filter(({activity,variant,expected,...checks})=>Object.values(checks).includes(false));if(failed.length)console.error(JSON.stringify(failed.map(v=>[v,modes.localized[v.variant]]),null,2));assert.equal(failed.length,0);console.log('PASS '+results.length+' scenarios across '+new Set(results.map(r=>r.activity)).size+' activities, three modes each');await ctx.close()}finally{await b?.close()}})().catch(e=>{console.error(e);process.exitCode=1});