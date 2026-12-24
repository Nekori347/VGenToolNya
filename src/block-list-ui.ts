import {blockListByteLimit,blockListFailure,blockListFormat,blockListShareJSON,inspectBlockListForPreview,type BlockListFile} from './block-list-data';
import {setIcon} from './icons';
import {applyBlockSession,previewBlockSession,retryBlockIdentities,type BlockListExecutor,type BlockListRow} from './block-list-batch';
export type {BlockListExecutor} from './block-list-batch';

export type BlockListReader=()=>Promise<{list:BlockListFile;scope:'complete';unresolved:number;pagination:boolean}>;
type Parent=Node&ParentNode;
const zh:Record<string,string>={
 title:'屏蔽名单共享',safety:'前往 VGen 安全设置',
 share:'分享名单',bulk:'批量屏蔽',select:'选择共享名单',shareHint:'保存共享名单文件，由你自行分享。',
 confirmation:'仅屏蔽本次核对后列为「待屏蔽」的账号，保留你已有的屏蔽名单。',
 cancel:'取消',done:'完成',confirmOne:'屏蔽 1 个账号',confirmMany:'屏蔽 {n} 个账号',
 ready:'待屏蔽',already:'已屏蔽',blocked:'本次已屏蔽',unresolved:'账号不可用',suspended:'账号不可用',
 self:'你自己的账号',invalid:'无效项目',writeUnavailable:'当前 VGen 页面只能核对名单，暂无法安全执行批量屏蔽。请使用 VGen 原生操作。',accountChanged:'VGen 页面或账号已变化，请重新打开安全设置后核对。',expired:'核对已过期，请重新选择名单。',incomplete:'VGen 未返回完整名单。未生成文件或更改任何账号，请稍后重试。',
 unverified:'尚未核实',failed:'屏蔽失败',deferred:'尚未屏蔽',
 count:'{label} {n}',addedOne:'已新增屏蔽 1 个账号',addedMany:'已新增屏蔽 {n} 个账号',
 beforeUnavailable:'账号不可用',afterUnfinished:'未完成或未核实',progress:'已处理 {n}/{total} 个账号',
 empty:'这个共享名单里没有账号。',noPending:'没有需要新增屏蔽的账号。',
 paused:'VGen 暂停了本次批量屏蔽。可单独重试未完成的账号。',previewPaused:'VGen 暂停核对，这次没有屏蔽任何账号。请稍后重新选择名单。',processing:'正在重新核对并执行屏蔽…',
 retry:'重试未完成项（{n}）',retryChanged:'无法重新核对。请确认仍登录原 VGen 账号后重试。',
 applyError:'VGen 未能核实本次结果，请重新核对共享名单。',
 shared:'共享名单文件已保存，可自行发送给其他人。',shareUnavailable:'暂时无法读取 VGen 的完整屏蔽名单，未生成共享文件。',
 invalidFile:'无法读取此文件，请选择由「分享名单」保存的共享名单。',largeFile:'这个共享名单文件太大，无法读取。',
 include:'在此备份中包含屏蔽名单（唯一账号 ID 与用户名，需经 VGen 验证完整）',
 verify:'还原插件设置后可单独核对这份名单，再选择是否批量屏蔽。',
 fullRequired:'VGen 尚未验证完整名单。取消勾选后可继续导出插件数据。',
 noRead:'请先打开 VGen 安全设置，确认原生名单可用后重试。',
};
const en:Record<string,string>={
 title:'Blocklist Sharing',safety:'Open VGen Safety settings',
 share:'Share Blocklist',bulk:'Bulk Block',select:'Select Blocklist',shareHint:'Save a blocklist file to share yourself.',
 confirmation:'Only accounts marked “To Be Blocked” will be blocked. Your existing blocklist stays as it is.',
 cancel:'Cancel',done:'Done',confirmOne:'Block 1 Account',confirmMany:'Block {n} Accounts',
 ready:'To Be Blocked',already:'Already Blocked',blocked:'Newly Blocked',unresolved:'Account Unavailable',suspended:'Account Unavailable',
 self:'Your Own Account',invalid:'Invalid Entry',writeUnavailable:'This VGen page can review the list, but bulk blocking cannot be verified. Use VGen’s original controls.',accountChanged:'The VGen page or account changed. Reopen Safety settings and review the list again.',expired:'This review expired. Select the blocklist again.',incomplete:'VGen did not return the full blocklist. No account was changed or file saved. Try again later.',
 unverified:'Unverified',failed:'Block Failed',deferred:'Not Yet Blocked',
 count:'{label}: {n}',addedOne:'Blocked 1 new account',addedMany:'Blocked {n} new accounts',
 beforeUnavailable:'Account Unavailable',afterUnfinished:'Unfinished or Unverified',progress:'Processed {n}/{total} accounts',
 empty:'This shared blocklist has no accounts.',noPending:'There are no new accounts to block.',
 paused:'VGen paused bulk blocking. You can retry the unfinished accounts.',previewPaused:'VGen paused the review. No accounts were blocked. Select the blocklist again later.',processing:'Rechecking and blocking accounts…',
 retry:'Retry Unfinished Accounts ({n})',retryChanged:'Could not check the accounts again. Make sure you are still signed in to the same VGen account.',
 applyError:'VGen could not verify the result. Review the shared blocklist again.',
 shared:'The blocklist file is saved. You can share it with others.',shareUnavailable:'The full VGen blocklist could not be read. No shared file was saved.',
 invalidFile:'Choose a shared blocklist saved with “Share Blocklist”.',largeFile:'This shared blocklist file is too large.',
 include:'Include block list in this backup (VGen must verify account IDs and completeness)',
 verify:'After restoring plugin settings, you can review this blocklist separately and choose whether to bulk block.',
 fullRequired:'VGen has not verified completeness. Uncheck to export other plugin data.',
 noRead:'Open VGen Safety and try again. The native list must be available.',
};
export function blockText(key:string,values:Record<string,number|string>={}){
 const lang=document.querySelector<HTMLElement>('[data-nya-controls][lang]')?.lang||document.documentElement.lang||navigator.language;
 const source=(lang.toLowerCase().startsWith('zh')?zh:en)[key]??key;
 return source.replace(/\{(\w+)\}/g,(_,name)=>String(values[name]??''));
}
export function blockFeedback(error:unknown,fallback='noRead'){
 const code=blockListFailure(error instanceof Error?error.message:error);
 return blockText(code==='unavailable'?fallback:code);
}
const make=<K extends keyof HTMLElementTagNameMap>(parent:Node,tag:K,label='')=>{const e=document.createElement(tag);e.textContent=label;parent.appendChild(e);return e};
export function downloadBlockList(name:string,value:unknown){
 const url=URL.createObjectURL(new Blob([blockListShareJSON(value)],{type:'application/json'}));
 const link=document.createElement('a');link.href=url;link.download=name;link.click();window.setTimeout(()=>URL.revokeObjectURL(url),1000);
}
export async function reviewBlockList(parent:Parent,input:unknown,run?:BlockListExecutor,actor?:string){
 let inspected:ReturnType<typeof inspectBlockListForPreview>;
 try{inspected=inspectBlockListForPreview(input)}catch{throw Error(blockText('invalidFile'))}
 const {file:data,invalid}=inspected;
 if(!run)throw Error(blockText('noRead'));
 const {identities}=data;
 let plan:Awaited<ReturnType<typeof previewBlockSession>>;
 try{plan=await previewBlockSession(identities,run,actor)}catch(error){throw Error(blockFeedback(error))}
 const discard=()=>{if(plan.proof)void run({kind:'cancel',identities:[],proof:plan.proof}).catch(()=>{})};
 if (!(parent instanceof ShadowRoot?parent.host.isConnected:parent.isConnected)){discard();return}
 const preview=plan.result.concat(invalid);
 const dialog=make(parent,'dialog');
 dialog.setAttribute('aria-label',blockText('bulk'));
 dialog.style.cssText='box-sizing:border-box;width:min(34rem,calc(100vw - 32px));max-height:80vh;padding:1.25rem;border-radius:14px;background:var(--theme-WHITE,Canvas);color:var(--theme-BLACK,CanvasText);border:1px solid #8885;font:inherit;line-height:1.45';
 const title=make(dialog,'h2',blockText('bulk'));title.style.marginBlockStart='0';
 make(dialog,'p',blockText('confirmation'));
 const summary=make(dialog,'p');summary.setAttribute('role','status');
 const list=make(dialog,'ol');list.style.cssText='overflow:auto;max-height:min(40vh,20rem);padding-inline-start:1.5rem;overflow-wrap:anywhere';
 const countText=(key:string,n:number)=>blockText('count',{label:blockText(key),n});
 const showResult=(items:BlockListRow[],completed=false)=>{
  list.replaceChildren();
  const count=(state:string)=>items.filter(row=>row.state===state).length;
  const ready=count('ready'),added=count('blocked'),already=count('already');
  const self=count('self'),invalid=count('invalid'),unavailable=items.length-ready-added-already-(completed?0:self+invalid);
  const details=[countText('already',already),countText(completed?'afterUnfinished':'beforeUnavailable',unavailable)];
  if(!completed&&self)details.push(countText('self',self));
  if(!completed&&invalid)details.push(countText('invalid',invalid));
  summary.textContent=items.length?(completed?[blockText(added===1?'addedOne':'addedMany',{n:added}),...details]:[countText('ready',ready),...details]).join(' · '):'';
  list.hidden=!items.length;
  for(const item of items){const title=item.handle?'@'+item.handle:item.userID;make(list,'li',(title?title+' · ':'')+blockText(item.state));}
 };
 showResult(preview);
 const footer=make(dialog,'div');footer.style.cssText='display:flex;justify-content:flex-end;align-items:center;flex-wrap:wrap;gap:8px';
 const pending=preview.filter(row=>row.state==='ready').length;
 const canApply=pending>0&&plan.writeAvailable;
 if(!pending||!canApply){const note=make(dialog,'p',blockText(plan.paused?'previewPaused':pending?'writeUnavailable':preview.length?'noPending':'empty'));dialog.insertBefore(note,footer)}
 const cancel=make(footer,'button',blockText(pending?'cancel':'done'));cancel.onclick=()=>dialog.close();
 const apply=make(footer,'button',blockText(pending===1?'confirmOne':'confirmMany',{n:pending}));apply.type='button';
 if(!pending)apply.hidden=true;
 if(!canApply){apply.disabled=true;if(pending)apply.title=blockText('writeUnavailable')}
 apply.onclick=async event=>{
  if(!event.isTrusted||!canApply)return;
  apply.disabled=true;cancel.disabled=true;dialog.oncancel=e=>e.preventDefault();
  const status=make(dialog,'p',blockText('processing'));status.setAttribute('role','status');dialog.insertBefore(status,footer);
  try{
   const next=await applyBlockSession(plan,run);
   showResult([...next.result,...invalid],true);
   const unfinished=retryBlockIdentities(identities,next.result);
   if(next.paused)status.textContent=blockText('paused');else status.remove();
   if(unfinished.length){
    const retry=make(footer,'button',blockText('retry',{n:unfinished.length}));retry.type='button';
    retry.onclick=async event=>{
     if(!event.isTrusted)return;
     retry.disabled=true;
     try{await reviewBlockList(parent,{...data,identities:unfinished},run,plan.actor);dialog.close()}
     catch{status.textContent=blockText('retryChanged');if(!status.isConnected)dialog.insertBefore(status,footer)}
     finally{retry.disabled=false}
    };
   }
  }catch(error){status.textContent=blockFeedback(error,'applyError')}
  finally{apply.remove();cancel.textContent=blockText('done');cancel.disabled=false;dialog.oncancel=null;cancel.focus()}
 };
 dialog.addEventListener('close',()=>{discard();dialog.remove()},{once:true});
 dialog.showModal();cancel.focus();
}
export function blockListPanel(parent:ShadowRoot,deps:{read:BlockListReader;run?:BlockListExecutor}){
 make(parent,'style',`
  :host{display:inline-flex;position:relative;align-self:center;flex:none;margin-inline-start:auto;margin-inline-end:6px;line-height:1;color:inherit}
  .actions{display:flex;align-items:center;gap:4px}
  .action{appearance:none;box-sizing:border-box;inline-size:30px;block-size:30px;padding:0;display:grid;place-items:center;flex:none;border:0;border-radius:50%;background:color-mix(in srgb,currentColor 7%,transparent);color:inherit;cursor:pointer}
  .action:hover{background:color-mix(in srgb,currentColor 14%,transparent)}
  .action:active{background:color-mix(in srgb,currentColor 21%,transparent)}
  .action:focus-visible{outline:2px solid currentColor;outline-offset:1px}
  .status{position:absolute;inset-block-start:calc(100% + 6px);inset-inline-end:0;z-index:2;width:max-content;max-inline-size:min(16rem,72vw);margin:0;padding:8px 10px;border-radius:8px;background:Canvas;color:CanvasText;box-shadow:0 4px 16px #0003;font:inherit;line-height:1.4;pointer-events:none}
  .status:empty{display:none}
 `);
 const section=make(parent,'span');section.className='actions';
 const status=make(section,'span');status.className='status';status.setAttribute('role','status');
 let feedback=0;
 const report=(message:string)=>{
  status.textContent=message;window.clearTimeout(feedback);
  feedback=window.setTimeout(()=>{status.textContent=''},6500);
 };
 const iconAction=(icon:string,key:string)=>{
  const button=make(section,'button');button.type='button';button.className='action';
  return setIcon(button,icon,blockText(key)) as HTMLButtonElement;
 };
 const exp=iconAction('download','share');exp.onclick=async()=>{
  exp.disabled=true;
  try{
   const source=await deps.read();
   if(source.scope!=='complete'||source.pagination||source.unresolved){report(blockText('shareUnavailable'));return}
   downloadBlockList('VGenToolNya-shared-blocklist.json',{...source.list,scope:'complete'});
   report(blockText('shared'));
  }catch(error){report(blockFeedback(error,'shareUnavailable'))}
  finally{exp.disabled=false}
 };
 const file=make(section,'input');file.type='file';file.accept='.json,application/json';file.hidden=true;
 const imp=iconAction('upload','bulk');imp.onclick=()=>{report('');file.click()};
 file.onchange=async()=>{
  const chosen=file.files?.[0];file.value='';if(!chosen)return;
  if(chosen.size>blockListByteLimit){report(blockText('largeFile'));return}
  let value:unknown;
  try{value=JSON.parse((await chosen.text()).replace(/^\uFEFF/,''))}catch{report(blockText('invalidFile'));return}
  const selected=value as {format?:unknown;blockList?:unknown}|null;
  imp.disabled=true;
  try{await reviewBlockList(parent,selected?.format===blockListFormat?selected:selected?.blockList,deps.run)}
  catch(error){report(error instanceof Error?error.message:blockText('noRead'))}
  finally{imp.disabled=false}
 };
 function syncLabels(){
  for(const [control,key] of [[exp,'share'],[imp,'bulk']] as const){
   const label=blockText(key);
   const hover=key==='bulk'?label+'\n'+blockText('select'):label;
   if(control.title!==hover){control.title=hover;control.setAttribute('aria-label',label)}
  }
  exp.setAttribute('aria-description',blockText('shareHint'));imp.setAttribute('aria-description',blockText('select'));
  const name=blockText('select');if(file.getAttribute('aria-label')!==name)file.setAttribute('aria-label',name);
 }
 syncLabels();
 return syncLabels;
}
