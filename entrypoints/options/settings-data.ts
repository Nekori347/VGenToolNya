import type {Config} from '../../src/core';
import {importData} from '../../src/migration';
import {inspectUserBackup,userDataFormat} from '../../src/user-data';
import {importWorkPresetBackup} from '../../src/work-preset-backup';
import {ui,uiLabel} from '../../src/locale/ui-language';
import {el,button,rpc} from '../../src/ui';
import {settingsError} from './settings-errors';

type DataSettings={
 config:Config;
 changes:EventTarget;
 download:(name:string,value:unknown)=>void;
 apply:(next:Config)=>void;
 report:(err:unknown)=>void;
 section:(parent:HTMLElement,title:string)=>HTMLElement;
};

const copy=(key:string)=>ui('options57.'+key);
const legacyPresetKeys=['presets','groups','copyPresets','discoveryPresets','globalPresets','vgen-tag-presets-v1','vgen-copy-presets-v1','vgen-discovery-presets-v1','vgen-global-presets-v1'] as const;
type ImportPlan={kind:'full'|'work'|'legacy';details:string[];allowOverwrite?:boolean;run:(overwrite:boolean)=>Promise<Config>};

async function prepareImport(text:string,config:Config):Promise<ImportPlan>{
 const data=JSON.parse(text);
 if(data?.format===userDataFormat){
  const backup=inspectUserBackup(data),details=[ui('userData.confirm')];
  if(backup.settings!==undefined)details.push(ui('userData.settings'));
  if(backup.clients!==undefined)details.push(ui('userData.clients',{count:backup.clients.length}));
  if(backup.presets!==undefined)details.push(ui('userData.presets',{count:backup.presets.length}));
  if(backup.localePacks!==undefined)details.push(ui('userData.packs',{count:Object.keys(backup.localePacks).length}));
  if(backup.hidden!==undefined)details.push(ui('userData.hidden',{count:backup.hidden.length}));
  if(backup.ai?.service||backup.ai?.writing||backup.ai?.communication)details.push(ui('userData.ai'));
  return {kind:'full',details,run:()=>rpc('data-restore',{backup:data})};
 }
 if(data?.format==='VGenToolNya-work-presets'||data?.type==='vgen-quick-presets'&&data.version===9){
  importWorkPresetBackup(data,config);
  return {kind:'work',details:[],run:async()=>(await rpc('work-presets-import',{text})).config};
 }
 // Keep this test aligned with the legacy overwrite branch in background.ts.
 const contents=data?.payload||data;
 await importData(config,text);
 const allowOverwrite=legacyPresetKeys.some(key=>Object.hasOwn(contents||{},key));
 return {kind:'legacy',allowOverwrite,details:[],run:overwrite=>rpc('data-import-legacy',{text,overwrite:allowOverwrite&&overwrite})};
}

function action(parent:HTMLElement,key:string,label:string,run:()=>unknown,appearance=''){
 const row=el('div','',parent);row.className='sf-action-row';
 const meta=el('div','',row);meta.className='sf-action-copy';
 el('strong',copy('item.'+key),meta);
 el('p',copy('desc.'+key),meta).className='sf-note';
 const control=button(row,label,run);if(appearance)control.classList.add(appearance);
 return {row,control};
}

