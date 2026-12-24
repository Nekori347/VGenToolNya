import {challengeDialogAdapters,resolveChallengeDialog} from './challenge-dialog-adapters';
import {detailAdapters,resolveChallengeDetail} from './challenge-detail-adapters';
import type {Adapter,Slot} from './adapters';
import type {MessageDescriptor} from './resources';

const ck=(name:string)=>'[class*="'+name+'"]';
const root=ck('challenge__Container'),list=ck('challenge__AllChallengesContainer'),row=ck('ContestSubmissionRow__Container'),hall=ck('challenge__HallofFameContainer');
const typeKeys:Record<string,string>={'Illustration':'illustration','Animation / Live2D / Animatic':'animation','Graphic design / Stream assets':'design','Audio':'audio','Other':'other'};
const themeKeys=new Set(['Letter','Growth','Mystery','Harvest','Paradise','Ice Cream','Horse','Paws','Bee','Wings','Rose','Adventure','Family','Wishes','Fog','Feast','Mirrors','Elegance','Wedding','Emerald','Egg','Parade','Bouquet','Serpent','Hearth']);
const months=['January','February','March','April','May','June','July','August','September','October','November','December'];
const themeId=(en:string)=>'challenge.theme.'+en.toLowerCase().replaceAll(' ','-');
const fixed=(selector:string,id:string,expected:string,layout:Slot['layout']='plain'):Slot=>({selector,messageId:'challenge.'+id,expected,layout});
const dynamic=(selector:string,state:string,layout:Slot['layout']='plain'):Slot=>({selector,state:'challenge-'+state,layout});
const navbar='body:has('+root+') .headerContent '+ck('SearchBar__Container');

export const challengeAdapters:Adapter[]=[
 ...detailAdapters,
 ...challengeDialogAdapters,
 {id:'public-challenge-hero',roots:root+' .headingContent',source:'Native VGen Challenge heading; only stable portal copy and official badge accessibility strings.',slots:[
  fixed('.subPrompt','intro','Welcome to our monthly','heading'),
  fixed(':scope > p:not(.subPrompt)','subtitle','Flex your creativity, earn badges, win artist codes, and more!','description'),
  {...dynamic('a.badge img[alt]','badge'),attributes:['alt']},
 ]},
 {id:'public-challenge-current',roots:root+' .activeContestsContainer',source:'Public Challenge event metadata with native title slot and preserved emoji.',slots:[
  dynamic('.contestMessage','period'),dynamic('.prompt,.prompt .promptText','theme','heading'),
  fixed('.actionButton .text,.actionButton .text > p','join','Join','action'),fixed('.actionButton .text,.actionButton .text > p','view','View','action'),
  fixed('.actionButton .text,.actionButton .text > p','vote','Vote','action'),
 ]},
 {id:'public-challenge-sticky',roots:root+' .floatingButtons',source:'Public Challenge sticky links appear after scrolling.',slots:[
  fixed('.text,.text > p','join','Join','action'),fixed('.text,.text > p','view','View','action'),fixed('.text,.text > p','vote','Vote','action'),
 ]},
 {id:'public-challenge-list',roots:root+' '+list+' > .allChallengesHeader',source:'Native Challenge list header, outside media rows.',slots:[
  fixed('.heading-title','heading','All Challenges','heading'),
  {...fixed('.heading-title[data-content]','heading','All Challenges','heading'),attributes:['data-content']},
  fixed(':scope > p','browse','Explore our ongoing and past challenges','description'),
 ]},
 {id:'public-challenge-more',roots:root+' '+list+' > .loadMoreButton',source:'Native challenge list expansion action.',slots:[
  dynamic('.text,.text > p','more','action'),
 ]},
 {id:'public-challenge-row',roots:root+' '+row,source:'VGen event row header, status, and aggregate counts; native artwork/credits are not within slots.',slots:[
  dynamic('.leftHandDetails .baseHeader','date'),dynamic('.leftHandDetails .prompt','theme','heading'),
  dynamic('.leftHandDetails .entries,.contestDetails .upcomingLabel,.contestDetails .contestBadge,.contestBadge .text,.winnerCount','entries'),
 ]},
 {id:'public-challenge-status',roots:root+' '+ck('ContestStatusBadge__Container')+' .contestRowIcon',source:'VGen official event status badge has a separate portal sibling from the submission row.',slots:[
  fixed('.text > p','open','OPEN','compactBadge'),fixed('.text > p','pending','PENDING','compactBadge'),fixed('.text > p','voting','VOTING','compactBadge'),
 ]},
 {id:'public-challenge-hall',roots:root+' '+hall+' .heading-container',source:'Hall of Fame two-layer heading and platform-generated aggregate.',slots:[
  fixed('.heading-title.hall','hall','Hall of','heading'),fixed('.heading-title.fame','fame','fame','heading'),
  {...fixed('.heading-title.hall[data-content]','hall','Hall of','heading'),attributes:['data-content']},
  {...fixed('.heading-title.fame[data-content]','fame','fame','heading'),attributes:['data-content']},
  dynamic(':scope > .sub-heading','entries'),
 ]},
 {id:'public-challenge-hall-filter',roots:root+' '+hall+' .filterMenuContainer .filterPillWrapper',source:'Native Hall filter control; a card mutation never requeues this label.',slots:[
  dynamic(':scope,:scope > p','filter','navigation'),
 ]},
 {id:'public-challenge-hall-caption',roots:root+' '+hall+' '+ck('ContestSubmissionListItem__Container')+' p.category',source:'Public Hall artwork category caption, excluding the artwork cover.',slots:[
  dynamic(':scope','tag','compactBadge'),
  {...dynamic('img.categoryIcon[alt]','badge'),attributes:['alt']},
 ]},
 {id:'public-challenge-hall-empty',roots:root+' '+hall+' '+ck('ContestSubmissionsScreen__Container')+' > p,'+root+' '+hall+' '+ck('EmptyState')+' p',source:'Native Hall empty result only.',slots:[
  fixed(':scope','empty','No winners for this category','description'),
 ]},
 {id:'public-challenge-search',roots:navbar,source:'Existing shared VGen header search slot.',slots:[
  {selector:'input.searchBar[placeholder]',messageId:'home.nav.search',expected:'Search',layout:'plain',attributes:['placeholder']},
 ]},
];
const number='([0-9][0-9,]*)';

