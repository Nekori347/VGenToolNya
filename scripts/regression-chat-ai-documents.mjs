import assert from 'node:assert/strict';
import path from 'node:path';
import fs from 'node:fs/promises';
import {build} from 'esbuild';
import {chromium} from 'playwright';

// Real Chromium tab/document lifecycle + production dock/RPC/worker, synthetic host
// and synthetic provider only. No account, remote requests, posts or API spending.
const root=path.resolve('.cache'), dir=(await fs.mkdir(root,{recursive:true}),await fs.mkdtemp(path.join(root,'c9-')));
const ext=path.join(dir,'extension');await fs.mkdir(ext);
const bundle=(name,contents)=>build({stdin:{contents,resolveDir:process.cwd(),loader:'ts'},outfile:path.join(ext,name),bundle:true,loader:{'.css':'text'},logLevel:'silent'});
await bundle('worker.js',`
 import {registerCommunicationBackground} from './src/ai-communication';
 self.probes=[];
 self.fetch=async(url,options)=>{
  if(!String(url).startsWith('https://api.openai.com/v1/chat/completions')) throw Error('No fixture transport');
  const mark=options.body.match(/CASE_[A-Z]+/)?.[0];
  if(!mark)throw Error('Unlabelled fixture transport');
  return new Promise((resolve,reject)=>{
   const record={mark,aborted:options.signal.aborted,finish:()=>resolve(Response.json({choices:[{message:{content:'TEST_RESULT_'+mark},finish_reason:'stop'}]}))};
   self.probes.push(record);
   options.signal.addEventListener('abort',()=>{record.aborted=true;if(mark!=='CASE_LATE')reject(options.signal.reason)},{once:true});
  });
 };
 registerCommunicationBackground();`);
await bundle('content.js',`
 import {installCommunication} from './src/communication-runtime';
 const orig=Element.prototype.attachShadow; Element.prototype.attachShadow=function(opts){return orig.call(this,{...opts,mode:'open'})};
 const send=chrome.runtime.sendMessage.bind(chrome.runtime);
 chrome.runtime.sendMessage=(m)=>{if(m.type==='chat-ai-cancel'&&location.pathname==='/drop-unload')return Promise.resolve({ok:true});return send(m).then(result=>{if(m.type==='chat-ai-run')document.documentElement.dataset.lastRunOutcome=result.ok?'accepted':'discarded';return result})};
 const channel=()=>document.querySelector('.str-chat__channel');
 const runtime=installCommunication({bridge:async()=>({cid:channel()?.dataset.nyaChatCid,account:'demo-account'}),locale:()=>'en-US',openSettings(){},scopeChanged(){}});
 document.addEventListener('fixture-conversation',runtime.schedule);
`);
await fs.writeFile(path.join(ext,'manifest.json'),JSON.stringify({manifest_version:3,name:'C9 isolated regression',version:'1.0',permissions:['storage','tabs'],host_permissions:['https://vgen.co/*','https://api.openai.com/*'],background:{service_worker:'worker.js'},content_scripts:[{matches:['https://vgen.co/*'],js:['content.js']}]}));
const context=await chromium.launchPersistentContext(path.join(dir,'profile'),{headless:true,executablePath:process.env.VGEN_TEST_CHROME,args:['--disable-extensions-except='+ext,'--load-extension='+ext,'--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost']});
try{
 const worker=context.serviceWorkers()[0]||await context.waitForEvent('serviceworker');
 await worker.evaluate(()=>chrome.storage.local.set({userSettings:{activeLocalePack:'builtin.en-US'},aiServiceLocalV1:{provider:'openai',providers:{openai:{key:'fixture-only',defaultModel:'fixture'}}},chatAiLocalV1:{prefs:{enabled:true}}}));
 const html='<!doctype html><style>.bottomContentGroup{display:flex;width:100%;height:550px}.str-chat__channel{width:60%}.ChatModalInfoPanel__Container{width:33%}</style><main class="ChatModal__Container"><div class="bottomContentGroup"><div class="str-chat__channel" data-nya-comm-active data-nya-chat-cid="source"><div class="str-chat__list"></div></div><aside class="ChatModalInfoPanel__Container">Info</aside></div></main>';
 await context.route('**/*',r=>r.request().url().startsWith('https://vgen.co/')&&r.request().isNavigationRequest()?r.fulfill({contentType:'text/html',body:html}):r.abort());
 const page=async(route)=>{const p=await context.newPage();p.setDefaultTimeout(6000);await p.goto('https://vgen.co/'+route);return p};
 const seen=async(mark,field)=>{for(let i=0;i<100;i++){if(await worker.evaluate(([m,f])=>self.probes.some(x=>x.mark===m&&(!f||x[f])),[mark,field]))return;await new Promise(r=>setTimeout(r,50))}throw Error('Missing provider signal: '+mark+' '+field)};
 const submit=async(p,mark)=>{const fold=p.locator('button.fold');if(await fold.getAttribute('aria-expanded')!=='true')await fold.click();await p.locator('.prompt textarea').fill(mark);await p.locator('button.submit').click();await seen(mark)};
 const finish=mark=>worker.evaluate(m=>self.probes.find(x=>x.mark===m).finish(),mark);
 const independent=await page('other');await submit(independent,'CASE_OTHER');
 const conversation=await page('switch');await submit(conversation,'CASE_LATE');
 await conversation.evaluate(()=>{document.querySelector('.str-chat__channel').dataset.nyaChatCid='target';document.dispatchEvent(new Event('fixture-conversation'))});
 await seen('CASE_LATE','aborted');await finish('CASE_LATE'); // provider deliberately returned *after* abort
 await conversation.waitForFunction(()=>document.documentElement.dataset.lastRunOutcome==='discarded');
 await conversation.locator('button.fold').click();assert.doesNotMatch(await conversation.locator('.transcript').innerText(),/TEST_RESULT_CASE_LATE/);
 const nav=await page('drop-unload');await submit(nav,'CASE_NAV');await nav.goto('https://vgen.co/replacement');await seen('CASE_NAV','aborted');
 await submit(nav,'CASE_NEW');await finish('CASE_NEW');await nav.getByText('TEST_RESULT_CASE_NEW',{exact:true}).waitFor();
 const closing=await page('drop-unload');await submit(closing,'CASE_CLOSE');await closing.close();await seen('CASE_CLOSE','aborted');
 assert.equal(await worker.evaluate(()=>self.probes.find(x=>x.mark==='CASE_OTHER').aborted),false);
 await finish('CASE_OTHER');await independent.getByText('TEST_RESULT_CASE_OTHER',{exact:true}).waitFor();
 console.log(JSON.stringify(await worker.evaluate(()=>self.probes.map(({mark,aborted})=>({mark,aborted})))));
}finally{await context.close()}
