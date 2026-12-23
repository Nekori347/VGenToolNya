import type {Adapter,Slot} from './adapters';
import type {MessageDescriptor} from './resources';

const form=':is([class*="ContestSubmissionModal__Container"],.vg__sc-6b89827-0)';
const viewer=':is([class*="ContestSubmissionViewerModal__Container"],.vg__sc-2fac328a-0)';
const dialogCopy={
 "#VGenChallenge submission": "heading",
 "Submitting as": "submittingAs",
 "Myself": "myself",
 "Solo project": "solo",
 "Team": "team",
 "If you win, you all win": "teamHelp",
 "Title": "title",
 "Category": "category",
 "Drawn artworks of any style": "illustrationHelp",
 "Live 2D / Animation": "liveAnimation",
 "Rigged L2D models/assets, hand-drawn animation, animatics, and motion graphic animations, etc.": "animationHelp",
 "Emotes, overlays, stinger transitions, etc.": "designHelp",
 "BGM, voice acting, song cover, etc.": "audioHelp",
 "Writing, crafts, etc.": "otherHelp",
 "Psst... VGen Radio is coming! Apply to get featured~": "radio",
 "Media": "media",
 "Creation Date": "creationDate",
 "Social media post": "socialPost",
 "Please provide the link to a social media post containing your entry. See the": "socialHelp",
 "list of supported websites here": "supportedSites",
 "Description": "description",
 "Please explain in detail how your entry conveys the Challenge Theme": "descriptionHelp",
 "This will be visible to everyone": "visible",
 "Trigger warning": "triggerWarning",
 "I have read and agree to this contest's rules and details": "agreeRules",
 "I understand that if my entry is suspected of violating any rules, my entry is subject to be removed from the contest": "agreeRemoval",
 "Submit entry": "submit",
 "Add collaborator": "addCollaborator",
 "My role": "myRole",
 "Me": "me",
 "Collaborator": "collaborator",
 "Featured characters": "characters",
 "Tag VSONA": "tagVsona",
 "Add character": "addCharacter",
 "Other credits": "otherCredits",
 "Add credit": "addCredit",
 "Save": "save",
 "Wait! You have unsaved changes!": "unsaved",
 "Are you sure you want to leave? Unsaved changes will be lost forever.": "leaveNote",
 "Continue editing": "continue",
 "Discard changes and leave": "discard",
 "Are you sure?": "confirm",
 "Once you save your submission, editing access will be locked again. Please ensure you've updated everything that was required.": "lockEdit",
 "You must add at least one image or YouTube video.": "mediaRequired",
 "You must specify what type of sensitive content this is.": "warningRequired",
 "You must specify a title for your entry.": "titleRequired",
 "You must include a valid social media link to your submission.": "socialRequired",
 "You must specify a category for your entry.": "categoryRequired",
 "You must specify a valid creation date for your entry.": "dateRequired",
 "Edit access has expired!": "editExpired"
} as const;
const id=(k:string)=>'challenge.dialog.'+k;
const fixed=(selector:string,key:string,expected:string,layout:Slot['layout']='plain'):Slot=>({selector,messageId:id(key),expected,layout});
const attr=(selector:string,key:string,expected:string,attribute='placeholder'):Slot=>({...fixed(selector,key,expected,'field'),attributes:[attribute]});
const state=(selector:string,key:string,layout:Slot['layout']='plain'):Slot=>({selector,state:'challenge-dialog-'+key,layout});
const regularLeaves=':is(p,span,label,button,div,h2,h3,legend,a):not([contenteditable])';
const errors=regularLeaves;
const scopedRules=':is(.contestRules,.mobileContestRules)';
const modalRules=form+' '+scopedRules+',body:has('+form+') [class*="PopOutBoxModal__Container"]:has([class*="VGenChallengeRules__Container"]) .mainModalContent';

