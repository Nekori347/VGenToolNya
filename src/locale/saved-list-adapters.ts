import type {Adapter,Slot} from './adapters';

const named=(name:string,hash:string)=>`:is([class*="${name}"],.${hash})`;
const modal=named('ModalBase__StyledReactModal','vg__sc-cf8b5bd2-0')+',.ReactModal__Content';
const modalHolding=(body:string)=>`:is(${modal}):has(${body})`;
const header=named('ModalHeader__Header','vg__sc-cc0b1ec-0');
const title=header+' .center > p.bold',right=header+' .right button .text';
const addBody=named('AddToServiceListModal__ContentContainer','vg__sc-3513cad4-3');
const addActions=named('AddToServiceListModal__ActionContainer','vg__sc-3513cad4-4');
const addStatus=named('AddToServiceListModalItem__VisibilityContainer','vg__sc-48087fae-4');
const addPlaceholder=named('AddToServiceListModal__PlaceholderContainer','vg__sc-3513cad4-2');
const editBody=named('SaveServiceListModal__ModalContentContainer','vg__sc-862c063d-1');
const fields=named('SaveServiceListModal__FormFieldsContainer','vg__sc-862c063d-4');
const thumbnailHelp=named('SaveServiceListModal__ImageInfoContainer','vg__sc-862c063d-2');
const fieldLabels=named('FieldLabel__Container','vg__sc-f50eea68-0')+' :is(.labelLine,.labelText)';
const privacy=':is(.title,.label span,button > .text,label > span,[class*="Text__StyledSpan"])';
const bodyCopy=':is(p,h1,h2,h3,span,.description,.title,[class*="Text__StyledSpan"])';
const btn='button .text,button';
const slot=(selector:string,messageId:string,expected:string,layout:Slot['layout']='plain'):Slot=>({selector,messageId,expected,layout});
const saved=(selector:string,key:string,expected:string,layout?:Slot['layout'])=>slot(selector,'savedList.'+key,expected,layout);
const visibility=(selector:string):Slot[]=>[
 slot(selector,'profile.collections.public','Public'),
 slot(selector,'profile.followList.privateCompact','Private')
];
export const savedListAdapters:Adapter[]=[
 {id:'add-to-saved-list',roots:modalHolding(addBody),source:'VGen 8946390 lazy 2zjcm7c418_oe: shared add-service/product portal, CSS production component IDs. Rows only translate fixed visibility below the authored name.',slots:[
  saved(title,'add.title','Save to list','heading'),slot(right,'actions.create','New','action'),
  slot(addActions+' button .text','actions.done','Done','action'),
  ...visibility(addStatus+' > p'),
  saved(addPlaceholder+' '+bodyCopy,'noneYet','No saved list... yet!','heading'),
  saved(addPlaceholder+' '+bodyCopy,'bookmarkHelp','Save your favorite services to keep track of them for later','description'),
  saved(addBody+' '+bodyCopy,'loadOwnError',"We couldn't load your saved lists. Please try again later.",'description'),
  saved(addPlaceholder+' '+bodyCopy,'error','Something went wrong','heading'),
 ]},
 {id:'edit-saved-list',roots:modalHolding(editBody),source:'VGen 8946390 2w_0cd6900kss/2zjcm7c418_oe shared list settings. Never read or rewrite the list value or cover.',slots:[
  saved(title,'create.title','Create new list','heading'),saved(title,'edit.title','Edit list','heading'),
  slot(right,'category.create','Create','action'),slot(right,'actions.save','Save','action'),
  saved(thumbnailHelp+' > p','cover','Cover comes from the first item in this list','description'),
  saved(fields+' '+fieldLabels,'name','List name','field'),saved(fields+' '+fieldLabels,'visibility','List visibility','field'),
  {...saved(fields+' input','wishlist','Wishlist'),attributes:['placeholder']},
  ...visibility(fields+' :is([class*="RadioButton__Container"],[class*="RadioButtonGroup__"]) '+privacy),
  ...visibility(fields+' label '+privacy),
  saved(named('SaveServiceListModal__DeleteListButton','vg__sc-862c063d-7')+' .text','delete','Delete list','action'),
 ]},
 {id:'saved-list-delete-confirm',roots:named('ConfirmModalContent__Container','vg__sc-249d7c51-0'),signature:{selector:'h2',expected:'Delete saved list?'},source:'8946390 SaveServiceListModal -> shared ConfirmModalContent. Only this confirmation heading enables associated body/action captions.',slots:[
  saved('h2','deleteConfirm','Delete saved list?','heading'),
  saved('p,.description,.subHeading','deleteHelp','This will permanently delete your saved list of services and cannot be undone.','description'),
  saved(btn,'delete','Delete list','action'),slot(btn,'actions.cancel','Cancel','action'),
 ]},
 {id:'profile-saved-privacy',roots:named('ProfileSavedPrivacyToggle__StyledProfilePrivacyToggle','vg__sc-15d9ed6e-0'),source:'27ky3n2mc-uv5 ProfileSavedPrivacyToggle uses PUBLIC and PRIVATE enums, unchanged.',slots:[
  slot('p,span','profile.collections.visibility','Tab visibility','field'),...visibility(privacy),
 ]},
 {id:'profile-saved-list-grid',roots:named('ServiceListsScreen__Container','vg__sc-5009893d-0'),source:'27ky3n2mc-uv5 /{username}/saved empty/error states; service list card titles remain authored.',slots:[
  saved(named('ServiceListsScreen__NoContentContainer','vg__sc-5009893d-3')+' '+bodyCopy,'noLists','No saved lists yet'),
  saved(named('ServiceListsScreen__ErrorContainer','vg__sc-5009893d-4')+' '+bodyCopy,'loadError',"We couldn't load saved lists for this user. Please try again later.",'description'),
  saved(named('ServiceListsScreen__ErrorContainer','vg__sc-5009893d-4')+' '+bodyCopy,'error','Something went wrong.','heading'),
 ]},
 {id:'saved-list-account-preview',roots:named('SavedListsSection__StyledSectionContainer','vg__sc-43a48099-0'),source:'8946390 24_y3oqr-3dfi current-user panel preview, known empty variant and native create controls.',slots:[
  slot(':scope > a :is(h2,h3,h4,p,span)','profile.collections.saved','Saved','heading'),
  saved(':is(p,.description,[class*="Text__StyledSpan"])','overviewHelp','Save fav services and products in one place','description'),
  saved(btn+',button :is(p,span)','create','Create list','action'),saved(btn,'create','Create New List','action'),
 ]},
 {id:'service-list-detail-header',roots:named('ServiceListHeader__ServiceListHeaderContainer','vg__sc-336e859-0'),source:'8946390 1sk3ox5rofu70 /saved/{serviceListID}. State comes from native fixed visibility/date slot, not list names.',slots:[
  saved(btn,'edit.title','Edit list','action'),
  {selector:named('ServiceListHeader__ServiceMetadata','vg__sc-336e859-8')+' > span',state:'saved-list-metadata',layout:'status'},
 ]},
 {id:'service-list-detail-not-found',roots:named('NoServiceListFound__NoServiceListFoundContainer','vg__sc-ef6c25d2-0'),source:'8946390 1sk3ox5rofu70 shared 404 for deleted/private collection.',slots:[
  slot(bodyCopy,'errorPage.failed','Uh oh... something went wrong','heading'),
  saved(bodyCopy,'notFound',"The saved list you're trying to view has either been deleted or is private.",'description'),
  saved(btn,'back','Back to homepage','action')
 ]},
 {id:'service-list-detail-preview',roots:named('ServiceListPreviewGallery__Container','vg__sc-13493163-0'),source:'8946390 1sk3ox5rofu70 service and product preview row headings/empty states, not card titles.',slots:[
  slot('.rowHeader '+bodyCopy,'navigation.creator.services','Services','heading'),
  slot('.rowHeader '+bodyCopy,'navigation.creator.products','Products','heading'),
  slot(btn,'clientReviews.all','See all','action'),
  saved('.emptyRow :is(p,span)','noSavedPrefix','No saved'),
  saved('.emptyRow :is(p,span)','noSavedSuffix','yet'),
  slot('.emptyRow :is(p,span)','navigation.creator.services','services'),
  slot('.emptyRow :is(p,span)','navigation.creator.products','products'),
  saved('.findItemsLink button .text','findServices','Find Services','action'),
  saved('.findItemsLink button .text','findProducts','Find Products','action'),
 ]},
 {id:'service-list-detail-gallery',roots:named('ServiceListServiceGallery__Container','vg__sc-dcd0a8ce-0')+','+named('ServiceListProductGallery__Container','vg__sc-195edb2-0'),source:'8946390 1sk3ox5rofu70 native gallery filters and empty states.',slots:[
  saved(btn,'availability','Availability','action'),
  saved(privacy,'inStock','In Stock','action'),
  saved(named('ServiceListProductGallery__EmptyProductListContainer','vg__sc-195edb2-3')+' '+bodyCopy,'noProducts','No available products'),
  saved(named('ServiceListProductGallery__EmptyProductListContainer','vg__sc-195edb2-3')+' '+bodyCopy,'noProductMatches','No matches. Adjust your filters to see more products.'),
  saved(named('ServiceListServiceGallery__EmptyServiceListContainer','vg__sc-dcd0a8ce-3')+' '+bodyCopy,'noServices','No available services'),
  saved(named('ServiceListServiceGallery__EmptyServiceListContainer','vg__sc-dcd0a8ce-3')+' '+bodyCopy,'noServiceMatches','No matches. Adjust your filters to see more services.'),
 ]},
];