function importControl(parent:HTMLElement,deps:DataSettings){
 const source=el('input','',parent) as HTMLInputElement;
 source.type='file';source.accept='.json,application/json';source.hidden=true;
 const modal=el('dialog','',parent) as HTMLDialogElement;
 modal.setAttribute('aria-labelledby','settings-import-title');
 const {control}=action(parent,'importData',copy('item.importData'),()=>source.click());
 const open=(plan:ImportPlan)=>{
  modal.replaceChildren();
  const title=el('h2',copy('importConfirm'),modal);title.id='settings-import-title';
  const labels={legacy:'importLegacy',work:'importWork',full:'importFull'} as const;
  el('strong',copy(labels[plan.kind]),modal);
  if(plan.details.length)el('p',plan.details[0],modal).className='sf-note';
  if(plan.details.length>1){
   const detail=el('ul','',modal);
   for(const line of plan.details.slice(1))el('li',line,detail);
  }
  const modes:HTMLInputElement[]=[];
  let overwrite=false;
  if(plan.allowOverwrite){
   const choices=el('fieldset','',modal);
   for(const [replace,key] of [[false,'merge'],[true,'replace']] as const){
    const label=el('label','',choices),mode=el('input','',label) as HTMLInputElement;
    mode.type='radio';mode.name='settings-preset-import-mode';mode.value=key;mode.checked=!replace;
    mode.onchange=()=>{if(mode.checked)overwrite=replace};
    el('span',copy(key),label);modes.push(mode);
   }
   el('p',copy('legacyOverwriteHelp'),choices).className='sf-note';
  }
  const feedback=el('p','',modal);feedback.setAttribute('role','alert');feedback.hidden=true;
  const controls=el('div','',modal);controls.className='sf-decision';
  const cancel=button(controls,ui('common.cancel'),()=>modal.close());
  let busy=false;
  modal.oncancel=e=>{if(busy)e.preventDefault()};
  button(controls,copy('item.importData'),async()=>{
   busy=true;cancel.disabled=true;for(const mode of modes)mode.disabled=true;
   feedback.hidden=true;
   try{deps.apply(await plan.run(overwrite));modal.close()}
   catch(error){feedback.textContent=settingsError(error);feedback.hidden=false}
   finally{busy=false;cancel.disabled=false;for(const mode of modes)mode.disabled=false}
  }).classList.add('sf-primary');
  if(!modal.open)modal.showModal();
  cancel.focus();
 };
 source.onchange=async()=>{
  const file=source.files?.[0];source.value='';
  if(!file)return;
  control.disabled=true;
  try{
   const text=(await file.text()).replace(/^\uFEFF/,'');
   open(await prepareImport(text,await rpc('load')));
  }catch(error){deps.report(new Error(settingsError(error)))}
  finally{control.disabled=false}
 };
}

function dataManagement(parent:HTMLElement,deps:DataSettings){
 const backup=deps.section(parent,copy('group.backup'));backup.classList.add('sf-resource-block');
 action(backup,'exportData',copy('item.exportData'),async()=>deps.download('VGenToolNya-data.json',await rpc('data-export')));
 importControl(backup,deps);

 const records=deps.section(parent,copy('group.records'));records.id='message-records';records.tabIndex=-1;
 const state=el('p','',records);state.className='sf-note';state.setAttribute('role','status');
 const maintain=async(mode:'count'|'clear')=>{
  try{
   const count=await rpc('chat-maintenance',{action:mode});
   state.textContent=count===null?ui('chat.accountUnavailable'):ui('chat.cachedCount',{count});
  }catch(error){state.textContent=error instanceof Error?error.message:String(error)}
 };
 action(records,'manageRecords',ui('chat.checkCache'),()=>maintain('count'));
 action(records,'clearRecords',ui('chat.clearCache'),async()=>{
  if(confirm(ui('chat.confirmClear')))await maintain('clear');
 },'sf-danger');

 const reset=deps.section(parent,copy('group.reset'));
 action(reset,'resetData',copy('item.resetData'),async()=>{
  if(confirm(ui('userData.resetConfirm')))deps.apply(await rpc('data-reset-settings'));
 },'sf-danger');
}

function diagnostics(parent:HTMLElement,deps:DataSettings){
 const content=deps.section(parent,copy('group.diagnostics'));
 const detail=el('p','',content);detail.className='sf-note';detail.setAttribute('role','status');
 const commands=el('div','',content);
 let changed=false;
 const update=(state?:{recording?:boolean;startedAt?:string})=>{
  commands.replaceChildren();
  const recording=!!state?.recording,completed=!!state?.startedAt;
  detail.textContent=uiLabel(recording?'正在记录':completed?'记录已结束':'尚未开始');
  action(commands,'diag',uiLabel(recording?'停止记录':completed?'重新记录':'开始记录'),async()=>{
   changed=true;update(await rpc('native',{op:recording?'diagnostic-stop':'diagnostic-start'}));
  });
  if(completed)button(commands,uiLabel('导出诊断报告'),async()=>{
   deps.download('VGenToolNya-diagnostic.json',await rpc('native',{op:'diagnostic'}));
  });
 };
 update();
 void rpc('native',{op:'diagnostic'}).then(value=>{if(!changed)update(value)},()=>{});

 const tools=deps.section(parent,copy('item.inspect'));
 const result=el('p','',tools);result.className='sf-note';result.setAttribute('role','status');
 action(tools,'inspect',ui('language.inspect'),async()=>{
  const enabled=await rpc('native',{op:'locale-inspect',value:{enabled:true}});
  if(enabled)result.textContent=ui('language.inspectHint');
 });
}

export function renderDataSettings(parent:HTMLElement,tab:'manage'|'diagnostics',deps:DataSettings){
 if(tab==='manage')dataManagement(parent,deps);
 else diagnostics(parent,deps);
}
