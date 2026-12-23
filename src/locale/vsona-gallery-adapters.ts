import type {Adapter,Slot} from './adapters';

const cls=(name:string)=>'[class*="'+name+'"]';
const featured=cls('GalleryPiecesScreen__Container'),tagged=cls('CharacterShowcasesScreen__Container');
const owner=cls('GalleryPieceModal__Container'),viewer=cls('GalleryPieceViewerModal__Container');
const media=cls('GalleryPieceMediaSelector__Container');
const filters=cls('TextToggle__Container');
const options=filters+' > .inputContainer > label.option .title';
const copy=(selector:string,messageId:string,expected:string,layout:Slot['layout']='plain'):Slot=>({selector,messageId,expected,layout});
const attr=(selector:string,messageId:string,expected:string):Slot=>({...copy(selector,messageId,expected),attributes:['placeholder']});
const choices=(selector:string,items:Record<string,string>,layout:Slot['layout']='navigation')=>Object.entries(items).map(([id,value])=>copy(selector,id,value,layout));
const component=(name:string,roots:string,source:string,slots:Slot[]):Adapter=>({id:'vsona-gallery-'+name,roots,source,slots});
const tagsMenu=cls('RadioButtonPicker__MenuScreen')+':has(.radioButtonLabel input[value="IN_GALLERY"])';
const modalTitleField='.inputColumn > .sectionLabel:first-child + .inputField input.formField';
const descriptionsPlaceholder="Add a backstory, caption, details, or whatever else you'd like to include. Write a little... or a lot... (or leave this completely blank)... up to you!";