export const challengeDialogAdapters:Adapter[]=[
 {id:'public-challenge-submit-copy',roots:form+' .requestForm',source:'Native public JS module 909164: form control text only; user values, editor body and files are excluded.',exclude:'.creditsList,.userText,.galleryMedia,[role="option"],.modNote',slots:[
  state(regularLeaves,'fixed'),
  fixed('[class*="ContestSubmissionCreditsSection__Container"] [class*="FieldLabel__Container"] .description','charactersHelp',"Credit all characters in your piece, whether they're your OC or not",'description'),
  fixed('[class*="ContestSubmissionCreditsSection__Container"] [class*="FieldLabel__Container"] .description','otherCreditsHelp',"Give credit to the people who made the assets you used in this entry — such as fan art credits, or any audio / visuals you didn't create",'description'),
  {selector:'label :is(.title,.label),label > p,label > span',state:'challenge-filter',layout:'navigation'},
  attr('input[placeholder="My submission"]','titlePlaceholder','My submission'),
  attr('input[placeholder="Ex. writing"]','otherPlaceholder','Ex. writing'),
  attr('[aria-placeholder="How did you incorporate this month\'s theme into your piece?"]','descriptionPlaceholder',"How did you incorporate this month's theme into your piece?",'aria-placeholder'),
  attr('textarea[placeholder="How did you incorporate this month\'s theme into your piece?"]','descriptionPlaceholder',"How did you incorporate this month's theme into your piece?"),
  {selector:'[data-slate-placeholder="true"][contenteditable="false"]',messageId:id('descriptionPlaceholder'),expected:"How did you incorporate this month's theme into your piece?",layout:'description',nativePlaceholder:true},
  {selector:'.emptyUploadCTA > p',messageId:'rework.drop',expected:'Drag and drop',layout:'field'},
  {selector:'.emptyUploadCTA > p',messageId:'rework.clickButton',expected:'or click a button',layout:'description'},
  {selector:'button.addButton .text,button.addButton > p',messageId:'rework.add',expected:'Add',layout:'action'},
  {selector:'button.uploadButton .text,button.uploadButton > p',messageId:'rework.upload',expected:'Upload file',layout:'action'},
 ]},
 {id:'public-challenge-submit-head',roots:form+' .requestInputColumn',source:'Challenge submission heading, scoped native title and form layout.',slots:[
  fixed(':scope > h2.heading','heading','#VGenChallenge submission','modal-title'),
 ]},
 {id:'public-challenge-submit-name',roots:form+' .contestNameDetails',source:'Monthly official prompt and native month; inline emoji owned by VGen.',slots:[
  {selector:':scope > :is(p,span,h2,h3)',state:'challenge-theme',layout:'heading'},
  {selector:':scope > :is(p,span,h2,h3)',state:'challenge-theme-with-emoji',layout:'heading'},
  {selector:':scope > :is(p,span,h2,h3)',state:'challenge-date',layout:'description'},
 ]},
 {id:'public-challenge-submit-rules-title',roots:modalRules,source:'Same rules in modal, independently scrollable; heading shares the monthly page key.',slots:[
  {selector:':scope > p,.poppableContentContainer > p',messageId:'challenge.detail.rules',expected:'Rules and details',layout:'heading'},
 ]},
 {id:'public-challenge-submit-popout',roots:'body:has('+form+') :is([class*="AddCollaboratorModal__Container"],[class*="AddOwnRoleModal__Container"])',source:'Native same-form collaborator and own-role popouts.',slots:[
  state(regularLeaves,'fixed'),
  attr('input[placeholder="Username"]','username','Username'),
  attr('input[placeholder="e.g., Designer"]','rolePlaceholder','e.g., Designer'),
 ]},
 {id:'public-challenge-submit-sensitive',roots:form+' .outlinedSection [class*="OptionDescriptionGroup__Container"]',source:'Native contest-sensitive OptionDescriptionGroup, reusing common content warning copy.',slots:[
  {selector:'.title',messageId:'content.sensitive.title',expected:'Mark as Sensitive Content',layout:'field'},
  {selector:'.description',messageId:'content.sensitive.help',expected:'Not suitable for all audiences',layout:'description'},
 ]},
 {id:'public-challenge-submit-sensitive-options',roots:form+' .outlinedSection .contestSubmission:has(.matureHeading)',source:'Native expanded contest-only sensitive checklist and Help link. Checkboxes are not reconstructed.',slots:[
  {selector:'.matureHeading',messageId:'settings.content.mature',expected:'Mature content',layout:'heading'},
  {selector:'.matureHeading',messageId:'settings.content.sensitive',expected:'Sensitivities',layout:'heading'},
  ...(['revealing','artisticNudity','suggestive','sexual','violence','flashing','blood','other'] as const).map((key,index):Slot=>({
   selector:'.matureCheckbox :is(p,span)',messageId:'home.prefs.category.'+key,
   expected:['Revealing clothes','Artistic nudity','Sexually suggestive (18+)','Sexual nudity (18+)','Gore / heavy violence (18+)','Flashing / epilepsy warning','Blood','Other'][index],
   layout:'field',
  })),
  fixed('.matureCheckbox span','contentNotAllowed','(not allowed)','description'),
  fixed('.matureCheckbox span','contentNonSexual','(non-sexual)','description'),
  fixed('.matureInfoNote a span','sensitiveHelpLink','How to tag Sensitive Content on VGen','navigation'),
  fixed('.underageNotice :is(p,span)','underageNotice','Users under 18 years old are not allowed to create mature content on VGen','description'),
 ]},

 {id:'public-challenge-submit-errors',roots:'body:has('+form+') :is(.notistack-Snackbar,.SnackbarItem-contentRoot,[role="alert"])',source:'Only exact stock contest validation messages in the native alert surface.',slots:[state(':scope,'+errors,'errors')]},
 {id:'public-challenge-submit-confirm',roots:'body:has('+form+') :is([class*="ConfirmModalContent__Container"],.vg__sc-249d7c51-0)',source:'Native contest edit-lock confirmation and leave controls; owner props, never generic buttons in other portals.',slots:[{selector:regularLeaves,state:'native-challenge-confirm',layout:'plain'}]},
 {id:'public-challenge-viewer-detail',roots:viewer+' .detailsColumn',source:'Challenge viewer metadata, not artist description, display name, linked credits, or character display names.',slots:[
  state('.detailsHeading .submissionCategoryText','category','description'),
  state(':scope > .publishedDate, .publishedDate','published','description'),
  fixed('.collaboratorSection .collaboratorText','viewerCollaborators','Collaborators','heading'),
  fixed('.creditsSubsection > .creditsHeading','viewerCharacters','Featured Characters','heading'),
  fixed('.creditsSubsection > .creditsHeading','viewerCredits','Asset Credits','heading'),
 ]},
 {id:'public-challenge-viewer-mobile-details',roots:viewer+' :is(.creditsSection.mobileOnly,.collaboratorSection.mobileOnly)',source:'Viewer narrow viewport moves owned labels outside the body column.',slots:[
  fixed('.creditsSubsection > .creditsHeading','viewerCharacters','Featured Characters','heading'),
  fixed('.creditsSubsection > .creditsHeading','viewerCredits','Asset Credits','heading'),
  fixed('.collaboratorText','viewerCollaborators','Collaborators','heading'),
 ]},
 {id:'public-challenge-viewer-menu',roots:viewer+' :is([class*="ExpandedViewerModalMenu__Container"],.vg__sc-5aceb94c-2,[class*="ModalHeader__Header"],.vg__sc-cc0b1ec-0,.matureContentOverlayContainer)',source:'Only supported native menu labels and site-provided back action; no change to callbacks.',slots:[
  fixed('button,button .text','viewerReport','Report an issue','action'),
  fixed('button,button .text','viewerEdit','Edit submission','action'),
  fixed('button,button .text','viewerDelete','Delete submission','action'),
  fixed('button,button .text','viewerBack','Back to contest','action'),
  fixed('button,button .text','viewerVote','Vote','action'),
  fixed('button,button .text','viewerUnvote','Unvote','action'),
  fixed('button,button .text','viewerAllVotes','All votes used','action'),
  fixed('button,button .text','viewerOwnVote','You cannot vote for your own entry','action'),
 ]},
];
const validation=new Set(['mediaRequired','warningRequired','titleRequired','socialRequired','categoryRequired','dateRequired','editExpired']);
const categories:Record<string,string>={'Illustration':'illustration','Animation / Live2D / Animatic':'animation','Live 2D / Animation':'animation','Graphic design / Stream assets':'design','Audio':'audio','Other':'other'};
const months='Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');
export function resolveChallengeDialog(kind:string,original:string,tx:(key:string)=>string|null):MessageDescriptor|null{
 const s=original.trim();const entry=(k:string,values?:Record<string,string>):MessageDescriptor=>({messageId:id(k),expected:s,...(values?{values}:{})});
 if(kind==='challenge-dialog-fixed'||kind==='challenge-dialog-errors'){
  const k=Object.hasOwn(dialogCopy,s)?dialogCopy[s as keyof typeof dialogCopy]:undefined;
  if(k&&(kind==='challenge-dialog-fixed'||validation.has(k)))return entry(k);
  if(kind==='challenge-dialog-fixed'&&Object.hasOwn(categories,s))return {messageId:'challenge.filter.'+categories[s],expected:s};
 }
 if(kind==='challenge-dialog-category'){
  const m=/^Category: (.+)$/.exec(s);if(m&&Object.hasOwn(categories,m[1]))return entry('viewerCategory',{category:tx('challenge.filter.'+categories[m[1]])||m[1]});
 }
 if(kind==='challenge-dialog-published'){
  const m=/^Published ([A-Za-z]{3}) (\d{1,2}), (\d{4})$/.exec(s);if(m){const n=months.indexOf(m[1]);if(n>=0)return entry('viewerPublished',{month:tx('challenge.month.'+(n+1))||m[1],day:m[2],year:m[3]});}
 }
 return null;
}
