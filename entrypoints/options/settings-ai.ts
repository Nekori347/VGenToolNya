import {settingsError} from './settings-errors';
import {ui} from '../../src/locale/ui-language';
import {el,rpc} from '../../src/ui';
import {aiProviders,isAiProvider,providerBase,providerOrigin,type AiProvider} from '../../src/ai-providers';
import {type ReviewAutomatic,type safeAiStatus} from '../../src/ai-settings-store';
import {aiPromptFields,aiPromptLimit,type AiPromptKind} from '../../src/ai-prompts';
import {supportsAutoGeneration,aiBusinessKinds,type AiBusinessKind} from '../../src/ai-business';
import {appendSettingCopy,appendSettingsSwitch} from './settings-switch';
import {appendAiModelPicker} from './settings-ai-models';
import {orderBusinessRoute} from './settings-routing';
import {setIcon} from '../../src/icons';

const businessLabel=(kind:AiBusinessKind)=>ui('options57.tabs.'+kind);
const promptLabel=(kind:AiPromptKind)=>ui('optAi.writing'+kind[0].toUpperCase()+kind.slice(1));
type Prefs=ReturnType<typeof safeAiStatus>;
const providerLabel=(id:AiProvider)=>id==='qwen'?ui('optAi.providerQwen'):aiProviders[id].label;
const card=(parent:HTMLElement,title:string)=>{
 const box=el('section','',parent);box.className='sf-ai-card';el('h2',title,box);return box as HTMLElement;
};
const help=(parent:HTMLElement,content:string)=>{
 const p=el('p',content,parent) as HTMLElement;p.className='sf-ai-help';return p;
};
let fieldId=0;
function caption(element:HTMLElement){element.id='nya-ai-label-'+(++fieldId);return element.id}
function field(parent:HTMLElement,title:string,tag:'input'|'select'|'textarea'='input'){
 const row=el('label','',parent) as HTMLLabelElement;row.className='sf-ai-field';
 const label=caption(el('span',title,row));
 const input=el(tag,'',row) as HTMLInputElement|HTMLSelectElement|HTMLTextAreaElement;
 input.setAttribute('aria-labelledby',label);
 return {row,input};
}
function option(list:HTMLSelectElement|HTMLDataListElement,label:string,value=label){
 const o=el('option',label,list) as HTMLOptionElement;o.value=value;return o;
}
function button(parent:HTMLElement,label:string,primary=false){
 const node=el('button',label,parent) as HTMLButtonElement;node.type='button';if(primary)node.className='sf-primary';return node;
}
function actionRow(parent:HTMLElement){const row=el('div','',parent);row.className='sf-ai-actions';return row as HTMLElement}
function output(parent:HTMLElement){const p=el('output','',parent);p.className='sf-ai-output';p.setAttribute('aria-live','polite');return p as HTMLOutputElement}
const setupForm=(parent:HTMLElement)=>{
 const form=el('form','',parent) as HTMLFormElement;form.className='sf-ai-form';return form;
};