export function resolveChallenge(state:string,original:string,tx:(id:string)=>string|null):MessageDescriptor|null{
 if(state.startsWith('challenge-dialog-'))return resolveChallengeDialog(state,original,tx);
 if(state.startsWith('challenge-detail-'))return resolveChallengeDetail(state,original,tx);
 const text=original.trim();
 const result=(suffix:string,values?:Record<string,string>):MessageDescriptor=>({messageId:'challenge.'+suffix,expected:text,...(values?{values}:{})});
 const month=(en:string)=>{const i=months.indexOf(en);return i<0?null:tx('challenge.month.'+(i+1))||en;};
 let m:RegExpExecArray|null;
 if(state==='challenge-theme-with-emoji'){
  const m=/^(.+?)(\s+[\p{Extended_Pictographic}\p{Regional_Indicator}][\p{Extended_Pictographic}\p{Emoji_Modifier}\p{Regional_Indicator}\uFE0F\u200D]*)$/u.exec(text);
  if(m&&themeKeys.has(m[1]))return result('dialog.themeWithIcon',{theme:tx(themeId(m[1]))||m[1],symbol:m[2]});
 }
 if(state==='challenge-theme'&&themeKeys.has(text))return result(themeId(text).slice(10));
 if(state==='challenge-filter'&&Object.hasOwn(typeKeys,text))return result('filter.'+typeKeys[text]);
 if(state==='challenge-date'&&(m=/^([A-Z]+) (\d{4})$/i.exec(text))){const name=month(m[1][0].toUpperCase()+m[1].slice(1).toLowerCase());return name?result('date',{month:name,year:m[2]}):null;}
 if(state==='challenge-period'){
  if((m=/^([A-Z][a-z]+)'s theme is(?:\.\.\.|…)$/.exec(text))){const name=month(m[1]);return name?result('current',{month:name}):null;}
  if((m=/^Cast your ([A-Z][a-z]+) ballots!$/.exec(text))){const name=month(m[1]);return name?result('cast',{month:name}):null;}
  if((m=/^([A-Z][a-z]+) results are now live!$/.exec(text))){const name=month(m[1]);return name?result('results',{month:name}):null;}
  if((m=/^Stay tuned for ([A-Z][a-z]+) winners!$/.exec(text))){const name=month(m[1]);return name?result('await',{month:name}):null;}
 }
 if(state==='challenge-more'&&(m=new RegExp('^(See )?'+number+' more$').exec(text)))return result(m[1]?'more':'moreShort',{count:m[2]});
 if(state==='challenge-entries'){
  if(text==='winners across all #VGenChallenges')return result('allWinnersTail');
  if((m=new RegExp('^'+number+' entr(?:y|ies) \u2022 '+number+' winners?$').exec(text)))return result('outcomes',{entries:m[1],winners:m[2]});
  if((m=new RegExp('^'+number+' entr(?:y|ies)( so far)?$').exec(text)))return result(m[2]?'entriesOpen':'entries',{entries:m[1]});
  if((m=new RegExp('^'+number+' winners? across all #VGenChallenges$').exec(text)))return result('allWinners',{winners:m[1]});
  if((m=new RegExp('^'+number+' winners?$').exec(text)))return result('winners',{winners:m[1]});
 }
 if(state==='challenge-badge'&&(m=/^VGen (.+) (?:Badge|Icon)$/.exec(text))&&themeKeys.has(m[1]))return result('badge',{theme:tx(themeId(m[1]))||m[1]});
 if(state==='challenge-tag'&&(m=/^(.+) \u2022 (.+)$/.exec(text))&&themeKeys.has(m[1])&&Object.hasOwn(typeKeys,m[2]))return result('tag',{theme:tx(themeId(m[1]))||m[1],category:tx('challenge.filter.'+typeKeys[m[2]])||m[2]});
 return null;
}