export const vsonaGalleryAdapters:Adapter[]=[
 component('tagged',tagged,'Current CharacterShowcasesScreen: fixed status options inside the native filters. User showcase tags and controls untouched.',[
  ...choices('.filtersBar '+options,{'home.filterAll':'All','home.filterCommissions':'Commissions','home.filterEveryone':'Everyone','home.filterVerified':'Verified'}),
  copy('.filtersBar :is(button.menuController,button.modalController) .text','vsona.gallery','Gallery','action'),
 ]),
 component('tagged-menu',tagsMenu,'RadioButtonPicker gallery status portal identified by its actual IN_GALLERY option, distinct from design or generic menus.',[
  copy('.menuLabel','vsona.galleryEditor.taggedStatus','Gallery status of tagged showcase'),
  ...choices('.radioButtonLabel .title',{'home.filterAll':'All','vsona.galleryEditor.inGallery':'In gallery','vsona.galleryEditor.notInGallery':'Not in gallery'},'menu'),
  copy('.menuFooter button .text','vsona.clear','Clear','action'),
  copy('.menuFooter button .text','actions.save','Save','action'),
 ]),
 component('featured-native',featured,'Native Featured text toggles are mounted and updated within the gallery pieces screen, independently from outer Gallery shell.',[
  ...choices('.filtersBar '+options,{'home.filterAll':'All','vsona.official':'Official','vsona.fanwork':'Fanwork'}),
  {selector:'.filtersBar :is(button.menuController,button.modalController) .text',state:'vsona-all-designs',layout:'action'},
 ]),
 component('sort-inline',':is('+featured+','+tagged+') '+cls('SortDropdown__SortDropdownContainer'),'Same native SortDropdown in both gallery views, including rehydrated controls.',[
  copy(':scope > label','vsona.sort','Sort by:'),
  ...choices(cls('SortDropdown__SortDowndownValueText'),{'home.Latest':'Latest','vsona.oldest':'Oldest'},'plain'),
 ]),
 component('viewer',viewer,'GalleryPieceViewerModal: platform badges, action labels and Published prefix only. Gallery title, description, authored tags and credits unchanged.',[
  ...choices('.detailsColumn > .badge .text',{'vsona.official':'Official','vsona.fanwork':'Fanwork'},'compactBadge'),
  copy('.detailsColumn .userCard .actionButton button .text','vsona.galleryEditor.viewPortfolio','View in portfolio','action'),
  copy('.detailsColumn .publishedDate','vsona.galleryEditor.publishedPrefix','Published'),
  copy(cls('ExpandedViewerModalMenu__DropdownItemButton'),'reviews.report.title','Report an issue','menu'),
 ]),
 component('editor',owner,'GalleryPieceModal owner DOM. Fixed headings/controls and input placeholders only; displayed authored title, notes, credit, design, file names not translated.',[
  copy('.sideColumn h2.heading + '+cls('Text__StyledSpan'),'showcase.publication.unpublished','Unpublished draft'),
  copy('.sideColumn '+cls('ExpandableSection__HorizontalFlexBox')+':has(> .expandableIcon) > div > '+cls('Text__StyledSpan'),'vsona.galleryEditor.internalNote','Internal note'),
  attr('.sideColumn .notes textarea.formField','vsona.galleryEditor.note','Note to self about this gallery piece...'),
  ...choices('.galleryPieceControls button .text',{'showcase.publication.publish':'Publish','vsona.galleryEditor.saveDraft':'Save draft'},'action'),
  ...choices('.sideColumn '+options,{'vsona.official':'Official','vsona.fanwork':'Fanwork'}),
  ...choices('.sideColumn .statusSelect select',{'showcase.publication.publish':'Publish','showcase.publication.draft':'Draft','vsona.galleryEditor.publishedState':'Published'},'action').map(slot=>({...slot,select:true})),
  ...choices('.sideColumn .commissionMarker .title',{'content.sensitive.title':'Mark as Sensitive Content'}),
  copy('.sideColumn .commissionMarker .description','content.sensitive.help','Not suitable for all audiences','description'),
  ...choices('.inputColumn > .sectionLabel',{'showcase.title.label':'Title','vsona.galleryEditor.relatedDesign':'Related design','showcase.media.label':'Media','vsona.galleryEditor.details':'Details'}),
  attr('.inputColumn > .inputField input.formField','vsona.galleryEditor.newPiece','New gallery piece'),
  copy('.inputColumn > .inputField :is(.labelText,.labelContainer,.labelLine,.labelLine > span)','showcase.description.label','Description','plain'),
  copy('.inputColumn > '+cls('GalleryPieceModal__StyledTagSearch')+' :is(.labelContainer,.labelLine,.labelLine > span)','commission.filter.tags','Tags','plain'),
  copy('.inputColumn > '+cls('GalleryPieceModal__StyledTagSearch')+' .tipText','vsona.galleryEditor.maxTags','Max 20'),
  {...copy('.inputColumn > .inputField [data-placeholder]','feedback.showcasePlaceholder',descriptionsPlaceholder),attributes:['data-placeholder']},
  {...copy('.inputColumn > .inputField .editable[aria-placeholder] [data-slate-placeholder="true"][contenteditable="false"]','feedback.showcasePlaceholder',descriptionsPlaceholder,'description'),nativePlaceholder:true},
  copy('.mainModalContent:has('+modalTitleField+':placeholder-shown) > .sideColumn h2.heading','vsona.galleryEditor.newPiece','New gallery piece','heading'),
 ]),
 component('editor-media',owner+' '+media,'Native gallery upload/showcase subpanel. No changes to upload selection, permission checkbox or submission.',[
  ...choices('.mediaToggle '+options,{'vsona.galleryEditor.showcase':'VGen showcase','vsona.galleryEditor.upload':'Upload'}),
  ...choices(':is(.labelLine,.labelLine > span,.labelContainer > span)',{'vsona.galleryEditor.addShowcase':'Add a showcase via VGen link','vsona.galleryEditor.showcase':'VGen showcase','vsona.credit':'Credit'},'plain'),
  copy('.headlineContainer > '+cls('Text__StyledSpan'),'vsona.galleryEditor.linkHelp','URL must contain “vgen.co/username/portfolio/showcase/”','description'),
  copy('.emptyUploadCTA > '+cls('Text__StyledSpan'),'editor.media.drop','Drag and drop'),
  copy('.emptyUploadCTA > '+cls('Text__StyledSpan'),'editor.media.orButton','or click a button'),
  copy('button.addButton .text','editor.media.add','Add','action'),
  copy('.creditInputField .labelDescription','vsona.galleryEditor.creditHelp','Give credit to the people who contributed to this piece.','description'),
  copy('.creditInputField button .text','vsona.galleryEditor.addCredit','Add credit','action'),
  copy('.creditInputField .vgenArtistNote > '+cls('Text__StyledSpan'),'vsona.galleryEditor.checkShowcase','Check if this artist uploaded this piece as a showcase on VGen. If so, please submit it to your gallery as a VGen showcase.','description'),
  copy('.uploadCheckbox > .label '+cls('Text__StyledSpan')+',.uploadCheckbox > '+cls('Text__StyledSpan'),'vsona.galleryEditor.permission','I confirm that this piece is not an existing VGen showcase and I have permission from the artist to use it','description'),
  copy('.uploadCheckbox > .label '+cls('Text__StyledSpan')+',.uploadCheckbox > '+cls('Text__StyledSpan'),'vsona.galleryEditor.privateDownload','Allow media to be downloadable privately by curators','description'),
 ]),
];

const locale='html:is([data-nya-language="zh"],[data-nya-language="bilingual"])';
const track=[featured+' .filtersBar '+filters,tagged+' .filtersBar '+filters,cls('CharacterFilters__SortTextToggle'),owner+' .sideColumn '+filters,owner+' .mediaToggle '+filters].map(x=>locale+' '+x).join(',');
const group=':is('+track+')';
// Keep mode labels intact. Native gallery filter rows can scroll at really
// narrow widths instead of breaking a Chinese word into several visual rows.
export const vsonaGalleryCSS=`
${group}{min-inline-size:max-content!important;flex-shrink:0!important}
${group} > .inputContainer{flex-wrap:nowrap!important;min-inline-size:max-content!important}
${group} > .inputContainer > label.option{min-inline-size:max-content!important;flex-shrink:0!important;white-space:nowrap!important}
${group} > .inputContainer > label.option .title{white-space:nowrap!important;min-inline-size:max-content!important;flex-direction:row!important;align-items:baseline!important;gap:.3em!important}
${group} > .inputContainer > label.option .title > [data-nya-i18n]{white-space:nowrap!important;flex:0 0 auto!important;display:inline!important}
`;
