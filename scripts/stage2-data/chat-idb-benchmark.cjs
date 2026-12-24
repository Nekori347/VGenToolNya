const {buildSync}=require('esbuild'), {chromium}=require('playwright'),p=require('path'),fs=require('fs'),assert=require('node:assert/strict');
const root=p.resolve(__dirname,'../..'),chrome=process.env.VGEN_TEST_CHROME;
const output=p.join(root,'test-results','stage2-data');fs.mkdirSync(output,{recursive:true});
const bundle=(text,dir)=>buildSync({stdin:{contents:text,resolveDir:dir,loader:'ts'},bundle:true,format:'iife',write:false}).outputFiles[0].text;
const previous="import {FullScanReference} from './tests/fixtures/chat-history-fullscan-baseline';window.Old=FullScanReference;";
(async()=>{const br=await chromium.launch({executablePath:chrome,headless:true,args:['--disable-background-networking']});const report={scope:'real headless Chromium IndexedDB; offline 20,000 synthetic messages, no native accounts or sends'};try{
const ctx=await br.newContext();await ctx.route('**/*',r=>r.request().url()==='https://fixture.invalid/'?r.fulfill({contentType:'text/html',body:'<!DOCTYPE html><title>Inert</title>'}):r.abort());const page=await ctx.newPage();await page.goto('https://fixture.invalid/');await page.addScriptTag({content:bundle(previous,root)});await page.addScriptTag({content:bundle("import {ChatStorage} from './src/chat-storage';window.New=ChatStorage;",root)});
Object.assign(report,await page.evaluate(async()=>{
 const store=new New(),old=new Old();await store.drawer('A');
 const db=await new Promise((res,rej)=>{const r=indexedDB.open('VGenToolNya-chat',2);r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)});
 const tx=db.transaction('messages','readwrite'),s=tx.objectStore('messages'),done=new Promise((res,rej)=>{tx.oncomplete=res;tx.onabort=()=>rej(tx.error)});
 for(let i=0;i<20000;i++)s.put({account:'A',cid:'mail:'+String(i%5),id:String(i).padStart(5,'0'),time:Math.floor(i/4),text:'hello dense '+(i%301===0?'sparse':'')+(i%4===0?' moderate':'')+' transcript '.repeat(8),sender:'artist',conversation:'fixture',deleted:false});
 s.put({account:'B',cid:'mail:0',id:'peer',time:999999,text:'hello dense other',sender:'artist',conversation:'peer'});await done;
 const med=a=>{const b=[...a].sort((a,b)=>a-b);return (b[Math.floor((b.length-1)/2)]+b[Math.floor(b.length/2)])/2},out={browser:navigator.userAgent,batchAPI:typeof IDBIndex.prototype.getAllRecords==='function',trials:[]};let count;
 const timed=async(obj,q)=>{const start=performance.now();const values=await obj.search('A',undefined,q,false,n=>count=n);return {ms:Math.round((performance.now()-start)*10)/10,ids:values.map(x=>x.cid+'|'+x.id)}};
 for(const q of ['dense','moderate','sparse','unmatched']){const oldTimes=[],newTimes=[],visits=[];for(let i=0;i<4;i++){let x,y;if(i%2){y=await timed(store,q);x=await timed(old,q)}else{x=await timed(old,q);y=await timed(store,q)}
  if(JSON.stringify(x.ids)!==JSON.stringify(y.ids))throw Error('result/order differs: '+q);oldTimes.push(x.ms);newTimes.push(y.ms);visits.push(count);}
  out.trials.push({q,baselineRows:20000,matchingRowsExamined:visits,oldMs:oldTimes,newMs:newTimes,medianOld:med(oldTimes),medianNew:med(newTimes)})}
 const own=await store.search('B',undefined,'dense');if(own.length!==1||own[0].id!=='peer')throw Error('cross account');
 const session=await store.search('A','mail:0','dense',true);if(session.length!==4000)throw Error('session all results lost');
 const [first,last]=await Promise.all([store.search('A',undefined,'sparse'),store.search('B',undefined,'dense')]);out.concurrent={first:first.length,otherAccount:last.map(x=>x.id),sessionIDs:session.length};
 const a={cid:'mail:a',name:'latest peer',time:2,unread:false,archived:false,handle:'',avatar:'',boundary:{id:'x',time:2},preview:{kind:'text',status:'ready',text:'new'},pinned:0};
 await store.saveDrawer('A',{at:2000,next:2,rows:[a,{...a,cid:'mail:b',name:'unrelated'}]});const gen=await store.drawerCheckpoint('A');
 await store.confirmedMembership('A','mail:a',3000,false);
 const staleSaved=await store.saveDrawer('A',{generation:gen,at:9000,next:null,rows:[{...a,name:'obsolete'}]});
 let head=(await store.drawer('A')).snapshot;if(staleSaved||head.rows[0].name!=='latest peer'||head.rows[0].pinned!==3000)throw Error('pin lost');
 await store.confirmedMembership('A','mail:a',0,true);head=(await store.drawer('A')).snapshot;
 if(head.rows.length!==1||head.rows[0].name!=='unrelated')throw Error('archive lost');out.membership={staleSaved,remaining:head.rows.length,unchangedSnapshotAt:head.at,rescanOnOpen:head.stale};
 const deps=db.transaction('messages','readwrite'),tbl=deps.objectStore('messages'),ready=new Promise((res,rej)=>{deps.oncomplete=res;deps.onabort=()=>rej(deps.error)});
 for(let i=0;i<127;i++)tbl.put({account:'T',cid:'mail:'+i%3,id:String(i).padStart(3,'0'),time:123,text:'tie dense',sender:'artist',conversation:'fixture',deleted:false});await ready;
 const ids=rows=>rows.map(x=>x.cid+'|'+x.id),tieOld=ids(await old.search('T',undefined,'tie')),tieNew=ids(await store.search('T',undefined,'tie'));
 if(tieOld.length!==60||JSON.stringify(tieOld)!==JSON.stringify(tieNew))throw Error('tie order lost');
 const proto=IDBIndex.prototype,desc=Object.getOwnPropertyDescriptor(proto,'getAllRecords');if(desc)Object.defineProperty(proto,'getAllRecords',{...desc,value:undefined});
 try{if(JSON.stringify(ids(await store.search('T',undefined,'tie')))!==JSON.stringify(tieOld))throw Error('fallback tie order lost')}finally{if(desc)Object.defineProperty(proto,'getAllRecords',desc)}
 out.sameTimestamp={identicalToOld:tieNew.length,from:127,fallback:true};db.close();return out
}));console.log(JSON.stringify(report))}catch(e){report.error=String(e);throw e}finally{await br.close();fs.writeFileSync(p.join(output,'chat-idb-results.json'),JSON.stringify(report,null,2))}})().catch(e=>{console.error(e);process.exitCode=1});