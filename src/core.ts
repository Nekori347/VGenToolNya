import {isWritingPointResource,reviewAiTagIds,writingPointForPreset} from './review-ai-tag-resource';
import {inspectPack,localeDefaults,migrateLocalePreferences} from './locale/packs';
import {migrateOverrides} from './locale/override-migration';
import {displayCurrencyCode} from './display-exchange-rates';
import {configuredScripts,defaultAllowedScripts,defaultBlockedScripts,type ChatLanguageMode} from './chat-language';

export type Preset={id:string;kind:string;name:string;text:string;note:string;schema?:any[];pointIds?:string[]};
export const presetKinds=['global','title','description','discovery','tags'] as const;
export const commissionTextPresetKinds=['orderScope','orderDelivery'] as const;
export const clientReviewPresetKinds=['orderReview','orderPrivateNote'] as const;
export const orderPresetKinds=[...commissionTextPresetKinds,...clientReviewPresetKinds] as const;
export function isActivePreset(item:Preset){return item?.kind==='chat'||isWritingPointResource(item?.kind)||orderPresetKinds.some(kind=>kind===item?.kind)||presetKinds.some(kind=>kind===item?.kind)}
export const browseCardModes=['off','hover','always'] as const;
export const browseOpenModes=['native','foreground','background'] as const;
export const browseSensitiveModes=['native','hover','auto'] as const;
export const browseSensitiveKeys=['browseSensitiveWork','browseSensitiveService','browseSensitiveProduct','browseSensitiveNotice'] as const;
function browseMode<T extends string>(modes:readonly T[],value:unknown,fallback:T):T{
 return modes.some(mode=>mode===value)?value as T:fallback;
}
export const defaults={
 homeFeedStats:false,
 browseCardInfo:'always' as typeof browseCardModes[number],
 browseServiceOpen:'native' as typeof browseOpenModes[number],browseProductOpen:'native' as typeof browseOpenModes[number],
 browseSensitiveWork:'native' as typeof browseSensitiveModes[number],browseSensitiveService:'native' as typeof browseSensitiveModes[number],
 browseSensitiveProduct:'native' as typeof browseSensitiveModes[number],browseSensitiveNotice:'native' as typeof browseSensitiveModes[number],
 messageOverrides:{} as Record<string,string>,legacyLocaleOverrides:{} as Record<string,string>,localeOverrides:{} as Record<string,string>,...localeDefaults,
 theme:'auto',modules:{chatRead:true,chatJump:true,clients:true,showcase:true},
 presetModules:{title:true,description:true,tags:true,discovery:true,global:true},
 presets:[] as Preset[],clients:[] as any[],legacy:{} as Record<string,unknown>,
 userInfoCopy:true,portfolioReorder:true,portfolioStats:true,blockPortfolioTitleTranslation:true,notificationDrawer:true,foldNotificationLikes:true,foldNotificationFollows:true,clientReviewSignals:true,uploadStatus:true,attachmentBatchDownloads:true,keepUnread:false,chatListEnhanced:true,chatMessageCache:true,chatMessageSearch:true,chatCacheLimit:6000,
 currencyMain:'',currencySecondary:'',
 orderAutoTranslateAnswers:false,orderScopePresets:true,orderDeliveryPresets:true,orderReviewPresets:true,orderPrivateNotePresets:true,chatQuickPhrases:true,chatLanguageReminder:false,chatLanguageMode:'allow' as ChatLanguageMode,chatAllowedScripts:defaultAllowedScripts,chatBlockedScripts:defaultBlockedScripts,
 showSeen:true,showTimestamps:true,showReadBadge:true,autoCollapseDiscovery:true,
 groupExpanded:{} as Record<string,boolean>,clientsSettings:{collapsed:false,minHeight:220,rowHeight:52},
};
export type Config=typeof defaults;

