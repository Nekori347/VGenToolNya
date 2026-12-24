import {chromium} from 'playwright';import assert from 'node:assert/strict';import fs from 'node:fs/promises';import path from 'node:path';
const root=process.cwd(),dir=path.resolve(process.env.VGEN_FIXTURE_PACKAGE||'.quality-output/chrome-mv3'),id='bcnlejchifdbkmmbfgehcdoibdcmbnni',out=path.join(root,'evidence/discount-shape-regression');
await fs.mkdir(out,{recursive:true});
const site='https://vgen.co/creator/discounts',heading='Are you sure you want to update an active discount?',body='This will update all Services & Products that are currently using this discount.';
const html=`<!doctype html><html><head><meta charset=utf-8><style>*{box-sizing:border-box}body{margin:0;padding:12px;background:#121217;color:#f8f8ff;font:16px/1.4 system-ui}section{background:#252534;border-radius:18px;padding:22px;margin:8px auto;max-width:414px}header,.lowerControls{display:flex;justify-content:space-between;align-items:center;gap:8px}p.bold{font-weight:700}button{color:#181821;background:#bdff29;border:0;border-radius:20px;padding:8px 19px}.labelText{display:block}input{width:95%;color:white;background:#333342;border:1px solid #525263;border-radius:9px;padding:8px}h2{font-size:24px}.subHeading{margin:12px 0}</style></head><body><main id=mount></main><aside hidden>unrelated</aside></body></html>`;
const button=(name,cls='')=>'<button class="'+cls+'"><span class="text">'+name+'</span></button>';
const file='<section class="vg__sc-6700f3ff-0"><header class="ModalHeader__Header"><div class="center"><p class="bold">Add file</p></div>'+button('Save')+'</header><div class="modal"><div class="mainModalContent">'+['File','Name'].map((s,i)=>'<div class="inputField"><div class="labelText">'+s+'</div><input '+(i?'':'disabled ')+'value="'+(i?'Artwork Working':'Artwork Working.zip')+'"></div>').join('')+'</div></div></section>';
const div=(h,b)=>'<section class="ConfirmModalContent__Container-vg__sc-249d7c51-0 fGzgDx"><h2>'+h+'</h2><div class="subHeading">'+b+'</div><div class="lowerControls">'+button('Save','confirmButton')+button('Cancel')+'</div></section>';
const expected=[['Add file','添加文件'],['Save','保存'],['File','文件'],['Name','名称'],[heading,'确定要更新生效中的折扣吗？'],[body,'这会更新所有正在使用此折扣的服务和商品。'],['Save','保存'],['Cancel','取消']];
const sels=['header p','header .text','.inputField:nth-child(1) .labelText','.inputField:nth-child(2) .labelText','section:nth-child(2)>h2','section:nth-child(2)>.subHeading','section:nth-child(2) .confirmButton .text','section:nth-child(2) button:not(.confirmButton) .text'];
const browser=await chromium.launch({headless:true,ignoreDefaultArgs:['--disable-extensions'],executablePath:process.env.VGEN_TEST_CHROME,args:['--enable-automation','--enable-unsafe-extension-debugging','--remote-debugging-port=0','--disable-background-networking']});
try{const session=await browser.newBrowserCDPSession();assert.equal((await session.send('Extensions.loadUnpacked',{path:dir})).id,id);
 const args=(await session.send('Browser.getBrowserCommandLine')).arguments,profile=args.find(x=>x.startsWith('--user-data-dir=')).slice(16),[port,ws]=(await fs.readFile(path.join(profile,'DevToolsActivePort'),'utf8')).trim().split(/\r?\n/),ctx=(await chromium.connectOverCDP('ws://127.0.0.1:'+port+ws)).contexts()[0];
 await ctx.route(/^https?:/,r=>r.request().url()===site?r.fulfill({body:html,contentType:'text/html; charset=utf-8'}):r.abort());
 const o=await ctx.newPage(),p=await ctx.newPage();await o.goto('chrome-extension://'+id+'/options.html');const rows=[];
 for(const mode of ['localized','original','bilingual']){
  await o.evaluate(async displayMode=>{const r=await chrome.runtime.sendMessage({type:'save-patch',config:{activeLocalePack:'builtin.zh-CN',displayMode}});if(!r?.ok)throw Error('test config')},mode);
  await p.goto(site);await p.setViewportSize({width:414,height:900});
  await p.evaluate(({html,heading,body})=>{
   window.wireDiscountFixture=(root,h,b,button)=>{const owner={memoizedProps:{heading:h,subHeading:b,confirmButtonLabel:button},return:null};for(const el of [root,...root.querySelectorAll('h2,.subHeading,button .text')]){const props={children:el.matches('h2')?h:el.matches('.subHeading')?b:el.closest('.confirmButton')?button:el.closest('.lowerControls')?'Cancel':el.textContent};el.__reactProps$discountFixture=props;el.__reactFiber$discountFixture={memoizedProps:props,return:owner};}};
   document.querySelector('#mount').innerHTML=html;
   wireDiscountFixture(document.querySelector('section:nth-child(2)'),heading,body,'Save');
   wireDiscountFixture(document.querySelector('section:nth-child(3)'),'Another action?','Custom','Save');
  },{html:file+div(heading,body)+div('Another action?','Custom'),heading,body});
  for(let i=0;i<sels.length;i++){const [en,zh]=expected[i];const t=mode==='localized'?zh:mode==='original'?en:en+zh;
   await p.waitForFunction(([selector,value])=>{let e=document.querySelector(selector);return e?.textContent.replace(/\s+/g,' ').trim()===value},[sels[i],t],{timeout:6500}).catch(async e=>{throw Error(mode+' '+sels[i]+' expected '+t+' got '+await p.locator(sels[i]).textContent()+': '+String(e))})}
  assert.deepEqual(await p.locator('.inputField input').evaluateAll(es=>es.map(e=>e.value)),['Artwork Working.zip','Artwork Working']);
  assert.equal(await p.locator('section:nth-child(3) .confirmButton .text').textContent(),'Save');
  if(mode==='localized'){
   await p.locator('header .text').evaluate(el=>{let t=document.createElement('span');t.className='immersive-translate-target-inner';t.textContent='存档';el.appendChild(t)});await p.waitForFunction(()=>document.querySelector('header .text').textContent==='保存');
   await p.locator('section:nth-child(2)').evaluate(el=>{el.querySelector('h2').firstChild.data='Different action?';wireDiscountFixture(el,'Different action?','Custom','Save')});await p.waitForFunction(()=>document.querySelector('section:nth-child(2) .confirmButton .text').textContent==='Save');
   await p.locator('section:nth-child(2)').evaluate(el=>el.remove());await p.locator('section:nth-child(1)').evaluate((el,{other,heading,body})=>{el.insertAdjacentHTML('afterend',other);wireDiscountFixture(el.nextElementSibling,heading,body,'Save')},{other:div(heading,body),heading,body});await p.waitForFunction(()=>document.querySelector('section:nth-child(2) .confirmButton .text').textContent==='保存');
  }
  await p.locator('section:nth-child(3)').evaluate(e=>e.style.display='none');await p.screenshot({path:path.join(out,'fixture-'+mode+'.png')});rows.push({mode,matched:8,untouchedFilename:true,nonDiscountSaveUntouched:true});
 }
 await fs.writeFile(path.join(out,'fixture.json'),JSON.stringify({basis:'isolated Chromium / actual unpacked candidate / reconstructed native DOM; not live pages',rows},null,2));console.log('PASS',rows.map(r=>r.mode+':'+r.matched).join(', '));
}finally{await browser.close()}
