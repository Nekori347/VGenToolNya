import type {Adapter,Slot} from './adapters';
import type {MessageDescriptor} from './resources';
import {vsonaPublicExtraAdapters,vsonaWarningCategoryIds} from './vsona-public-extra';
import {vsonaOwnerAdapters} from './vsona-owner-adapters';
import {vsonaGalleryAdapters} from './vsona-gallery-adapters';

const cls=(name:string)=>'[class*="'+name+'"]';
const modal=cls('EditCharacterModal__Container');
const profile=cls('CharacterProfileScreen__Container');
const sidebar=cls('CharacterProfileScreenSidebar__Container');
const concepts=cls('CharacterAllConceptsOverview__Container');
const basicConcept=cls('CharacterConceptBasicInfo__Container');
const gallery=cls('CharacterGallerySection__Container');
const discovery=cls('vsona__Container');
const buttons='button .text';
const slot=(selector:string,id:string,expected:string,layout:Slot['layout']='plain')=>({selector,messageId:id.includes('.')?id:'vsona.'+id,expected,layout});
const many=(selector:string,values:Record<string,string>,layout:Slot['layout']='plain')=>Object.entries(values).map(([id,expected])=>slot(selector,id,expected,layout));
const root=(id:string,roots:string,source:string,slots:Slot[]):Adapter=>({id:'vsona-'+id,roots,source,slots});
export const vsonaAdapters:Adapter[]=[
 ...vsonaPublicExtraAdapters,
 ...vsonaOwnerAdapters,
 ...vsonaGalleryAdapters,
 root('hero',discovery+' '+cls('CharacterDiscoveryHeroCard__Container'),'Signed-out /vsona carousel; native templates, not creator slides.',[
  ...many('.header',{heroLove:'For the love of characters',heroCreators:'For creators + collectors',heroCommission:'Commissioning made easy'},'heading'),
  ...many('.subheader',{heroLoveDetail:'Create profiles, curate galleries, collect fanart, and share your OCs with the world~',heroCreatorsDetail:'Keep track of artist credits, design references, commissions, and fanworks, all in one place!',heroCommissionDetail:'Tag VSONAs as references to your VGen commissions or share your design links anywhere~'},'description'),
 ]),
 root('start',cls('MyVSONAsSection__GuestContainer'),'Signed-out start/create cards.',[
  slot(':scope > p.text','create','Create new VSONA!','heading'),slot(':scope > p.text','create','Create a VSONA!','heading'),slot(buttons,'start','Get started','action'),
 ]),
 root('adopt',cls('AdoptMeSection__OuterContainer'),'Discovery adoption shelf; catalogue entries excluded.',[
  slot(cls('AdoptMeHeaderSection__Container')+' .left > p.text','adopt','Adopt me instead?','heading'),
  slot(cls('AdoptMeHeaderSection__Container')+' .right '+buttons,'adoptMore','More adopts','action'),
  slot(cls('AdoptMeSection__FooterContainer')+' > p.text','adoptNote','All character owners have the ability to transfer VSONA ownership, but only VGen artists+ can sell directly on VGen','description'),
 ]),
 root('discover',cls('CharacterDiscoveryPageMainContent__StyledTabs'),'Public Discover/Following route tabs.',many('.tabTitle',{discover:'Discover','home.Following':'Following'},'navigation')),
 root('filters',cls('CharacterFilters__Container'),'Discovery sorts and Open to action, not community tag results.',[
  ...many(cls('CharacterFilters__SortTextToggle')+' .title',{featured:'Featured','home.Random':'Random','home.Latest':'Latest'},'navigation'),
  slot('button.menuController .text','openTo','Open to','action'),
 ]),
 {"id":"character-discovery-tags","roots":"[class*=\"CharacterDiscoveryTagSelector__Container\"]","source":"10z_w8s64jp7f module755970 enum Object.values order HUMAN/HUMAN_LIKE/FURRY/MECHA/PET; Creature is PET, not guessed. Native onClick/selected/values untouched.","slots":[{"selector":".discoveryTagButton .text","ordinal":0,"messageId":"character.discovery.HUMAN","expected":"Human","layout":"action"},{"selector":".discoveryTagButton .text","ordinal":1,"messageId":"character.discovery.HUMAN_LIKE","expected":"Human-like","layout":"action"},{"selector":".discoveryTagButton .text","ordinal":2,"messageId":"character.discovery.FURRY","expected":"Furry","layout":"action"},{"selector":".discoveryTagButton .text","ordinal":3,"messageId":"character.discovery.MECHA","expected":"Mecha","layout":"action"},{"selector":".discoveryTagButton .text","ordinal":4,"messageId":"character.discovery.PET","expected":"Creature","layout":"action"},{"selector":"button .text","messageId":"vsona.searchTag","expected":"Search tag","layout":"action"}]},
 root('filter-menu','body:has('+cls('CharacterFilters__Container')+') '+cls('ChecklistPicker__MenuScreen'),'Live portal for Open to; semantic unique native group headings.',[
  ...many('.menuLabel',{adoptStatus:'Adoption status',fanworkSubmissions:'Fanwork submissions'}),
  ...many('.menuCheckboxLabel',{adoptable:'Adoptable',foreverHomed:'Forever homed',welcome:'Welcome',closed:'Closed'}),
  ...many('.menuFooter button .text',{clear:'Clear','actions.save':'Save'},'action'),
 ]),
 root('profile-nav','header.characterProfileNavbar','Character profile navigation only; username at left not translated.',[
  slot('.right .desktopOnlyButton .text','create','Create new VSONA','action'),
 ]),
 root('profile-tabs',cls('CharacterProfileScreenMainContent__Container'),'Guest and owner profile share the same native Gallery/About tabs.',[
  ...many('.characterScreenTab .tabTitle',{gallery:'Gallery',about:'About'},'navigation'),
 ]),
 root('profile-preview',profile,'Owner-only Preview: native desktop wrapper/mobile chip documented in public bundle.',[
  slot('.previewToggleContainer :is(.text,[class*="Text__StyledSpan"])','preview','Preview','action'),
 ]),
 root('sidebar',sidebar,'Profile state dropdown, buttons, and only fixed companion labels.',[
  slot('.editButton .text','editProfile','Edit profile','action'),slot(':scope > button .text','viewOwnership','View ownership records','action'),
  ...many('.characterActionsTopRow button.desktopOnlyButton .text',{'profile.follow.follow':'Follow','profile.follow.back':'Follow back','profile.follow.following':'Following','profile.follow.unfollow':'Unfollow'},'action'),
  ...Object.entries({published:'PUBLISHED',draft:'DRAFT',unlisted:'UNLISTED',private:'PRIVATE'}).map(([id,en])=>({...slot('.stateSelect select,select.stateSelect',id,en,'status'),select:true})),
  slot(cls('SpotifyEmbedPlaceholder__Container')+' .rightContent [class*="Text__StyledSpan"]','addSpotify','Add Spotify link'),
  slot('.tagsContainer.clickable .fakeTagBody [class*="Text__StyledSpan"]','addTag','Add tag'),
 ]),
 root('designs',concepts,'Public concept count; owner-only controls from 0n-1f9hiz7qg2. Design titles excluded.',[
  {selector:'.headerContentLeft > .headerText',state:'vsona-design-count',layout:'heading'},
  ...many(cls('CharacterAllConceptsOverview__EditConceptContainer')+' '+buttons,{reorder:'Reorder',addDesign:'Add design',design:'Design'},'action'),
 ]),
 root('concept',basicConcept,'Only structurally distinct placeholders; authored intro span and design names stay original.',[
  slot('div.introductionText','addIntro','Add introduction'),
  slot('.searchTagsContainer [class*="Tag__Container"]:has(svg) .tagName','addTag','Add tag'),
 ]),
 root('references',cls('CharacterConceptCard__Container')+','+cls('CharacterConceptViewerModal__Container'),'Read-only design reference headings and labels, not reference captions.',[
  ...many('.accordionSectionHeader h3.title [class*="Text__StyledSpan"]',{designReference:'Design reference',references:'References',characterDetails:'Character details'},'heading'),
 ]),
 root('gallery',gallery,'Native owner/public gallery actions and fixed filters; ordinary user media tags excluded.',[
  ...many('.tabTitle',{featured:'Featured',tagged:'Tagged'},'navigation'),
  slot(buttons,'addMedia','Add media','action'),
 ]),
 root('gallery-sort','body:has('+gallery+') '+cls('SortDropdown__FloatingContainer'),'Live gallery sort portal, platform enums only.',many(':scope > '+cls('SortDropdown__OptionText'),{'home.Latest':'Latest',oldest:'Oldest'},'menu')),
 root('gallery-design-menu','body:has('+gallery+') '+cls('RadioButtonPicker__MenuScreen'),'Live design filter portal; only empty input value is built-in All, never authored names.',[
  slot('.menuLabel','filterByDesign','Filter by Design'),slot('.radioButtonLabel:has(>input[value=""]) .title','home.filterAll','All','menu'),
  ...many('.menuFooter button .text',{clear:'Clear','actions.save':'Save'},'action'),
 ]),
 root('about',cls('CharacterAboutScreen__Container'),'Only fixed records section/empty placeholder, no author-supplied section names.',[
  slot('.character-records-section [class*="BaseCharacterAboutSection__SectionName"] [class*="Text__StyledSpan"]','ownership','Ownership records','heading'),
  slot(cls('BaseCharacterAboutSection__EmptyPlaceholderText'),'emptyAbout','Nothing here yet...'),
  ...many(cls('CharacterAboutRecordsSection__OwnershipLogContainer')+' '+buttons,{showOwnership:'Show ownership logs',hideOwnership:'Hide ownership logs'},'action'),
  ...many(cls('Curator__UserInfo')+' .userInfoTextContainer > p:not([class*="UserDisplayName"])',{ownerCreator:'Owner | Creator',owner:'Owner',creator:'Creator'}),
  slot(cls('CharacterProfileChangelogText__TextContainer')+' > div > span:first-child','createdOwned','Created & owned by'),
 ]),
 root('edit',modal,'Owner EditCharacterModal source 0dkz9hp1u47tt; no value/slug/credit name reads or writes.',[
  ...many(cls('ModalHeader')+' .headerText',{editProfile:'Edit profile','actions.done':'Done',saving:'Saving...'},'action'),
  {...slot(cls('ModalHeader')+' :is(button,[role=button])','close','Close','action'),attributes:['aria-label','title']},
  ...many('.tabs .tabTitle',{editProfileTab:'Profile',editSettingsTab:'Settings'},'navigation'),
  ...many('.innerTabContent [class*="FieldLabel__Container"] .labelLine',{characterName:'Character name',customUrl:'Custom URL',quote:'Quote',intro:'Introduction',links:'Links',music:'Music',fanworkPolicy:'Fanwork policy'},'field'),
  ...many('.innerTabContent .labelText',{characterName:'Character name',customUrl:'Custom URL',quote:'Quote',intro:'Introduction',links:'Links',music:'Music',fanworkPolicy:'Fanwork policy'},'field'),
  ...many('.innerTabContent :is(.infoNote,[class*="InfoNote__Text"])',{urlHint:"Updating the URL will mean you'll need to change it anywhere that you've already shared it. The URL will automatically update in tagged showcases / referenced commission requests."},'description'),
  ...many('.innerTabContent :is(input,textarea)',{nameHint:'Name',quoteHint:'Think about their motto, or something they would say to set the mood of who they are.',spotifyHint:'Spotify song link'},'field').map(s=>({...s,attributes:['placeholder']})),
  {selector:'.innerTabContent :is(.tipText,.labelDescription,[class*="FormField__Description"])',state:'vsona-max-chars',layout:'description'},
  ...many(':is([class*="Credit"],[class*="Recommended"]) '+buttons+','+buttons,{credit:'Credit',recommendedSizes:'Recommended sizes'},'action'),
 ]),
 root('edit-settings',cls('EditCharacterModalSettingsTab__Container'),'Owner edit Settings tab; fixed headings only.',[
  ...many('.sectionHeader',{display:'Display',owner:'Owner',creator:'Creator',curators:'Curators',advancedPerm:'Advanced permissions'},'heading'),
  slot('.deleteContainer [class*="Text__StyledSpan"]','deleteCharacter','Delete Character','action'),
 ]),
];
export function resolveVsonaMessage(role:string,element:Element,original:string,translate?:(id:string)=>string|null,locale='en'):MessageDescriptor|null{
 const text=original.trim();
 if(role==='vsona-warning-categories'){
  if(!text.startsWith('Contains ')||!translate)return null;
  const tags=text.slice(9).split(',').map(v=>v.trim().toLowerCase());
  if(!tags.length||tags.some(t=>!Object.hasOwn(vsonaWarningCategoryIds,t)))return null;
  const terms=tags.map(t=>translate(vsonaWarningCategoryIds[t]));
  if(terms.some(t=>!t))return null;
  return {messageId:'vsona.warning.contains',expected:text,values:{categories:new Intl.ListFormat(locale,{type:'conjunction',style:'narrow'}).format(terms as string[])}};
 }
 if(role==='vsona-all-designs'){
  if(text!=='All Designs'||[...document.querySelectorAll(basicConcept+' .displayNameText')].some(e=>e.textContent?.trim()===text))return null;
  return {messageId:'vsona.allDesigns',expected:'All Designs'};
 }
 const rule=role==='vsona-design-count'?[/^(\d+) Designs?$/,'vsona.designCount'] as const:
  role==='vsona-max-chars'?[/^Max (\d+) characters$/,'vsona.maxChars'] as const:null;
 if(!rule)return null;
 const count=rule[0].exec(text)?.[1];
 return count===undefined?null:{messageId:rule[1],expected:text,values:{count:Number(count)}};
}
export const vsonaLayoutIds=new Set(vsonaAdapters.flatMap(a=>a.slots.map(slot=>slot.componentId||a.id+'.'+slot.layout)));
export const vsonaMessageIds=new Set([...vsonaAdapters.flatMap(a=>a.slots.flatMap(slot=>slot.messageId?[slot.messageId]:[])),'vsona.designCount','vsona.maxChars','vsona.allDesigns','vsona.warning.contains','showcase.description.label','feedback.showcasePlaceholder',...Object.values(vsonaWarningCategoryIds)]);