function known<T extends object>(shape:T,value:unknown):Partial<T>{
 if(!value||typeof value!=='object')return {};
 return Object.fromEntries(Object.keys(shape).filter(key=>Object.hasOwn(value,key)&&value[key]!==undefined).map(key=>[key,value[key]])) as Partial<T>;
}
export function migrateFeatures(value:any){
 const modules=known(defaults.modules,value.modules);
 const presetModules=known(defaults.presetModules,value.presetModules);
 const legacy=!value.activeToolkitSchema;
 const oldChat=legacy?value.modules?.chat:undefined;
 if(typeof oldChat==='boolean'){modules.chatRead??=oldChat;modules.chatJump??=oldChat}
 if(legacy&&value.modules?.fields===false)for(const kind of presetKinds)presetModules[kind]=false;
 const oldTime=legacy?(value.modules?.chatLayout??oldChat):undefined;
 const showTimestamps=oldTime===false?false:value.showTimestamps;
 return {modules,presetModules,showTimestamps,showReadBadge:value.showReadBadge??value.showStatusBar};
}
export function chatCacheLimit(value:number|undefined){
 return Number.isFinite(value)?Math.min(20000,Math.max(500,Math.trunc(value))):defaults.chatCacheLimit;
}
export function configWithDefaults(value:any={}):Config {
 const migrated=migrateFeatures(value);
 const overrides=migrateOverrides(value);
 return {...structuredClone(defaults),...known(defaults,value),...overrides,...migrateLocalePreferences(value,overrides.messageOverrides),
  presets:Array.isArray(value.presets)?value.presets.filter(isActivePreset):[],
  chatCacheLimit:chatCacheLimit(value.chatCacheLimit),
  chatLanguageMode:value.chatLanguageMode==='block'?'block':'allow',
  chatAllowedScripts:configuredScripts(value.chatAllowedScripts,defaults.chatAllowedScripts),
  chatBlockedScripts:configuredScripts(value.chatBlockedScripts,defaults.chatBlockedScripts),
  chatLanguageReminder:typeof value.chatLanguageReminder==='boolean'?value.chatLanguageReminder:defaults.chatLanguageReminder,
  orderAutoTranslateAnswers:value.orderAutoTranslateAnswers===true,
  homeFeedStats:value.homeFeedStats===true,
  browseCardInfo:browseMode(browseCardModes,value.browseCardInfo,defaults.browseCardInfo),
  browseServiceOpen:browseMode(browseOpenModes,value.browseServiceOpen,'native'),
  browseProductOpen:browseMode(browseOpenModes,value.browseProductOpen,'native'),
  ...Object.fromEntries(browseSensitiveKeys.map(key=>[key,browseMode(browseSensitiveModes,value[key],'native')])),
  currencyMain:displayCurrencyCode(value.currencyMain)??'',currencySecondary:displayCurrencyCode(value.currencySecondary)??'',
  modules:{...defaults.modules,...migrated.modules},
  presetModules:{...defaults.presetModules,...migrated.presetModules},
  showReadBadge:migrated.showReadBadge??defaults.showReadBadge,
  showTimestamps:migrated.showTimestamps??defaults.showTimestamps,
  clientsSettings:{...defaults.clientsSettings,...known(defaults.clientsSettings,value.clientsSettings)}};
}