function mountService(parent:HTMLElement,load:(v:(cfg:Prefs)=>void)=>void){
 const form=setupForm(parent);form.dataset.aiServiceForm='';
 const connection=card(form,ui('optAi.connection')),models=card(form,ui('optAi.models'));
 const heading=(box:HTMLElement)=>{
  const row=el('header','',box);row.className='sf-ai-card-heading';
  const title=box.querySelector('h2');if(title)row.append(title);box.prepend(row);return row;
 };
 const state=el('span',ui('optAi.unconfigured'),heading(connection));state.className='sf-ai-connection-state';state.setAttribute('role','status');
 const refresh=button(heading(models),ui('optAi.refresh'));
 const picker=field(connection,ui('optAi.provider'),'select').input as HTMLSelectElement;
 for(const id of Object.keys(aiProviders))if(isAiProvider(id))option(picker,providerLabel(id),id);
 const address=field(connection,ui('optAi.address')).input as HTMLInputElement;address.dir='ltr';address.readOnly=true;
 const masked=el('div','',connection);masked.className='sf-ai-field';
 el('span',ui('optAi.keyLabel'),masked);const mask=el('div','••••  ••••  ••••  ••••',masked);mask.className='sf-ai-key-mask';mask.dataset.aiKeyMask='';mask.setAttribute('aria-label',ui('optAi.keySaved'));mask.setAttribute('role','img');
 const entry=field(connection,ui('optAi.keyLabel')),credential=entry.input as HTMLInputElement;
 credential.type='password';credential.autocomplete='new-password';credential.spellcheck=false;credential.placeholder=ui('optAi.keyPlaceholder');credential.maxLength=1024;
 const detail=help(connection,'');detail.dataset.aiCatalogState='';
 help(connection,ui('optAi.disclosure'));
 const row=actionRow(connection),test=button(row,ui('optAi.test')),replace=button(row,ui('optAi.replace')),disconnect=button(row,ui('optAi.disconnect'));
 const save=button(row,ui('optAi.connectSave'),true),cancel=button(row,ui('optShared.cancel'));save.type='submit';
 disconnect.classList.add('sf-ai-danger');
 const clearArea=el('div','',connection);clearArea.className='sf-ai-clear';clearArea.hidden=true;
 help(clearArea,ui('optAi.disconnectHelp'));
 const clearRow=actionRow(clearArea),keep=button(clearRow,ui('optShared.cancel')),remove=button(clearRow,ui('optAi.disconnectConfirm'));
 remove.classList.add('sf-ai-danger');
 const status=output(connection);
 const modelNote=help(models,ui('optAi.catalogHelp'));
 let prefs:Prefs|undefined,busy:'connection'|'model'|'probe'|undefined,modelDirty=false,replacing=false;
 const selection=()=>isAiProvider(picker.value)?picker.value:'deepseek';
 const selected=()=>prefs?.providers[selection()];
 const chooseModel=()=>{modelDirty=true;modelStatus.textContent='';controls()};
 const model=appendAiModelPicker(models,ui('optAi.model'),{description:ui('optAi.modelHelp'),changed:chooseModel,onOpen:()=>back.close()});
 const back=appendAiModelPicker(models,ui('optAi.translationModel'),{inherit:true,description:ui('optAi.translationModelHelp'),changed:chooseModel,onOpen:()=>model.close()});
 const saveModels=button(actionRow(models),ui('optAi.saveModels'),true),modelStatus=output(models);
 function controls(){
  const saved=selected(),configured=!!saved?.hasKey,isOther=selection()!==prefs?.provider,checking=busy==='probe'||busy==='connection'&&!!credential.value.trim()||saved?.connecting;
  picker.disabled=!prefs||!!busy;credential.disabled=!prefs||!!busy;address.value=providerBase(selection());
  masked.hidden=!configured||replacing;entry.row.hidden=configured&&!replacing;
  test.hidden=replace.hidden=disconnect.hidden=!configured||replacing;test.disabled=replace.disabled=disconnect.disabled=!!busy;
  cancel.hidden=!replacing;cancel.disabled=!!busy;
  save.hidden=configured&&!replacing&&!isOther;save.disabled=!prefs||!!busy||(!configured||replacing)&&!credential.value.trim();
  save.textContent=replacing?ui('optAi.replaceConfirm'):configured?ui('optAi.useProvider'):ui('optAi.connectSave');
  remove.disabled=keep.disabled=!!busy;
  const catalog=saved?.catalog;
  const connectionState=checking?'connecting':!configured?'unconfigured':catalog?.state??'unverified';
  state.dataset.state=connectionState;
  state.textContent={unconfigured:ui('optAi.unconfigured'),connecting:ui('optAi.connecting'),unverified:ui('optAi.unverified'),connected:ui('optAi.connected'),error:ui('optAi.error')}[connectionState];
  detail.textContent=connectionState==='connecting'?ui('optAi.catalogLoading'):connectionState==='connected'?
   (catalog?.models.length?ui('optAi.catalogCount', {count:catalog.models.length}):ui('optAi.catalogEmpty')) :
   connectionState==='error'?catalog?.error?settingsError(catalog.error):ui('optAi.catalogError'):
   connectionState==='unverified'?catalog?.checkedAt?ui('optAi.catalogUnsupported'):ui('optAi.catalogTest'):
   ui('optAi.catalogAfterSave');
  modelNote.textContent=catalog?.models.length&&connectionState==='error'?ui('optAi.catalogCached'):
   ui('optAi.catalogHelp');
  models.toggleAttribute('data-active-service',!isOther);
  refresh.disabled=!configured||!!busy||replacing;
  model.disable(!configured||!!busy||replacing);back.disable(!configured||!!busy||replacing);
  saveModels.disabled=!configured||!!busy||replacing||!modelDirty||!model.value.trim();
 }
 function refreshCatalog(){
  const catalog=selected()?.catalog;
  for(const dropdown of [model,back])dropdown.setCatalog(catalog?.models??[],catalog?.state==='connected');
 }
 function loadSelection(){
  const prev=selected();
  credential.value='';replacing=false;modelDirty=false;clearArea.hidden=true;modelStatus.textContent='';
  model.close();back.close();model.setValue(prev?.defaultModel??'');back.setValue(prev?.translationModel??'');refreshCatalog();controls();
 }
 function adopt(cfg:Prefs){prefs=cfg;picker.value=cfg.provider;loadSelection()}
 function tell(target:HTMLOutputElement,text:string,error=false){target.textContent=text;target.toggleAttribute('data-error',error)}
 async function run(activity:typeof busy,task:()=>Promise<Prefs>,done:(cfg:Prefs)=>void,target=status){
  if(busy)return;
  busy=activity;tell(target,'');controls();
  try{done(await task())}catch(e){tell(target,settingsError(e),true)}
  finally{busy=undefined;controls()}
 }
 const permission=async(p:AiProvider)=>{
  if(!await chrome.permissions.request({origins:[providerOrigin(p)]}))throw Error(ui('optAi.noPermission'));
 };
 const refreshModels=()=>{
  const p=selection();void run('probe',async()=>{await permission(p);return rpc('ai-service-test',{provider:p})},(cfg:Prefs)=>{
   prefs=cfg;refreshCatalog();
  });
 };
 refresh.onclick=test.onclick=refreshModels;
 picker.onchange=()=>{loadSelection();tell(status,'')};
 credential.oninput=controls;
 replace.onclick=()=>{replacing=true;clearArea.hidden=true;tell(status,'');controls();credential.focus()};
 cancel.onclick=()=>{replacing=false;credential.value='';controls();replace.focus()};
 disconnect.onclick=()=>{clearArea.hidden=false;keep.focus()};
 keep.onclick=()=>{clearArea.hidden=true;disconnect.focus()};
 remove.onclick=()=>{const p=selection();void run('connection',()=>rpc('ai-service-clear',{provider:p}),(cfg:Prefs)=>{
  prefs=cfg;picker.value=p;loadSelection();tell(status,ui('optAi.disconnected'));requestAnimationFrame(()=>credential.focus());
 })};
 function saveSettings(activity:'connection'|'model'){
  if(!prefs)return;
  const p=selection(),key=credential.value.trim(),target=activity==='model'?modelStatus:status;
  const settings={provider:p,key:activity==='connection'?key:'',
   ...(activity==='model'?{defaultModel:model.value,translationModel:back.value}:{})};
  if(activity==='connection'&&(!selected()?.hasKey||replacing)&&!key)return;
  void run(activity,async()=>{await permission(p);return rpc('ai-service-save',{settings})},cfg=>{
   adopt(cfg);
   if(activity==='model')tell(target,ui('optAi.modelsSaved'));
   else if(!key)tell(target,ui('optAi.providerChanged'));
  },target);
 }
 form.onsubmit=e=>{e.preventDefault();if(!save.hidden&&!save.disabled)saveSettings('connection')};
 saveModels.onclick=()=>saveSettings('model');
 controls();
 load(cfg=>{
  if(busy)return;
  if(!prefs){adopt(cfg);return}
  if(selection()===prefs.provider&&!replacing&&!modelDirty&&!credential.value.trim()&&cfg.provider!==prefs.provider){adopt(cfg);return}
  const previous=selected();prefs=cfg;const final=selected();
  if(!replacing&&!modelDirty&&!credential.value.trim()&&(previous?.hasKey!==final?.hasKey||previous?.defaultModel!==final?.defaultModel||previous?.translationModel!==final?.translationModel))loadSelection();
  else{refreshCatalog();controls()}
 });
}

