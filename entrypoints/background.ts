import {detailKind,publicBrowsePath} from '../src/browse-contract';
import {createHelpSubscriptions} from '../src/help-center-subscriptions';
import {helpLocaleProjection} from '../src/locale/help-projection';
import {helpCenterOrigin,helpCenterPublicRoute} from '../src/help-center-routes';
import {chatAiStorageKey,isCommunicationMessage,registerCommunicationBackground} from '../src/ai-communication';
import {aiStorageKeys} from '../src/ai-settings-store';
import {applyAiConfigBackup,exportAiConfigBackup} from '../src/ai-config-backup';
import {setAiStorageGuard,writeAiSettings} from '../src/ai-settings-queue';
import {isAiMessage,registerAiBackground} from '../src/ai-background';
import {isReleaseUpdateMessage,registerReleaseUpdateWorker} from '../src/release-update-worker';
import {isTrustedNativeWrite,registerTrustedNativeWriteWorker} from '../src/trusted-native-write-worker';
import {startFieldDownload,fieldDownloadStatus,watchAttachmentFilenames} from '../src/attachment-downloads';
import {importWorkPresetBackup} from '../src/work-preset-backup';
import {normalizeSchema} from '../src/work-presets';
import {buildInfo} from '../src/build-info';
import {currentReleaseRuntimeStatus,releaseRuntimeStatusMessage} from '../src/release-runtime-status';
import {applyImportedFeatures,createUserBackup,featureEdits,inspectUserBackup,migrateUserSettings,persistUserSettings,readUserData,restoreUserBackup,settingsPatch,splitUserData,trustedImportedSettings,userKeys,userDataSchema,withoutFeatureEdits} from '../src/user-data';
import {importData} from '../src/migration';
import {snapshotRow} from '../src/conversation-preview';
import {activePack,displayModes,builtinPacks,browserLocalePackId,defaultPackId,initialLocalePackId,inspectPack,customChineseId,migrateLocalePreferences,type LocalePreferences} from '../src/locale/packs';
import {vsonaLayoutIds,vsonaMessageIds} from '../src/locale/vsona-adapters';
import {defineBackground} from 'wxt/utils/define-background';
import {chatCacheLimit,configWithDefaults,defaults} from '../src/core';
import {createRestoreCoordinator,restoreFingerprint} from '../src/user-restore-coordinator';
import {applyScriptMember} from '../src/chat-language';
import {ChatStorage} from '../src/chat-storage';
import {refreshProfile} from '../src/client-profile';
import {applyClientChanges,newImportedClient} from '../src/client-binding';
import {applyResourceChanges} from '../src/resource-changes';
import {createDisplayExchangeRateCache,displayExchangeRateStorageKey} from '../src/display-exchange-rates';
export default defineBackground(()=>{
 watchAttachmentFilenames();
 // Serialize the one-time semantic override migration before configuration reads/saves.
 let writes=Promise.resolve();
 const chats=new ChatStorage();
 const restoreScope=createRestoreCoordinator({get:keys=>chrome.storage.local.get(keys),set:patch=>chrome.storage.local.set(patch),remove:keys=>chrome.storage.local.remove(keys),
  capacity:async()=>chrome.storage.local.getBytesInUse&&Number.isFinite(chrome.storage.local.QUOTA_BYTES)&&!chrome.runtime.getManifest().permissions?.includes('unlimitedStorage')?
   {used:await chrome.storage.local.getBytesInUse(null),max:chrome.storage.local.QUOTA_BYTES}:null,
  hidden:()=>chats.exportHidden(),replace:entries=>chats.replaceHidden(entries)},[...userKeys,chatAiStorageKey,...aiStorageKeys,'workPresetImportSchema']);
 const settled=()=>restoreScope.shared(async()=>{});
 setAiStorageGuard(settled);
 const exchangeRates=createDisplayExchangeRateCache({
  read:async()=>(await chrome.storage.local.get(displayExchangeRateStorageKey))[displayExchangeRateStorageKey],
  write:cache=>chrome.storage.local.set({[displayExchangeRateStorageKey]:cache}),
 });
 const clearingChatAccounts=new Set<string>();
 const chatUpdates=async(action:string)=>{
  const tabs=await chrome.tabs.query({url:'https://vgen.co/*'});
  await Promise.all(tabs.map(tab=>chrome.tabs.sendMessage(tab.id,{type:'chat-cache-changed',action}).catch(()=>null)));
 };
 let initializing:Promise<void>|undefined;
 const ready=()=>initializing??=settled().then(()=>chrome.storage.local.get('userDataSchema')).then(async saved=>{
  if(saved.userDataSchema===undefined){
   const legacy=await chrome.storage.local.get('config');
   const source=legacy.config??{activeLocalePack:browserLocalePackId()};
   const cfg=configWithDefaults(source);
   await chrome.storage.local.set({...splitUserData(cfg),userSettings:migrateUserSettings(cfg,legacy.config),userDataSchema});
  }
 }).catch(err=>{initializing=undefined;throw err});
 void ready().catch(()=>{});
 const load=async()=>readUserData(await chrome.storage.local.get([...userKeys]));
 const helpSubscriptions=createHelpSubscriptions();
 let previousHelpProjection:{signature:string}|undefined;
 const publish=async(next:any,wait=false)=>{
  const tabs=await chrome.tabs.query({url:'https://vgen.co/*'});
  const updates=tabs.map(tab=>chrome.tabs.sendMessage(tab.id,{type:'config-updated',config:next}).catch(()=>null));
  const vsona=(await chrome.tabs.query({url:'https://vsona.vgen.co/*'})).filter(tab=>tab.id!=null&&tab.url?.startsWith('https://vsona.vgen.co/'));
  updates.push(...vsona.map(tab=>chrome.tabs.sendMessage(tab.id!,{type:'vsona-locale-updated'}).catch(()=>null)));
  const helpSignature=JSON.stringify(helpLocaleProjection(next));
  if(helpSignature!==previousHelpProjection?.signature){
   const attempt=previousHelpProjection={signature:helpSignature};
   // The config was saved. A transient session-index failure must not reject
   // it or strand its signature as already delivered. Retry on a later publish.
   updates.push(helpSubscriptions.invalidate().catch(()=>{if(previousHelpProjection===attempt)previousHelpProjection=undefined}));
  }
  if(wait)await Promise.all(updates);
 };
 registerAiBackground();
 registerCommunicationBackground();
 registerReleaseUpdateWorker();
 registerTrustedNativeWriteWorker(async result=>{
  await restoreScope.shared(()=>chats.confirmedMembership(result.account,result.cid,result.pinned,result.archived));
  // No identity or private chat data in the cross-tab invalidation.
  void chatUpdates('membership').catch(()=>{});
 });
 chrome.storage.local.setAccessLevel({accessLevel:'TRUSTED_CONTEXTS'});
 chrome.runtime.onMessage.addListener((msg,sender,reply)=>{
  if(sender.id!==chrome.runtime.id||isAiMessage(msg?.type)||isCommunicationMessage(msg?.type)||isReleaseUpdateMessage(msg?.type)||isTrustedNativeWrite(msg?.type))return;
  if(msg?.type===releaseRuntimeStatusMessage){
   if(sender.url?.split(/[?#]/,1)[0]!==chrome.runtime.getURL('options.html')||sender.frameId!==0||typeof msg.includePages!=='boolean')return;
   ready().then(()=>currentReleaseRuntimeStatus(msg.includePages)).then(value=>reply({ok:true,value}),()=>reply({ok:false}));
   return true;
  }
  if(msg?.type==='browse-open'){
   const kind=detailKind(msg.url);
   if(!kind||sender.frameId!==0||sender.tab?.id==null||!sender.url?.startsWith('https://vgen.co/')||!publicBrowsePath(new URL(sender.url).pathname))return;
   settled().then(()=>chrome.storage.local.get('userSettings')).then(({userSettings})=>{
    const mode=userSettings?.[kind==='service'?'browseServiceOpen':'browseProductOpen'];
    if(mode!=='foreground'&&mode!=='background')throw Error('Native browsing');
    return chrome.tabs.create({url:msg.url,openerTabId:sender.tab.id,windowId:sender.tab.windowId,active:mode==='foreground'});
   }).then(()=>reply({ok:true}),()=>reply({ok:false}));
   return true;
  }

  const downloadCommand=typeof msg?.type==='string'&&msg.type.startsWith('attachment-download-');
  if(downloadCommand){
   const tabId=sender.tab?.id;
   if(tabId==null||sender.frameId!==0||!sender.url?.startsWith('https://vgen.co/'))return;
   // Request before awaiting storage: preserve the initiating click's transient gesture.
   const action=msg.type==='attachment-download-permission'?chrome.permissions.request({permissions:['downloads']}):
     msg.type==='attachment-download-status'?fieldDownloadStatus(tabId,msg.batch):
     msg.type==='attachment-download-start'?ready().then(async()=>{
      const {userSettings}=await chrome.storage.local.get<{userSettings?:{attachmentBatchDownloads?:boolean}}>('userSettings');
      if(userSettings?.attachmentBatchDownloads===false)return {native:true};
      return startFieldDownload(tabId,msg.client,msg.files,msg.source);
     }):Promise.resolve(null);
   action.then(value=>reply({ok:true,value}),()=>reply({ok:false}));return true;
  }
  (async()=>{
   await ready();await settled();
   if(sender.url?.startsWith('https://vsona.vgen.co/')){
    if(msg.type!=='vsona-locale'||sender.frameId!==0||sender.tab?.id==null)throw Error('Unsupported VSona command');
    const {userSettings}=await chrome.storage.local.get<{userSettings?:Partial<LocalePreferences>}>('userSettings');
    const {displayMode,activeLocalePack}=userSettings??{};
    const select=typeof activeLocalePack==='string'?activeLocalePack:browserLocalePackId();
    const resources=Object.hasOwn(builtinPacks,select)?undefined:(await chrome.storage.local.get<{userResources?:{localePacks?:LocalePreferences['localePacks']}}>('userResources')).userResources;
    const config=migrateLocalePreferences({displayMode,activeLocalePack:select,localePacks:resources?.localePacks});
    const {manifest:{author:omittedAuthor,...manifest},messages,formats,typography,layout}=activePack(config);
    return {displayMode:config.displayMode,pack:{manifest,formats,typography,
     messages:Object.fromEntries(Object.entries(messages).filter(([id])=>vsonaMessageIds.has(id))),
     layout:Object.fromEntries(Object.entries(layout).filter(([id])=>vsonaLayoutIds.has(id))),
    }};
   }
   if(msg.type==='vsona-locale')throw Error('Unsupported VSona origin');
   const helpCommand=typeof msg?.type==='string'&&msg.type.startsWith('help-center-');
   if(sender.url?.startsWith(helpCenterOrigin+'/')||helpCommand){
    if(!helpCommand||sender.frameId!==0||sender.tab?.id==null||!sender.url||!helpCenterPublicRoute(sender.url))throw Error('Unsupported help center command');
    const keys=Object.keys(msg);
    // Subscription bookkeeping must not prevent the authorized read or mode change.
    await helpSubscriptions.remember(sender.tab.id,sender.documentId).catch(()=>false);
    if(msg.type==='help-center-options'&&keys.length===1){await chrome.runtime.openOptionsPage();return true;}
    if(msg.type==='help-center-display-mode'&&keys.length===2&&keys.includes('displayMode')&&displayModes.includes(msg.displayMode)){
     const write=writes.then(async()=>{
      const {userSettings}=await chrome.storage.local.get<{userSettings?:Record<string,unknown>}>('userSettings');
      await chrome.storage.local.set({userSettings:{...userSettings,displayMode:msg.displayMode}});
      await publish(await load());
     });
     writes=write.then(()=>{},()=>{});
     await write;
    }else if(msg.type!=='help-center-locale'||keys.length!==1)throw Error('Unsupported help center command');
    const {userSettings}=await chrome.storage.local.get<{userSettings?:Partial<LocalePreferences>}>('userSettings');
    const {displayMode,activeLocalePack}=userSettings??{};
    const select=typeof activeLocalePack==='string'?activeLocalePack:browserLocalePackId();
    const resources=Object.hasOwn(builtinPacks,select)?undefined:(await chrome.storage.local.get<{userResources?:{localePacks?:LocalePreferences['localePacks']}}>('userResources')).userResources;
    const config=migrateLocalePreferences({displayMode,activeLocalePack:select,localePacks:resources?.localePacks});
    return helpLocaleProjection(config);
   }
   if(msg.type==='load')return load();
   if(msg.type==='display-exchange-rates')return exchangeRates.get();
   if(msg.type==='chat-storage')return restoreScope.shared(async()=>{
    if(!sender.tab?.id||!sender.url?.startsWith('https://vgen.co/')||typeof msg.account!=='string'||!msg.account)throw Error('Chat account unavailable');
    const {account,cid,action}=msg;
    if(action==='update'){
     // Message batches need cache policy only; resources and cached profiles can be large.
     const {userSettings}=await chrome.storage.local.get<{userSettings?:Partial<typeof defaults>}>('userSettings');
     const clearing=clearingChatAccounts.has(account);
     return chats.update(account,clearing?[]:msg.items.filter(item=>item.account===account),msg.boundaries,msg.opened,chatCacheLimit(userSettings?.chatCacheLimit),(userSettings?.chatMessageCache??defaults.chatMessageCache)&&!clearing);
    }
    if(action==='drawer')return chats.drawer(account);
    if(action==='drawer-checkpoint')return chats.drawerCheckpoint(account);
    if(action==='drawer-save'){
     const {snapshot}=msg;
     if(!Number.isFinite(snapshot?.at)||!Array.isArray(snapshot.rows)||!snapshot.rows.every(row=>typeof row?.cid==='string'))throw Error('Invalid conversation snapshot');
     return chats.saveDrawer(account,{at:snapshot.at,next:snapshot.next,generation:typeof snapshot.generation==='string'?snapshot.generation:'',
      filter:['clients','requests','unread','archived'].includes(snapshot.filter)?snapshot.filter:'all',rows:snapshot.rows.slice(0,20).map(snapshotRow)});
    }
    if(action==='hide'){await chats.hide({account,cid,conversation:msg.conversation,boundary:msg.boundary,row:msg.row?.cid===cid?snapshotRow(msg.row):undefined});await chatUpdates('hidden');return true}
    if(action==='restore'){await chats.restore(account,cid);await chatUpdates('hidden');return true}
    if(action==='search')return chats.search(account,cid,String(msg.query).slice(0,300),msg.session===true);
    if(action==='count')return chats.count(account);
    if(action==='clear'){
     if(clearingChatAccounts.has(account))return true;
     clearingChatAccounts.add(account);
     try{await chats.clear(account);await chatUpdates('messages')}finally{clearingChatAccounts.delete(account)}
     return true;
    }
    throw Error('Unknown chat storage action');
   });
   if(msg.type==='chat-maintenance'){
    const tabs=await chrome.tabs.query({url:'https://vgen.co/*'});
    const tab=tabs.find(tab=>tab.id===sender.tab?.id)||tabs.sort((a,b)=>(b.lastAccessed||0)-(a.lastAccessed||0))[0];
    if(tab?.id==null)return null;
    const result=await chrome.tabs.sendMessage(tab.id,{type:'chat-maintenance',action:msg.action});
    if(!result?.ok)throw Error(result?.error||'Chat account unavailable');
    return result.value;
   }
   if(msg.type==='options'){
    const base=chrome.runtime.getURL('options.html');
    const route=typeof msg.route==='string' && /^[a-z0-9_/-]+$/i.test(msg.route)?msg.route:'general';
    const hash='#'+route;
    const existing=(await chrome.tabs.query({})).find(tab=>tab.url?.split('#')[0]===base);
    if(existing?.id!=null){await chrome.tabs.update(existing.id,{active:true,url:base+hash});await chrome.windows.update(existing.windowId,{focused:true})}
    else await chrome.tabs.create({url:base+hash});
    return true;
   }
   if(msg.type==='work-presets-schema'){
    const options=sender.url?.split(/[?#]/)[0]===chrome.runtime.getURL('options.html');
    if(!options&&(!sender.url?.startsWith('https://vgen.co/')||sender.frameId!==0))throw Error('unavailable');
    const keys=['workPresetNativeSchema','workPresetImportSchema'];
    const old=await chrome.storage.local.get(keys);
    const native=normalizeSchema(old.workPresetNativeSchema),imported=normalizeSchema(old.workPresetImportSchema);
    if(!options&&msg.native){
     const schema=normalizeSchema(msg.native);
     if(schema.length&&JSON.stringify(schema)!==JSON.stringify(native)){
      await chrome.storage.local.set({workPresetNativeSchema:schema});return schema;
     }
    }
    return native.length?native:imported;
   }
   if(['save','save-patch','work-presets-import','locale-pack','data-export','data-restore-preview','data-restore','data-import-legacy','data-reset-settings'].includes(msg.type)){
    const write=writes.then(async()=>{
     const record=await chrome.storage.local.get([...userKeys]);
     const current=readUserData(record),stored=record.userSettings??{};
     if(['data-export','data-restore-preview','data-restore','data-reset-settings'].includes(msg.type)&&sender.url?.split(/[?#]/)[0]!==chrome.runtime.getURL('options.html'))throw Error('Settings page required');
     const aiSnapshot=()=>chrome.storage.local.get([chatAiStorageKey,...aiStorageKeys]);
     if(msg.type==='data-export')return writeAiSettings(()=>restoreScope.exclusive(async()=>createUserBackup(current,await chats.exportHidden(),buildInfo.version,stored,exportAiConfigBackup(await aiSnapshot()))));
     if(msg.type==='work-presets-import'){
      const options=sender.url?.split(/[?#]/)[0]===chrome.runtime.getURL('options.html');
      if(!options&&(!sender.url?.startsWith('https://vgen.co/')||sender.frameId!==0))throw Error('unavailable');
      if(typeof msg.text!=='string'||msg.text.length>8*1024*1024)throw Error('invalidWorkPresetBackup');
      const imported=importWorkPresetBackup(msg.text,current);
      const next=applyImportedFeatures(settingsPatch(current,imported.config),current,imported.config);
      next.presets=applyResourceChanges(current.presets,imported.presetChanges) as typeof next.presets;
      const split=splitUserData(next);
      const values={userSettings:persistUserSettings(next,stored,imported.config,true),userResources:split.userResources};
      if(imported.discoverySchema?.length)Object.assign(values,{workPresetImportSchema:imported.discoverySchema});
      await chrome.storage.local.set(values);await publish(next);
      return {added:imported.added,updated:imported.updated,config:next};
     }
     let next;
     if(msg.type==='data-restore'||msg.type==='data-restore-preview'){
      const backup=inspectUserBackup(msg.backup);
      const incoming=trustedImportedSettings(backup.settings,stored);
      next=applyImportedFeatures(restoreUserBackup(current,backup),current,incoming);
      const restore=async()=>{
       const scope:Record<string,unknown>={};
       if(backup.settings!==undefined)scope.settings=stored;
       if(backup.clients!==undefined)scope.clients=current.clients.map(({id,username,handle,userID,note,noteOriginHandle,noteOwnerID,noteUnbound,bindingRevision,url})=>({id,username,handle,userID,note,noteOriginHandle,noteOwnerID,noteUnbound,bindingRevision,url}));
       if(backup.presets!==undefined)scope.presets=current.presets;
       if(backup.localePacks!==undefined)scope.localePacks=current.localePacks;
       if(backup.hidden!==undefined)scope.hidden=await chats.exportHidden();
       if(backup.ai!==undefined)scope.ai=exportAiConfigBackup(await aiSnapshot());
       if(msg.type==='data-restore-preview'||msg.expected!==undefined){
        const token=await restoreFingerprint(scope);if(msg.type==='data-restore-preview')return token;
        if(msg.expected!==token)throw Error('请重新预览备份，目标数据已在其他窗口变更');
       }
       if(backup.clients!==undefined)next.clients=next.clients.map(newImportedClient);
       const priorAi=backup.ai?await aiSnapshot():undefined;
       const importedAi=backup.ai&&priorAi?applyAiConfigBackup(priorAi,backup.ai):{};
       await restoreScope.restore({...splitUserData(next),userSettings:persistUserSettings(next,stored,incoming),...importedAi},backup.hidden);
      };
      const preview=await writeAiSettings(()=>restoreScope.exclusive(restore));
      if(msg.type==='data-restore-preview')return preview;
      await publish(next,true);
      if(backup.hidden!==undefined)await chatUpdates('hidden');
      return next;
     }
     if(msg.type==='data-import-legacy'){
      const envelope=JSON.parse(msg.text), contents=envelope?.payload||envelope;
      next=await importData(current,msg.text,msg.overwrite===true);
      // Explicit legacy imports may contain settings in several formats; values
      // altered by that import are kept, unrelated inherited values remain inherited.
      const changed=Object.fromEntries(Object.keys(defaults).filter(key=>typeof defaults[key]==='boolean'&&next[key]!==current[key]).map(key=>[key,next[key]]));
      const groups=Object.fromEntries(['modules','presetModules'].map(group=>[group,Object.fromEntries(Object.keys(defaults[group]).filter(key=>next[group][key]!==current[group][key]).map(key=>[key,next[group][key]]))]));
      const imported=contents?.config??{};
      const legacyPrefs=contents?.['vgen-toolkit-settings-v2']??contents?.legacy?.['vgen-toolkit-settings-v2'];
      const prior=typeof legacyPrefs==='string'?JSON.parse(legacyPrefs):legacyPrefs;
      for(const key of ['keepUnread'])if(typeof prior?.[key]==='boolean')changed[key]=prior[key];
      const incoming=trustedImportedSettings({...changed,...imported,modules:{...groups.modules,...imported.modules},presetModules:{...groups.presetModules,...imported.presetModules}},stored);
      next=applyImportedFeatures(next,current,incoming);
      await chrome.storage.local.set({...splitUserData(next),userSettings:persistUserSettings(next,stored,incoming)});await publish(next,true);return next;
     }
     if(msg.type==='data-reset-settings'){
      next=readUserData({...splitUserData(current),userSettings:{}});
      await writeAiSettings(async()=>chrome.storage.local.set({userSettings:persistUserSettings(next),...applyAiConfigBackup(await aiSnapshot(),'reset')}));
      await publish(next,true);return next;
     }
     const edits=msg.type==='save-patch'?featureEdits(msg.config,msg.featureChoice):{};
     const safe=withoutFeatureEdits(msg.config??{});
     let patch={...safe,...edits,modules:{...safe.modules,...edits['modules']},presetModules:{...safe.presetModules,...edits['presetModules']}};
     if(msg.type==='locale-pack'){
      const localePacks={...current.localePacks};
      let activeLocalePack=current.activeLocalePack;
      if(msg.action==='install'){
       const result=inspectPack(msg.pack);
       if(!result.pack)throw Error('请检查语言包：'+result.errors.slice(0,5).join('；'));
       const id=result.pack.manifest.id;
       if(Object.hasOwn(localePacks,id)&&!msg.replace)throw Error('请确认替换现有语言包');
       localePacks[id]=result.pack;
      }else if(msg.action==='remove'){
       if(!Object.hasOwn(localePacks,msg.id))throw Error('请先选择已安装的本地语言包');
       const removedLocale=localePacks[msg.id]?.manifest?.locale;
       delete localePacks[msg.id];
       if(activeLocalePack===msg.id)activeLocalePack=initialLocalePackId(removedLocale);
      }else if(msg.action==='restore'){
       delete localePacks[customChineseId];activeLocalePack=defaultPackId;
      }else throw Error('请检查语言包操作');
      patch={localePacks,activeLocalePack};
     }
     if(msg.type==='save-patch'&&patch.language!==undefined){
      patch.displayMode=patch.language==='en'?'original':patch.language==='bilingual'?'bilingual':'localized';
      delete patch.language;
     }
     if(msg.type==='save-patch'&&msg.scriptMember!==undefined){
      if(Object.hasOwn(patch,'chatAllowedScripts')||Object.hasOwn(patch,'chatBlockedScripts'))throw Error('请勿同时替换名单和修改成员');
      Object.assign(patch,applyScriptMember(current,msg.scriptMember));
     }
     next=settingsPatch(current,patch);
     if(msg.presetChanges)next.presets=applyResourceChanges(current.presets,msg.presetChanges);
     if(msg.clientChanges)next.clients=applyClientChanges(current.clients,msg.clientChanges);
     if(msg.type==='locale-pack')next=configWithDefaults({...next,localePacks:patch.localePacks,activeToolkitSchema:1});
     const {userResources,clientProfileCache}=splitUserData(next);
     const userSettings=persistUserSettings(next,stored,edits,true);
     if(msg.presetChanges||msg.clientChanges||msg.type==='locale-pack')await chrome.storage.local.set({userSettings,userResources,clientProfileCache});
     else await chrome.storage.local.set({userSettings});
     await publish(next,patch.keepUnread!==undefined||patch.modules?.chatRead!==undefined);
     return next;
    });
    writes=write.then(()=>{},()=>{});
    return write;
   }
   if(msg.type==='work-presets-context'){
    if(sender.url?.split(/[?#]/)[0]!==chrome.runtime.getURL('options.html'))throw Error('此操作需要从设置发起');
    const tabs=await chrome.tabs.query({url:'https://vgen.co/*'});
    const page=tabs.find(tab=>tab.id===sender.tab?.id)||tabs.sort((a,b)=>(b.lastAccessed||0)-(a.lastAccessed||0))[0];
    if(page?.id==null)return {};
    const result=await chrome.tabs.sendMessage(page.id,{type:'work-presets-context',refresh:msg.refresh===true,catalog:msg.catalog!==false},{frameId:0});
    return result?.ok?result.value:{};
   }
   if(msg.type==='native'){
    if(msg.op==='locale-inspect'){
     const tabs=await chrome.tabs.query({url:'https://vgen.co/*'});
     const tab=sender.tab?.url?.startsWith('https://vgen.co/')?sender.tab:tabs.sort((a,b)=>(b.lastAccessed||0)-(a.lastAccessed||0))[0];
     if(tab?.id==null)throw Error('请先打开 VGen 页面');
     const result=await chrome.tabs.sendMessage(tab.id,{type:'locale-inspect',enabled:msg.value?.enabled});
     await chrome.tabs.update(tab.id,{active:true});
     return result;
    }
    if(msg.op==='current-profile'){const tabs=await chrome.tabs.query({url:'https://vgen.co/*'});const page=tabs.sort((a,b)=>(b.lastAccessed||0)-(a.lastAccessed||0))[0];if(!page?.url)throw Error('请先打开 VGen 用户主页');return page.url}
    if(msg.op==='profile')return refreshProfile({username:msg.value.username},fetch,true);
    if(!['diagnostic','diagnostic-start','diagnostic-stop'].includes(msg.op))throw Error('此操作需要从 VGen 页面发起');
    const tabs=await chrome.tabs.query({url:'https://vgen.co/*'});const tab=tabs.find(t=>t.active)||tabs[0];if(!tab)throw Error('请先打开 VGen 页面');
    const result=await chrome.tabs.sendMessage(tab.id,{type:'native-request',op:msg.op});if(!result?.ok)throw Error(result?.error||'页面桥接不可用，请刷新 VGen 页面');return result.value;
   }
   throw Error('未知请求');
  })().then(value=>reply({ok:true,value}),error=>{
   const allowed=/^(请|此操作|客户|页面桥接|超过|操作|未知请求)/;
   reply({ok:false,error:(error?.message==='invalidAiConfigBackup'||allowed.test(error?.message))?error.message:'操作失败，请检查配置后重试'});
  });return true;
 });
});
