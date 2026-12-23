import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {chromium} from 'playwright';
const root=process.cwd(),external='F:/[2]Ai/VGenToolNya',output=path.join(root,'evidence/stage2/translation'),ext=path.resolve(process.env.VGEN_UI_PACKAGE||'.ui-output/chrome-mv3');
const zh=JSON.parse(fs.readFileSync('locales/zh-CN.json','utf8')).messages;
const url='https://vgen.co/creator/discounts',id='bcnlejchifdbkmmbfgehcdoibdcmbnni';
const fixed=[
 ['exp','References and files','uploader.references.title'],['expDesc','Character reference sheets, PSD for rigging, mood boards, sample of poses / angles / expressions, any other relevant files or links.','uploader.references.description'],
 ['upload','Upload file','editor.media.upload'],['lnk','Add link','editor.media.link'],['tag','Tag character','editor.media.character'],['download','Download all','uploader.downloadAll'],
 ['fh','Add file','delivery.addFile.title'],['fs','Save','actions.save'],['fn','Name','delivery.addFile.name'],['fnInput','Ex. Twitch','uploader.nameExample','placeholder'],['ff','File','delivery.addFile.file'],
 ['lh','Add link','editor.media.link'],['ls','Save','actions.save'],['ln','Name','delivery.addFile.name'],['lnInput','Ex. Twitch','uploader.nameExample','placeholder'],['le','Invalid URL.','uploader.invalidURL'],
 ['archh','Permanently archive this file?','uploader.archive.heading'],['archdesc','This cannot be undone.','uploader.archive.warning'],['archscope','You and future customers will no longer be able to see or access this file. However, past customers will still be able to see the file as archived and access it indefinitely.','uploader.archive.scope'],['archa','Permanently archive','uploader.action.permanentArchive'],['archc','Cancel','actions.cancel'],
 ['drop0','Download','uploader.action.download'],['drop1','Open','uploader.action.open'],['drop2','Rename','uploader.action.rename'],['drop3','Manage versions','uploader.action.manageVersions'],['drop4','Permanently archive','uploader.action.permanentArchive'],['drop5','Delete','uploader.action.delete'],
 ['deleteTitle','Delete saved list?','savedList.deleteConfirm'],['deleteDesc','This will permanently delete your saved list of services and cannot be undone.','savedList.deleteHelp'],['deleteAction','Delete list','savedList.delete'],['cancel','Cancel','actions.cancel'],['savedEmpty','No saved lists yet','savedList.noLists'],['savedError','Something went wrong.','savedList.error'],
 ['submittingAs','Submitting as','challenge.dialog.submittingAs'],['title','Title','challenge.dialog.title'],['mySubmission','My submission','challenge.dialog.titlePlaceholder','placeholder'],['edit','Edit submission','challenge.dialog.viewerEdit'],['del','Delete submission','challenge.dialog.viewerDelete'],['back','Back to contest','challenge.dialog.viewerBack'],['vote','Vote','challenge.dialog.viewerVote'],['unvote','Unvote','challenge.dialog.viewerUnvote']
];
const preserve=[['sampleName','Add link'],['fnInput','Add link'],['ffInput','fixture.png'],['lnInput','Add file'],['lu','URL'],['luInput','https://example.invalid/qa'],['luInput','https://','placeholder'],['free','Invalid URL.'],['mySubmission','Name'],['custom','QA title'],['username','Submit entry']];
const extras=[['mobileRename','Rename','uploader.action.rename'],['ctaAdd','Add to portfolio','commission.detail.addToPortfolio'],['ctaEdit','Edit verified showcase','commission.detail.showcase'],['unknownMenu','Delete'],['unknownArchive','Permanently archive this file?'],['unknownSave','Save'],['emptySubmission','My submission','challenge.dialog.titlePlaceholder','placeholder'],['challengeConfirm','Are you sure?','challenge.dialog.confirm'],['challengeSubmit','Submit entry','challenge.dialog.submit']];
const heading=fixed.find(x=>x[0]==='archh')[1],warn=fixed.find(x=>x[0]==='archdesc')[1],scope=fixed.find(x=>x[0]==='archscope')[1];
function scene(kind){
 const cls=(name,hash)=>kind==='named'?name+'-'+hash:hash;
 const btn=(i,t,c='')=>'<button class="'+c+'"><span class="text" id="'+i+'">'+t+'</span></button>';
 const field=(i,label,ph,value)=>'<div class="inputField"><label class="labelText" id="'+i+'">'+label+'</label><input id="'+i+'Input" type="text" placeholder="'+ph+'" value="'+value+'"></div>';
 const nativeConfirm=cls('ConfirmModalContent__Container','vg__sc-249d7c51-0');
 const file=cls('AddFileModal__Container','vg__sc-6700f3ff-0'),link=cls('AddLinkModal__Container','vg__sc-e46f3fec-0');
 const uploader=cls('ReferenceUploader__Container','vg__sc-c85d3850-0');
 const menu=cls('Dropdown__DropdownMenu','vg__sc-a9ab873b-3'),menuitem=cls('Dropdown__DropdownMenuItem','vg__sc-a9ab873b-4');
 const viewer=cls('ContestSubmissionViewerModal__Container','vg__sc-2fac328a-0'),form=cls('ContestSubmissionModal__Container','vg__sc-6b89827-0');
 return '<section class="'+uploader+'"><div class="explanation"><p id="exp" class="explanationTitle">References and files</p><p id="expDesc" class="explanationDescription">'+fixed[1][1]+'</p></div><div class="addButtons"><label class="addButton">'+btn('upload','Upload file','uploadButton')+'</label>'+btn('lnk','Add link','addButton')+btn('tag','Tag character','addButton')+btn('download','Download all','addButton')+'</div><div class="uploadedItems"><div class="uploadedItem"><span id="sampleName">Add link</span></div></div></section>'+
 '<section class="'+file+'"><header><p id="fh" class="bold">Add file</p>'+btn('fs','Save')+'</header><div class="mainModalContent">'+field('fn','Name','Ex. Twitch','Add link')+field('ff','File','','fixture.png')+'</div></section>'+
 '<section class="'+link+'"><header><p id="lh" class="bold">Add link</p>'+btn('ls','Save')+'</header><div class="mainModalContent">'+field('ln','Name','Ex. Twitch','Add file')+field('lu','URL','https://','https://example.invalid/qa')+'<div class="vg__sc-e18d11e1-0"><div class="messageContainer"><div class="message" id="le">Invalid URL.</div></div></div></div></section>'+
 '<section class="'+nativeConfirm+'"><h2 id="archh">'+heading+'</h2><div class="subHeading"><span id="archdesc">'+warn+'</span><br><br><span id="archscope">'+scope+'</span></div><div class="lowerControls">'+btn('archa','Permanently archive','confirmButton')+btn('archc','Cancel')+'</div></section>'+
 [[['Download',0],['Rename',2],['Delete',5]],[['Open',1]],[['Manage versions',3],['Permanently archive',4]]].map((items,m)=>'<ul class="'+menu+'" data-qamenu="'+m+'">'+items.map(([name,i])=>'<li class="dropdownMenuItem '+menuitem+'" id="drop'+i+'">'+name+'</li>').join('')+'</ul>').join('')+
 '<ul data-mobile class="'+cls('ExpandedMenu__ExpandedMenuItemGroup','vg__sc-dad9a6a3-2')+'"><li><button><span id="mobileRename" class="'+cls('ExpandedMenuItem__Label','vg__sc-cac0585c-1')+'">Rename</span></button></li></ul><ul class="'+menu+'"><li class="dropdownMenuItem '+menuitem+'" id="unknownMenu">Delete</li></ul><p id="free" data-user-content>Invalid URL.</p>'+
 '<section class="'+nativeConfirm+'"><h2 id="unknownArchive">'+heading+'</h2><div class="lowerControls">'+btn('unknownSave','Save','confirmButton')+'</div></section>'+
 '<section class="'+nativeConfirm+'"><h2 id="deleteTitle">Delete saved list?</h2><div class="subHeading" id="deleteDesc">This will permanently delete your saved list of services and cannot be undone.</div><div class="lowerControls">'+btn('deleteAction','Delete list')+btn('cancel','Cancel')+'</div></section>'+
 '<div class="'+cls('ServiceListsScreen__Container','vg__sc-5009893d-0')+'"><div class="'+cls('ServiceListsScreen__NoContentContainer','vg__sc-5009893d-3')+'"><h2 id="savedEmpty">No saved lists yet</h2></div><div class="'+cls('ServiceListsScreen__ErrorContainer','vg__sc-5009893d-4')+'"><p id="savedError">Something went wrong.</p></div></div>'+
 '<section class="'+form+'"><div class="requestForm"><span id="submittingAs">Submitting as</span><span id="title">Title</span><div class="InputField__Container"><input id="mySubmission" placeholder="My submission" value="Name"></div><div class="InputField__Container"><input id="emptySubmission" placeholder="My submission"></div><p id="custom" data-user-content>QA title</p><div class="creditsList"><span id="username">Submit entry</span></div></div></section>'+
 '<section class="'+nativeConfirm+'"><h2 id="challengeConfirm">Are you sure?</h2><div class="subHeading" id="challengeLock">Once you save your submission, editing access will be locked again. Please ensure you&#39;ve updated everything that was required.</div><div class="lowerControls">'+btn('challengeSubmit','Submit entry','confirmButton')+'</div></section>'+
 '<section class="'+viewer+'"><div class="'+cls('ModalHeader__Header','vg__sc-cc0b1ec-0')+'">'+btn('edit','Edit submission')+btn('del','Delete submission')+btn('back','Back to contest')+btn('vote','Vote')+btn('unvote','Unvote')+'</div></section>'+
 '<section class="'+cls('CommissionModal__Container','vg__sc-4c2cde4-1')+'"><div class="modalHeaderControls">'+btn('ctaAdd','Add to portfolio')+btn('ctaEdit','Edit verified showcase')+'</div></section>';
}
const keys=JSON.parse(fs.readFileSync('locales/en-US.json','utf8')).messages;
for(const item of fixed){if(!zh[item[2]]){let k=Object.keys(keys).find(k=>keys[k]===item[1]&&zh[k]);assert(k,'no message '+item[1]);item[2]=k}}
const browser=await chromium.launch({headless:true,ignoreDefaultArgs:['--disable-extensions'],executablePath:external+'/.cache/browsers/chromium-1254/chrome-win64/chrome.exe',args:['--enable-automation','--enable-unsafe-extension-debugging','--remote-debugging-port=0','--disable-background-networking']});
const report={scope:'actual extension package in isolated Chromium; public native markup + synthetic React owner fixtures; no real business records/API',rows:[],issues:[],checks:0,originalRows:52};
try{
 const session=await browser.newBrowserCDPSession();assert.equal((await session.send('Extensions.loadUnpacked',{path:ext})).id,id);
 const args=(await session.send('Browser.getBrowserCommandLine')).arguments,profile=args.find(x=>x.startsWith('--user-data-dir=')).slice(16),[port,ws]=(fs.readFileSync(path.join(profile,'DevToolsActivePort'),'utf8')).trim().split(/\r?\n/),ctx=(await chromium.connectOverCDP('ws://127.0.0.1:'+port+ws)).contexts()[0];
 await ctx.route(/^https?:/,r=>r.request().url()===url?r.fulfill({body:'<!doctype html><html><body><main></main></body></html>',contentType:'text/html; charset=utf-8'}):r.abort());await ctx.routeWebSocket('**/*',w=>w.close());
 const o=await ctx.newPage(),p=await ctx.newPage();await o.goto('chrome-extension://'+id+'/options.html');
 const mode=async m=>{let r=await o.evaluate(async displayMode=>(await chrome.runtime.sendMessage({type:'save-patch',config:{activeLocalePack:'builtin.zh-CN',displayMode}}))?.ok,m);assert(r);await p.waitForTimeout(200)};
 await p.goto(url);
 for(const kind of ['named','stable']){
  await p.evaluate(html=>{
   document.querySelector('main').innerHTML=html;
   const root=(p)=>({memoizedProps:p,return:null}),wire=(e,p,parent)=>{const spine=[];for(let f=parent;f;f=f.return)spine.push(f.memoizedProps);const r={tag:3};r.stateNode={current:r};let cursor=r;for(const props of spine.reverse()){const child={tag:0,memoizedProps:props,return:cursor};cursor.child=child;cursor=child}const leaf={tag:5,memoizedProps:p,stateNode:e,return:cursor};cursor.child=leaf;e.__reactProps$sample=p;e.__reactFiber$sample=leaf};
   const h=document.getElementById('archh'),s0=document.getElementById('archdesc').textContent,s1=document.getElementById('archscope').textContent;
   const archive=root({heading:h.textContent,confirmButtonLabel:'Permanently archive',subHeading:{type:Symbol.for('react.fragment'),props:{children:[{type:'span',props:{children:s0}},{type:'br'},{type:'br'},{type:'span',props:{children:s1}}]}}});
   for(const i of ['archh','archdesc','archscope','archa','archc']){const e=document.getElementById(i);wire(e,{children:e.textContent},archive)}
   const ch=document.getElementById('challengeConfirm'),lock=document.getElementById('challengeLock'),submit=document.getElementById('challengeSubmit'),co=root({contest:{contestID:'fixture'},isOpen:true,onRequestClose(){},fetchContestSubmissionIDs(){}});const cf={memoizedProps:{heading:ch.textContent,subHeading:lock.textContent,confirmButtonLabel:'Submit entry'},return:co};for(const e of [ch,lock,submit])wire(e,{children:e.textContent},cf);
   for(const list of document.querySelectorAll('[data-qamenu],[data-mobile]')){
    const k=Number(list.dataset.qamenu??0),nodes=[...list.querySelectorAll('[id]')],owner=root({item:{type:k===1?'LINK':'FILE'},index:0,hasVersionHistory:k===2,removeItem(){},makeOpenRenameModal(){}});
    const drop={memoizedProps:{choices:nodes.map(e=>({label:e.textContent,onClick(){}}))},return:owner};
    nodes.forEach(e=>wire(e,{children:e.textContent},drop));
   }
  },scene(kind));
  for(const m of ['original','localized','bilingual','localized']){
   await mode(m);await p.waitForTimeout(650);
   for(const row of [...fixed,...extras,...preserve.map(([i,t,a])=>[i,t,undefined,a])]){
    const [i,en,key,aspect]=row,translation=key?zh[key]:undefined;
    const got=await p.locator('#'+i).evaluate((e,aspect)=>aspect==='placeholder'?{value:e.placeholder,hint:e.parentElement?.textContent||''}:{value:e instanceof HTMLInputElement?e.value:e.textContent,hint:''},aspect||'text');
    const text=got.value.replace(/\s+/g,' ').trim(),norm=v=>v.replace(/\s+/g,' ').trim(),target=translation&&norm(translation);let ok;
    if(!target||m==='original')ok=text===norm(en);else if(m==='localized')ok=text===target;else ok=i==='mySubmission'&&aspect==='placeholder'?text===norm(en)&&!got.hint.includes(target):(text+got.hint).includes(norm(en))&&(text+got.hint).includes(target);
    report.checks++;report.rows.push({kind,mode:m,slot:i,aspect:aspect||'text',text,hint:aspect==='placeholder'?got.hint:undefined,ok});
    if(!ok)report.issues.push({kind,mode:m,slot:i,expected:m==='localized'?target:en,actual:text});
   }
   if(m!=='original')await p.locator('#archh').scrollIntoViewIfNeeded();
  }
 }
 fs.writeFileSync(path.join(output,'stage2-matrix.json'),JSON.stringify(report,null,2));console.log(JSON.stringify({checks:report.checks,failures:report.issues.length,samples:report.issues.slice(0,16)}));assert.equal(report.issues.length,0);
}finally{await browser.close()}