type PrefLoader=(use:(cfg:Prefs)=>void)=>void;
function mountPrompt(parent:HTMLElement,kind:'corePrompt'|AiPromptKind,load:PrefLoader){
 const core=kind==='corePrompt',module=core?undefined:{label:promptLabel(kind),defaultPrompt:ui('optPrompt.default.'+kind)},key=core?kind:aiPromptFields[kind];
 const heading=module?.label??ui('optShared.corePrompt');
 const form=setupForm(parent),box=card(form,heading);
 help(box,core?ui('optAi.coreHelp'):
  ui('optAi.promptHelp'));
 const {input}=field(box,core?ui('optAi.coreField'):ui('optAi.rules', {name:heading}),'textarea');const text=input as HTMLTextAreaElement;
 text.rows=core?5:8;text.maxLength=aiPromptLimit[key];
 if(core)text.placeholder=ui('optAi.corePlaceholder');
 const mode=core?undefined:help(box,'');if(mode)mode.className='sf-ai-prompt-mode sf-ai-help';
 const actions=actionRow(box),save=button(actions,ui('optAi.savePrompt'),true),reset=core?undefined:button(actions,ui('optShared.restore'));save.type='submit';
 const status=output(box);
 let saved:string|undefined,dirty=false,busy=false;
 function controls(){
  text.disabled=busy||saved===undefined;save.disabled=busy||saved===undefined||!dirty;
  if(reset)reset.disabled=busy||saved===undefined||!saved&&!dirty;
  if(mode)mode.textContent=saved?ui('optAi.customPrompt'):ui('optAi.defaultPrompt');
 }
 const apply=(cfg:Prefs)=>{saved=cfg[key];text.value=saved||module?.defaultPrompt||'';dirty=false;controls()};
 text.oninput=()=>{dirty=text.value.trim()!==(saved||module?.defaultPrompt||'');controls()};
 const commit=async(value:string,revert=false)=>{
  if(busy||saved===undefined)return;
  busy=true;controls();status.removeAttribute('data-error');
  try{apply(await rpc('ai-review-save',{settings:{[key]:value}}));status.textContent=revert?ui('optAi.promptRestored'):ui('optAi.promptSaved')}
  catch(e){status.dataset.error='';status.textContent=settingsError(e)}
  finally{busy=false;controls()}
 };
 form.onsubmit=e=>{e.preventDefault();void commit(text.value.trim()===module?.defaultPrompt?'':text.value.trim())};
 if(reset)reset.onclick=()=>void commit('',true);
 load(cfg=>{if(!dirty&&!busy)apply(cfg)});controls();
}

