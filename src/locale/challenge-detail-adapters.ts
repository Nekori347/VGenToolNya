import type {Adapter,Slot} from './adapters';
import type {MessageDescriptor} from './resources';

export const detailRoot='[class*="contestSlug-__Container"]';
const submission='[class*="ContestSubmissionModal__Container"]';
const rulesComponent='[class*="VGenChallengeRules__Container"]';
const rules=detailRoot+' '+rulesComponent+','+submission+' '+rulesComponent+',body:has('+submission+') [class*="PopOutBoxModal__Container"] '+rulesComponent;
const figures=detailRoot+' [class*="VGenChallengeInfoBlocks__Container"]';
const nativeDates='p.deadlineDates > span';
const titleGroups=['.winners-container','.honorable-mentions-heading','.heading-container'].map(s=>detailRoot+' [class*="ContestSubmissionsScreen__Container"] > '+s).join(',');
const filterRoot=detailRoot+' :is(.filterMenuContainer, [class*="Tabs__TabList"])';
const copy={
 "back": "Back to all challenges",
 "submit": "Submit my creation",
 "ended": "ENDED",
 "awaiting": "Awaiting results",
 "voteNow": "Vote now",
 "floatingOpen": "Excited to see what you create!",
 "floatingPending": "Stay tuned for winners",
 "floatingEnded": "Congrats and hope you had fun!",
 "openTo": "Open to",
 "everyone": "Everyone",
 "medium": "Any creative mediums (visual, audio, etc.)",
 "allUsers": "All VGen users (not just existing VGen artists)",
 "winnersTitle": "Winners",
 "honorsTitle": "Honorable mentions",
 "publicVoting": "Public voting: Top 10% per category",
 "badgePrize": "Challenge-specific badge",
 "invitePrize": "Invite code (for you or friend)",
 "featurePrize": "On-site / social media feature",
 "staffPick": "Staff pick",
 "unlock": "Unlock artist dashboard",
 "rules": "Rules and details",
 "eligibility": "Eligibility",
 "prizing": "Prizing",
 "timeline": "Timeline",
 "moreRules": "More",
 "rulesMonth": "Entry must be created during challenge month.",
 "rulesOne": "One entry per person per month.",
 "rulesCollab": "Collaborations are allowed and all collaborators will share equal credit.",
 "rulesFan": "Fanworks are allowed with explicit credit to original IP.",
 "rulesWinners": "Winners are determined by public voting. Top 10% voted entries in each category will win a Challenge-specific badge for their VGen profile, one (1) artist invite code, and get featured in prize announcements on-site and on VGen official social media.",
 "rulesHonors": "Honorable mentions are picked by VGen staff and will get their VGen artist access unlocked if they are not already a VGen artist.",
 "rulesCategories": "Voting categories are only finalized after submission closes.",
 "rulesZone": "Timeline is based on ET timezone.",
 "promptRelease": "Prompt release",
 "submissionPeriod": "Submission period",
 "votingPeriod": "Voting period",
 "announcement": "Winners announced",
 "ruleNsfw": "No NSFW.",
 "ruleSensitive": "Must tag sensitive content.",
 "ruleAi": "No generative AI, tracing, or plagiarism.",
 "ruleAssets": "No purchase/distribution of assets during the challenge period.",
 "ruleModerators": "Moderators and staff reserve the right to disqualify entries.",
 "faq": "For additional information, see our Challenge FAQ page.",
 "random": "Random",
 "latest": "Latest",
 "all": "All",
 "myBallots": "My ballots",
 "stayTuned": "Stay tuned for when we reveal all of the winners~",
 "honorable": "Honorable",
 "mentions": "mentions",
 "thanks": "Thanks for joining"
} as const;
type Label=keyof typeof copy;
const fixed=(s:string,k:Label,layout:Slot['layout']='plain'):Slot=>({selector:s,messageId:'challenge.detail.'+k,expected:copy[k],layout});
const many=(s:string,keys:Label[])=>keys.map(k=>fixed(s,k));
const param=(selector:string,kind:string,layout:Slot['layout']='plain'):Slot=>({selector,state:'challenge-detail-'+kind,layout});

