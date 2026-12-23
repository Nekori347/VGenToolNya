import {presetKinds} from '../../src/core';
import type {OrderPresetManagerKind} from '../../src/order-text-presets';
import {isAiBusiness} from '../../src/ai-business';
import {translationSurfaces} from '../../src/communication-translation-cache';

export const orderBusinessTabs=['customers','scope','delivery','review','private'] as const;
export type OrderBusinessTab=typeof orderBusinessTabs[number];
export const orderBusinessKinds={
 scope:{presets:'orderScope',points:'scopeWritingPoint'},delivery:{presets:'orderDelivery',points:'deliveryWritingPoint'},
 review:{presets:'orderReview',points:'reviewAiTag'},private:{presets:'orderPrivateNote',points:'privateWritingPoint'},
} as const;
export type OrderBusinessView='presets'|'points'|'prompt'|'';
export function orderManagerFor(tab:string,detail:string):OrderPresetManagerKind|undefined{
 if(isAiBusiness(tab)&&(detail==='presets'||detail==='points'))return orderBusinessKinds[tab][detail];
}
export const orderBusinessRoute=(tab:OrderBusinessTab,view:OrderBusinessView='')=>'orders/'+tab+(view?'/'+view:'');

export const settingsSections={
 general:{icon:'world',tabs:[]},
 chat:{icon:'chat',tabs:['list','conversation','input','communication']},
 translation:{icon:'language-conversion',tabs:['regions','preferences','cache']},
 notices:{icon:'bell',tabs:[]},
 browse:{icon:'world',tabs:[]},
 currency:{icon:'coins',tabs:[]},
 orders:{icon:'clipboard-order',tabs:orderBusinessTabs},
 ai:{icon:'sparkles',tabs:['models','prompts']},
 portfolio:{icon:'image',tabs:['browse','publish']},
 clients:{icon:'person',tabs:[]},
 data:{icon:'archive',tabs:['manage','diagnostics']},
 about:{icon:'information',tabs:[]},
} as const;
export type SettingsDomain=keyof typeof settingsSections;
export function settingsRoute(path:string,lastTab:ReadonlyMap<string,string>=new Map()){
 let [domain='',tab='',detail='',selected='']=path.split('/');
 if(domain==='work'&&tab==='clients'){domain='clients';tab=''}
 if(domain==='work'&&tab==='showcase'){domain='portfolio';tab='publish'}
 if(domain==='general'&&tab==='currency'){domain='currency';tab=''}
 if(domain==='general'&&tab==='packs'){detail='packs';tab=''}
 if(domain==='data'&&tab==='tools'&&detail==='locale'){domain='general';tab='';detail='packs'}
 if(domain==='data'&&tab==='transfer')tab='manage';
 if(domain==='data'&&tab==='tools')tab='diagnostics';
 if(domain==='chat'&&['behavior','display','read','messages'].includes(tab))tab='conversation';
 if(domain==='chat'&&tab==='translation'){domain='translation';tab='regions';detail='chat'}
 if(domain==='orders'&&tab==='presets'){
  const legacy=Object.entries(orderBusinessKinds).find(([,views])=>Object.values(views).some(kind=>kind===detail));
  if(legacy){tab=legacy[0];detail=legacy[1].presets===detail?'presets':'points'}
  else{tab='customers';detail=''}
 }
 if(domain==='presets'){
  domain='portfolio';
  if(presetKinds.some(k=>k===tab)){selected=detail;detail=tab}
  if(tab==='showcase'||tab==='copy')detail=detail||'global';
  tab='publish';
 }
 const section:SettingsDomain=Object.hasOwn(settingsSections,domain)?domain as SettingsDomain:'general';
 const tabs:readonly string[]=settingsSections[section].tabs;
 if(!tabs.includes(tab)){
  const remembered=lastTab.get(section)||'';tab=tabs.includes(remembered)?remembered:tabs[0]||'';
 }
 if(!(section==='general'&&detail==='packs')&&
  !(section==='portfolio'&&tab==='publish'&&presetKinds.some(k=>k===detail))&&
  !(section==='orders'&&(!!orderManagerFor(tab,detail)||isAiBusiness(tab)&&detail==='prompt'))&&
  !(section==='ai'&&(isAiBusiness(detail)||detail==='scope'||detail==='chat'))&&
  !(section==='translation'&&tab==='regions'&&translationSurfaces.some(k=>k===detail)))detail='';
 if(!detail||section!=='portfolio'&&section!=='ai')selected='';
 return {domain:section,tab,detail,selected};
}

export const settingsRoutes={sections:settingsSections,normalize:settingsRoute};
