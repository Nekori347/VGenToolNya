import type {Config} from './core';
import {activePack} from './locale/packs';
// Config is an authoritative serializable snapshot. Object insertion order is
// not a setting; array order (presets, groups, language choices) is significant.
export function sameConfigValue(a:unknown,b:unknown):boolean{
 if(Object.is(a,b))return true;
 if(!a||!b||typeof a!=='object'||typeof b!=='object')return false;
 if(Array.isArray(a)||Array.isArray(b))return Array.isArray(a)&&Array.isArray(b)&&a.length===b.length&&a.every((v,i)=>sameConfigValue(v,b[i]));
 const aa=a as Record<string,unknown>,bb=b as Record<string,unknown>,keys=Object.keys(aa);
 return keys.length===Object.keys(bb).length&&keys.every(k=>Object.hasOwn(bb,k)&&sameConfigValue(aa[k],bb[k]));
}
export function contentConfigImpact(previous:Config|undefined,next:Config){
 const changed=(...keys:(keyof Config)[])=>!previous||keys.some(k=>!sameConfigValue(previous[k],next[k]));
 const locale=!previous||previous.displayMode!==next.displayMode||!sameConfigValue(activePack(previous),activePack(next));
 const theme=locale||changed('theme');
 const native=locale||changed('homeFeedStats','uploadStatus','clientReviewSignals','notificationDrawer','foldNotificationLikes','foldNotificationFollows','orderAutoTranslateAnswers','chatLanguageReminder','chatLanguageMode','chatAllowedScripts','chatBlockedScripts','portfolioReorder','portfolioStats','blockPortfolioTitleTranslation','modules','keepUnread','showSeen','showTimestamps','showReadBadge','autoCollapseDiscovery');
 const chatRecords=changed('chatListEnhanced','chatMessageCache','chatMessageSearch','chatCacheLimit');
 const chatControls=theme||chatRecords||changed('keepUnread','chatQuickPhrases')||!previous||!sameConfigValue(previous.presets.filter(x=>x.kind==='chat'),next.presets.filter(x=>x.kind==='chat'));
 const money=locale||changed('currencyMain','currencySecondary');
 const work=theme||changed('modules','presetModules','presets','groupExpanded','orderScopePresets','orderDeliveryPresets','orderReviewPresets','orderPrivateNotePresets');
 return {locale,theme,native,chatRecords,chatControls,money,work,
  home:theme||changed('homeFeedStats'),browse:locale||changed('browseCardInfo','browseProductOpen','browseServiceOpen','browseSensitiveProduct','browseSensitiveNotice','browseSensitiveService','browseSensitiveWork'),
  portfolio:theme||changed('portfolioStats','portfolioReorder','blockPortfolioTitleTranslation'),titleBlock:changed('blockPortfolioTitleTranslation'),
  userCopy:locale||changed('userInfoCopy'),clients:theme||changed('clients','clientsSettings','modules')};
}