export const detailAdapters:Adapter[]=[
 {id:'public-challenge-detail-return',roots:detailRoot+' .backArrowButton',source:'Public monthly challenge navigation.',slots:[
  fixed('.backArrowButtonText','back','navigation'),
 ]},
 {id:'public-challenge-detail-actions',roots:detailRoot+' :is([class*="contestSlug-__CircularButton"],[class*="contestSlug-__MegaButton"])',source:'Native action labels; callbacks unchanged.',slots:[
  ...many(':scope > p',['submit','awaiting','voteNow']),
 ]},
 {id:'public-challenge-detail-hero',roots:detailRoot+' .centeredContent',source:'Challenge hero: native status badges, theme, month and platform deadline slots.',slots:[
  {selector:'[class*="Badge__Container"] > .text',messageId:'challenge.open',expected:'OPEN',layout:'compactBadge'},
  {selector:'[class*="Badge__Container"] > .text',messageId:'challenge.pending',expected:'PENDING',layout:'compactBadge'},
  {selector:'[class*="Badge__Container"] > .text',messageId:'challenge.voting',expected:'VOTING',layout:'compactBadge'},
  fixed('[class*="Badge__Container"] > .text','ended','compactBadge'),
  {selector:'.subPrompt',state:'challenge-date',layout:'heading'},
  {selector:'.heroPrompt > .promptText',state:'challenge-theme',layout:'heading'},
  param(nativeDates,'deadline'),
  ...many('[class*="contestSlug-__SpeechBubble"] > .title,.floatingGenieText',['floatingOpen','floatingPending','floatingEnded']),
 ]},
 {id:'public-challenge-detail-eligibility',roots:figures,source:'Monthly eligibility/prize cards common to contest states.',slots:[
  ...many('.block > p,.block .iconListItem > p',['openTo','everyone','medium','allUsers','winnersTitle','honorsTitle','publicVoting','badgePrize','invitePrize','featurePrize','staffPick','unlock']),
 ]},
 {id:'public-challenge-detail-rules-title',roots:detailRoot+' .accordionSectionHeader',source:'Text leaf of the native rules accordion, no toggling or replacement of listeners.',slots:[fixed('.challengeRulesHeader','rules','heading')]},
 {id:'public-challenge-detail-rules',roots:rules,source:'Official fixed monthly rules, dates and exact challenge FAQ label.',slots:[
  ...many('.rulesSectionHeading',['eligibility','prizing','timeline','moreRules']),
  ...many('.iconListItem > p',['rulesMonth','rulesOne','rulesCollab','rulesFan','rulesWinners','rulesHonors','rulesCategories','ruleNsfw','ruleSensitive','ruleAi','ruleAssets','ruleModerators']),
  ...many('.timelineListItem > p',['rulesZone','promptRelease','submissionPeriod','votingPeriod','announcement']),
  param('.timelineListItem > p','date'),
  fixed('a .bar > span','faq','navigation'),
 ]},
 {id:'public-challenge-detail-categories',roots:filterRoot,source:'Monthly taxonomy in filter pills and ballot/gallery tabs, not in artwork cards.',slots:[
  {selector:'.filterPillWrapper,.filterPillWrapper > p,.tabTitle',state:'challenge-filter',layout:'navigation'},
  fixed('.filterPillWrapper,.filterPillWrapper > p,.tabTitle','all','navigation'),
 ]},
 {id:'public-challenge-detail-sort',roots:detailRoot+' [class*="TextToggle__Container"]',source:'Shared native sort toggle label, keeps radio input and label association.',slots:[
  fixed('.option .title','random','navigation'),fixed('.option .title','latest','navigation'),
 ]},
 {id:'public-challenge-detail-ballots',roots:detailRoot+' .myBallotsHeader',source:'Public awaiting-results ballot headings.',slots:[
  fixed('.myBallotsHeading','myBallots','heading'),fixed(':scope > p','stayTuned','description'),
 ]},
 {id:'public-challenge-detail-results',roots:titleGroups,source:'Fixed winners and honorable mentions headings and aggregate entries, never individual artwork.',slots:[
  fixed(':scope > .heading-title.winner','winnersTitle','heading'),fixed(':scope > .heading-title.honorable','honorable','heading'),
  fixed(':scope > .heading-title.mentions','mentions','heading'),fixed(':scope > .heading-title','thanks','heading'),
  param(':scope > .sub-heading','aggregate','description'),
 ]},
 {id:'public-challenge-detail-search',roots:'body:has('+detailRoot+') .headerContent',source:'Existing shared site search and anonymous artist shortcuts.',slots:[
  {selector:'a.forArtistsButton .text,a.forArtistsButton',messageId:'home.nav.artist',expected:"I'm an artist+",layout:'plain'},
  {selector:'button.hideOnMobile .text',messageId:'home.nav.signup',expected:'Sign up',layout:'plain'},
  {selector:'input.searchBar[placeholder]',messageId:'home.nav.search',expected:'Search',layout:'plain',attributes:['placeholder']},
 ]},
];
const months='Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');
export function resolveChallengeDetail(state:string,original:string,tx:(id:string)=>string|null):MessageDescriptor|null{
 const text=original.trim();
 const entry=(key:string,values:Record<string,string>):MessageDescriptor=>({messageId:'challenge.detail.'+key,expected:text,values});
 const month=(key:string)=>{const i=months.indexOf(key);return i<0?null:tx('challenge.month.'+(i+1))||key;};
 if(state==='challenge-detail-aggregate'){
  const m=/^([0-9][0-9,]*) (winners? across all categories|honorable mentions? this month|total entr(?:y|ies))$/.exec(text);
  if(m)return entry(m[2].startsWith('winner')?'winnerCount':m[2].startsWith('honorable')?'honorCount':'entryCount',{count:m[1]});
 }
 if(state==='challenge-detail-deadline'){
  let m=/^Submit by ([A-Za-z]{3}) (\d{1,2}) ([\d:]+ [AP]M) \(ET\)$/.exec(text);
  if(m){const name=month(m[1]);if(name)return entry('leadSubmit',{month:name,day:m[2],clock:m[3]});}
  m=/^(?:(·|•)\s+)?Public voting ([A-Za-z]{3}) (\d{1,2}(?:[-–]\d{1,2})?)$/.exec(text);
  if(m){const name=month(m[2]);if(name)return entry(m[1]?'leadVoteDot':'leadVote',{month:name,day:m[3]});}
 }
 if(state==='challenge-detail-date'){
  const m=/^(?:(Before) )?([A-Za-z]{3}) (\d{1,2}(?:[-–]\d{1,2})?)(?: ([\d:]+ [AP]M))?$/.exec(text);
  if(m){const name=month(m[2]);if(name)return entry(m[1]?'before':m[4]?'shortDateTime':'shortDate',{month:name,day:m[3],...(m[4]?{clock:m[4]}:{})});}
 }
 return null;
}
