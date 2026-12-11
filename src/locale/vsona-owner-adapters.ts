import type {Adapter,Slot} from './adapters';

const cls=(name:string)=>'[class*="'+name+'"]';
const id=(key:string)=>key.includes('.')?key:'vsona.owner.'+key;
const action='button .text';
const info='[class*="Text__StyledSpan"]';
const fieldLabels=':is([class*="FieldLabel__Container"] .labelLine,.labelText)';
const simple=(selector:string,key:string,expected:string,layout:Slot['layout']='plain'):Slot=>({selector,messageId:id(key),expected,layout});
const many=(selector:string,pairs:Record<string,string>,layout?:Slot['layout'])=>Object.entries(pairs).map(([key,expected])=>simple(selector,key,expected,layout));
const en=(selector:string,choices:readonly string[],prefix:string)=>choices.map((expected,index)=>({...simple(selector+':has(option[value='+JSON.stringify(expected)+'])',prefix+index,expected,'plain'),select:true}));
const options=(selector:string,pairs:Record<string,string>)=>many(selector,pairs).map(slot=>({...slot,select:true}));
const placeholders=(selector:string,pairs:Record<string,string>)=>many(selector,pairs,'field').map(slot=>({...slot,attributes:['placeholder']}));
const root=(key:string,roots:string,source:string,slots:Slot[]):Adapter=>({id:'vsona-owner-'+key,roots,source,slots});
const traits=["Full name","Nickname","Pronouns","Species","Age","Birthday","Height","Gender","Sexuality","MBTI","Likes","Dislikes"];
const taglines=["Created","Debut","Announced","Released","Season","Version","(Hide label)"];
const profile=cls('EditCharacterModal__Container'), concept=cls('CharacterConceptModal__Container');
const overview=cls('CharacterConceptOverviewSection__Container'), sections=cls('CharacterConceptModal__CollapsableInputSectionContainer');
const tagLabels={'searchTags':'Search tags',optional:'Optional',maxFive:'Max 5',maxIntro:'Max 150 characters'};
export const vsonaOwnerAdapters:Adapter[]=[
 root('traits',cls('CharacterAboutFunFactsSectionInputDisplay__Container'),'0n-1f9hiz7qg2: actual isCustom input versus built-in native select branch; no saved name/value localization.',[
  ...placeholders('.innerFieldsContainer .traitInputField input',{customTrait:'Custom trait',answer:'Answer'}),
  ...en('.selectFieldContainer :is(select.selectField,.selectField select,select)',traits,'trait'),
  ...many('.traitButtonsContainer '+action,{addTrait:'Add',addCustom:'Add custom'},'action'),
 ]),
 root('trait-note',cls('CharacterAboutFunFactsSection__StyledText'),'Only native editor-level design reference advice.',[
  simple(':scope','traitNote','Avoid adding design notes here - keep those in your design reference so artists don’t miss them!','description'),
 ]),
 root('profile-fields',profile,'0dkz9hp1u47tt: native fixed Profile tab, data values untouched.',[
  simple('.innerTabContent .inputField > button.actionButton .text','addLink','Add link','action'),
  simple('.fanworkPolicyEditButtonContainer '+action,'edit','Edit','action'),
  ...many('.innerTabContent :is(.fieldLabel,.labelLine,.labelText)',{discoveryTag:'Discovery tag',searchTags:'Search tags'},'field'),
  ...many('.innerTabContent :is(.tipText,.labelDescription,.descriptionText,.labelTip)',tagLabels,'description').filter(x=>x.messageId!=='vsona.owner.maxIntro'),
  simple('.innerTabContent .headlineContainer > '+info,'maxIntro','Max 150 characters','description'),
  simple('.innerTabContent [class*="StringSuggester__Container"] .suggestedText:not(.comma)','suggested','Suggested','description'),
  ...placeholders('.innerTabContent [class*="TagSearch"] input,.innerTabContent .inputField input',{addTags:'Add tags...'}),
 ]),
 root('profile-settings',cls('EditCharacterModalSettingsTab__Container'),'0dkz9hp1u47tt curator tools. Only native permission labels; user name/credits left untouched.',[
  simple('.sectionSubHeader','curatorHelp','All curators can make edits and approve showcase tag / gallery requests, but only Admins can change ownership and / or delete this character.','description'),
  simple('.characterUserRelationsSection button .buttonLabel '+info+','+'.characterUserRelationsSection '+action,'addUser','Add user','action'),
  simple('.characterUserRelationsSection :is(.userInfoTextContainer,.labelContainer) > '+info,'ownerSelf','Owner/Creator (me)'),
  ...options('.characterUserRelationsSection select',{admin:'Admin',editor:'Editor'}),
 ]),
 root('advanced-permissions',cls('CharacterAdvancedPermissionsSection__Container'),'08p_1...: native controls with fixed permissions values, no action/value modifications.',[
  ...many('.sectionGroupHeading',{taggingFrom:'Allow showcase tagging from',submissionsFrom:'Allow fanwork submissions from'},'heading'),
  ...many('.radioButtonLabel .labelContainer > .title',{allUsers:'All VGen users',artistUsers:'VGen artists+ only',verifiedArtists:'VGen verified artists+ only',curatorsOnly:'Curators only'}),
  ...many('.radioButtonLabel .labelContainer > .description',{approval:'Curator approval required.',admins:'Includes editors and admins.'},'description'),
 ]),
 root('concept-chrome',concept,'3fm2x_74ulsqc CharacterConceptModal editor; render only fixed chrome, never title/slug.',[
  simple('.sideColumnHeaderContainer '+info+',.characterName + '+info,'concept','Character concept'),
  simple('[class*="ModalHeader"] '+action+',.headerControls '+action,'publish','Publish','action'),
  ...options('.statusSelect select,select.statusSelect',{'vsona.published':'PUBLISHED','vsona.draft':'DRAFT','vsona.unlisted':'UNLISTED','vsona.private':'PRIVATE'}),
  ...many('.containsMatureContentGroup '+info,{sensitive:'Mark as Sensitive Content',sensitiveHelp:'Not suitable for all audiences'}),
  simple('button .text','vsona.credit','Credit','action'),
 ]),
 root('concept-section',concept+' '+sections,'3fm2x_74ulsqc: fixed accordion labels (not persisted/free-form About section names).',[
  ...many('.accordionSectionHeader h3.title '+info+',.accordionSectionHeader h3.title',{conceptOverview:'Overview','vsona.credit':'Credit',details:'Details',palette:'Palette',moodBoard:'Mood board','vsona.music':'Music','vsona.references':'References'},'heading'),
  ...many('.accordionSectionHeader '+info+',.detailsDescriptionMobile '+info,{conceptOverviewHelp:'Each concept is its own design, so make a new one for each outfit, debuts, or version of your character you’d like to keep track of!',creditHelp:'Who do we have to thank for bringing this concept to life?',detailsHelp:'What’s the story behind this concept?'},'description'),
 ]),
 root('concept-overview',overview,'3fm2x_74ulsqc: form labels, native TAGLINE_LABELS, and UI-only placeholders.',[
  ...many(fieldLabels,{conceptName:'Concept Name','vsona.intro':'Introduction',searchTags:'Search tags'},'field'),
  simple('.taglineLabel','tagline','Tagline','field'),
  ...en('.taglineContainer select',taglines,'tagline'),
  ...placeholders('input,textarea',{writeTagline:'Write tagline',brief:'Write a brief description here',addTags:'Add tags...'}),
  ...many(':is(.tipText,.labelDescription,.descriptionText,.labelTip),.headlineContainer > '+info,tagLabels,'description'),
  simple('[class*="StringSuggester__Container"] .suggestedText:not(.comma)','suggested','Suggested','description'),
 ]),
 root('concept-credit',cls('CharacterConceptCreditSection__Container'),'3fm2x_74ulsqc fixed add-user control; artist names unchanged.',[
  simple(action+',button .buttonLabel '+info,'addUser','Add user','action'),
 ]),
 root('concept-music',cls('CharacterConceptMusicSection__Container'),'3fm2x_74ulsqc fixed Spotify helper; current URL unaffected.',[
  ...placeholders('.musicInputField input',{spotifyAdd:'Add a Spotify song link'}),
 ]),
];