// Legacy and inactive properties live in the same stored record. Keep them opaque
// and never send them to the content scripts, settings UI or active backups.
export function storedConfig(raw:any,next:Config){
 return {...raw,...next,activeToolkitSchema:1,modules:{...raw?.modules,...next.modules},
  presetModules:{...raw?.presetModules,...next.presetModules},
  presets:[...next.presets,...(Array.isArray(raw?.presets)?raw.presets.filter(item=>!isActivePreset(item)):[])]};
}
export function presetEnabled(config:Config,kind:string){
 return config.modules.showcase&&Object.hasOwn(config.presetModules,kind)&&config.presetModules[kind];
}
export function mergeImport(cfg:Config,data:any):Config{
 if(!data||typeof data!=='object'||Array.isArray(data))throw Error('无效导入');const next=structuredClone(cfg);
 if(data.presets!==undefined){if(!Array.isArray(data.presets)||data.presets.some(p=>!p||typeof p.id!=='string'||typeof p.kind!=='string'||typeof p.name!=='string'||typeof p.text!=='string'))throw Error('预设格式错误');const map=new Map(next.presets.map(p=>[p.id,p]));for(const p of data.presets.filter(isActivePreset))map.set(p.id,{id:p.id,kind:p.kind,name:p.name,text:p.text,note:String(p.note||''),schema:Array.isArray(p.schema)?p.schema:[],...(writingPointForPreset(p.kind)&&Array.isArray(p.pointIds)?{pointIds:reviewAiTagIds(p.pointIds)}:{})});next.presets=[...map.values()]}
 const importedLegacy={...(data.legacy||{})};for(const k of ['vgen-tag-presets-v1','vgen-copy-presets-v1','vgen-discovery-presets-v1','vgen-global-presets-v1','vgen-toolkit-frequent-clients-v1','vgen-toolkit-settings-v2','vgen-tag-quick-v3-settings'])if(Object.hasOwn(data,k))importedLegacy[k]=data[k];
 for(const [from,to]of [['groups','vgen-tag-presets-v1'],['copyPresets','vgen-copy-presets-v1'],['discoveryPresets','vgen-discovery-presets-v1'],['globalPresets','vgen-global-presets-v1']])if(data[from])importedLegacy[to]=data[from];
 next.legacy={...next.legacy,...importedLegacy};
 const legacy=data.config?{}:importedLegacy;
 for(const [key,kind]of [['vgen-tag-presets-v1','tags'],['vgen-discovery-presets-v1','discovery'],['vgen-global-presets-v1','global']])for(const p of legacy[key]||[]){const id=p.id||crypto.randomUUID();const item={id,kind,name:String(p.name||'旧预设'),text:JSON.stringify(kind==='tags'?p.tags:kind==='discovery'?p.values:p),note:'',schema:Array.isArray(p.schema)?p.schema:[]};const index=next.presets.findIndex(q=>q.id===id);if(index<0)next.presets.push(item);else next.presets[index]=item}
 const copies=legacy['vgen-copy-presets-v1'];for(const kind of ['title','description'])for(const p of copies?.[kind]||[]){if(!next.presets.some(q=>q.id===p.id))next.presets.push({id:p.id||crypto.randomUUID(),kind,name:String(p.name||'旧预设'),text:String(p.value||p.text||''),note:String(p.note||''),schema:Array.isArray(p.schema)?p.schema:[]})}
 const clients=data.clients||legacy['vgen-toolkit-frequent-clients-v1'];if(clients){if(!Array.isArray(clients))throw Error('客户格式错误');next.clients=clients.map(c=>({...c,id:c.id||crypto.randomUUID(),username:c.username||c.handle||c.slug||''}))}
 const old=legacy['vgen-toolkit-settings-v2'];if(old){for(const k of ['keepUnread'])if(typeof old[k]==='boolean')next[k]=old[k];for(const k of ['minHeight','rowHeight','collapsed'])if(old[k]!==undefined)next.clientsSettings[k]=old[k]}
 const quick=data.settings||legacy['vgen-tag-quick-v3-settings'];if(quick){Object.assign(next.presetModules,known(defaults.presetModules,quick.modules));if(typeof quick.autoCollapseDiscovery==='boolean')next.autoCollapseDiscovery=quick.autoCollapseDiscovery;if(quick.theme)next.theme=quick.theme;next.groupExpanded={...next.groupExpanded,...quick.groupExpanded}}
 if(data.config){for(const k of ['theme','groupExpanded','localeOverrides','messageOverrides','legacyLocaleOverrides','userInfoCopy','portfolioReorder','portfolioStats','homeFeedStats','blockPortfolioTitleTranslation','keepUnread','notificationDrawer','foldNotificationLikes','foldNotificationFollows','clientReviewSignals','uploadStatus','attachmentBatchDownloads','chatListEnhanced','chatMessageCache','chatMessageSearch','chatCacheLimit','showReadBadge','showTimestamps','autoCollapseDiscovery','orderAutoTranslateAnswers','orderScopePresets','orderDeliveryPresets','orderReviewPresets','orderPrivateNotePresets','chatQuickPhrases','chatLanguageReminder','chatLanguageMode','chatAllowedScripts','chatBlockedScripts','currencyMain','currencySecondary'])if(data.config[k]!==undefined)next[k]=data.config[k];for(const key of ['browseCardInfo','browseServiceOpen','browseProductOpen',...browseSensitiveKeys] as const){
  if(!Object.hasOwn(data.config,key))continue;
  const allowed:readonly string[]=key==='browseCardInfo'?browseCardModes:key==='browseServiceOpen'||key==='browseProductOpen'?browseOpenModes:browseSensitiveModes;
  if(allowed.includes(data.config[key]))Object.assign(next,{[key]:data.config[key]});
 }
 const importedLocale=migrateLocalePreferences(data.config,migrateOverrides(data.config).messageOverrides);
 if(data.config.activeLocalePack!==undefined||data.config.language!==undefined||data.config.localePacks!==undefined||Object.keys(data.config.messageOverrides||{}).length){
  for(const [id,pack] of Object.entries(importedLocale.localePacks)){
   const validation=inspectPack(pack);
   if(!validation.pack||validation.pack.manifest.id!==id)throw Error('语言包 '+id+' 无法导入：'+validation.errors.slice(0,3).join('；'));
   next.localePacks[id]=validation.pack;
  }
  next.activeLocalePack=importedLocale.activeLocalePack;
  next.displayMode=importedLocale.displayMode;
 }
 const legacy=migrateFeatures(data.config);Object.assign(next.modules,legacy.modules);Object.assign(next.presetModules,legacy.presetModules);if(legacy.showTimestamps!==undefined)next.showTimestamps=legacy.showTimestamps;if(legacy.showReadBadge!==undefined)next.showReadBadge=legacy.showReadBadge;Object.assign(next.clientsSettings,data.config.clientsSettings||{})}return next;
}