function mountPromptIndex(parent:HTMLElement,load:PrefLoader){
 mountPrompt(parent,'corePrompt',load);
 const modules=card(parent,ui('optNav.modulePrompt'));modules.classList.add('sf-ai-prompt-index');
 help(modules,ui('optAi.moduleHelp'));
 for(const kind of aiBusinessKinds){
  const link=el('a','',modules);link.href='#'+orderBusinessRoute(kind,'prompt');link.className='sf-nav-row';
  appendSettingCopy(link,promptLabel(kind),ui('optAi.inlinePrompt'));
  const arrow=el('span','',link);setIcon(arrow,'external','');arrow.setAttribute('aria-hidden','true');
 }
}

function mountBusinessSettings(parent:HTMLElement,kind:AiBusinessKind,load:PrefLoader){
 const form=setupForm(parent),box=card(form,ui('optAi.features'));
 const {input:enabled}=appendSettingsSwitch(box,ui('optAi.enable'),kind==='delivery'?ui('optAi.enableDelivery'):kind==='scope'?ui('optAi.enableScope'):ui('optAi.enableWorkflow', {name:businessLabel(kind)}));
 const automatic=el('div','',box);
 const prefill=supportsAutoGeneration(kind)?appendSettingsSwitch(automatic,ui('optAi.autoGenerate'),ui('optAi.autoGenerateHelp')):undefined;
 const {row:backRow,input:back}=appendSettingsSwitch(automatic,ui('optShared.autoBack'),ui('optAi.autoBackHelp'));
 const notice=help(box,'');notice.className='sf-ai-help sf-ai-consent';notice.hidden=true;
 const save=button(actionRow(box),ui('optShared.save'),true),status=output(box);save.type='submit';save.disabled=true;
 let prefs:Prefs|undefined,busy=false,dirty=false;
 const selected=()=>prefs?.providers[prefs.provider],granted=()=>prefs?.grants[kind];
 function pending(){
  const modes:ReviewAutomatic[]=[];
  if(!enabled.checked||!selected()?.ready)return modes;
  const prior=granted();
  if(prefill?.input.checked&&!prior?.prefill)modes.push('prefill');
  if(back.checked&&!prior?.editBack)modes.push('editBack');
  return modes;
 }
 function controls(){
  const target=selected(),needs=pending();
  enabled.disabled=busy||!prefs;automatic.hidden=!enabled.checked;
  back.disabled=busy||!target?.ready;
  if(prefill){prefill.input.disabled=back.disabled;prefill.row.toggleAttribute('data-disabled',!target?.ready)}
  backRow.toggleAttribute('data-disabled',!target?.ready);
  if(needs.length&&prefs){
   const details=[needs.includes('prefill')?ui('optAi.permissionPrefill'):'',
    needs.includes('editBack')?ui('optAi.permissionEdit'):''].filter(Boolean);
   notice.textContent=ui('optAi.permission',{name:businessLabel(kind),details:details.length>1?ui('optAi.permissionBoth',{first:details[0],last:details[1]}):details[0],provider:providerLabel(prefs.provider),address:target?.base??''});
  }else notice.textContent=enabled.checked&&!target?.ready?ui('optAi.permissionSetup'):'';
  notice.hidden=!notice.textContent;save.disabled=busy||!prefs||!dirty&&!needs.length;save.textContent=needs.length?ui('optAi.confirmSave'):ui('optShared.save');
 }
 const apply=(cfg:Prefs)=>{
  prefs=cfg;const current=cfg.business[kind];enabled.checked=current.enabled;if(prefill)prefill.input.checked=current.autoGenerate;
  back.checked=current.autoTranslate;dirty=false;controls();
 };
 form.addEventListener('change',()=>{dirty=true;controls()});
 form.onsubmit=async e=>{
  e.preventDefault();if(!prefs||busy)return;
  const cfg=prefs,target=selected(),allowAutomatic=pending(),previous=cfg.business[kind];
  const settings:Record<string,boolean>={enabled:enabled.checked};
  if(enabled.checked&&target?.ready){
   if(prefill&&(previous.autoGenerate!==prefill.input.checked||allowAutomatic.includes('prefill')))settings.autoGenerate=prefill.input.checked;
   if(previous.autoTranslate!==back.checked||allowAutomatic.includes('editBack'))settings.autoTranslate=back.checked;
  }
  busy=true;controls();status.removeAttribute('data-error');
  try{
   apply(await rpc('ai-review-save',{businessKind:kind,settings,allowAutomatic,target:cfg.provider+'|'+target?.base}));
   status.textContent=ui('optAi.savedWorkflow', {name:businessLabel(kind)});
  }catch(err){status.dataset.error='';status.textContent=settingsError(err)}finally{busy=false;controls()}
 };
 controls();load(cfg=>{if(!busy&&!dirty)apply(cfg)});
}

export function mountAiSettings(parent:HTMLElement,view:'service'|'prompts'|'prompt'|'business',report:(error:unknown)=>void,kind?:AiBusinessKind){
 const host=el('div','',parent) as HTMLElement;host.className='sf-ai-settings';
 const load=(use:(v:Prefs)=>void)=>{
  let revision=0;
  const refresh=()=>{const now=++revision;void rpc('ai-service-status').then(data=>{if(now===revision&&host.isConnected)use(data)},report)};
  parent.addEventListener('nya-ai-show',refresh);
  parent.addEventListener('nya-ai-storage',refresh);
  refresh();
 };
 if(view==='service')mountService(host,load);
 else if(view==='prompts')mountPromptIndex(host,load);
 else if(view==='prompt'&&kind)mountPrompt(host,kind,load);
 else if(view==='business'&&kind)mountBusinessSettings(host,kind,load);
}

