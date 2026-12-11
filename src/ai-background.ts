import {assertAiRequestLocale,readActiveUserLocale} from './active-ai-locale';
import {requestAiText,testAiConnection,type AiConnection} from './ai-service';
import {aiConnectionReady,aiReviewKey,aiServiceKey,aiStorageKeys,aiString,aiTarget,changeConnection,connectionFor,legacyAiKey,readAiState,
 businessAvailability,reviewAutomaticFor,reviewGrantFor,safeAiStatus,type AiCatalog,type AiState,type ReviewAutomatic} from './ai-settings-store';
import {isAiProvider,providerOrigin,type AiProvider} from './ai-providers';
import {reviewAiTask,type ReviewAiKind,type ReviewAiRequest} from './review-ai-service';
import {aiPromptLimit} from './ai-prompts';
import {supportsAutoGeneration,isAiBusiness} from './ai-business';
import {aiSettingsSettled,writeAiSettings} from './ai-settings-queue';

const setup=['ai-service-status','ai-service-save','ai-service-clear','ai-service-test','ai-review-save'];
const content=['review-ai-status','review-ai-open','review-ai-run','review-ai-cancel'];
export const isAiMessage=(type:unknown)=>typeof type==='string'&&(setup.includes(type)||content.includes(type));
async function read(){return readAiState(await chrome.storage.local.get(aiStorageKeys as unknown as string[]))}
async function write(s:AiState){
 await chrome.storage.local.set({[aiServiceKey]:s.service,[aiReviewKey]:s.review});
 const prior=await chrome.storage.local.get(legacyAiKey);if(Object.hasOwn(prior,legacyAiKey))await chrome.storage.local.remove(legacyAiKey);
}
const requestID=/^[0-9a-f-]{36}$/i;
const aiError=(error:Error)=>error instanceof TypeError?'无法连接 AI 服务商':error?.name==='TimeoutError'?'AI 请求超时':error?.name==='AbortError'?'已取消 AI 请求':error?.message||'AI 请求失败';
export function registerAiBackground(){
 type Running={controller:AbortController;target:string;locale:string;kind:ReviewAiKind;action:ReviewAiRequest['action'];automatic?:ReviewAutomatic;chained:boolean;connection:AiConnection};
 const active=new Map<string,Running>();
 const tabLeases=new Map<number,object>();
 function tabLease(tab:number){let lease=tabLeases.get(tab);if(!lease){lease={};tabLeases.set(tab,lease)}return lease}
 function stillAllowed(job:Running,s:AiState,locale:string,permitted:boolean){
  const next=connectionFor(s.service),prefs=s.review.business[job.kind],old=job.connection;
  return permitted&&job.locale===locale&&prefs.enabled&&aiTarget(next)===job.target&&next.key===old.key&&
   (job.action==='back'?(next.translationModel||next.defaultModel)===(old.translationModel||old.defaultModel):next.defaultModel===old.defaultModel)&&
   (!job.automatic||reviewAutomaticFor(s,next,job.kind)[job.automatic])&&(!job.chained||prefs.autoTranslate);
 }
 async function recheck(){
  if(!active.size)return;
  const [state,locale]=await Promise.all([read(),readActiveUserLocale()]);
  const permission=await authorize(connectionFor(state.service));
  for(const job of active.values())if(!stillAllowed(job,state,locale,permission))job.controller.abort();
 }
 chrome.storage.onChanged?.addListener((changes,area)=>{
  if(area!=='local'||!changes.userSettings&&!changes.userResources&&!changes[aiServiceKey]&&!changes[aiReviewKey])return;
  void recheck().catch(()=>{});
  if(changes[aiServiceKey]||changes[aiReviewKey])
   void chrome.tabs?.query?.({url:'https://vgen.co/*'}).then(tabs=>Promise.allSettled(tabs.filter(tab=>tab.id!=null).map(tab=>
    chrome.tabs.sendMessage(tab.id!,{type:'review-ai-settings-changed'},{frameId:0})))).catch(()=>{});
 });
 chrome.permissions?.onRemoved?.addListener(()=>{void recheck().catch(()=>{})});
 function abortTab(tab:number){tabLeases.delete(tab);for(const [id,job] of active)if(id.startsWith(tab+':'))job.controller.abort()}
 chrome.tabs?.onRemoved?.addListener(abortTab);
 // A reload or full navigation leaves the same tab ID. Do not let the former
 // document keep spending on a request if its content-side cancel is lost.
 chrome.tabs?.onUpdated?.addListener((tab,change)=>{if(change.status==='loading')abortTab(tab)});
 const probes=new Map<AiProvider,{key:string;controller:AbortController;task:Promise<AiState>}>();
 function change<T>(doIt:(s:AiState)=>Promise<T>){return writeAiSettings(async()=>doIt(await read()))}
 const snapshot=(s:AiState)=>safeAiStatus(s,(id,key)=>probes.get(id)?.key===key);
 const authorize=async(c:ReturnType<typeof connectionFor>)=>!!c.base&&chrome.permissions.contains({origins:[providerOrigin(c.provider)]});
 function abortMatching(target:string,kind?:ReviewAutomatic){
  for(const job of active.values())if(job.target===target&&(!kind||job.automatic===kind))job.controller.abort();
 }
 function probe(connection:AiConnection){
  const p=connection.provider,current=probes.get(p);
  if(current?.key===connection.key)return current.task;
  current?.controller.abort();
  const controller=new AbortController();
  const task=(async()=>{
   let result:Awaited<ReturnType<typeof testAiConnection>>|undefined,message='';
   try{
    if(connectionFor((await read()).service,p).key!==connection.key||controller.signal.aborted)return await read();
    if(!await authorize(connection))throw Error('请先授权此服务商的 API 地址');
    result=await testAiConnection(connection,{signal:controller.signal});
   }catch(cause){message=aiError(cause as Error)}
   return change(async s=>{
    const prior=connectionFor(s.service,p),activeProbe=probes.get(p);
    if(prior.key!==connection.key||activeProbe?.controller!==controller||controller.signal.aborted)return s;
    const models=result?.catalog?result.models:s.service.providers[p]?.catalog?.models??[];
    const catalog:AiCatalog={state:result?(result.catalog?'connected':'unverified'):'error',models,checkedAt:Date.now(),...(message?{error:message}:{})};
    s.service.providers[p]={...prior,catalog};
    probes.delete(p);
    await chrome.storage.local.set({[aiServiceKey]:s.service});
    return s;
   });
  })().finally(()=>{if(probes.get(p)?.controller===controller)probes.delete(p)});
  probes.set(p,{key:connection.key,controller,task});
  return task;
 }
 chrome.runtime.onMessage.addListener((m,sender,reply)=>{
  if(sender.id!==chrome.runtime.id||!isAiMessage(m?.type))return;
  const page=sender.url?.split(/[?#]/)[0],options=chrome.runtime.getURL('options.html');
  const isSettings=page===options,site=sender.frameId===0&&sender.tab?.id!=null&&page?.startsWith('https://vgen.co/');
  if(!isSettings&&!site)return;
  const tab=sender.tab?.id,lease=site&&m.type==='review-ai-run'?tabLease(tab):undefined;
  void (async()=>{
   if(setup.includes(m.type)&&!isSettings)throw Error('请在插件设置里操作 AI 服务');
   if(m.type==='review-ai-open'){await chrome.tabs.create({url:options+'#ai/models'+(isAiBusiness(m.businessKind)?'/'+m.businessKind:'')});return}
   if(m.type==='ai-service-save'){
    const v=m.settings||{},p=v.provider;
    if(!isAiProvider(p))throw Error('请选择服务商');
    const {s,next,validate}=await change(async s=>{
     const previous=connectionFor(s.service,p),next=changeConnection(v,previous);
     if(next.key&&!await authorize(next))throw Error('请先授权此服务商的 API 地址');
     if(aiTarget(next)!==aiTarget(previous)){delete s.review.grants[aiTarget(previous)];abortMatching(aiTarget(previous))}
     const priorActive=connectionFor(s.service);
     if(aiTarget(priorActive)!==aiTarget(next)||priorActive.key!==next.key)abortMatching(aiTarget(priorActive));
     const catalog=previous.key===next.key?s.service.providers[p]?.catalog:undefined;
     s.service.provider=p;s.service.providers[p]={...next,...(catalog?{catalog}:{})};
     if(previous.key!==next.key){probes.get(p)?.controller.abort();probes.delete(p)}
     await write(s);
     return {s,next,validate:!!next.key&&!!aiString(v.key,1024)};
    });
    return snapshot(validate?await probe(next):s);
   }
   if(m.type==='ai-service-clear')return change(async s=>{
    const p=m.provider;if(!isAiProvider(p))throw Error('请选择服务商');
    const before=connectionFor(s.service,p);s.service.providers[p]={...before,key:''};
    probes.get(p)?.controller.abort();probes.delete(p);
    delete s.review.grants[aiTarget(before)];abortMatching(aiTarget(before));
    await write(s);return snapshot(s);
   });
   if(m.type==='ai-review-save')return change(async s=>{
    const v=m.settings||{},configuration=connectionFor(s.service),target=aiTarget(configuration);
    const requested=Array.isArray(m.allowAutomatic)?m.allowAutomatic:[];
    const kind=m.businessKind;
    if((kind!==undefined||requested.length)&&!isAiBusiness(kind))throw Error('请选择需要调整的 AI 业务');
    if(requested.some(mode=>mode!=='prefill'&&mode!=='editBack'))throw Error('无效的自动功能');
    if(isAiBusiness(kind)){
     const row=s.review.business[kind],supportsPrefill=supportsAutoGeneration(kind);
     const allow=requested.filter(mode=>mode!=='prefill'||supportsPrefill);
     if(allow.length&&((typeof v.enabled==='boolean'?!v.enabled:!row.enabled)||m.target!==target||!aiConnectionReady(configuration)||!await authorize(configuration)))
      throw Error('请先启用此业务并确认当前 AI 服务商');
     const granted=reviewGrantFor(s,kind,configuration),byBusiness=s.review.grants[target]??{};
     if(allow.includes('prefill')&&v.autoGenerate===true)granted.prefill=true;
     if(allow.includes('editBack')&&v.autoTranslate===true)granted.editBack=true;
     if(!supportsPrefill||v.autoGenerate===false)granted.prefill=false;
     if(v.autoTranslate===false)granted.editBack=false;
     for(const job of active.values())if(job.kind===kind&&(v.enabled===false||v.autoGenerate===false&&job.automatic==='prefill'||v.autoTranslate===false&&job.action==='back'))job.controller.abort();
     if(granted.prefill||granted.editBack)byBusiness[kind]=granted;else delete byBusiness[kind];
     if(Object.keys(byBusiness).length)s.review.grants[target]=byBusiness;else delete s.review.grants[target];
     for(const k of ['enabled','autoGenerate','autoTranslate'] as const)if(typeof v[k]==='boolean'&&(k!=='autoGenerate'||supportsPrefill))row[k]=v[k];
    }else if(['review','private','autoFill','autoBack'].some(key=>Object.hasOwn(v,key)))throw Error('请刷新设置后调整对应业务');
    for(const k of ['corePrompt','reviewPrompt','privatePrompt','deliveryPrompt','scopePrompt'] as const)if(typeof v[k]==='string')s.review[k]=aiString(v[k],aiPromptLimit[k]);
    await write(s);return snapshot(s);
   });
   await aiSettingsSettled();
   const s=await read(),cfg=connectionFor(s.service);
   if(m.type==='ai-service-status'||m.type==='review-ai-status'&&isSettings)return snapshot(s);
   if(m.type==='ai-service-test'){
    const p=m.provider??m.settings?.provider;
    if(!isAiProvider(p))throw Error('请选择服务商');
    const connection=connectionFor(s.service,p);
    if(!connection.key)throw Error('请先填写并保存 API Key');
    return snapshot(await probe(connection));
   }
   if(m.type==='review-ai-status'){
    const ready=aiConnectionReady(cfg)&&await authorize(cfg),business=businessAvailability(s,ready,cfg);
    return {provider:s.service.provider,ready,business,review:business.review.enabled,private:business.private.enabled,
     autoBack:business.review.translateGenerated,autoFill:business.review.autoGenerate,editBack:business.review.autoTranslate,
     background:business.review.autoGenerate||business.review.autoTranslate};
   }
   if(!site)throw Error('请在 VGen 委托页面操作');
   if(typeof m.id!=='string'||!requestID.test(m.id))throw Error('无效的请求标识');
   const slot=sender.tab!.id+':'+(sender.documentId||'main')+':'+m.id;
   if(m.type==='review-ai-cancel'){active.get(slot)?.controller.abort();return}
   const locale=await readActiveUserLocale();
   assertAiRequestLocale(m.locale,locale);
   if(!aiConnectionReady(cfg))throw Error('请先设置 AI 服务');
   const req=m.request as ReviewAiRequest;if(!isAiBusiness(req?.kind)||!s.review.business[req.kind].enabled)throw Error('此撰写功能已关闭');
   const automatic=m.automatic;
   if(automatic!==undefined&&automatic!=='prefill'&&automatic!=='editBack')throw Error('无效的自动请求');
   if(automatic==='prefill'&&(!supportsAutoGeneration(req.kind)||req.action!=='generate')||automatic==='editBack'&&req.action!=='back'||m.chainedBack===true&&req.action!=='back')throw Error('无效的自动请求');
   if(!await authorize(cfg))throw Error('请先授权对应的服务商地址');
   const {controller,task,connection,job}=await change(async latest=>{
    assertAiRequestLocale(locale,await readActiveUserLocale());
    const connection=connectionFor(latest.service);
    if(!aiConnectionReady(connection)||cfg.key!==connection.key||aiTarget(cfg)!==aiTarget(connection))throw Error('AI 服务已变更，请重新尝试');
    if(!latest.review.business[req.kind].enabled)throw Error('此撰写功能已关闭');
    if(automatic&&!reviewAutomaticFor(latest,connection,req.kind)[automatic as ReviewAutomatic]||m.chainedBack===true&&!latest.review.business[req.kind].autoTranslate)
     throw Error('请在对应业务中启用此自动功能');
    if(!lease||tabLeases.get(tab)!==lease)throw new DOMException('Request cancelled','AbortError');
    if(active.has(slot))throw Error('相同请求已经在进行');
    const controller=new AbortController(),task=reviewAiTask(req,latest.review,locale);
    const job={controller,target:aiTarget(connection),locale,kind:req.kind,action:req.action,automatic,chained:m.chainedBack===true,connection};
    active.set(slot,job);
    return {controller,task,connection,job};
   });
   try{
    controller.signal.throwIfAborted();
    const text=await requestAiText(task,connection,{signal:controller.signal});
    const [latest,latestLocale,allowed]=await Promise.all([read(),readActiveUserLocale(),authorize(connection)]);
    if(!stillAllowed(job,latest,latestLocale,allowed))controller.abort();
    controller.signal.throwIfAborted();
    return text;
   }finally{active.delete(slot)}
  })().then(value=>reply({ok:true,value}),error=>reply({ok:false,error:aiError(error)}));
  return true;
 });
}
