import {challengeAdapters} from './challenge-adapters';
import {savedListAdapters} from './saved-list-adapters';
import type {LayoutPolicy} from './layout';
import {accountRestrictionAdapters} from './account-restriction-adapters';
import {editorDialogAdapters} from './editor-dialogs';
import {commissionEditorAdapters} from './commission-editor-adapters';
import {vsonaAdapters} from './vsona-adapters';
import {creatorServiceAdapters} from './creator-service-adapters';
import {publicCatalogueAdapters} from './public-catalogue-adapters';
export type Slot={selector:string;componentId?:string;messageId?:string;state?:string;expected?:string;layout:LayoutPolicy;attributes?:string[];bilingualAttribute?:'append';ordinal?:number;select?:boolean;nativePlaceholder?:boolean};
export type Adapter={id:string;roots:string;source:string;slots:Slot[];exclude?:string;editor?:boolean;signature?:{selector:string;expected:string}};
/** Semantic identity comes from the component and declared slot. English is an optional drift assertion. */
export const emojiPickerAdapter:Adapter={"id":"emoji-picker","roots":"#root[data-emoji-set]","source":"Emoji Mart native picker shadow shell.","slots":[{"selector":".search input","messageId":"emoji.search","expected":"Search","layout":"plain","attributes":["placeholder"]},{"selector":".preview-placeholder","messageId":"emoji.pick","expected":"Pick an emoji…","layout":"plain"},{"selector":".preview-title","messageId":"emoji.noResultsTitle","expected":"Oh no!","layout":"plain"},{"selector":".preview-subtitle","messageId":"emoji.noResults","expected":"That emoji couldn’t be found","layout":"plain"},{"selector":".category > .sticky","messageId":"emoji.frequent","expected":"Frequently used","layout":"plain"},{"selector":"button[role=\"tab\"]","messageId":"emoji.frequent","expected":"Frequently used","layout":"plain","attributes":["aria-label"]},{"selector":".category > .sticky","messageId":"emoji.people","expected":"Smileys & People","layout":"plain"},{"selector":"button[role=\"tab\"]","messageId":"emoji.people","expected":"Smileys & People","layout":"plain","attributes":["aria-label"]},{"selector":".category > .sticky","messageId":"emoji.nature","expected":"Animals & Nature","layout":"plain"},{"selector":"button[role=\"tab\"]","messageId":"emoji.nature","expected":"Animals & Nature","layout":"plain","attributes":["aria-label"]},{"selector":".category > .sticky","messageId":"emoji.foods","expected":"Food & Drink","layout":"plain"},{"selector":"button[role=\"tab\"]","messageId":"emoji.foods","expected":"Food & Drink","layout":"plain","attributes":["aria-label"]},{"selector":".category > .sticky","messageId":"emoji.activity","expected":"Activity","layout":"plain"},{"selector":"button[role=\"tab\"]","messageId":"emoji.activity","expected":"Activity","layout":"plain","attributes":["aria-label"]},{"selector":".category > .sticky","messageId":"emoji.places","expected":"Travel & Places","layout":"plain"},{"selector":"button[role=\"tab\"]","messageId":"emoji.places","expected":"Travel & Places","layout":"plain","attributes":["aria-label"]},{"selector":".category > .sticky","messageId":"emoji.objects","expected":"Objects","layout":"plain"},{"selector":"button[role=\"tab\"]","messageId":"emoji.objects","expected":"Objects","layout":"plain","attributes":["aria-label"]},{"selector":".category > .sticky","messageId":"emoji.symbols","expected":"Symbols","layout":"plain"},{"selector":"button[role=\"tab\"]","messageId":"emoji.symbols","expected":"Symbols","layout":"plain","attributes":["aria-label"]},{"selector":".category > .sticky","messageId":"emoji.flags","expected":"Flags","layout":"plain"},{"selector":"button[role=\"tab\"]","messageId":"emoji.flags","expected":"Flags","layout":"plain","attributes":["aria-label"]},{"selector":".category > .sticky","messageId":"emoji.results","expected":"Search Results","layout":"plain"},{"selector":"button[role=\"tab\"]","messageId":"emoji.results","expected":"Search Results","layout":"plain","attributes":["aria-label"]}]};
export const adapters:Adapter[]=[
  ...savedListAdapters,
  ...accountRestrictionAdapters,
  ...commissionEditorAdapters,
  ...editorDialogAdapters,
  ...vsonaAdapters,
  ...creatorServiceAdapters,
  ...publicCatalogueAdapters,
  ...challengeAdapters,
  {
    id:'showcase-boost-details',
    roots:':is([class*="ShowcaseModal__Container"],.vg__sc-ab8eb32f-0) .serviceSideColumn > :is([class*="BoostDetails__Container"],.vg__sc-1df09ec1-0)',
    source:'Verified showcase BoostDetails (1uitfax367x64) and native HowBoostingWorksAccordion; fixed UI only.',
    slots:[
      {selector:'[class*="BoostDetails__ToggleContainer"] > div:first-child > :is(p,span),.vg__sc-1df09ec1-1 > div:first-child > :is(p,span)',messageId:'showcase.boost.frame',expected:'Enable frame decorations',layout:'field'},
      {selector:'[class*="BoostDetails__ToggleContainer"] > div:first-child > :is(p,span),.vg__sc-1df09ec1-1 > div:first-child > :is(p,span)',messageId:'showcase.boost.gifted',expected:'Gifted by your client',layout:'description'},
      {selector:'.howBoostingWorksAccordionHeader :is(p,span)',messageId:'feedback26.boost.2',expected:'How boosting works',layout:'action'},
      {selector:'[class*="HowBoostingWorksAccordion__AccordionContentText"],.vg__sc-af7f2300-1',messageId:'feedback26.boost.3',expected:'When a client boosts a commission, you get extra spending money and your Verified Portfolio Showcase gets visually boosted!',layout:'description'},
      {selector:'[class*="HowBoostingWorksAccordion__AccordionContentText"],.vg__sc-af7f2300-1',messageId:'feedback26.boost.4',expected:'This means your showcase will be extra eye-catching with an animated Verified badge and a special Boost frame, chosen by your client.',layout:'description'},
      {selector:'[class*="HowBoostingWorksAccordion__AccordionContentText"],.vg__sc-af7f2300-1',messageId:'feedback26.boost.5',expected:'These boosts will accompany your showcase everywhere on VGen to show others how much your client loved your work.',layout:'description'},
    ],
  },
  {"id":"showcase-editor-publication-controls","roots":"[class*=\"ShowcaseModal__Container\"] .showcaseControls,.vg__sc-ab8eb32f-0 .showcaseControls","source":"Native ShowcaseModal 1uitfax367x64: primary action branches on isDraft.","slots":[{"selector":"button .text","messageId":"product.editor.saveDraft","expected":"Save draft","layout":"action"},{"selector":"button .text","messageId":"showcase.publication.publish","expected":"Publish","layout":"action"}]},
  {"id":"showcase-editor-verified-controls","roots":"[class*=\"ShowcaseModal__Container\"],.vg__sc-ab8eb32f-0","source":"Native ShowcaseModal 1uitfax367x64 verified-only components; showcase titles/descriptions remain authored.","slots":[{"selector":".verifiedExplainerBar .commissionMarker .descriptors > .title,.verifiedExplainerBar .commissionMarker .descriptors > .title > span","messageId":"showcase.verified.banner","expected":"This is a verified portfolio showcase","layout":"plain"},{"selector":".verifiedExplainerBar button .text","messageId":"showcase.verified.explainer","expected":"What does this mean?","layout":"action"},{"selector":".verifiedWarnings button.submitButton .text","messageId":"showcase.verified.updateMedia","expected":"Update verified media","layout":"action"},{"selector":".serviceSideColumn .verifiedBadgeContainer .text","messageId":"portfolio.showcaseCard.commissionBadge","expected":"Commission","layout":"compactBadge"}]},
  {"id":"commission-add-final-delivery-files","roots":"[class*=\"AddMoreFilesModal__Container\"],.vg__sc-4a449a54-0","source":"Native AddMoreFilesModal 0qjt5ffe_pjzd and ReferenceUploader 421909: fixed captions, shared file/link message IDs.","slots":[{"selector":".mainModalContent > h2","messageId":"commission.delivery.addFiles.title","expected":"Add new Final Delivery","layout":"modal-title"},{"selector":".mainModalContent > .subHeading","messageId":"commission.delivery.addFiles.help","expected":"Upload any files or links that you'd like to submit as part of this commission’s Final Delivery. Once submitted, your client will be notified via email. Note that submissions cannot be undone.","layout":"description"},{"selector":".lowerControls button.confirmButton .text","messageId":"feedback.submit","expected":"Submit","layout":"action"},{"selector":".lowerControls .cancelLink > p","messageId":"actions.cancel","expected":"Cancel","layout":"action"},{"selector":":is([class*=\"ReferenceUploader__Container\"],.vg__sc-c85d3850-0) button.uploadButton .text","messageId":"editor.media.upload","expected":"Upload file","layout":"action"},{"selector":":is([class*=\"ReferenceUploader__Container\"],.vg__sc-c85d3850-0) button.addButton .text","messageId":"editor.media.link","expected":"Add link","layout":"action"}]},
  {"id":"home-hero","roots":"[class*=\"pages__Container-vg__sc-a41c5ca2-2\"] [class*=\"HeroContent__HeroContainer\"]","source":"VGen public homepage: observed native component and slot, limited to the route shell.","slots":[{"selector":".headingControls > h1","messageId":"home.hero","expected":"For the love of human creativity","layout":"heading"},{"selector":"input.searchBar","messageId":"home.search","expected":"Search for a service, tag, or artist","layout":"plain","attributes":["placeholder"]},{"selector":".heroCard .heroCardTitle","messageId":"home.creators","expected":"Made for creators","layout":"heading"},{"selector":".heroCard .heroCardSubtitle","messageId":"home.creatorsIntro","expected":"Everything you need for vtubing / streaming, music, game, and content adventures - fans welcome too!","layout":"description"},{"selector":".heroCard .heroCardTitle","messageId":"home.ai","expected":"No Generative AI","layout":"heading"},{"selector":".heroCard .heroCardSubtitle","messageId":"home.aiIntro","expected":"Until generative AI is made with Consent, Credit, and Compensation, it is not welcome here.","layout":"description"},{"selector":".heroCard .heroCardTitle","messageId":"home.privacy","expected":"Verified but private","layout":"heading"},{"selector":".heroCard .heroCardSubtitle","messageId":"home.privacyIntro","expected":"Verified artists, commissions, and reviews, but IRL info stays strictly between you and VGen!","layout":"description"}]},
  {"id":"home-catalogue-preview","roots":"[class*=\"pages__Container-vg__sc-a41c5ca2-2\"] [class*=\"MobileTabs__Wrapper\"]","source":"VGen public homepage: observed native component and slot, limited to the route shell.","slots":[{"selector":"[class*=\"pages__ServicesPreviewHeader\"] > p,.servicePreviewRowHeader","messageId":"home.services","expected":"380,000+ commission services","layout":"heading"},{"selector":"[class*=\"pages__ServicesPreviewHeader\"] > p,.productPreviewRowHeader","messageId":"home.shop","expected":"Shop digital products","layout":"heading"},{"selector":"a.browseLink[href=\"/commission\"] .text","messageId":"home.categories","expected":"All categories","layout":"action"},{"selector":"a.browseLink[href=\"/shop\"] .text","messageId":"home.browse","expected":"Browse products","layout":"action"},{"selector":"[class*=\"MobileTabs__Container\"] .tabText","messageId":"home.mobileCommission","expected":"Commission","layout":"action"},{"selector":"[class*=\"MobileTabs__Container\"] .tabText","messageId":"home.mobileShop","expected":"Shop","layout":"action"}]},
  {"id":"home-artist-banner","roots":"[class*=\"pages__Container-vg__sc-a41c5ca2-2\"] [class*=\"LegacyArtistDirectoryCTABanner__BannerContainer\"]","source":"VGen public homepage: observed native component and slot, limited to the route shell.","slots":[{"selector":":is(.mobileText,.desktopText) > span","messageId":"home.thanks","expected":"Thank you for supporting human artists+","layout":"action"},{"selector":":is(.mobileButton,.desktopButton) .text","messageId":"home.artists","expected":"All artists+","layout":"action"}]},
  {"id":"home-feed-filters","roots":"[class*=\"pages__Container-vg__sc-a41c5ca2-2\"] .filtersPrefixes","source":"VGen public homepage: observed native component and slot, limited to the route shell.","slots":[{"selector":".menuController .text","messageId":"home.availability","expected":"Availability","layout":"action"},{"selector":"label[class*=\"TextToggle\"] .title","messageId":"home.filterAll","expected":"All","layout":"navigation"},{"selector":"label[class*=\"TextToggle\"] .title","messageId":"home.filterCommissions","expected":"Commissions","layout":"navigation"},{"selector":"label[class*=\"TextToggle\"] .title","messageId":"home.filterVerified","expected":"Verified","layout":"navigation"},{"selector":"label[class*=\"TextToggle\"] .title","messageId":"home.filterEveryone","expected":"Everyone","layout":"navigation"},{"selector":"label[class*=\"TextToggle\"] .title","messageId":"home.Random","expected":"Random","layout":"navigation"},{"selector":"label[class*=\"TextToggle\"] .title","messageId":"home.Latest","expected":"Latest","layout":"navigation"}]},
  {"id":"home-availability-menu","roots":"[class*=\"ChecklistPicker__MenuScreen\"]","source":"Native homepage Availability portal, anchored by its unique Status of related service group heading.","slots":[{"selector":".menuLabel","layout":"plain","state":"home-availability-menu"},{"selector":".menuCheckboxLabel","layout":"plain","state":"home-availability-menu"},{"selector":".menuCheckboxLabel","layout":"plain","state":"home-availability-menu"},{"selector":".menuCheckboxLabel","layout":"plain","state":"home-availability-menu"}]},
  {"id":"public-discovery-signup","source":"Native anonymous discovery navbar registration button","roots":"header[class*=\"DiscoveryNavbar__Header\"],header[class*=\"ProfileNavbar__Header\"],[class*=\"DiscoveryNavbarActions__Container\"]","slots":[{"selector":"button > .centerContent > .text","messageId":"home.nav.signup","expected":"Sign up","layout":"plain"}]},
  {id:'discovery-navbar-actions',roots:'[class*="DiscoveryNavbar__Header"],.vg__sc-ddda2b81-3',source:'Shared public DiscoveryNavbar on home and challenge; the fixed action belongs to DiscoveryNavbarActions, not the page shell.',slots:[
    {selector:':is([class*="DiscoveryNavbarActions__Container"],.vg__sc-178e6736-0) a.forArtistsButton .text',messageId:'home.nav.artist',expected:"I'm an artist+",layout:'plain'},
    {selector:':is([class*="DiscoveryNavbarActions__Container"],.vg__sc-178e6736-0) :is(button.hideOnMobile,.hideOnMobile button) .text',messageId:'home.nav.signup',expected:'Sign up',layout:'plain'},
    {selector:'input.searchBar[placeholder]',messageId:'home.nav.search',expected:'Search',layout:'plain',attributes:['placeholder']},
  ]},
  {"id":"home-card-metadata","source":"VGen shared product card owns sales/discount labels; titles, prices and artist contents untouched","roots":"[class*=\"ProductListing__Container\"]","slots":[{"selector":".salesCountAndReviews > .salesCount","state":"home-product-sold","layout":"compactBadge"},{"selector":".productPriceContainer > p","state":"home-product-discount","layout":"compactBadge"}]},
  {"id":"home-feed-navigation","roots":"[class*=\"pages__Container-vg__sc-a41c5ca2-2\"] [class*=\"Tabs__TabListContainer\"],[class*=\"pages__Container-vg__sc-a41c5ca2-2\"] .fakeMobileTabs,[class*=\"pages__Container-vg__sc-a41c5ca2-2\"] [class*=\"DiscoveryScreen__Container\"] .content:has(> .filtersPrefixes)","source":"VGen public homepage: observed native component and slot, limited to the route shell.","slots":[{"selector":".tabTitle,[class*=\"MainContent__ForYouTabTitle\"] > span,.text","messageId":"home.ForYou","expected":"For you","layout":"navigation"},{"selector":".tabTitle,[class*=\"MainContent__ForYouTabTitle\"] > span,.text","messageId":"home.Following","expected":"Following","layout":"navigation"},{"selector":".tabTitle,[class*=\"MainContent__ForYouTabTitle\"] > span,.text","messageId":"home.Trending","expected":"Trending","layout":"navigation"},{"selector":".tabTitle,[class*=\"MainContent__ForYouTabTitle\"] > span,.text","messageId":"home.Random","expected":"Random","layout":"navigation"},{"selector":".tabTitle,[class*=\"MainContent__ForYouTabTitle\"] > span,.text","messageId":"home.Latest","expected":"Latest","layout":"navigation"}]},
  {id:'public-service-status-badge',roots:'[class*="ServiceGridCard__ServiceStatusBadgeContainer"] > [class*="Badge__Container"] > .text,[class*="Showcase__Container"] .topLeftBadges .statusBadge[class*="Badge__Container"] > .text,[class*="FilterScrollTabsSection__Container"] .sectionTitle > .statusBadge[class*="Badge__Container"] > .text',source:'Native public services, discovery/portfolio artwork and commission category share the availability enum; only the badge text slot belongs to the platform.',slots:[
    {selector:':scope',state:'public-service-status-badge',layout:'compactBadge'}
  ]},
  {id:'discovery-feed-customize-trigger',roots:'[class*="SwipeableFilters__Container"].filters > .filtersPrefixes,[class*="DiscoveryScreen__Container"] .filters > .filtersPrefixes,[class*="pages__Container-vg__sc-a41c5ca2-2"] [class*="Tabs__TabListContainer"],[class*="pages__Container-vg__sc-a41c5ca2-2"] .fakeMobileTabs',source:'DiscoveryScreen source 1cnvqs-d3ha7l uses the SwipeableFilters prefix for the native Customize button. Tabs retained for the header variant.',slots:[
    {selector:'button .text,button:not(:has(.text))',messageId:'home.customize',expected:'Customize feed',layout:'action'},
  ]},
  {id:'discovery-feed-slider-state',roots:'[class*="CustomizeForYouFeedSlider__LabelContainer"]',source:'Native preference slider own dynamic descriptor (Default / See more / See less); configured source is a different sibling.',slots:[
    {selector:'.descriptionLine > p:last-child',state:'discovery-feed-slider-state',layout:'plain'},
  ]},
  {"id":"home-native-content-preferences","roots":"[class*=\"ContentPreferencesModal__StyledModalBase\"]","source":"Native modal 19jfyw_2u9pyl and 1p3ihlj5kmi8x, sections can be absent independently. Category labels and descriptions are fixed native taxonomy module 706875.","slots":[{"selector":"[class*=\"ContentPreferencesModal__StyledModalHeader\"] .center p","messageId":"home.prefs.title","expected":"Content preferences","layout":"plain"},{"selector":"[class*=\"ContentPreferencesModal__StyledModalHeader\"] .text","messageId":"home.prefs.reset","expected":"Reset","layout":"plain"},{"selector":".matureContentHeader p","messageId":"home.prefs.mature","expected":"Mature Content","layout":"plain"},{"selector":".matureContentHeader p","messageId":"home.prefs.sensitivities","expected":"Sensitivities","layout":"plain"},{"selector":".taggingInfoLink span","messageId":"home.prefs.help","expected":"What do these mean?","layout":"plain"},{"selector":".matureInfoNote,.matureInfoNote p,.matureInfoNote span","messageId":"home.prefs.note","expected":"My Requests in hidden categories will appear blurred, not hidden","layout":"plain"},{"selector":".matureTextToggle .title","messageId":"home.prefs.blur","expected":"Blur","layout":"plain"},{"selector":".matureTextToggle .title","messageId":"home.prefs.unblur","expected":"Unblur","layout":"plain"},{"selector":"[class*=\"ContentPreferencesModal__ButtonContainer\"] .text","messageId":"home.prefs.apply","expected":"Apply","layout":"plain"},{"selector":".matureContentList .matureToggleLabel > :is(p,span)","messageId":"home.prefs.category.revealing","expected":"Revealing clothes","layout":"plain"},{"selector":".matureContentList .matureToggleLabel > :is(p,span)","messageId":"home.prefs.category.artisticNudity","expected":"Artistic nudity","layout":"plain"},{"selector":".matureContentList .matureToggleLabel > :is(p,span)","messageId":"home.prefs.category.nonSexual","expected":"Non-sexual","layout":"plain"},{"selector":".matureContentList .matureToggleLabel > :is(p,span)","messageId":"home.prefs.category.suggestive","expected":"Sexually suggestive (18+)","layout":"plain"},{"selector":".matureContentList .matureToggleLabel > :is(p,span)","messageId":"home.prefs.category.sexual","expected":"Sexual nudity (18+)","layout":"plain"},{"selector":".matureContentList .matureToggleLabel > :is(p,span)","messageId":"home.prefs.category.violence","expected":"Gore / heavy violence (18+)","layout":"plain"},{"selector":".matureContentList .matureToggleLabel > :is(p,span)","messageId":"home.prefs.category.flashing","expected":"Flashing / epilepsy warning","layout":"plain"},{"selector":".matureContentList .matureToggleLabel > :is(p,span)","messageId":"home.prefs.category.blood","expected":"Blood","layout":"plain"},{"selector":".matureContentList .matureToggleLabel > :is(p,span)","messageId":"home.prefs.category.other","expected":"Other","layout":"plain"},{"selector":".matureContentList .matureToggleLabel > :is(p,span)","messageId":"home.prefs.category.artistDefined","expected":"As defined by individual artists","layout":"plain"}]},
  {"id":"home-native-personalize-feed","roots":".ReactModal__Content:has([class*=\"CustomizeForYouFeedModal__SlidersContainer\"])","source":"Native 1_7deisv8osf4 and 1cnvqs-d3ha7l modal slider roles and button slots.","slots":[{"selector":"[class*=\"ModalHeader\"] .center p","messageId":"home.personalize.title","expected":"Personalize your feed","layout":"plain"},{"selector":"[class*=\"ModalHeader\"] .text","messageId":"home.prefs.reset","expected":"Reset","layout":"plain"},{"selector":"[class*=\"CustomizeForYouFeedModal__Footer\"] .text","messageId":"home.personalize.save","expected":"Save","layout":"plain"},{"selector":"[class*=\"CustomizeForYouFeedModal__SlidersContainer\"] span","messageId":"home.personalize.delay","expected":"For you feed may take a few minutes to update","layout":"plain"},{"selector":"[class*=\"CustomizeForYouFeedSlider__LabelContainer\"] p,[class*=\"CustomizeForYouFeedSlider__LabelContainer\"] span","messageId":"home.personalize.recommended","expected":"Recommended","layout":"plain"},{"selector":"[class*=\"CustomizeForYouFeedSlider__LabelContainer\"] p,[class*=\"CustomizeForYouFeedSlider__LabelContainer\"] span","messageId":"home.personalize.likes","expected":"Your likes and search","layout":"plain"},{"selector":"[class*=\"CustomizeForYouFeedSlider__LabelContainer\"] p,[class*=\"CustomizeForYouFeedSlider__LabelContainer\"] span","messageId":"home.Following","expected":"Following","layout":"plain"},{"selector":"[class*=\"CustomizeForYouFeedSlider__LabelContainer\"] p,[class*=\"CustomizeForYouFeedSlider__LabelContainer\"] span","messageId":"home.personalize.followed","expected":"People you follow","layout":"plain"},{"selector":"[class*=\"CustomizeForYouFeedSlider__LabelContainer\"] p,[class*=\"CustomizeForYouFeedSlider__LabelContainer\"] span","messageId":"home.personalize.network","expected":"Network","layout":"plain"},{"selector":"[class*=\"CustomizeForYouFeedSlider__LabelContainer\"] p,[class*=\"CustomizeForYouFeedSlider__LabelContainer\"] span","messageId":"home.personalize.networkHelp","expected":"Your following’s following","layout":"plain"},{"selector":"[class*=\"CustomizeForYouFeedSlider__LabelContainer\"] p,[class*=\"CustomizeForYouFeedSlider__LabelContainer\"] span","messageId":"home.Trending","expected":"Trending","layout":"plain"},{"selector":"[class*=\"CustomizeForYouFeedSlider__LabelContainer\"] p,[class*=\"CustomizeForYouFeedSlider__LabelContainer\"] span","messageId":"home.personalize.day","expected":"Popular in last 24 hours","layout":"plain"}]},

  {"id": "chat-attachment-notice", "roots": ".str-chat__custom-notification[data-testid=\"custom-notification\"],[id=\"notistack-snackbar\"]", "source": "Stream MessageComposer and AttachmentManager notification renderer", "slots": [{"selector": ":scope, .str-chat__notification-text", "messageId": "chat.attachments.pending", "expected": "Wait until all attachments have uploaded", "layout": "plain"}, {"selector": ":scope, .str-chat__notification-text", "messageId": "chat.attachments.failed", "expected": "Error uploading attachment", "layout": "plain"}, {"selector": ":scope, .str-chat__notification-text", "messageId": "chat.attachments.blocked", "expected": "The attachment upload was blocked", "layout": "plain"}, {"selector": ":scope, .str-chat__notification-text", "messageId": "chat.attachments.missingFile", "expected": "File is required for upload attachment", "layout": "plain"}, {"selector": ":scope, .str-chat__notification-text", "messageId": "chat.attachments.missingId", "expected": "Local upload attachment missing local id", "layout": "plain"}, {"selector": ":scope, .str-chat__notification-text", "messageId": "chat.attachments.limit", "expected": "You've reached the maximum number of files", "layout": "plain"}]},
  {"id":"visitor-profile-empty","roots":"[class*=\"ProfileScreen__Container\"] [class*=\"ProfileTabPlaceholder__Container\"]","source":"Known native UI slots for this component.","slots":[{"selector":"[class*=\"Text__StyledSpan\"]","messageId":"profile.visitor.noShowcases","expected":"No showcases yet","layout":"plain"},{"selector":"[class*=\"Text__StyledSpan\"]","messageId":"profile.visitor.noCharacters","expected":"No characters yet","layout":"plain"},{"selector":"[class*=\"Text__StyledSpan\"]","messageId":"profile.visitor.noSaved","expected":"No saved showcases yet","layout":"plain"},{"selector":"[class*=\"Text__StyledSpan\"]","messageId":"profile.visitor.noLiked","expected":"No liked showcases yet","layout":"plain"}]},
  {"id":"chat-panel-status","roots":"[class*=\"ChatModalInfoPanel__Container\"]","source":"Known native UI slots for this component.","slots":[{"selector":".expandableSectionTitle","messageId":"chat.thread.activeCommissions","expected":"Active commissions","layout":"plain"},{"selector":".expandableSectionTitle","messageId":"chat.thread.activeRequests","expected":"Active requests","layout":"plain"},{"selector":".expandableSectionTitle","messageId":"chat.thread.pastRequests","expected":"Past requests","layout":"plain"},{"selector":".commissionCard [class*=\"Badge__Container\"] .text","messageId":"commission.payment.UNPAID","expected":"Unpaid","layout":"compactBadge"}]},
  {"id":"chat-native-client-note","roots":"[class*=\"ChatModalHeaderNoteButton__NotePopover\"],[class*=\"ChatModalHeaderNoteButton__NoteFullScreenView\"]","source":"Known native UI slots for this component.","slots":[{"selector":"[class*=\"Text__StyledSpan\"],[class*=\"NoteFullScreenTitle\"]","messageId":"commission.privateNote","expected":"Note to self","layout":"heading"},{"selector":"[class*=\"NoteAutosaved\"] [class*=\"Text__StyledSpan\"]","messageId":"portfolio.reorder.autosaved","expected":"Autosaved","layout":"plain"},{"selector":"textarea","messageId":"chat.note.client","expected":"Note to self about this client...","layout":"plain","attributes":["placeholder"]},{"selector":"textarea","messageId":"chat.note.artist","expected":"Note to self about this artist...","layout":"plain","attributes":["placeholder"]}]},

  {id:'basket-native-menu',roots:'[class*="CartNavMenu__StyledNavMenu"]',source:'Live public portfolio cart menu; native 1hw9h8inw2l_h Basket/Baskets heading',slots:[
    {selector:'.upper > .heading',messageId:'basket.heading',expected:'Baskets',layout:'heading'},
    {selector:'.upper > .heading',messageId:'basket.heading',expected:'Basket',layout:'heading'}
  ]},
  {id:'basket-native-empty',roots:'[class*="CartList__Container"] > .emptyStateContainer [class*="EmptyState__Container"]',source:'Live empty basket DOM; native 0l8tll35ycf5e CartList EmptyState',slots:[
    {selector:'.emptyStateText > .title',messageId:'basket.empty.title',expected:'Nothing in your basket yet',layout:'heading'},
    {selector:'.emptyStateText > .description',messageId:'basket.empty.description',expected:'Once you add items from a store, your basket will appear here.',layout:'description'},
    {selector:'.emptyStateButton .text',messageId:'basket.empty.shop',componentId:'basket.empty.shopButton',expected:'Start shopping',layout:'action'}
  ]},
  {id:'chat-list-empty',roots:'[class*="ChatChannelList__Container"] .emptyStateContainer [class*="EmptyState__Container"]',source:'ChatChannelList native ADMIRE empty state; shared by an empty list and empty search results.',slots:[
    {selector:'.emptyStateText > .title',messageId:'chat.empty.title',expected:"It's nice to chat with people",layout:'heading'},
    {selector:'.emptyStateText > .description',messageId:'chat.empty.description',expected:"Once you start chatting, you'll be able to message and manage your commission or request directly in the chat.",layout:'description'},
  ]},
  {id:'chat-preview-options',roots:'[class*="ChatChannelPreviewOptionsMenu__StyledExpandedUserOptionsMenu"]',source:'ChatChannelPreviewOptionsMenu renders native item labels, including portaled desktop menus.',slots:[
    {selector:'[class*="ChatChannelPreviewOptionsMenu__UserOption"]',state:'chat-preview-option',layout:'menu'},
  ]},
  {id:'profile-user-options',roots:'[class*="ProfileSidebar__"] [class*="ExpandedUserOptionsMenu__Container"]',source:'Public profile sidebar native account options.',slots:[
    {selector:'.linkInner',state:'chat-preview-option',layout:'menu'},
  ]},
  {id:'profile-visitor-state',roots:'[class*="ProfileScreen__Container"]',source:'Native visitor block banner, blocked-content and service placeholder.',slots:[
    {selector:'.statusBanner .statusText,.blockContainer > [class*="Text__StyledSpan"]',state:'profile-visitor-state',layout:'description'},
    {selector:'.blockContainer button .text',messageId:'profile.visitor.reveal',expected:'View profile content',layout:'action'},
    {selector:'.blockContainer button .text',messageId:'profile.visitor.home',expected:'Back to home',layout:'action'},
    {selector:'.followButtonGroup button .text',messageId:'settings.block.unblock',expected:'Unblock',layout:'action'},
    {selector:'.tabPlaceholderWrapper [class*="Text__StyledSpan"]',messageId:'profile.visitor.noServices',expected:'No services yet',layout:'description'},
    {selector:'.noTabsPlaceholderWrapper [class*="Text__StyledSpan"]',messageId:'profile.visitor.noTabs',expected:'Nothing to see here.',layout:'description'},
  ]},
  {id:'chat-local-clock',roots:'[class*="ChatModal__Container"] .artistLocalTime',source:'Formal chat header local time, refreshed independently of the message list',slots:[
    {selector:':scope',state:'chat-thread-caption',layout:'plain'}
  ]},
  {id:'proposal-change-native-reasons',roots:'[class*="GuaranteedDeliveryUpdateModal__Container"],[class*="MilestoneUpdateModal__Container"]',source:'Formal adjustment form reason select options with explicit native values',slots:[
    {selector:'select.formField',state:'proposal-change-reason',layout:'menu',select:true}
  ]},
  {"id": "commission-request-public-form", "roots": "[class*=\"ServiceRequestForm__Container\"]", "source": "Formal public request form opened through localized terms control.", "slots": [
    {"selector": "h1,h2,h3", "expected": "Commission Request", "messageId": "feedback26.request.0", "layout": "field"},
    {"selector": ".labelLine", "expected": "Your name*", "messageId": "feedback26.request.1", "layout": "field"},
    {"selector": ".labelLine,.labelLine >span", "expected": "Your contact details", "messageId": "feedback26.request.2", "layout": "field"},
    {"selector": ".tipText", "expected": "Required", "messageId": "feedback26.request.3", "layout": "field"},
    {"selector": ".tipText", "expected": "Recommended", "messageId": "feedback26.request.4", "layout": "field"},
    {"selector": "button .text", "expected": "Update", "messageId": "feedback26.request.5", "layout": "field"},
    {"selector": "button .text", "expected": "Submit", "messageId": "feedback26.request.6", "layout": "field"},
    {"selector": ".shareDataText +span,.shareDataText ~span", "expected": "They require it and may contact you through email.", "messageId": "feedback26.request.7", "layout": "field"},
    {"selector": "input.formField", "expected": "Username", "messageId": "feedback26.request.8", "layout": "field", "attributes": ["placeholder"], "bilingualAttribute": "append"},
    {"selector": ".signInStatus >span,.shareDataText", "state": "commission-request-identity", "layout": "field"}
  ]},
  {id:'chat-client-review-modal',roots:'[class*="ClientReviewsModal__Container"]',source:'Formal chat sidebar See all client reviews modal',slots:[
    {selector:'.header .totalCount',state:'chat-thread-caption',layout:'plain'},
    {selector:'.ratingGroup .wouldRecommend >span',messageId:'clientReviews.recommend',expected:'Recommend',layout:'plain'}
  ]},
  {"id":"commission-card-native-actions","roots":"[class*=\"CommissionCardActionsMenu__MenuPopover\"]","source":"Native commission card action enum; desktop menu captions only.","slots":[{"selector":"button[value=\"MARK_AS_WIP\"] span","messageId":"commission.cardAction.MARK_AS_WIP","expected":"Mark as WIP","layout":"action"},{"selector":"button[value=\"COMPLETE_FINAL_DELIVERY\"] span","messageId":"commission.cardAction.COMPLETE_FINAL_DELIVERY","expected":"Complete final delivery","layout":"action"},{"selector":"button[value=\"REVIEW_CLIENT\"] span","messageId":"commission.cardAction.REVIEW_CLIENT","expected":"Review client","layout":"action"},{"selector":"button[value=\"UPDATE_PAYMENTS\"] span","messageId":"commission.cardAction.UPDATE_PAYMENTS","expected":"Update payments","layout":"action"},{"selector":"button[value=\"REQUEST_EXTENSION\"] span","messageId":"commission.cardAction.REQUEST_EXTENSION","expected":"Request extension","layout":"action"},{"selector":"button[value=\"ISSUE_REFUND\"] span","messageId":"commission.cardAction.ISSUE_REFUND","expected":"Issue refund","layout":"action"},{"selector":"button[value=\"SEND_REMINDER\"] span","messageId":"commission.cardAction.SEND_REMINDER","expected":"Send reminder","layout":"action"}]},
  {id:'notification-follow-caption',roots:'[class*="Notification__Container"] [class*="FollowButton__StyledButton"]',source:'Formal follower notification follow button variants',slots:[
    {selector:'.text',messageId:'profile.follow.following',expected:'Following',layout:'action'},
    {selector:'.text',messageId:'profile.follow.unfollow',expected:'Unfollow',layout:'action'}
  ]},
  {id:'service-metadata-duration',roots:'[class*="ServiceMetadataCard__TextContainer"]',source:'Formal Average delivery time help card duration and range',slots:[
    {selector:':scope >:is(p,span)',state:'service-metadata-duration',layout:'plain'}
  ]},
  {"id": "feedback26-boost", "roots": "[class*=\"FinalTipCTA__TipSection\"]", "source": "Formal expanded boost card and search category modal.", "slots": [
    {"selector": "p,span,button .text", "messageId": "feedback26.boost.0", "expected": "See breakdown in wallet. This commission is now boosted!", "layout": "description"},
    {"selector": "p,span,button .text", "messageId": "feedback26.boost.1", "expected": "View invoice", "layout": "description"},
    {"selector": "p,span,button .text", "messageId": "feedback26.boost.2", "expected": "How boosting works", "layout": "description"},
    {"selector": "p,span,button .text", "messageId": "feedback26.boost.3", "expected": "When a client boosts a commission, you get extra spending money and your Verified Portfolio Showcase gets visually boosted!", "layout": "description"},
    {"selector": "p,span,button .text", "messageId": "feedback26.boost.4", "expected": "This means your showcase will be extra eye-catching with an animated Verified badge and a special Boost frame, chosen by your client.", "layout": "description"},
    {"selector": "p,span,button .text", "messageId": "feedback26.boost.5", "expected": "These boosts will accompany your showcase everywhere on VGen to show others how much your client loved your work.", "layout": "description"},
    {"selector": ".tipHeader", "state": "commission-boost-heading", "layout": "heading"}
  ]},
  {"id": "feedback26-category", "roots": "[class*=\"SearchCategoryModal__StyledModalBase\"]", "source": "Formal expanded boost card and search category modal.", "slots": [
    {"selector": ".center :is(p,span),.title,.subtitle,button .text,[class*=\"SearchCategoryModal__ContentContainer\"] :is(p,span)", "messageId": "feedback26.category.0", "expected": "Choose search category", "layout": "description"},
    {"selector": ".center :is(p,span),.title,.subtitle,button .text,[class*=\"SearchCategoryModal__ContentContainer\"] :is(p,span)", "messageId": "feedback26.category.1", "expected": "Save", "layout": "description"},
    {"selector": ".center :is(p,span),.title,.subtitle,button .text,[class*=\"SearchCategoryModal__ContentContainer\"] :is(p,span)", "messageId": "feedback26.category.2", "expected": "Discoverable", "layout": "description"},
    {"selector": ".center :is(p,span),.title,.subtitle,button .text,[class*=\"SearchCategoryModal__ContentContainer\"] :is(p,span)", "messageId": "feedback26.category.3", "expected": "Hidden", "layout": "description"},
    {"selector": ".center :is(p,span),.title,.subtitle,button .text,[class*=\"SearchCategoryModal__ContentContainer\"] :is(p,span)", "messageId": "feedback26.category.4", "expected": "in marketplace", "layout": "description"},
    {"selector": ".center :is(p,span),.title,.subtitle,button .text,[class*=\"SearchCategoryModal__ContentContainer\"] :is(p,span)", "messageId": "feedback26.category.5", "expected": "Will only appear if...", "layout": "description"},
    {"selector": ".center :is(p,span),.title,.subtitle,button .text,[class*=\"SearchCategoryModal__ContentContainer\"] :is(p,span)", "messageId": "feedback26.category.6", "expected": "Service status is OPEN or WAITLIST and you've completed your Quest: Grand Opening", "layout": "description"},
    {"selector": ".center :is(p,span),.title,.subtitle,button .text,[class*=\"SearchCategoryModal__ContentContainer\"] :is(p,span)", "messageId": "feedback26.category.7", "expected": "Category", "layout": "description"},
    {"selector": ".center :is(p,span),.title,.subtitle,button .text,[class*=\"SearchCategoryModal__ContentContainer\"] :is(p,span)", "messageId": "feedback26.category.8", "expected": "Choose the most relevant category for this specific service", "layout": "description"},
    {"selector": ".center :is(p,span),.title,.subtitle,button .text,[class*=\"SearchCategoryModal__ContentContainer\"] :is(p,span)", "messageId": "feedback26.category.9", "expected": "Catalogue / category", "layout": "description"},
    {"selector": ".center :is(p,span),.title,.subtitle,button .text,[class*=\"SearchCategoryModal__ContentContainer\"] :is(p,span)", "messageId": "feedback26.category.10", "expected": "Choose 1", "layout": "description"},
    {"selector": "input[class*=\"SearchCategorySelect__StyledInput\"]", "messageId": "feedback26.category.search", "expected": "What are you offering?", "layout": "description", "attributes": ["placeholder"], "bilingualAttribute": "append"}
  ]},

  {id:'chat-native-thread-system-events',roots:'[class*="ChatModal__Container"]',source:'Formal chat thread system messages, timestamps and expanded client panel',slots:[
    {selector:'[class*="ChatSystemMessage__SystemMessage"] >span:first-child,[class*="ChatSystemMessage__SystemMessage"] >span:first-child b',state:'chat-system-thread',layout:'description'},
    {selector:'[class*="ChatSystemMessage__SystemMessage"] >span:last-child,.str-chat__date-separator-date,[class*="ChatSystemMessageGroup__StyledExpandableSection"] .toggleTitle',state:'chat-thread-caption',layout:'plain'},
    {selector:'[class*="ChatMessageListEmpty__Container"] .emptyStateWrapper > p.introMessage',state:'chat-thread-intro',layout:'description'},
    {selector:'[class*="ChatMessageListEmpty__Container"] .emptyStateWrapper > p.introMessage',messageId:'chat.thread.sayHi',expected:'Go ahead and say hi!',layout:'description'}
  ]},
  {id:'chat-native-info-panel',roots:'[class*="ChatModalInfoPanel__Container"]',source:'Native chat details mounted after conversation profile data loads',slots:[
    {selector:'.expandableSectionTitle',messageId:'chat.thread.client',expected:'Client',layout:'field'},
    {selector:'.expandableSectionTitle',messageId:'chat.thread.userDetails',expected:'User details',layout:'field'},
    {selector:'.expandableSectionTitle',messageId:'chat.thread.artist',expected:'Artist',layout:'field'},
    {selector:'.expandableSectionTitle',messageId:'chat.thread.pastCommissions',expected:'Past commissions',layout:'field'},
    {selector:'.arrowButtonText',messageId:'clientReviews.all',expected:'See all',layout:'action'},
    {selector:'.reviewCount',state:'chat-thread-caption',layout:'plain'},
    {selector:'.commissionCard [class*="Badge__Container"] .text',messageId:'commission.payment.PAID',expected:'Paid',layout:'compactBadge'}
  ]},
  {id:'final-delivery-upload-warning',roots:'[class*="FinalDeliveryScreen__Container"]',source:'Formal final delivery alert description in the upload area',slots:[
    {selector:'.alertMessageTextContainer > .alertMessageDescription',messageId:'commission.delivery.finalFilesWarning',expected:'This drop box is for FINAL files only. Contact clients through DMs if you still require client approval.',layout:'description'}
  ]},
  {id:'showcase-viewer-native-ui',roots:'[class*="ShowcaseViewerModal__Container"]',source:'Formal showcase viewer verified badge, service link and publication footer',slots:[
    {selector:'.commissionBadge .text',messageId:'showcase.viewer.commissioned',expected:'Commissioned by client',layout:'compactBadge'},
    {selector:'.serviceLinkText',messageId:'feedback26.product.4',expected:'Commission me for something similar',layout:'action'},
    {selector:'.publishedDate',state:'showcase-publication-date',layout:'plain'}
  ]},
  {"id": "feedback26-product", "roots": "[class*=\"ProductDetailsModal__Container\"]", "source": "Formal Camellya product modal purchase controls and details rows.", "slots": [
    {selector:"button .text",expected:"Read more",messageId:"feedback26.product.readMore",layout:"action"},
    {"selector": "button .text", "expected": "Buy now", "messageId": "feedback26.product.0", "layout": "action"},
    {"selector": "button .text", "expected": "Add to basket", "messageId": "feedback26.product.1", "layout": "action"},
    {"selector": "[class*=\"ProductDetails__VerticalTextContainer\"] >:is(p,span)", "expected": "Digital download", "messageId": "feedback26.product.2", "layout": "field"},
    {"selector": "[class*=\"ProductDetails__VerticalTextContainer\"] >:is(p,span)", "expected": "Files are instantly available after purchase. Returns and exchanges are not accepted.", "messageId": "feedback26.product.3", "layout": "description"},
    {"selector": ".upperContainer >:is(p,span)", "expected": "Commission me for something similar", "messageId": "feedback26.product.4", "layout": "action"},
    {"selector": "[class*=\"ProductDetails__AdditionalDetailsItem\"] >:is(p,span)", "expected": "File Type", "messageId": "feedback26.product.5", "layout": "field"},
    {"selector": "[class*=\"ProductDetails__AdditionalDetailsItem\"] >:is(p,span)", "expected": "Resolution", "messageId": "feedback26.product.6", "layout": "field"}
  ]},
  {id:'order-detail-native-values',roots:'[class*="OrderModal__Container"]',source:'Formal order header and payment timestamp',slots:[
    {selector:'.headerContent >.titleContainer >h2,.secondaryMessage',state:'order-detail-value',layout:'plain'},
    {selector:'.headerContent >p',state:'feedback-table-date-clock',layout:'plain'},
    {selector:'.message',messageId:'rework.paidPaypal',expected:'Paid via PayPal',layout:'field'}
  ]},
  {"id": "feedback26-order-detail", "roots": "[class*=\"OrderModal__Container\"]", "source": "Native completed order detail inspected from creator order table.", "slots": [
    {"selector": ".controlButton p", "expected": "Help", "messageId": "feedback26.order.0", "layout": "action"},
    {"selector": "[class*=\"Badge__Container\"] .text", "expected": "Paid", "messageId": "feedback26.order.1", "layout": "compactBadge"},
    {"selector": ".notesHeader", "expected": "Order notes", "messageId": "feedback26.order.2", "layout": "field"},
    {"selector": ".descriptors .title", "expected": "Subtotal", "messageId": "feedback26.order.3", "layout": "field"},
    {"selector": ".descriptors .title", "expected": "Total", "messageId": "feedback26.order.4", "layout": "field"},
    {"selector": ".descriptors .title", "expected": "Client total paid", "messageId": "feedback26.order.5", "layout": "field"},
    {"selector": ".descriptors .title", "expected": "Total fees", "messageId": "feedback26.order.6", "layout": "field"},
    {"selector": ".descriptors .title", "expected": "You received", "messageId": "feedback26.order.7", "layout": "field"},
    {"selector": ".descriptors .description", "expected": "For all items", "messageId": "feedback26.order.8", "layout": "description"},
    {"selector": ".descriptors .description", "expected": "Total payout after all fees", "messageId": "feedback26.order.9", "layout": "description"},
    {"selector": ".descriptors .description", "expected": "Service + payment processing fees", "messageId": "feedback26.order.10", "layout": "description"},
    {"selector": ".descriptors .description", "expected": "Currency conversion fees may apply", "messageId": "feedback26.order.11", "layout": "description"},
    {"selector": "button .text", "expected": "Download invoice", "messageId": "feedback26.order.12", "layout": "action"},
    {"selector": ".refundInfo", "expected": "No returns or exchanges", "messageId": "feedback26.order.13", "layout": "description"},
    {"selector": ".orderNotes textarea.formField", "expected": "Note to self about order...", "messageId": "feedback26.order.14", "layout": "description", "attributes": ["placeholder"], "bilingualAttribute": "append"}
  ]},
  {id:'public-review-rating-month',roots:'[class*="Review__Container"]',source:'Formal public review ratingGroup uses Aurora TextCombo description',slots:[
    {selector:'.ratingGroup [class*="TextCombo__DescriptionText"]',state:'client-review-month',layout:'plain'}
  ]},
  {id:'commission-proposal-schedule-dates',roots:'[class*="CommissionModal__Container"]',source:'Formal proposal schedule renders dates in native option description group content',slots:[
    {selector:'.innerOptionDescriptionContent > .groupContent > p',state:'feedback-table-date-clock',layout:'plain'}
  ]},
  {id:'service-terms-consent',roots:'[class*="ServiceDetailsModal__Container"]',source:'Formal service details Terms of Service checkbox',slots:[
    {selector:'.tosCheckbox .checkboxText,.tosCheckbox .checkboxText >span',state:'service-terms-consent',layout:'description'}
  ]},
  {"id": "feedback26-badge", "roots": "[class*=\"UserBadgeBaseCard__Card\"]", "source": "Native profile, service help and proposal update scopes inspected on VGen.", "slots": [
    {"selector": ".userBadgeLabel", "messageId": "feedback26.badge.0", "expected": "None", "layout": "description"}
  ]},
  {"id": "feedback26-metadata", "roots": "[class*=\"ServiceMetadataModal__TextContainer\"],[class*=\"ServiceMetadataCard__TextContainer\"]", "source": "Native profile, service help and proposal update scopes inspected on VGen.", "slots": [
    {"selector": ":scope >:is(p,span)", "messageId": "feedback26.metadata.0", "expected": "Service type", "layout": "description"},
    {"selector": ":scope >:is(p,span)", "messageId": "feedback26.metadata.1", "expected": "The kind of service that the artist provides for a commission.", "layout": "description"},
    {"selector": ":scope >:is(p,span)", "messageId": "feedback26.metadata.2", "expected": "Communication style", "layout": "description"},
    {"selector": ":scope >:is(p,span)", "messageId": "feedback26.metadata.3", "expected": "The style of communication that you should expect with the artist for a commission.", "layout": "description"},
    {"selector": ":scope >:is(p,span)", "messageId": "feedback26.metadata.4", "expected": "Requesting process", "layout": "description"},
    {"selector": ":scope >:is(p,span)", "messageId": "feedback26.metadata.5", "expected": "The way you submit your commission request for a service.", "layout": "description"},
    {"selector": ":scope >:is(p,span)", "messageId": "feedback26.metadata.6", "expected": "Average delivery time", "layout": "description"},
    {"selector": ":scope >:is(p,span)", "messageId": "feedback26.metadata.7", "expected": "Based on past VGen commissions of this service, from request to final delivery.", "layout": "description"},
    {"selector": ":scope >:is(p,span)", "messageId": "feedback26.metadata.8", "expected": "Custom service", "layout": "description"},
    {"selector": ":scope >:is(p,span)", "messageId": "feedback26.metadata.9", "expected": "Made from scratch", "layout": "description"},
    {"selector": ":scope >:is(p,span)", "messageId": "feedback26.metadata.10", "expected": "Personalized (YCH)", "layout": "description"},
    {"selector": ":scope >:is(p,span)", "messageId": "feedback26.metadata.11", "expected": "Made from template", "layout": "description"},
    {"selector": ":scope >:is(p,span)", "messageId": "feedback26.metadata.12", "expected": "Open communication", "layout": "description"},
    {"selector": ":scope >:is(p,span)", "messageId": "feedback26.metadata.13", "expected": "WIP updates + revisions available", "layout": "description"},
    {"selector": ":scope >:is(p,span)", "messageId": "feedback26.metadata.14", "expected": "Surprise me", "layout": "description"},
    {"selector": ":scope >:is(p,span)", "messageId": "feedback26.metadata.15", "expected": "No WIP updates + mistake fixes only", "layout": "description"},
    {"selector": ":scope >:is(p,span)", "messageId": "feedback26.metadata.16", "expected": "Custom proposal", "layout": "description"},
    {"selector": ":scope >:is(p,span)", "messageId": "feedback26.metadata.17", "expected": "Request → proposal → commit (pay)", "layout": "description"},
    {"selector": ":scope >:is(p,span)", "messageId": "feedback26.metadata.18", "expected": "Instant order", "layout": "description"},
    {"selector": ":scope >:is(p,span)", "messageId": "feedback26.metadata.19", "expected": "Pay to request → join artist's queue", "layout": "description"}
  ]},
  {"id": "feedback26-changes", "roots": "#commissionServiceInputColumn .inputGroupHeader .dropdownMenuItem", "source": "Native profile, service help and proposal update scopes inspected on VGen.", "slots": [
    {"selector": ":scope", "messageId": "feedback26.changes.0", "expected": "Extension", "layout": "description"},
    {"selector": ":scope", "messageId": "feedback26.changes.1", "expected": "Payments", "layout": "description"}
  ]},
  {"id": "feedback26-proposal", "roots": "[class*=\"GuaranteedDeliveryUpdateModal__Container\"],[class*=\"MilestoneUpdateModal__Container\"]", "source": "Native profile, service help and proposal update scopes inspected on VGen.", "slots": [
    {"selector": "h1,h2,h3,p,span,button .text", "messageId": "feedback26.proposal.0", "expected": "Request to extend Guaranteed Delivery", "layout": "description"},
    {"selector": "h1,h2,h3,p,span,button .text", "messageId": "feedback26.proposal.1", "expected": "Request to update Payments", "layout": "description"},
    {"selector": "h1,h2,h3,p,span,button .text", "messageId": "feedback26.proposal.2", "expected": "Updating locked Proposals require Client approval. The client will have 120 hrs to respond or the request will be auto-approved.", "layout": "description"},
    {"selector": "h1,h2,h3,p,span,button .text", "messageId": "feedback26.proposal.3", "expected": "Updating locked Proposals require Client approval. The client will have 24 hrs to respond or the request will be auto-denied.", "layout": "description"},
    {"selector": "h1,h2,h3,p,span,button .text", "messageId": "feedback26.proposal.4", "expected": "No cancellation penalty after this date", "layout": "description"},
    {"selector": "h1,h2,h3,p,span,button .text", "messageId": "feedback26.proposal.5", "expected": "What if I can't meet the Guaranteed Delivery date?", "layout": "description"},
    {"selector": "h1,h2,h3,p,span,button .text", "messageId": "feedback26.proposal.6", "expected": "Can I offer split payments / payment plans to clients?", "layout": "description"},
    {"selector": "h1,h2,h3,p,span,button .text", "messageId": "feedback26.proposal.7", "expected": "Previously paid", "layout": "description"},
    {"selector": "h1,h2,h3,p,span,button .text", "messageId": "feedback26.proposal.8", "expected": "Cannot be updated.", "layout": "description"},
    {"selector": "h1,h2,h3,p,span,button .text", "messageId": "feedback26.proposal.9", "expected": "Unpaid", "layout": "description"},
    {"selector": ".labelLine", "messageId": "feedback26.proposal.10", "expected": "Current", "layout": "description"},
    {"selector": ".labelLine", "messageId": "feedback26.proposal.11", "expected": "New", "layout": "description"},
    {"selector": ".labelLine", "messageId": "feedback26.proposal.12", "expected": "Reason", "layout": "description"},
    {"selector": ".labelLine", "messageId": "feedback26.proposal.13", "expected": "Note", "layout": "description"},
    {"selector": "h1,h2,h3,p,span,button .text", "messageId": "feedback26.proposal.14", "expected": "Milestone subtotal", "layout": "description"},
    {"selector": "h1,h2,h3,p,span,button .text", "messageId": "feedback26.proposal.15", "expected": "For services", "layout": "description"},
    {"selector": "h1,h2,h3,p,span,button .text", "messageId": "feedback26.proposal.16", "expected": "For milestone", "layout": "description"},
    {"selector": "h1,h2,h3,p,span,button .text", "messageId": "feedback26.proposal.17", "expected": "Due upfront", "layout": "description"},
    {"selector": "h1,h2,h3,p,span,button .text", "messageId": "feedback26.proposal.18", "expected": "Savings", "layout": "description"},
    {"selector": "h1,h2,h3,p,span,button .text", "messageId": "feedback26.proposal.19", "expected": "Sales tax", "layout": "description"},
    {"selector": "h1,h2,h3,p,span,button .text", "messageId": "feedback26.proposal.20", "expected": "Paid", "layout": "description"},
    {"selector": "h1,h2,h3,p,span,button .text", "messageId": "feedback26.proposal.21", "expected": "Total", "layout": "description"},
    {"selector": "h1,h2,h3,p,span,button .text", "messageId": "feedback26.proposal.22", "expected": "Currency conversion fees may apply", "layout": "description"},
    {"selector": "h1,h2,h3,p,span,button .text", "messageId": "feedback26.proposal.23", "expected": "Client total due", "layout": "description"},
    {"selector": "[class*=\"SalesTaxItemSelector__SalesTaxButtonTextContainer\"]", "messageId": "feedback26.proposal.24", "expected": "Add sales tax", "layout": "description"},
    {"selector": "h1,h2,h3,p,span,button .text", "messageId": "feedback26.proposal.25", "expected": "Delete Milestone", "layout": "description"},
    {"selector": "h1,h2,h3,p,span,button .text", "messageId": "feedback26.proposal.26", "expected": "Add installment", "layout": "description"},
    {"selector": "h1,h2,h3,p,span,button .text", "messageId": "feedback26.proposal.27", "expected": "Send request", "layout": "description"},
    {"selector": "h1,h2,h3,p,span,button .text", "messageId": "feedback26.proposal.28", "expected": "Cancel", "layout": "description"}
  ]},
  {"id": "feedback26-proposal-placeholders", "roots": "[class*=\"GuaranteedDeliveryUpdateModal__Container\"],[class*=\"MilestoneUpdateModal__Container\"]", "source": "Native profile, service help and proposal update scopes inspected on VGen.", "slots": [
    {"selector": "input.formField,textarea.formField", "messageId": "feedback26.proposal-placeholders.0", "expected": "Description", "layout": "description", "attributes": ["placeholder"], "bilingualAttribute": "append"},
    {"selector": "input.formField,textarea.formField", "messageId": "feedback26.proposal-placeholders.1", "expected": "Note to client", "layout": "description", "attributes": ["placeholder"], "bilingualAttribute": "append"}
  ]},

{"id":"rework-commission-table","roots":"[class*=\"CommissionScreen__Container\"]","source":"Formal native table headings and safe primary action captions; no business handlers changed.","slots":[{"selector":".tableListHeadingTitle .titleContainer >p","messageId":"rework.table.status","expected":"Status","layout":"navigation"},{"selector":".tableListHeadingTitle .titleContainer >p","messageId":"rework.table.submitted","expected":"Submitted","layout":"navigation"},{"selector":".tableListHeadingTitle .titleContainer >p","messageId":"rework.table.payment","expected":"Payment","layout":"navigation"},{"selector":".tableListHeadingTitle .titleContainer >p","messageId":"rework.table.confirmed","expected":"Confirmed","layout":"navigation"},{"selector":".tableListHeadingTitle .titleContainer >p","messageId":"rework.table.client","expected":"Client","layout":"navigation"},{"selector":".tableListHeadingTitle .titleContainer >p","messageId":"rework.table.timeline","expected":"Timeline","layout":"navigation"},{"selector":".sideIcons button .text","messageId":"commission.primary.READY","expected":"Mark as WIP","layout":"action"},{ "selector":".sideIcons button .text","messageId":"commission.detail.delivery","expected":"Final delivery","layout":"action"}]},
{"id":"rework-payment-native-fields","roots":"[class*=\"CommissionModal__Container\"]","source":"Formal readonly proposal DOM .paymentPlanToggle/.milestonePriceOptionGroup, not the editable Quote root.","slots":[{"selector":".paymentPlanToggle .title","messageId":"rework.upfront","expected":"100% upfront","layout":"navigation"},{"selector":".paymentPlanToggle .title","messageId":"rework.plan","expected":"Payment plan","layout":"navigation"},{"selector":".milestonePriceOptionGroup .title","messageId":"rework.subtotal","expected":"Project subtotal","layout":"field"},{"selector":".milestonePriceOptionGroup .title","messageId":"rework.savings","expected":"Savings","layout":"field"},{"selector":".milestonePriceOptionGroup .description","messageId":"rework.allServices","expected":"For all services","layout":"description"},{ "selector":".milestonePriceOptionGroup [class*=\"DiscountLineItemDescription__Container\"] >span","state":"payment-discount-suffix","layout":"description"}]},
{"id":"rework-payment-date-leaf","roots":"[class*=\"MilestonePaymentBar__Container\"] .secondaryMessage","source":"Formal payment date native leaf; own lifecycle binding independent of paid-status caption.","slots":[{"selector":":scope","state":"feedback-table-date-clock","layout":"plain"}]},
{"id":"chat-native-panel-labels","roots":".menuContainer:has([class*=\"ChatChannelList__Container\"])","source":"Formal page DOM 2026-11-25 heading + ChatChannelList notificationCategoryFilters li titles. Filter values/events unchanged.","slots":[{"selector":".heading","messageId":"rework.chatHeading","expected":"Messages","layout":"heading"},{"selector":"[class*=\"ChatChannelList__Container\"] .filterMenuLink","messageId":"rework.chatFilter.all","expected":"All","layout":"menu"},{"selector":"[class*=\"ChatChannelList__Container\"] .filterMenuLink","messageId":"rework.chatFilter.clients","expected":"Active clients","layout":"menu"},{"selector":"[class*=\"ChatChannelList__Container\"] .filterMenuLink","messageId":"rework.chatFilter.requests","expected":"My requests","layout":"menu"}]},
{"id":"rework-payment-bar","roots":"[class*=\"MilestonePaymentBar__Container\"]","source":"Actual formal payment bar DOM .message/.secondaryMessage; readonly date, amounts and refund action preserved.","slots":[{"selector":".message","messageId":"rework.paidPaypal","expected":"Paid via PayPal","layout":"field"}]},
{"id":"rework-final-native-media","roots":"[class*=\"FinalDeliveryScreen__Container\"]","source":"Actual formal final-delivery DOM + native2jxlm86c_rhko MediaSelector; no media upload/change.","slots":[{"selector":".emptyUploadCTA >p","messageId":"rework.drop","expected":"Drag and drop","layout":"field"},{"selector":".emptyUploadCTA >p","messageId":"rework.clickButton","expected":"or click a button","layout":"description"},{"selector":"button.addButton .text","messageId":"rework.add","expected":"Add","layout":"action"},{"selector":"button.uploadButton .text","messageId":"rework.upload","expected":"Upload file","layout":"action"},{"selector":"button.addButton .text","messageId":"rework.link","expected":"Add link","layout":"action"}]},
{"id":"rework-commission-success-alert","roots":"[class*=\"CommissionModal__Container\"] [class*=\"Alert__Container\"]","source":"User images3/4 and native1bxb-o0s9nqyp status success literal. No real status change performed to trigger alert.","slots":[{"selector":".message","messageId":"rework.wipSuccess","expected":"Commission marked as WIP successfully.","layout":"description"}]},
{"id":"chat-native-system-previews","roots":"[class*=\"ChatChannelListPreview__Container\"]","source":"Native 1av1ebas8tt6y channel list lastMessage and lastMsgTimestamp; SystemMessage 909718 activity 29 renders actor plus Request link.","slots":[{"selector":".lastMsg,.lastMsg *","state":"chat-system-preview","layout":"description"},{"selector":".lastMsgTimestamp","state":"chat-preview-elapsed","layout":"plain"}]},
{"id":"feedback-review-placeholder-and-thumbs","roots":"[class*=\"ReviewScreen__Container\"]","source":"Image4; native1j1w0qrhspd8n review draft placeholder and radio labels; preserve input values/selection.","slots":[{"selector":"textarea.clientReview,.clientReview textarea","messageId":"feedback.semiReviewPlaceholder","expected":"Write a semi-public review (optional) ...","attributes":["placeholder"],"layout":"plain"},{"selector":"[class*=\"ThumbsUpDownSelectInput__Container\"] .thumbsLabel","messageId":"feedback.yes","expected":"Yes","layout":"plain"},{"selector":"[class*=\"ThumbsUpDownSelectInput__Container\"] .thumbsLabel","messageId":"feedback.no","expected":"No","layout":"plain"}]},
{"id":"feedback-final-delivery-help","roots":"[class*=\"FinalDeliveryScreen__Container\"]","source":"Image8/12, native0qjt5ffe_pjzd current final-delivery fixed templates.","slots":[{"selector":".information","state":"feedback-review-template","layout":"description"},{"selector":".inputGroupSubtitle","state":"feedback-delivery-verify","layout":"description"},{"selector":".checkboxText","messageId":"feedback.finalCheck","expected":"This is the FINAL delivery: no revisions remaining","layout":"field"}]},
{"id":"feedback-commission-table-dates","roots":"[class*=\"CommissionScreen__Container\"] .dateTime","source":"Image3; current3f6w_ymr5ev0n native dateTime created/confirmed/estimated and guaranteed display. Preserve native local/UTC date source and values.","slots":[{"selector":".date,.time","state":"feedback-table-date-clock","layout":"plain"}]},
{"id":"feedback-announcement","roots":"[class*=\"AnnouncementModal__Container\"]","source":"Image10; current native16-2nf8zc6chr captured read-only 2026-11-25, no announcement text/input translation.","slots":[{"selector":"[class*=\"ModalHeader\"] .center p","messageId":"feedback.announcement","expected":"Announcement ","layout":"modal-title"},{"selector":"[class*=\"ModalHeader\"] button .text","messageId":"feedback.publish","expected":"Publish","layout":"action"},{"selector":".characterLimit","messageId":"feedback.max300","expected":"Max 300 characters","layout":"description"},{"selector":".notifyCheckbox p,.notifyCheckbox span","messageId":"feedback.notifyClients","expected":"DM all active commission clients","layout":"field"},{"selector":".notifyCheckbox p,.notifyCheckbox span","messageId":"feedback.notifyRate","expected":"Allowed maximum once every 3 days","layout":"description"},{"selector":".lastUpdated","state":"announcement-updated","layout":"description"}]},
{"id":"feedback-completed-reminders","roots":"[class*=\"BoardViewCompletedTab__Container\"]","source":"Image1; native3f6w_ymr5ev0n fixed reminder caption.","slots":[{"selector":".dontForgetToTitle","messageId":"feedback.dontForget","expected":"Don't forget to...","layout":"heading"},{"selector":".reminderContainer .titleContainer >p:first-child","messageId":"feedback.leaveReview","expected":"Leave a review","layout":"field"}]},
{"id":"feedback-character-follow-empty","roots":"[class*=\"FollowCharacterList__EmptyStateContainer\"]","source":"Image6, native06wt69vokju5_ character-specific placeholder. No follow changes.","slots":[{"selector":"h1,h2,h3,p,.title","messageId":"feedback.noCharacters","expected":"You're not following anyone yet","layout":"heading"},{"selector":"a .text,button .text","messageId":"feedback.findCharacter","expected":"Find a character to follow","layout":"action"}]},
{"id":"feedback-profile-helper","roots":"[class*=\"EditProfileModal__Container\"]","source":"Image9,current3d4h84isw6zhx platform-provided helper fragments only.","slots":[{"selector":".labelDescription span","messageId":"feedback.groupRequired","expected":"Required for all","layout":"description"},{"selector":".labelDescription a","messageId":"feedback.groupAccounts","expected":"group accounts","layout":"description"},{"selector":"[class*=\"UserBadgesSelectField__UserBadgeInfoContainer\"] span,[class*=\"UserBadgesSelectField__UserBadgeInfoContainer\"] p","messageId":"feedback.badgeYour","expected":"Your ","layout":"description"},{"selector":"[class*=\"UserBadgesSelectField__UserBadgeInfoContainer\"] span,[class*=\"UserBadgesSelectField__UserBadgeInfoContainer\"] p","messageId":"feedback.badgeVerified","expected":"Verified","layout":"description"},{"selector":"[class*=\"UserBadgesSelectField__UserBadgeInfoContainer\"] span,[class*=\"UserBadgesSelectField__UserBadgeInfoContainer\"] p","messageId":"feedback.badgeFirst","expected":" badge will always appear first.","layout":"description"}]},
{"id":"feedback-review-draft-tags","roots":"[class*=\"ReviewScreen__Container\"] [class*=\"CheckableTag__Container\"]","source":"Image4/native1j1w0qrhspd8n fixed checkable review tags. Input values and checked state preserved.","slots":[{"selector":".innerContent >span","messageId":"feedback.reviewTag.0","expected":"Respectful","layout":"compactBadge"},{"selector":".innerContent >span","messageId":"feedback.reviewTag.1","expected":"Clear requirements","layout":"compactBadge"},{"selector":".innerContent >span","messageId":"feedback.reviewTag.2","expected":"Helpful feedback","layout":"compactBadge"},{"selector":".innerContent >span","messageId":"feedback.reviewTag.3","expected":"Very responsive","layout":"compactBadge"},{"selector":".innerContent >span","messageId":"feedback.reviewTag.4","expected":"Miscommunication","layout":"compactBadge"},{"selector":".innerContent >span","messageId":"feedback.reviewTag.5","expected":"Language barrier","layout":"compactBadge"},{"selector":".innerContent >span","messageId":"feedback.reviewTag.6","expected":"Personality mismatch","layout":"compactBadge"},{"selector":".innerContent >span","messageId":"feedback.reviewTag.7","expected":"Slow to respond","layout":"compactBadge"},{"selector":".innerContent >span","messageId":"feedback.reviewTag.8","expected":"Payment issues","layout":"compactBadge"},{"selector":".innerContent >span","messageId":"feedback.reviewTag.9","expected":"Lack of professionalism","layout":"compactBadge"}]},
{"id":"feedback-completion-dialog","roots":"[class*=\"FinalDeliveryChecklistModal__Container\"]","source":"User image5, native 1bxb-o0s9nqyp.","slots":[{"selector":".welcome","messageId":"feedback.complete","expected":"Commission complete!","layout":"modal-title"},{"selector":".linkChoice .title","messageId":"feedback.addShowcase","expected":"Add verified portfolio showcase","layout":"field"},{"selector":".linkChoice .title","messageId":"feedback.share","expected":"Share to Twitter / Instagram / Bluesky","layout":"field"},{"selector":".linkChoice .description","messageId":"feedback.shareTag","expected":"Be sure to tag #VGenComm","layout":"description"},{"selector":".confirmButton .text","messageId":"feedback.later","expected":"Do later","layout":"action"}]},
{"id":"feedback-image-credit","roots":"[class*=\"ImageUploaderWithCredits__CreditLabelContainer\"]","source":"Image9, native10z_w8s64jp7f attribution label.","slots":[{"selector":"span,p","messageId":"feedback.credit","expected":"Credit","layout":"plain"}]},
{"id":"feedback-review-draft","roots":"[class*=\"ReviewScreen__Container\"],[class*=\"ReviewScreen__BoundingContainer\"]","source":"Images4/15 and native1j1w0qrhspd8n; no authored text.","slots":[{"selector":".inputGroupTitle,.wouldReccHeader","state":"feedback-review-template","layout":"heading"},{"selector":".inputGroupSubtitle","messageId":"feedback.reviewGuidance","expected":"Please be honest and fair. Your review will be visible to the client and any artists they request to commission. What should others know about working with them?","layout":"description"},{"selector":".information","messageId":"feedback.reviewVisibility","expected":"This will be exclusively shared with your client + other VGen artists they commission","layout":"description"},{"selector":".sectionHeader","messageId":"feedback.great","expected":"They were great because...","layout":"description"},{"selector":".sectionHeader","messageId":"feedback.difficult","expected":"I had difficulties with their...","layout":"description"},{"selector":".sectionHeader","messageId":"feedback.elaborate","expected":"Care to elaborate?","layout":"description"}]},
{"id":"feedback-final-delivery","roots":"[class*=\"FinalDeliveryScreen__Container\"]","source":"User screenshots 2026-11-25; existing native component source. System slots only; authored values and handlers excluded.","slots":[{"selector":"textarea","messageId":"feedback.deliveryPlaceholder","expected":"Describe your delivery and include any applicable file explanations, how-tos, and usage details...","layout":"plain","attributes":["placeholder"]},{"selector":".checkboxText","messageId":"feedback.noFiles","expected":"This delivery does not include any files","layout":"field"},{"selector":".checkboxText","messageId":"feedback.restoreSlot","expected":"OPTIONAL: Add 1 slot back to this service","layout":"field"},{"selector":".submitButton .text,.modalHeaderControls button .text","messageId":"feedback.submit","expected":"Submit","layout":"action"},{"selector":".information","messageId":"feedback.submitHelp","expected":"Submitting Final Delivery will end this commission and mark it as Complete.","layout":"description"}]},
{"id":"feedback-review-form","roots":"[class*=\"ReviewScreen__Container\"],[class*=\"ReviewScreen__BoundingContainer\"],.vg__sc-95584d9d-0,.vg__sc-95584d9d-1","source":"User screenshots 2026-11-25; existing native component source. System slots only; authored values and handlers excluded.","slots":[{"selector":".separateSectionHeading","messageId":"feedback.privateNote","expected":"Private note","layout":"field"},{"selector":".separateSectionSubtitle","messageId":"feedback.privateHelp","expected":"Say thanks or offer any suggestions","layout":"description"},{"selector":"textarea.privateNote, .privateNote textarea","messageId":"feedback.privatePlaceholder","expected":"Write a private note (optional) ...","layout":"plain","attributes":["placeholder"]},{"selector":"button.submitButton .text","messageId":"feedback.reviewSubmit","expected":"Submit","layout":"action"},{"selector":".information,.privateDisclaimerWrapper > *,.privateDisclaimerWrapper :is(p,span),.publishNote,.reviewGroupTitle","state":"feedback-review-template","layout":"description"}]},
{"id":"feedback-commission-submit","roots":"[class*=\"CommissionModal__Container\"]","source":"User screenshots 2026-11-25; existing native component source. System slots only; authored values and handlers excluded.","slots":[{"selector":".submitButton .text:not([class*=\"ReviewScreen__BoundingContainer\"] *,[class*=\"ReviewScreen__Container\"] *,.vg__sc-95584d9d-0 *,.vg__sc-95584d9d-1 *),.modalHeaderControls button .text","messageId":"feedback.submit","expected":"Submit","layout":"action"}]},
{"id":"feedback-chat-search","roots":"[class*=\"ChatChannelList__Container\"]","source":"User screenshots 2026-11-25; existing native component source. System slots only; authored values and handlers excluded.","slots":[{"selector":"input","messageId":"feedback.chatSearch","expected":"Search direct messages","layout":"plain","attributes":["placeholder"]}]},
{"id":"feedback-credits","roots":"[class*=\"CreditsModal__Container\"]","source":"User screenshots 2026-11-25; existing native component source. System slots only; authored values and handlers excluded.","slots":[{"selector":".heading","messageId":"feedback.credits","expected":"Credits","layout":"modal-title"}]},
{"id":"settings-verify-password","roots":"[class*=\"VerifyPasswordScreen__Container\"]","source":"D existing dom11/15/image10/20; 3s-53avaig2eg native verification captions, never password value or handlers.","slots":[{"selector":"h2.heading","messageId":"settings.auth.verifyTitle","expected":"Verify your password","layout":"modal-title"},{"selector":"p.description","messageId":"settings.auth.verifyHelp","expected":"Re-enter your password to continue.","layout":"description"},{"selector":"a.forgotPasswordLink","messageId":"settings.auth.forgot","expected":"Forgot password / don't have one yet?","layout":"navigation"},{"selector":"button .text","messageId":"settings.auth.continue","expected":"Continue","layout":"action"},{"selector":"button .text","messageId":"settings.auth.verifying","expected":"Verifying...","layout":"action"},{"selector":"input[type=\"password\"]","messageId":"settings.auth.password","expected":"Password","layout":"plain","attributes":["placeholder"]}]},
{"id":"settings-reset-password-first-screen","roots":"[class*=\"ResetPasswordFlow__Container\"]","source":"D dom28/image29; 366o_vwox2e40 native EMAIL first screen only. No verification mail/code/password steps exercised.","slots":[{"selector":":scope >.title","messageId":"settings.auth.resetTitle","expected":"Reset your password","layout":"heading"},{"selector":".tagline","messageId":"settings.auth.resetHelp","expected":"Enter your email address and we'll send you a one time verification code to reset your password.","layout":"description"},{"selector":"button .text","messageId":"settings.auth.continue","expected":"Continue","layout":"action"},{"selector":"a.styledLink >[class*=\"Text__StyledSpan\"]","messageId":"settings.auth.returnLogin","expected":"Return to login","layout":"navigation"},{"selector":"input[type=\"text\"]","messageId":"settings.auth.email","expected":"Email","layout":"plain","attributes":["placeholder"]}]},
{"id":"report-additional-details","roots":"[class*=\"ReportModal__Container\"]","source":"C local-next dom13/image12; 39hx-8zu_fq1v module561246. Local form captions only; no input values or handlers touched.","slots":[{"selector":"p.descriptionField","messageId":"reviews.report.other","expected":"Something concerning that is not listed above","layout":"description"},{"selector":"[class*=\"AdditionalDetailsScreen__Container\"] >[class*=\"Text__StyledSpan\"]","messageId":"reviews.report.details","expected":"Additional details","layout":"field"},{"selector":"[class*=\"AdditionalDetailsScreen__Container\"] >[class*=\"Text__StyledSpan\"]","messageId":"reviews.report.detailsHelp","expected":"Please provide detailed evidence of reported issue. Reports with insufficient proof may be dismissed or paused until sufficient proof warrants further actions.","layout":"description"},{"selector":"button.confirmButton .text","messageId":"reviews.report.submit","expected":"Submit","layout":"action"},{"selector":"button.uploadButton .text","messageId":"reviews.report.upload","expected":"Upload file","layout":"action"},{"selector":"button.addButton .text","messageId":"reviews.report.addLink","expected":"Add link","layout":"action"},{"selector":".mainModalContent textarea","messageId":"reviews.report.detailsPlaceholder","expected":"Provide details and evidence here ...","attributes":["placeholder"],"layout":"plain"}]},
{"id":"review-response-modal","roots":"[class*=\"ReviewResponseModal__Container\"]","source":"C dom3/6/11; native 1tubuefn1jsez response modal. Only system headings/actions; review content and draft untouched.","slots":[{"selector":".headingContainer >.heading","messageId":"reviews.reply.title","expected":"Leave a public reply","layout":"modal-title"},{"selector":".headingContainer >.heading","messageId":"reviews.reply.edit","expected":"Edit your public reply","layout":"modal-title"},{"selector":".headingContainer >.subheading","state":"review-reply-for","layout":"description"},{"selector":"button.publishButton .text","messageId":"reviews.reply.publish","expected":"Publish reply","layout":"action"}]},
{"id":"review-response-input","roots":"[class*=\"ReviewResponseInput__Container\"]","source":"Native response input fixed captions, placeholder attribute only. Never input value.","slots":[{"selector":".artistInfo .artistName","messageId":"reviews.reply.yours","expected":"Your response","layout":"field"},{"selector":".publicWarningText","messageId":"reviews.reply.public","expected":"This will be publicly displayed","layout":"description"},{"selector":"textarea","messageId":"reviews.reply.placeholder","expected":"Write a public response here...","layout":"plain","attributes":["placeholder"]}]},
{"id":"review-report-modal","roots":"[class*=\"ReportModal__Container\"]","source":"C dom18; 032-01irh-c8q module597759 first report screen, fixed reasons and descriptions. Handlers and values unchanged.","slots":[{"selector":"h2.heading","messageId":"reviews.report.title","expected":"Report an issue","layout":"modal-title"},{"selector":"p.descriptionField","messageId":"reviews.report.because","expected":"This is concerning because...","layout":"description"},{"selector":"button.nextButton .text","messageId":"reviews.report.next","expected":"Next","layout":"action"},{"selector":".labelContainer .title","messageId":"reviews.report.reason.0","expected":"Review policy violation","layout":"field"},{"selector":".labelContainer .description","messageId":"reviews.report.reasonHelp.0","expected":"Fake commissions, manipulation to influence, withholding value for exchange, misleading or deceiving, harmful competition.","layout":"description"},{"selector":".labelContainer .title","messageId":"reviews.report.reason.1","expected":"Harassment / doxxing / threats","layout":"field"},{"selector":".labelContainer .description","messageId":"reviews.report.reasonHelp.1","expected":"Sharing or threatening to share private information, targeted harassment, inciting harassment.","layout":"description"},{"selector":".labelContainer .title","messageId":"reviews.report.reason.2","expected":"Incites hate, violence or self-harm","layout":"field"},{"selector":".labelContainer .description","messageId":"reviews.report.reasonHelp.2","expected":"Violent threats, incitement of violence, hate speech. Encouraging, promoting, or sharing strategies for self-harm. Illegal behaviours, etc.","layout":"description"},{"selector":".labelContainer .title","messageId":"reviews.report.reason.3","expected":"Misrepresentation","layout":"field"},{"selector":".labelContainer .description","messageId":"reviews.report.reasonHelp.3","expected":"Impersonation, misleading identity, or false advertising.","layout":"description"},{"selector":".labelContainer .title","messageId":"reviews.report.reason.4","expected":"Something else","layout":"field"}]},
{"id":"report-contact-warning","roots":"[class*=\"EmailInsteadButton__Container\"]","source":"032-01irh-c8q module518914 native three fixed Text children, no business text.","slots":[{"selector":"button .text > [class*=\"Text__StyledSpan\"]","state":"report-contact-fragment","layout":"description"}]},
{"id":"review-native-action-menu","roots":"[class*=\"ExpandedUserOptionsMenu__Container\"]","source":"C review menu dom10; 1tubuefn1jsez module243663 canonical items reply/edit/delete/report filtered by callback. Native structured ids own captions; user/custom items rejected. Original callbacks untouched.","slots":[{"selector":".mainLinks >li >.linkInner","state":"review-action-menu","layout":"menu"}]},
{"id":"native-error-page","roots":"[class*=\"ErrorPageLayout__Container\"]","source":"C404 dom3/image4; 0heiyexf2l7f2 module864149 fixed fallback and home link; 19-o0neuwhvpu module553059 fixed404 subtitle. Error code, background and original href preserved.","slots":[{"selector":".content >.subHeading","messageId":"errorPage.failed","expected":"Uh oh... something went wrong","layout":"heading"},{"selector":".details >.subSubHeading","messageId":"errorPage.notFound","expected":"The page you requested could not be found","layout":"description"},{"selector":".actions a .text","messageId":"errorPage.home","expected":"Back to homepage","layout":"action"}]},
{"id":"native-not-found-document-title","roots":"head >title","source":"Native __NEXT_DATA__.page=/404 owns this title; no bilingual DOM captions in a browser tab title.","slots":[{"selector":":scope","state":"error-page-404-title","layout":"plain"}]},
{"id":"artist-invites-mobile-title","roots":"[class*=\"invites__LayoutContainer\"]","source":"1rc9lxbe-h2og native mobile navbar h1 Invites, separate from desktop page container.","slots":[{"selector":"h1","messageId":"invites.mobile.title","expected":"Invites","layout":"heading"}]},
{"id":"artist-invites-verification-cta","roots":"[class*=\"InviteVerificationCTA__Container\"]","source":"1rc9lxbe-h2og non-AFFILIATE native informational branch; links/role unchanged, not visually claimed for current affiliate account.","slots":[{"selector":".infoGroup >h2","messageId":"invites.verify.title","expected":"Get Verified to start vouching for friends","layout":"heading"},{"selector":".infoGroup >p","messageId":"invites.verify.help","expected":"To unlock invite codes, complete all requirements to become a Verified Artist on VGen","layout":"description"},{"selector":".detailsButton .text","messageId":"invites.verify.details","expected":"See details","layout":"action"}]},
{id:'artist-invite-note',roots:'[class*="InviteCode__Container"],.vg__sc-66c7024c-0',source:'VGen InviteCode card: fixed note caption and InputField placeholder; invitation codes and note values remain native.',slots:[
  {selector:'p.noteLabel',messageId:'commission.privateNote',expected:'Note to self',layout:'plain'},
  {selector:'.inputContainer > input.formField',messageId:'invites.note.recipientPlaceholder',expected:'Track who you sent this to',layout:'plain',attributes:['placeholder']},
 ]},
 {"id":"profile-follow-preferences","roots":"[class*=\"FollowPreferencesModal__Container\"],.vg__sc-915ee925-0","source":"Native profile follower-preference dialog (44uyd5lse4uao); component-local fixed labels and name template only.","slots":[{"selector":"h2.modalHeading","state":"profile-follow-preferences-heading","layout":"modal-title"},{"selector":".mainModalContent :is(div,span,p,label,h3,h4)","messageId":"profile.followPreferences.commissions","expected":"Opens commissions or waitlist","layout":"field"},{"selector":".mainModalContent .productListedOption :is(div,span,p,label,h3,h4),.mainModalContent .productListedOption","messageId":"profile.followPreferences.products","expected":"Lists new product","layout":"field"},{"selector":".updateButton,.updateButton .text","messageId":"profile.followPreferences.update","expected":"Update","layout":"action"},{"selector":".unfollowButton,.unfollowButton .text","messageId":"profile.follow.unfollow","expected":"Unfollow","layout":"action"}]},
 {"id":"profile-follower-preferences","roots":"[class*=\"FollowerPreferences__InnerContainer\"],.vg__sc-e090013d-9","source":"Native newer public-profile follower preferences (15k22zd0-vc1q); no authored or account display names touched.","slots":[{"selector":":is([class*=\"FollowerPreferences__FollowOptions\"],.vg__sc-e090013d-2) :is(div,span,p,label)","messageId":"profile.followPreferences.services","expected":"Opens services or waitlist","layout":"field"},{"selector":":is([class*=\"FollowerPreferences__FollowOptions\"],.vg__sc-e090013d-2) :is(div,span,p,label)","messageId":"profile.followPreferences.productsPlural","expected":"Lists new products","layout":"field"},{"selector":":is([class*=\"FollowerPreferences__SwitchContainer\"],.vg__sc-e090013d-5) :is(div,span,p,label)","messageId":"profile.followPreferences.notifications","expected":"Notifications","layout":"field"},{"selector":":is([class*=\"FollowerPreferences__UnfollowButton\"],.vg__sc-e090013d-3),:is([class*=\"FollowerPreferences__UnfollowButton\"],.vg__sc-e090013d-3) :is(span,.text)","messageId":"profile.follow.unfollow","expected":"Unfollow","layout":"action"}]},
 {id:'native-snackbar',roots:'.notistack-MuiContent-success[role="alert"] > [id="notistack-snackbar"]',source:'Notistack native success message slot; known fixed messages from NotificationNavMenu and CreatorSidebar, never values copied by users.',slots:[
  {selector:':scope',messageId:'navigation.profileLinkCopied',expected:'Profile link copied to clipboard!',layout:'action',componentId:'native-profile-copy-notice.action'},
  {selector:':scope',messageId:'notification.markAllReadSuccess',expected:'All notifications successfully marked as read',layout:'action',componentId:'native-profile-copy-notice.action'},
 ]},
 {"id":"artist-invites-page","roots":"[class*=\"invites__Container\"]","source":"D07 invites DOM6/11; 1rc9lxbe-h2og page native fixed headings/card policy and count templates, no invite/account values translated.","slots":[{"selector":"[class*=\"CreatorPageHeading__Title\"],[class*=\"CreatorPageHeading__Title\"] >*","messageId":"invites.title","expected":"Invite an artist","layout":"heading"},{"selector":"button .text","messageId":"invites.getMore","expected":"Get more codes","layout":"action"},{"selector":".alertBar .bar >span","messageId":"invites.policyUpdate","expected":"UPDATE: Effective Nov 1, 2026, general contests, raffles, or applications are no longer allowed, even if recipients are screened. See full policy","layout":"description"},{"selector":".sectionHeadingGroup h2","state":"invites-count","layout":"heading"},{"selector":".sectionHeadingGroup >p","messageId":"invites.how","expected":"How to get more codes","layout":"description"},{"selector":".sectionHeadingGroup >p","messageId":"invites.singleUse","expected":"Each code can only be used once. You can store a maximum of 2 unused invites at a time.","layout":"description"},{"selector":".infoBoxHeader","messageId":"invites.challenge","expected":"Join this month's #VGenChallenge","layout":"heading"},{"selector":".infoBoxText","messageId":"invites.challengeHelp","expected":"Submit a creation based on this month's prompt for your chance to win more invites!","layout":"description"},{"selector":".infoBoxHeader","messageId":"invites.twitter","expected":"Follow us on Twitter for invite drops","layout":"heading"},{"selector":".infoBoxHeader","messageId":"invites.discord","expected":"Check Discord for invite drops","layout":"heading"},{"selector":".infoBoxText","messageId":"invites.announcements","expected":"Keep an eye out for announcements for chances to top up your invites!","layout":"description"},{"selector":"a .text","messageId":"invites.joinDiscord","expected":"Join in Discord","layout":"action"},{"selector":"a .text","messageId":"invites.goTwitter","expected":"Go to Twitter","layout":"action"},{"selector":"a .text","messageId":"invites.goDiscord","expected":"Go to Discord","layout":"action"},{"selector":".tabTitle","messageId":"invites.availableTab","expected":"Available codes","layout":"navigation"},{"selector":".tabTitle","messageId":"invites.acceptedTab","expected":"Accepted invites","layout":"navigation"}]},
{"id":"artist-invites-who-help","roots":"[class*=\"WhoToInviteModal__Container\"]","source":"1rc9lxbe-h2og X/q policy constants; fixed pointText/details only, no new account actions.","slots":[{"selector":"h2.heading","messageId":"invites.who","expected":"Who should I invite?","layout":"modal-title"},{"selector":".infoText","messageId":"invites.moreInfo","expected":"Right now, the only way to get more invites is through account promotions, monthly #VGenChallenges, and other special events.","layout":"description"},{"selector":".infoText","messageId":"invites.future","expected":"More ways to earn invites are coming in the future!","layout":"description"},{"selector":".policyLink .text","messageId":"invites.policy","expected":"See our Artist Code Policy","layout":"action"},{"selector":".termSection","messageId":"invites.prohibited","expected":"👎 Prohibited Actions","layout":"heading"},{"selector":".termSection","messageId":"invites.allowed","expected":"👍 Allowed Actions","layout":"heading"},{"selector":".pointText","messageId":"invites.rule.0.title","expected":"Selling codes.","layout":"field"},{"selector":".details","messageId":"invites.rule.0.body","expected":"Codes are free and should stay that way. Selling them in any form is not allowed.","layout":"description"},{"selector":".pointText","messageId":"invites.rule.1.title","expected":"Trading codes.","layout":"field"},{"selector":".details","messageId":"invites.rule.1.body","expected":"Unless you are giving a code as an extra gift alongside something of equal value from a trusted artist, trading codes is not permitted.","layout":"description"},{"selector":".pointText","messageId":"invites.rule.2.title","expected":"Using codes for self-profit or personal gain.","layout":"field"},{"selector":".details","messageId":"invites.rule.2.body","expected":"This includes hosting contests where you receive fanart, creator assets, currency, items, or any other personal benefit in exchange for a code.","layout":"description"},{"selector":".pointText","messageId":"invites.rule.3.title","expected":"Random giveaways without screening recipients.","layout":"field"},{"selector":".details","messageId":"invites.rule.3.body","expected":"If you are giving away codes, you are responsible for making sure they go to real, trustworthy people. Unvetted giveaways put the whole community at risk.","layout":"description"},{"selector":".pointText","messageId":"invites.rule.4.title","expected":"Sharing codes publicly.","layout":"field"},{"selector":".details","messageId":"invites.rule.4.body","expected":"This includes \"partial reveals\" of codes in promotional posts and failure to properly censor code screenshots. Do not post codes where anyone can grab them.","layout":"description"},{"selector":".pointText","messageId":"invites.rule.5.title","expected":"General contests, raffles, or applications to give codes to screened strangers.","layout":"field"},{"selector":".details","messageId":"invites.rule.5.body","expected":"Due to the increasing sophistication of groups who fraudulently misrepresent themselves as individuals, public giveaways are no longer allowed.","layout":"description"},{"selector":".pointText","messageId":"invites.rule.6.title","expected":"Gift codes to trusted friends.","layout":"field"},{"selector":".details","messageId":"invites.rule.6.body","expected":"If you know and trust them, go for it!","layout":"description"},{"selector":".pointText","messageId":"invites.rule.7.title","expected":"Browse #VGenCode posts to gift codes to community artists you trust.","layout":"field"},{"selector":".details","messageId":"invites.rule.7.body","expected":"If you've followed them for a while and trust them, go for it!","layout":"description"}]},
{"id":"artist-invites-more-help","roots":"[class*=\"HowToGetCodesModal__Container\"]","source":"1rc9lxbe-h2og read-only info modal fixed paragraphs.","slots":[{"selector":"h2.heading","messageId":"invites.moreTitle","expected":"How do I get more codes?","layout":"modal-title"},{"selector":".infoText","messageId":"invites.moreInfo","expected":"Right now, the only way to get more invites is through account promotions, monthly #VGenChallenges, and other special events.","layout":"description"},{"selector":".infoText","messageId":"invites.future","expected":"More ways to earn invites are coming in future!","layout":"description"}]},
{"id":"artist-invites-redeemed","roots":"[class*=\"InviteCodeAccepted__Container\"]","source":"1rc9lxbe-h2og native UTC MMM D result, preserve code/user fields.","slots":[{"selector":".usedDate","state":"invites-redeemed-date","layout":"plain"}]},
{"id":"wallet-transaction-modal","roots":"[class*=\"TransactionModal__Container\"]","source":"A Wallet image33/58; 29_mnvgvuty4r native transaction modal fixed title/tabs/action. Labels only; no financial handlers changed.","slots":[{"selector":".mainModalContent >h2","messageId":"wallet.transaction.title","expected":"Transaction details","layout":"modal-title"},{"selector":".tabTitle","messageId":"wallet.transaction.overview","expected":"Overview","layout":"navigation"},{"selector":".tabTitle","messageId":"wallet.transaction.invoice","expected":"Invoice","layout":"navigation"},{"selector":"[class*=\"ModalHeader\"] button .text","messageId":"wallet.transaction.refund","expected":"Issue refund","layout":"action"}]},
{"id":"wallet-transaction-overview","roots":"[class*=\"TransactionModalOverviewTab__Container\"]","source":"1pvossyq7m3n4 native row order follows transaction.type/commissionID/refundReason/note. Amounts, IDs, processor and authored notes untouched.","slots":[{"selector":".rowTitle","messageId":"wallet.transaction.field.id","expected":"ID","layout":"field"},{"selector":".rowTitle","messageId":"wallet.transaction.field.date","expected":"Date","layout":"field"},{"selector":".rowTitle","messageId":"wallet.transaction.field.type","expected":"Type","layout":"field"},{"selector":".rowTitle","messageId":"wallet.transaction.field.processor","expected":"Payment processor","layout":"field"},{"selector":".rowTitle","messageId":"wallet.transaction.field.related","expected":"Related","layout":"field"},{"selector":".rowTitle","messageId":"wallet.transaction.field.description","expected":"Description","layout":"field"},{"selector":".rowTitle","messageId":"wallet.transaction.field.total","expected":"Total paid","layout":"field"},{"selector":".rowTitle","messageId":"wallet.transaction.field.vgenFees","expected":"VGen fees","layout":"field"},{"selector":".rowTitle","messageId":"wallet.transaction.field.processingFees","expected":"Payment processing fees","layout":"field"},{"selector":".rowTitle","messageId":"wallet.transaction.field.amount","expected":"Amount","layout":"field"},{"selector":".rowTitle","messageId":"wallet.transaction.field.reason","expected":"Reason for refund","layout":"field"},{"selector":".rowTitle","messageId":"wallet.transaction.field.note","expected":"Note","layout":"field"},{"selector":".rowValue","state":"wallet-transaction-overview-value","layout":"plain"}]},
{"id":"wallet-transaction-list","roots":"[class*=\"TransactionList__Container\"]","source":"22txdfvstox7e native list dates and keyed transaction DTO; server descriptions decoded only for typed commission payment/boost templates.","slots":[{"selector":".mainTransactionInfo .date","state":"wallet-transaction-date","layout":"plain"},{"selector":".mainTransactionInfo .description","state":"wallet-transaction-description","layout":"description"},{"selector":".noTransactions","messageId":"wallet.transaction.empty","expected":"No transactions yet","layout":"description"},{"selector":".processingNote .isProcessing","messageId":"wallet.transaction.releasePending","expected":"To be released","layout":"status"},{"selector":".processingNote .isProcessing","messageId":"wallet.transaction.processing","expected":"Processing","layout":"status"}]},
{"id":"wallet-transaction-invoice","roots":"[class*=\"TransactionModalInvoiceTab__Container\"]","source":"0wkfy83--dzzz native invoice panel. Invoice values, user notes and download behavior untouched.","slots":[{"selector":".invoiceInfoFieldTitle","messageId":"wallet.transaction.invoice.info","expected":"Invoice info","layout":"field"},{"selector":".invoiceInfoFieldDescription","messageId":"wallet.transaction.invoice.help","expected":"Only applies to invoice related to this specific transaction.","layout":"description"},{"selector":"button .text","messageId":"wallet.transaction.invoice.download","expected":"Download invoice","layout":"action"}]},
{"id":"invoice-info-editor-captions","roots":"[class*=\"InvoiceInfoEditor__Container\"]","source":"0wkfy83--dzzz fixed labels only; input/textarea business values excluded.","slots":[{"selector":".invoiceInfoFieldDescription","messageId":"invoice.editor.customID","expected":"Custom ID","layout":"field"},{"selector":".invoiceInfoFieldTitle","messageId":"invoice.editor.note","expected":"Note","layout":"field"},{"selector":".invoiceInfoFieldDescription","messageId":"invoice.editor.noteHelp","expected":"Only applies to this specific invoice.","layout":"description"}]},
{"id":"invoice-client-panel-caption","roots":"[class*=\"InvoiceClientDetailsPanel__Container\"]","source":"0wkfy83--dzzz fixed BILL TO header, never client business/name/address values.","slots":[{"selector":".invoiceClientInfoHeader >[class*=\"Text__StyledSpan\"]","messageId":"invoice.preview.billTo","expected":"BILL TO","layout":"field"}]},
{"id":"recommended-image-sizes","roots":"[class*=\"RecommendedSizesModal__Container\"]","source":"C c7 image64/69 and dom56; 1r3iavcw-g1md module756072 fixed headers, profile/character table type and limits. Ratios, pixel dimensions and original limits stay native.","slots":[{"selector":".heading","messageId":"media.recommended.title","expected":"Recommended files & sizes","layout":"modal-title"},{"selector":".bodyContent >.smallTopMargin","messageId":"media.recommended.supported","expected":"Supported file types","layout":"description"},{"selector":".bodyContent >.mediumTopMargin","messageId":"media.recommended.formats","expected":"JPG, PNG, and WEBP files are supported. For max file sizes, please reference below:","layout":"description"},{"selector":".bodyContent >.xxLargeTopMargin","messageId":"media.recommended.recommended","expected":"Recommended sizes","layout":"description"},{"selector":".sizeTable td:first-child >[class*=\"Text__StyledSpan\"]","messageId":"media.recommended.allPfps","expected":"All pfps","layout":"description"},{"selector":".sizeTable td:first-child >[class*=\"Text__StyledSpan\"]","messageId":"media.recommended.allBanners","expected":"All profile banners","layout":"description"},{"selector":".sizeTable td:first-child >[class*=\"Text__StyledSpan\"]","messageId":"media.recommended.userPfp","expected":"User pfp","layout":"description"},{"selector":".sizeTable td:first-child >[class*=\"Text__StyledSpan\"]","messageId":"media.recommended.characterPfp","expected":"Character pfp","layout":"description"},{"selector":".sizeTable td:nth-child(2) >[class*=\"Text__StyledSpan\"]","messageId":"media.recommended.under2mb","expected":"under 2mb","layout":"description"},{"selector":".sizeTable td:nth-child(2) >[class*=\"Text__StyledSpan\"]","messageId":"media.recommended.under8mb","expected":"under 8mb","layout":"description"},{"selector":".bodyContent >[class*=\"Text__StyledSpan\"]","messageId":"media.recommended.bannerCrop","expected":"*Banner crop changes depending on screen size","layout":"description"}]},
{"id":"commission-delivery-reference-time","roots":"[class*=\"FinalDeliveryScreen__Container\"] [class*=\"ReferenceItem__ReferenceItemContainer\"]","source":"A next-filetime: 0dm6go0_hp_ut module141479; ReferenceItem reference.created fallback dateTimezone.date is already timezone formatted. Translate only direct timestamp node, never filename or separators.","slots":[{"selector":".descriptors p.description","state":"commission-delivery-file-time","layout":"plain"}]},
{"id":"character-create-profile","roots":"[class*=\"AddCharacterProfileStep__Container\"]","source":"C next-vsona dom-7; 1k5dwunok5k5h Profile step fixed labels/help/create, no data writes or validation behavior changes.","slots":[{"selector":".inputField .labelText","messageId":"character.create.name","expected":"VSONA name","layout":"field"},{"selector":".inputField input","attributes":["placeholder"],"messageId":"character.create.namePlaceholder","expected":"Name","layout":"field"},{"selector":"[class*=\"FieldLabel__Container\"] .labelLine","messageId":"character.create.discovery","expected":"Discovery tag","layout":"field"},{"selector":"[class*=\"FieldLabel__Container\"] .labelDescription","messageId":"character.create.customTagsLater","expected":"You’ll be able to add custom tags later","layout":"description"},{"selector":"button .text","messageId":"character.create.submit","expected":"Create VSONA","layout":"action"},{"selector":"[class*=\"CharacterImageUploadSection\"] button .text","messageId":"character.create.recommendedSizes","expected":"Recommended sizes","layout":"action"}]},
{"id":"expanded-mobile-creator-links","roots":"[class*=\"ExpandedMobileCreatorMenu__Container\"]","source":"D b25 image-9; 3oyt08uju94rn native href destinations and linkText/profileLinkButton; account linkInner handled by shared account menu. D c7 dom-6/12: mobile public groups use linkText, profile uses wishlistOptionDescriptionGroup.title; native footer text components differ from desktop.","slots":[{"selector":"a[href$=\"/creator/portfolio\"] .linkText","messageId":"navigation.creator.portfolio","expected":"Portfolio","layout":"navigation"},{"selector":"a[href$=\"/creator/wallet\"] .linkText","messageId":"navigation.creator.wallet","expected":"Wallet","layout":"navigation"},{"selector":"a[href$=\"/creator/quests\"] .linkText","messageId":"navigation.creator.quests","expected":"Quests","layout":"navigation"},{"selector":"a[href$=\"/creator/commissions\"] .linkText","messageId":"navigation.creator.commissions","expected":"Commissions","layout":"navigation"},{"selector":"a[href$=\"/creator/commissions/services\"] .linkText","messageId":"navigation.creator.services","expected":"Services","layout":"navigation"},{"selector":"a[href$=\"/creator/commissions/workflows\"] .linkText","messageId":"navigation.creator.workflows","expected":"Workflows","layout":"navigation"},{"selector":"a[href$=\"/creator/commissions/forms\"] .linkText","messageId":"navigation.creator.forms","expected":"Forms","layout":"navigation"},{"selector":"a[href$=\"/creator/commissions/policies\"] .linkText","messageId":"navigation.creator.policies","expected":"Policies","layout":"navigation"},{"selector":"a[href$=\"/creator/orders\"] .linkText","messageId":"navigation.creator.orders","expected":"Orders","layout":"navigation"},{"selector":"a[href$=\"/creator/products\"] .linkText","messageId":"navigation.creator.products","expected":"Products","layout":"navigation"},{"selector":"a[href$=\"/creator/bundles\"] .linkText","messageId":"navigation.creator.bundles","expected":"Bundles","layout":"navigation"},{"selector":"a[href$=\"/creator/invites\"] .linkText","messageId":"navigation.invites","expected":"Artist invites","layout":"navigation"},{"selector":"a[href$=\"/settings\"] .linkText","messageId":"account.menu.settings","expected":"Settings","layout":"navigation"},{"selector":".profileLinkButton .text","messageId":"navigation.creator.profile","expected":"Go to my profile","layout":"action"},{"selector":".wishlistOptionDescriptionGroup .title","messageId":"navigation.creator.profile","expected":"Go to my profile","layout":"navigation"},{"selector":".linkText","messageId":"account.menu.back","expected":"Back to VGen","layout":"navigation"},{"selector":".linkText","messageId":"account.menu.requests","expected":"My requests","layout":"navigation"},{"selector":".linkText","messageId":"account.menu.orders","expected":"My orders","layout":"navigation"},{"selector":".linkText","messageId":"account.menu.characters","expected":"Characters","layout":"navigation"},{"selector":".linkText","messageId":"account.menu.saved","expected":"Saved","layout":"navigation"},{"selector":".linkText","messageId":"account.menu.help","expected":"Help","layout":"navigation"},{"selector":".linkText","messageId":"account.menu.logout","expected":"Log out","layout":"navigation"},{"selector":".navLinksHeader >[class*=\"Text__StyledSpan\"]","messageId":"navigation.creator.section.shop","expected":"Shop","layout":"heading"},{"selector":"a >[class*=\"Text__StyledSpan\"]","messageId":"account.menu.about","expected":"About us","layout":"navigation"},{"selector":"a >[class*=\"Text__StyledSpan\"]","messageId":"account.menu.terms","expected":"Terms of service","layout":"navigation"},{"selector":"a >[class*=\"Text__StyledSpan\"]","messageId":"account.menu.privacy","expected":"Privacy policy","layout":"navigation"}]},
{"id":"commission-mobile-heading","roots":"[class*=\"ArtistCommissionMobileNavbar__MobileNavbarTitle\"]","source":"D b25 dom-5 native artist commission mobile title.","slots":[{"selector":":scope","messageId":"navigation.creator.commissions","expected":"Commissions","layout":"heading"}]},
{"id":"commission-mobile-help-banner","roots":".mobileCommissionHelpAlertBar","source":"D b25 dom-5; 0b2ezz63ys2i8 mobile AlertBar fixed title, original help handler retained.","slots":[{"selector":".bar >span","messageId":"commission.help.currentProcess","expected":"How VGen commissions currently work","layout":"description"}]},
{"id":"commission-mobile-filter-labels","roots":"[class*=\"BoardViewFilters__Container\"] .paymentTagsNoteFiltersMobile","source":"D b25 dom-5; 3f6w_ymr5ev0n puts mobile F filter group outside desktop .filters. Fixed system button captions, no user tags or note contents.","slots":[{"selector":".menuController .text,.modalController .text","messageId":"commission.filter.payment","expected":"Payment","layout":"action"},{"selector":".menuController .text,.modalController .text","messageId":"commission.filter.tags","expected":"Tags","layout":"action"},{"selector":".menuController .text,.modalController .text","messageId":"commission.filter.note","expected":"Note to self","layout":"action"}]},
{"id":"product-draft-save","roots":"[class*=\"ProductModal__Container\"] .productControls","source":"C b25 image-60; 0m7o4dsp1bp9z native productControls primary button uses status===DRAFT ? Save draft : Publish. Fixed label only; no status, value or handler change.","slots":[{"selector":"button .text","messageId":"product.editor.saveDraft","expected":"Save draft","layout":"action"}]},
{"id": "service-description-owned-label", "roots": "[class*=\"ServiceModal__Container\"] [class*=\"FieldLabel__Container\"]", "source": "B e883 actual FieldLabel system label/help; 2mhr_xrjb9147 module408937 j/O siblings. Own the label root without relying on serviceTabs forwarding; authored rich text excluded.", "slots": [{"selector": ".labelLine", "state": "service-description-label", "layout": "field"}, {"selector": ".labelDescription", "state": "service-description-help", "layout": "description"}], "exclude": "[class*=\"RequestFormEditor__Container\"]"},
{"id": "service-gallery-add", "roots": "[class*=\"ServiceModal__Container\"] [class*=\"MediaSelectorGallery__Container\"]", "source": "B e883 image164/dom171; 327c_c0vvvscy module431773 fixed addButton Add, not uploader contents.", "slots": [{"selector": ".addButton .text", "messageId": "media.add", "expected": "Add", "layout": "action"}]},
{"id": "verified-showcases-help", "roots": "[class*=\"HowVerifiedShowcasesWorkModal__Container\"]", "source": "A e883 opened read-only help; 34reypeh2-rvi hardcoded title/three paragraphs and verified commission badge, no data mutations.", "slots": [{"selector": ".mainModalContent h2", "messageId": "commission.verifiedShowcase.help.title", "expected": "How verified portfolio showcases work", "layout": "modal-title"}, {"selector": ".mainModalContent >p", "messageId": "commission.verifiedShowcase.help.linked", "expected": "Verified portfolio showcases are showcases linked to verified VGen commissions.", "layout": "description"}, {"selector": ".mainModalContent >p", "messageId": "commission.verifiedShowcase.help.synced", "expected": "All verified media are automatically synced from the related commission and cannot be modified.", "layout": "description"}, {"selector": ".mainModalContent >p", "messageId": "commission.verifiedShowcase.help.report", "expected": "If additional media is added, the client will be notified to report any misrepresentations.", "layout": "description"}, {"selector": ".verifiedBadgeContainer .text", "messageId": "portfolio.showcaseCard.commissionBadge", "expected": "Commission", "layout": "compactBadge"}]},
{"id": "commission-delivery-privacy-note", "roots": "[class*=\"FinalDeliveryScreen__Container\"]", "source": "A e883 verified-media subtitle; 0qjt5ffe_pjzd artist created branch fixed privacy note, not customer-authored content.", "slots": [{"selector": ".inputTitleGroup >.inputGroupSubtitle", "messageId": "commission.verifiedMedia.privacy", "expected": "Respecting any applicable privacy arrangements, the following media have been \"verified\" to represent this commission.", "layout": "description"}]},
{"id": "commission-review-reminders", "roots": "[class*=\"ReviewScreen__BoundingContainer\"],.vg__sc-95584d9d-0,.vg__sc-95584d9d-1", "source": "A e883 reviewAlert; 1j1w0qrhspd8n hardcoded formatter Ask P / P left review, native remaining duration A and public/semi-public visibility. Reminder button text only; never send.", "slots": [{"selector": ".reviewAlertTitle", "state": "commission-review-prompt-title", "layout": "heading"}, {"selector": ".reviewAlertSubtitle", "state": "commission-review-prompt-body", "layout": "description"}, {"selector": ".reviewAlertButtonContainer button .text", "messageId": "commission.review.sendReminder", "expected": "Send reminder", "layout": "action"}, {"selector": ".reviewAlertButtonContainer button .text", "messageId": "commission.review.reminderSent", "expected": "Sent", "layout": "action"}, {"selector": ".hiddenBadgeWrapper .text", "messageId": "commission.review.hidden", "expected": "Currently hidden", "layout": "status"}]},
{"id": "commission-review-hidden-info", "roots": "[class*=\"HiddenReviewInfoModal__TextContainer\"]", "source": "1j1w0qrhspd8n ef read-only visibility explanation; native rule text explicitly says 14 days.", "slots": [{"selector": ".hiddenBadgeWrapper .text", "messageId": "commission.review.hidden", "expected": "Currently hidden", "layout": "status"}, {"selector": "h2", "messageId": "commission.review.hiddenPeriod", "expected": "14 day review period", "layout": "modal-title"}, {"selector": "p", "messageId": "commission.review.hiddenHelp", "expected": "All reviews remain hidden while they go under a 14 day review period. However, if both the artist and client submit their reviews, then the remaining review period will be waived.", "layout": "description"}]},
{"id": "commission-proposal-change-and-review-period", "roots": "[class*=\"CommissionModal__Container\"]", "source": "1bxb-o0s9nqyp proposal Request change dropdown (extension/payment); reviewPeriodEnd alert navigates REVIEW tab; 09jcelrhfji-3 AlertBar renders .bar >span.", "slots": [{"selector": ".inputGroupHeader .selectButtonLabel", "messageId": "commission.change.request", "expected": "Request change", "layout": "action"}, {"selector": ".alertBar .bar >span", "state": "commission-review-period", "layout": "description"}]},
{"id": "requested-showcases-empty", "roots": "[class*=\"ProfileRequestedTabContent__PlaceholderWrapper\"] [class*=\"ProfileTabPlaceholder__Container\"]", "source": "C e883 image-18; 0fnz49ywxfuae ProfileRequestedTabContent empty branch and 0204afnor6hen ProfileTabPlaceholder. Only fixed text, no requested work titles.", "slots": [{"selector": "[class*=\"Text__StyledSpan\"]", "messageId": "profile.requested.empty", "expected": "No requested showcases yet", "layout": "description"}]},
{"id": "commission-verified-media-help", "roots": "[class*=\"HowVerifiedMediaWorksModal__Container\"]", "source": "0qjt5ffe_pjzd q: safe read-only verified media explanation; isBoosted changes badge only. Keep native strong emphasis/list items and original client-review workflow.", "slots": [{"selector": ".mainModalContent >h2", "messageId": "commission.verifiedMedia.help.title", "expected": "How verified media works", "layout": "modal-title"}, {"selector": ".mainModalContent >p", "messageId": "commission.verifiedMedia.help.approval", "expected": "All media uploaded and approved by clients during the final delivery of a VGen commission are tagged with the verified media badge.", "layout": "description"}, {"selector": ".mainModalContent >p", "messageId": "commission.verifiedMedia.help.uses", "expected": "These verified media can then be:", "layout": "description"}, {"selector": ".inlinePoints >li >strong", "messageId": "commission.verifiedMedia.help.individually", "expected": "Individually", "layout": "plain"}, {"selector": ".inlinePoints >li", "messageId": "commission.verifiedMedia.help.samples", "expected": " added to service samples, or", "layout": "plain"}, {"selector": ".inlinePoints >li >strong", "messageId": "commission.verifiedMedia.help.collectively", "expected": "Collectively", "layout": "plain"}, {"selector": ".inlinePoints >li", "messageId": "commission.verifiedMedia.help.showcase", "expected": " used to create a verified portfolio showcase.", "layout": "plain"}, {"selector": ".mainModalContent >p", "messageId": "commission.verifiedMedia.help.additions", "expected": "Adding additional media after final delivery will trigger a client review. Existing verified media cannot be edited.", "layout": "description"}, {"selector": ".alertMessageDescription", "messageId": "commission.delivery.warning", "expected": "Misrepresented work will result in removal and / or penalties", "layout": "description"}]},
{"id": "mobile-creator-discounts-link", "roots": "[class*=\"ExpandedMobileCreatorMenu__Container\"]", "source": "D narrow640 dom-83; 3oyt08uju94rn native fixed /creator/discounts destination, link values/handlers intact.", "slots": [{"selector": ".linkText", "messageId": "navigation.creator.discounts", "expected": "Discounts", "layout": "navigation"}]},
{"id": "mobile-footer-nav-labels", "roots": "[class*=\"FooterNav__Container\"]", "source": "D narrow640 dom-74; 3oyt08uju94rn CreatorStickyFooter items -> 21ggp5t-2visx FooterNav title/label. Only text, no navigation/read actions invoked.", "slots": [{"selector": ".label", "messageId": "navigation.creator.commissions", "expected": "Comms", "layout": "navigation"}, {"selector": ".label", "messageId": "navigation.creator.services", "expected": "Services", "layout": "navigation"}, {"selector": ".label", "messageId": "navigation.creator.portfolio", "expected": "Portfolio", "layout": "navigation"}, {"selector": ".label", "messageId": "notification.heading", "expected": "Notifications", "layout": "navigation"}, {"selector": ".label", "messageId": "mobile.navigation.chats", "expected": "Chats", "layout": "navigation"}, {"selector": ".label", "messageId": "mobile.navigation.more", "expected": "More", "layout": "navigation"}]},
{"id": "quest-progress-fixed-labels", "roots": "[class*=\"QuestProgressDisplay__Container\"]", "source": "D narrow dom-74; 3oyt08uju94rn QuestProgressDisplay card/bar; 03zz9i3jdlgam native starSeller.TITLE=Get your Star (not artist verification). Percent values untouched.", "slots": [{"selector": ".nextText", "messageId": "quests.progress.next", "expected": "Next up:", "layout": "plain"}, {"selector": ".nextText", "messageId": "quests.progress.next", "expected": "Next up", "layout": "plain"}, {"selector": ".barText,.questName", "messageId": "quests.starSeller.initial.title", "expected": "Get your Star", "layout": "plain"}, {"selector": ".readyText", "messageId": "quests.progress.ready", "expected": "READY", "layout": "status"}]},
{"id": "bundle-selection-modal", "roots": "[class*=\"AddBundlesModal__Container\"]", "source": "C ff5 image-140; 045xjlzsoczpn module640938 AddBundlesModal title defaults Add bundles, ProductsScreen passes fixed Featured bundles; save/create and empty state literals. Bundle names/count parameters and handlers preserved.", "slots": [{"selector": "[class*=\"ModalHeader\"] .center >p", "messageId": "products.bundles.heading", "expected": "Featured bundles", "layout": "modal-title"}, {"selector": "[class*=\"ModalHeader\"] .center >p", "messageId": "bundle.picker.add", "expected": "Add bundles", "layout": "modal-title"}, {"selector": "button .text", "messageId": "actions.save", "expected": "Save", "layout": "action"}, {"selector": ".footer button .text", "messageId": "product.bundle.create", "expected": "Create new", "layout": "action"}, {"selector": ".emptyState .title", "messageId": "bundle.picker.empty", "expected": "No bundles yet", "layout": "heading"}, {"selector": ".emptyState .description", "messageId": "bundle.picker.emptyHelp", "expected": "Create bundles to feature them on your profile!", "layout": "description"}, {"selector": ".emptyState button .text", "messageId": "bundle.picker.create", "expected": "Create a bundle", "layout": "action"}]},
{"id": "commission-final-delivery-system", "roots": "[class*=\"FinalDeliveryScreen__Container\"]", "source": "A ff5 original review and 0qjt5ffe_pjzd: fixed delivery/verified media captions, hasBeenAddedToService action caption, modified/created native timezone-formatted timestamps; user files/notes untouched.", "slots": [{"selector": ".inputGroupTitle", "messageId": "commission.detail.delivery", "expected": "Final Delivery", "layout": "heading"}, {"selector": ".inputGroupTitle", "messageId": "commission.delivery.media", "expected": "Verified media", "layout": "heading"}, {"selector": ".verifiedMediaSelector button .text", "messageId": "commission.delivery.addedSample", "expected": "Added to service samples", "layout": "action"}, {"selector": ".verifiedMediaSelector button .text", "messageId": "commission.delivery.addSample", "expected": "Add to service samples", "layout": "action"}, {"selector": ".verifiedWarnings .alertMessageDescription", "messageId": "commission.delivery.warning", "expected": "Misrepresented work will result in removal and / or penalties", "layout": "description"}, {"selector": ".submitButton .text", "messageId": "commission.detail.showcase", "expected": "Edit verified portfolio showcase", "layout": "action"}, {"selector": ".submitButton .text", "messageId": "commission.delivery.createShowcase", "expected": "Add verified portfolio showcase", "layout": "action"}, {"selector": ".verifiedShowcaseButton .text", "messageId": "commission.delivery.showcaseHelp", "expected": "What are verified portfolio showcases?", "layout": "action"}, {"selector": ".inputTitleGroup >.inputGroupSubtitle", "state": "commission-delivery-date", "layout": "plain"}]},
{"id": "notification-empty-and-follow", "roots": "[class*=\"NotificationList__Container\"]", "source": "D notifications dom-23 and native 3x107ep-6vr0s empty state; FollowButton 0evx7v3c3hn_t fixed follow-back caption. No read or follow handlers changed.", "slots": [{"selector": ".noNotificationsState .emptyStateText .title", "messageId": "notification.empty.title", "expected": "Nothing here yet", "layout": "heading"}, {"selector": ".noNotificationsState .emptyStateText .description", "messageId": "notification.empty.help", "expected": "When you get notifications, they'll show up here", "layout": "description"}, {"selector": "[class*=\"FollowButton__StyledButton\"] .text", "messageId": "notification.followBack", "expected": "Follow back", "layout": "action"}]},
{"id": "discount-table-system", "roots": "[class*=\"DiscountsTable__Container\"]", "source": "D discounts MiMo DOM native scope; 42h4_0en19vra table/empty; 3dlq9_renfux- editor and AddServicesModal; 053fiu6w7vtav shared AddDiscountsSection/Modal. Fixed system slots only, user discount names/values excluded.", "slots": [{"selector": ".activeBadgeContainer .text,.mobileBadgeContainer .text,.activeBadge .text", "messageId": "discount.active", "expected": "Active", "layout": "compactBadge"}, {"selector": ".activeBadgeContainer .text,.mobileBadgeContainer .text,.activeBadge .text", "messageId": "discount.inactive", "expected": "Inactive", "layout": "compactBadge"}, {"selector": ".usageDetails >p", "state": "discount-usage-count", "layout": "plain"}, {"selector": ".badgeContainer .text,.mobileBadgeContainer .text", "state": "discount-badge-percent", "layout": "compactBadge"}, {"selector": ".durationContainer >p", "state": "discount-date-range", "layout": "plain"}, {"selector": ".discountActions select", "state": "discount-status-option", "layout": "menu", "select": true}, {"selector": ".mobileBadgeContainer .text", "messageId": "discount.published", "expected": "PUBLISHED", "layout": "compactBadge"}, {"selector": ".mobileBadgeContainer .text", "messageId": "discount.draft", "expected": "DRAFT", "layout": "compactBadge"}]},
{"id": "shared-discount-card-system", "roots": "[class*=\"AddDiscountsSection__Container\"],[class*=\"AddDiscountsModal__Container\"]", "source": "D discounts MiMo DOM native scope; 42h4_0en19vra table/empty; 3dlq9_renfux- editor and AddServicesModal; 053fiu6w7vtav shared AddDiscountsSection/Modal. Fixed system slots only, user discount names/values excluded.", "slots": [{"selector": ".activeBadgeContainer .text,.mobileBadgeContainer .text,.activeBadge .text", "messageId": "discount.active", "expected": "Active", "layout": "compactBadge"}, {"selector": ".activeBadgeContainer .text,.mobileBadgeContainer .text,.activeBadge .text", "messageId": "discount.inactive", "expected": "Inactive", "layout": "compactBadge"}, {"selector": ".discountCard .durationContainer >[class*=\"Text__StyledSpan\"]", "state": "discount-date-range", "layout": "plain"}, {"selector": ".durationContainer >[class*=\"Text__StyledSpan\"]", "messageId": "discount.ended", "expected": "Sale ended", "layout": "plain"}, {"selector": ".discountCard [class*=\"Badge__Container\"] .text", "state": "discount-badge-percent", "layout": "compactBadge"}, {"selector": ".discountActions select", "state": "discount-status-option", "layout": "menu", "select": true}, {"selector": ".statusBadge .text", "messageId": "discount.published", "expected": "PUBLISHED", "layout": "compactBadge"}, {"selector": "[class*=\"ModalHeader\"] .center >p", "messageId": "discount.picker.title", "expected": "Add discount", "layout": "modal-title"}, {"selector": "button .text", "messageId": "actions.save", "expected": "Save", "layout": "action"}]},
{"id": "discount-editor-remaining", "roots": "[class*=\"DiscountModal__Container\"]", "source": "D discounts MiMo DOM native scope; 42h4_0en19vra table/empty; 3dlq9_renfux- editor and AddServicesModal; 053fiu6w7vtav shared AddDiscountsSection/Modal. Fixed system slots only, user discount names/values excluded.", "slots": [{"selector": ".activeBadgeContainer .text,.mobileBadgeContainer .text,.activeBadge .text,.badgeContainer .text", "messageId": "discount.active", "expected": "Active", "layout": "compactBadge"}, {"selector": ".activeBadgeContainer .text,.mobileBadgeContainer .text,.activeBadge .text,.badgeContainer .text", "messageId": "discount.inactive", "expected": "Inactive", "layout": "compactBadge"}, {"selector": ".publishedAt", "state": "discount-published-date", "layout": "description"}, {"selector": ".tabsContainer .tabTitle", "messageId": "discount.products", "expected": "Products", "layout": "navigation"}, {"selector": ".tabsContainer .tabTitle", "messageId": "discount.services", "expected": "Services", "layout": "navigation"}]},
{"id": "discount-safe-confirm", "roots": ":is(.vg__sc-249d7c51-0,[class*=\"ConfirmModalContent__Container\"])", "source": "D discounts MiMo DOM native scope; 42h4_0en19vra table/empty; 3dlq9_renfux- editor and AddServicesModal; 053fiu6w7vtav shared AddDiscountsSection/Modal. Fixed system slots only, user discount names/values excluded.", "slots": [{"selector": "h2", "state": "discount-delete-title", "layout": "modal-title"}, {"selector": ".subheading,.subHeading", "state": "discount-delete-description", "layout": "description"}, {"selector": "button .text", "state": "discount-delete-action", "layout": "action"}]},
{"id": "discount-service-picker", "roots": "[class*=\"AddServicesModal__Container\"]", "source": "D discounts MiMo DOM native scope; 42h4_0en19vra table/empty; 3dlq9_renfux- editor and AddServicesModal; 053fiu6w7vtav shared AddDiscountsSection/Modal. Fixed system slots only, user discount names/values excluded.", "slots": [{"selector": "[class*=\"ModalHeader\"] .center >p", "messageId": "discount.addServices", "expected": "Add services", "layout": "modal-title"}, {"selector": "button .text", "messageId": "actions.save", "expected": "Save", "layout": "action"}, {"selector": ".categorySelectAll", "messageId": "bundle.products.selectAll", "expected": "Select all", "layout": "action"}]},
{"id": "discount-empty-and-mobile", "roots": "[class*=\"discounts__Container\"]", "source": "D discounts MiMo DOM native scope; 42h4_0en19vra table/empty; 3dlq9_renfux- editor and AddServicesModal; 053fiu6w7vtav shared AddDiscountsSection/Modal. Fixed system slots only, user discount names/values excluded.", "slots": [{"selector": "[class*=\"CreatorDashboardPlaceholder__Container\"] >div >p", "messageId": "discount.empty", "expected": "No discounts yet... but let’s change that!", "layout": "description"}, {"selector": "[class*=\"CreatorDashboardPlaceholder__Container\"] button .text", "messageId": "discount.create", "expected": "New discount", "layout": "action"}, {"selector": ".mobileNavbar h1", "messageId": "navigation.creator.discounts", "expected": "Discounts", "layout": "heading"}, {"selector": ".mobileNavbar button .text", "messageId": "discount.create", "expected": "Add", "layout": "action"}]},
{"id": "commission-completed-detail-actions", "roots": "[class*=\"CommissionModal__Container\"],.vg__sc-4c2cde4-1", "source": "A completed-detail MiMo dom-43/60/62; 27otli562eqil COMMISSION_MODAL native tabs; 1bxb-o0s9nqyp completed actions; 1j1w0qrhspd8n reviewFor/isClient/otherDisplayName system review template. User review/private note bodies excluded.", "slots": [{"selector":".modalHeaderControls button .text","messageId":"feedback.leaveReview","expected":"Leave a review","layout":"action"}, {"selector": ".serviceInputColumn [role=\"tab\"] .tabTitle", "messageId": "commission.detail.details", "expected": "Details", "layout": "navigation"}, {"selector": ".serviceInputColumn [role=\"tab\"] .tabTitle", "messageId": "commission.detail.delivery", "expected": "Final delivery", "layout": "navigation"}, {"selector": ".serviceInputColumn [role=\"tab\"] .tabTitle", "messageId": "commission.detail.review", "expected": "Review", "layout": "navigation"}, {"selector": ".sideControlButtons button .text", "messageId": "commission.detail.archive", "expected": "Archive", "layout": "action"}, {"selector": ".sideControlButtons button .text", "messageId": "commission.detail.archived", "expected": "Archived", "layout": "action"}, {"selector": ".modalHeaderControls button .text", "messageId": "commission.detail.addToPortfolio", "expected": "Add to portfolio", "layout": "action"}, {"selector": ".modalHeaderControls button .text", "messageId": "commission.detail.showcase", "expected": "Edit verified showcase", "layout": "action"}, {"selector": ".downloadAllButton .text", "messageId": "commission.detail.download", "expected": "Download all files", "layout": "action"}, {"selector": "[class*=\"FinalDeliveryScreen__Container\"] .submitButton .text", "messageId": "commission.detail.addDelivery", "expected": "Add new", "layout": "action"}]},
{"id": "commission-finished-review-system", "roots": "[class*=\"ReviewScreen__Container\"],.vg__sc-95584d9d-0,.vg__sc-95584d9d-1", "source": "A completed-detail MiMo dom-43/60/62; 27otli562eqil COMMISSION_MODAL native tabs; 1bxb-o0s9nqyp completed actions; 1j1w0qrhspd8n reviewFor/isClient/otherDisplayName system review template. User review/private note bodies excluded.", "slots": [{"selector": ".reviewGroupTitle", "state": "commission-review-heading", "layout": "heading"}, {"selector": ".reviewGroupSubtitle", "state": "commission-review-subtitle", "layout": "description"}, {"selector": ".anonymizeSwitchGroup .anonymizeSwitchGroupLabel", "messageId": "commission.review.anonymizePublic", "expected": "Anonymize public review", "layout": "field"}, {"selector": ".anonymizeSwitchGroup .anonymizeSwitchGroupLabel", "messageId": "commission.review.anonymizeSemi", "expected": "Anonymize semi-public review", "layout": "field"}, {"selector": ".wouldRecommend", "messageId": "clientReviews.recommend", "expected": "Recommend", "layout": "plain"}, {"selector": ".ratingGroup >p", "state": "client-review-month", "layout": "plain"}, {"selector": ".sectionHeader", "messageId": "commission.review.difficulties", "expected": "Difficulties:", "layout": "field"}, {"selector": ".privateNote .information", "messageId": "commission.review.private", "expected": "Private note", "layout": "field"}, {"selector": ".tagsListItem:not(.difficulty) .tagName", "state": "commission-review-notable", "layout": "compactBadge"}]},
{"id":"character-relation-filter","roots":"[class*=\"ProfileCharactersTab__StyledCharacterRelationFilterTextToggle\"],.vg__sc-57074fb7-1,.relationshipFilterToggle:is([class*=\"TextToggle__Container\"],.vg__sc-e852f56c-0),[class*=\"CharactersScreenSortModal__Container\"],.vg__sc-e6f78df7-0","source":"Native character-relation choices in profile header, public CharactersScreen TextToggle and mobile CharactersScreenSortModal (15k22zd0-vc1q / 01-nl2mpq4q12). Translate stock labels only; native radio values and owner content are untouched.","slots":[{"selector":".option:has(>input[type=\"radio\"][value=\"Owner\"]) >div >p.title,.menuRadioButton:has(input[type=\"radio\"][value=\"Owner\"])","messageId":"character.relation.owner","expected":"Owner","layout":"navigation"},{"selector":".option:has(>input[type=\"radio\"][value=\"Creator\"]) >div >p.title,.menuRadioButton:has(input[type=\"radio\"][value=\"Creator\"])","messageId":"character.relation.creator","expected":"Creator","layout":"navigation"},{"selector":".option:has(>input[type=\"radio\"][value=\"Curator\"]) >div >p.title,.menuRadioButton:has(input[type=\"radio\"][value=\"Curator\"])","messageId":"character.relation.curator","expected":"Curator","layout":"navigation"}]},
{"id": "native-chronological-sort", "roots": "[class*=\"SortDropdown__SortDowndownValueText\"],[class*=\"SortDropdown__OptionText\"]", "source": "C e883 dom-36/39; 07tla6-gnbqfe SortDropdown value/options and option React key; 0fnz49ywxfuae canonical latest/oldest choices. Preserve values and handlers, includes portal options.", "slots": [{"selector": ":scope", "state": "native-chronological-sort", "layout": "navigation"}]},
{"id": "service-addon-standard-licenses", "roots": "[class*=\"ServiceModal__Container\"] .addOnsSummaryAccordionContent [class*=\"LineItemCard__Container\"]", "source": "B image-102; 2mhr_xrjb9147.js uses LineItemCard labels, 29-yh7048jx_n.js module443511 key is questionIndex q-licenseIndex. Resolve original requestForm field, not label text; additional/custom/choice names stay user content.", "slots": [{"selector": ".lineItem >div:first-child >[class*=\"Text__StyledSpan\"]:last-child", "state": "service-addon-standard-license", "layout": "field"}]},
{"id": "category-empty-title", "roots": "[class*=\"CategoryModal__Container\"]", "source": "C a18 image-34; 045xjlzsoczpn CategoryModal name || isEditing Edit folder || New folder fallback. Nonempty user folder name preserved.", "slots": [{"selector": ".categoryName", "state": "category-empty-title", "layout": "modal-title"}]},
{"id": "product-bundle-actions", "roots": "[class*=\"ProductBundlesSection__Container\"]", "source": "C a18 product image-76 fixed add-to-existing/create-new bundle actions in native 0m7o4dsp1bp9z ProductBundlesSection; bundle names excluded.", "slots": [{"selector": "button .text", "messageId": "product.bundle.addExisting", "expected": "Add to existing", "layout": "action"}, {"selector": "button .text", "messageId": "product.bundle.create", "expected": "Create new", "layout": "action"}]},
{"id": "product-related-service-placeholder", "roots": "[class*=\"ProductModal__Container\"]", "source": "C a18 product select disabled empty Choose existing service placeholder; actual selected service names/values unchanged.", "slots": [{"selector": "select", "select": true, "state": "product-related-service-placeholder", "layout": "field"}]},
{"id": "collection-card-counters", "roots": "[class*=\"ServiceListGalleryCard__CardSubtitle\"]", "source": "C source-139 0t58p859cdtl0: metadata.totalCount/artistsCount render as fixed Fragment count/save(s)/bullet/count/artist(s); collection title is separate user content.", "slots": [{"selector": ":scope", "state": "collection-card-counts", "layout": "plain"}]},
{"id": "character-list-controls", "roots": "[class*=\"CharactersScreen__Container\"],[class*=\"ProfileCharactersTab__TabHeaderContainer\"]", "source": "C dom-129 .stateSelect options DRAFT/UNLISTED/PUBLISHED; 0fnz49ywxfuae ts fixed Add character action. No selection/value/role changes.", "slots": [{"selector": ".stateSelect select,select.stateSelect", "select": true, "state": "character-status-option", "layout": "status"}, {"selector": "button .text,a .text", "messageId": "character.create", "expected": "Add character", "layout": "action"}]},
{id:"account-menu-profile-link",roots:'[class*="ExpandedCreatorNavMenu__Container"],[class*="ExpandedProfileNavMenu__Container"]',source:"D a18 image-77: top fixed Profile link; public user label unchanged",slots:[{selector:".mainLinks >li:first-child .linkInner",messageId:"account.menu.profile",expected:"Profile",layout:"menu"}]},
{"id": "license-info-modal-system", "roots": "[class*=\"LicenseInfoModal__Container\"]", "source": "B Form source-50; 3sweye3pwppm6.js native variant and standard section IDs own legal explanation rows. Standard permission order is fixed per section/label; custom license names and bodies excluded.", "slots": [{"selector": ".pricePerLicenseOuterContainer >[class*=\"Text__StyledSpan\"]:first-child", "messageId": "license.info.available", "expected": "Available licenses", "layout": "modal-title"}, {"selector": ".pricePerLicenseOuterContainer >.infoSubheader", "state": "license-info-intro", "layout": "description"}, {"selector": ".vgenStandardLicensesHeader >[class*=\"Text__StyledSpan\"]", "messageId": "license.info.standard", "expected": "VGen Standard Licenses", "layout": "field"}, {"selector": ".accordionSectionHeader [class*=\"Text__StyledSpan\"]:not(.infoSubheader)", "state": "license-info-standard-name", "layout": "field"}, {"selector": ".accordionSectionHeader .infoSubheader", "state": "license-info-standard-help", "layout": "description"}, {"selector": "[class*=\"LicenseInfoModal__DetailContainer\"] >:first-child", "state": "license-info-detail-label", "layout": "field"}, {"selector": "[class*=\"LicenseInfoModal__DetailContainer\"] >:nth-child(2)", "state": "license-info-licensee", "layout": "plain"}, {"selector": "[class*=\"LicenseInfoModal__CommercialUsePermissionRowContainer\"] >[class*=\"Text__StyledSpan\"]", "state": "license-info-permission", "layout": "description"}, {"selector": ".customLicensesHeader >[class*=\"Text__StyledSpan\"]", "state": "license-info-custom-heading", "layout": "field"}]},
{"id": "invoice-preview-fixed-captions", "roots": "[class*=\"InvoicePreview__Container\"]", "source": "D source-57 3hs9314f1ly90 InvoicePreview fixed headers/help. Company/client/address/email/note body are user/example values and remain unchanged; no invoice write/export.", "slots": [{"selector": ".header", "messageId": "invoice.preview.from", "expected": "FROM", "layout": "field"}, {"selector": ".header", "messageId": "invoice.preview.billTo", "expected": "BILL TO", "layout": "field"}, {"selector": ".header", "messageId": "invoice.preview.note", "expected": "NOTE", "layout": "field"}, {"selector": ".previewSectionColumn >[class*=\"Text__StyledSpan\"]", "messageId": "invoice.preview.help", "expected": "Have an invoice or billing question?", "layout": "description"}, {"selector": ".previewSectionColumn >[class*=\"Text__StyledSpan\"] >u", "messageId": "invoice.preview.contact", "expected": "Contact us", "layout": "action"}]},
{"id": "account-menu-secondary", "roots": "[class*=\"ExpandedCreatorNavMenu__Container\"],[class*=\"ExpandedProfileNavMenu__Container\"],[class*=\"NavMenuFooter__Container\"],[class*=\"MobileAccountModal__Container\"],[class*=\"ExpandedMobileCreatorMenu__Container\"]", "source": "D dom-12; native 3oyt08uju94rn.js fixed mainLinks destinations and logout, 0t58p859cdtl0.js native footerLinks/theme/preferences. Labels only, no handlers/values changed.", "slots": [{"selector": "a[href=\"https://vgen.co\"] .linkInner,a[href=\"https://vgen.co/\"] .linkInner,a[href=\"/\"] .linkInner", "messageId": "account.menu.back", "expected": "Back to VGen", "layout": "menu"}, {"selector": "a[href$=\"/characters\"] .linkInner", "messageId": "account.menu.characters", "expected": "Characters", "layout": "menu"}, {"selector": "a[href$=\"/saved\"] .linkInner", "messageId": "account.menu.saved", "expected": "Saved", "layout": "menu"}, {"selector": ".mainLinks a[target=\"_blank\"] .linkInner", "messageId": "account.menu.help", "expected": "Help", "layout": "menu"}, {"selector": ".mainLinks >li >.linkInner,button .text", "messageId": "account.menu.logout", "expected": "Log out", "layout": "menu"}, {"selector": ".contentPreferencesButton .text", "messageId": "account.menu.preferences", "expected": "Content preferences", "layout": "menu"}, {"selector": ".themeSelector .title", "messageId": "account.menu.system", "expected": "System", "layout": "menu"}, {"selector": ":is(.footerLinks,.subLinks) >li:first-child a >[class*=\"Text__StyledSpan\"]", "messageId": "account.menu.about", "expected": "About us", "layout": "menu"}, {"selector": ":is(.footerLinks,.subLinks) .multilink >a:first-child >[class*=\"Text__StyledSpan\"]", "messageId": "account.menu.terms", "expected": "Terms of service", "layout": "menu"}, {"selector": ":is(.footerLinks,.subLinks) .multilink >a:nth-child(2) >[class*=\"Text__StyledSpan\"]", "messageId": "account.menu.privacy", "expected": "Privacy policy", "layout": "menu"}]},
{"id": "form-field-editor-controls", "roots": "[class*=\"RequestFormEditor__Container\"]", "source": "B Form source-42 and 3atac242r-es0 native BaseField fixed controls; user question/description/input values not targeted", "slots": [{"selector": ".questionFooter .controlLabel", "messageId": "form.field.required", "expected": "Required", "layout": "field"}, {"selector": ".addDescriptionButton .text", "messageId": "form.field.description", "expected": "Description", "layout": "action"}]},
{"id": "form-choice-editor-controls", "roots": "[class*=\"ChoicesField__Container\"]", "source": "B source-74/75 native maxChoices value1/0 and choicesButtons fixed siblings; actual option labels remain user content", "slots": [{"selector": ".maxChoicesContainer >.controlLabel", "messageId": "form.field.choose", "expected": "Choose", "layout": "field"}, {"selector": ".maxChoicesContainer .option:has(input[value=\"1\"]) .title", "messageId": "form.field.chooseOne", "expected": "one", "layout": "navigation"}, {"selector": ".maxChoicesContainer .option:has(input[value=\"0\"]) .title", "messageId": "form.field.chooseMany", "expected": "multiple", "layout": "navigation"}, {"selector": ".choicesButtons >button:first-child .text", "messageId": "form.field.addOption", "expected": "Add option", "layout": "action"}, {"selector": ".choicesButtons >button:nth-child(2) .text", "messageId": "form.field.addOther", "expected": "Add other", "layout": "action"}, {"selector": "input:disabled[placeholder]", "messageId": "form.field.other", "expected": "Other", "layout": "field", "attributes": ["placeholder"]}]},
{"id": "form-license-editor-guidance", "roots": "[class*=\"LicensesField__Container\"]", "source": "B source-87 and 3atac242r-es0 licenseSwitchContainer is standard non-additional fragment keyed license.key; name and description native props. Custom licenses and actual question fields excluded.", "slots": [{"selector": ".helpLicenseBarHeader >[class*=\"Text__StyledSpan\"]", "messageId": "form.licenseHelp.heading", "expected": "How to use", "layout": "field"}, {"selector": ".helpLicenseBarText li >[class*=\"Text__StyledSpan\"]", "messageId": "form.licenseHelp.uses", "expected": "Choose all the ways clients are allowed to use their commission (included in base price or not)", "layout": "description"}, {"selector": ".helpLicenseBarText li >[class*=\"Text__StyledSpan\"]", "messageId": "form.licenseHelp.cost", "expected": "Turn on “Extra cost” for the uses that require it", "layout": "description"}, {"selector": ".helpLicenseBarText li >[class*=\"Text__StyledSpan\"]", "messageId": "form.licenseHelp.custom", "expected": "Add any “Custom” licenses (these will not be filterable)", "layout": "description"}, {"selector": ".helpLicenseBarText li >[class*=\"Text__StyledSpan\"]", "messageId": "form.licenseHelp.other", "expected": "Add “Other” option if you’d be open to other licenses", "layout": "description"}, {"selector": "button.addMoreButton .text", "messageId": "form.licenses.custom", "expected": "Add custom", "layout": "action"}, {"selector": "button.addMoreButton .text", "messageId": "form.licenses.other", "expected": "Add \"Other\"", "layout": "action"}, {"selector": "input:disabled[placeholder]", "messageId": "form.licenses.otherPlaceholder", "expected": "Other (additional fees may apply)", "layout": "field", "attributes": ["placeholder"]}, {"selector": ".licenseSwitchContainer :is(span,p)", "state": "form-standard-license", "layout": "field"}, {"selector": ".licenseSwitchContainer :is(span,p)", "state": "form-license-editor-help", "layout": "description"}]},
{"id": "native-rich-content-metadata", "roots": "[class*=\"ContentBox__Container\"],[class*=\"ContentExpandedModal__Container\"]", "source": "A dom-160; 044l4zvain6k7 module105973 native richTextValue/displayName/heading/subHeading metadata only; rich text body never changed", "exclude": ".policyText,[contenteditable]", "slots": [{"selector": ".policyHeadingGroup >.policyHeading", "state": "content-box-heading", "layout": "heading"}, {"selector": ".policyHeadingGroup >.policyUpdated", "state": "content-box-updated", "layout": "plain"}]},
{"id": "client-reviews-preview", "roots": "[class*=\"ClientReviewsPreview__Container\"]", "source": "A dom-160; 1bxb-o0s9nqyp t1 clientReviewStats count + first native clientReviews notables/difficulties; no customer text or percent changed", "slots": [{"selector": ".arrowButtonText", "messageId": "clientReviews.all", "expected": "See all", "layout": "action"}, {"selector": ".wouldRecommend", "messageId": "clientReviews.recommend", "expected": "Recommend", "layout": "plain"}, {"selector": ".clientReviewsCount", "state": "client-review-count", "layout": "plain"}, {"selector": ".mostRecentReviewInfo", "state": "client-review-month", "layout": "plain"}, {"selector": ".tagsListItem .tagName", "state": "review-notable-label", "layout": "compactBadge"}]},
{"id": "product-editor-discount", "roots": "[class*=\"ProductModal__Container\"] .discountPriceContainer", "source": "C product source 0m7o4dsp1bp9z.js same percent discount template and Discount fallback; preserve prices", "slots": [{"selector": "button .text", "state": "editor-discount-label", "layout": "action"}]},
{"id": "product-delete-confirm", "roots": "[class*=\"ConfirmModalContent__Container\"]", "source": "C product dom-58/image-62 and 0m7o4dsp1bp9z native deletion subHeading/confirmation props; opening only, no delete action invoked", "slots": [{"selector": "h2", "state": "product-delete-title", "layout": "modal-title"}, {"selector": ".subHeading", "state": "product-delete-description", "layout": "description"}, {"selector": ".lowerControls button .text", "state": "product-delete-confirm", "layout": "action"}, {"selector": ".lowerControls button .text", "state": "product-delete-cancel", "layout": "action"}]},
{"id": "product-pricing-help", "roots": "[class*=\"ProductPricingTypeInfoModal__Container\"]", "source": "C product source 0m7o4dsp1bp9z i6: native bool state initialized by initialHasVariants owns simple/advanced two info cards; tabs are local view only", "slots": [{"selector": ".modalTitle", "messageId": "product.pricingHelp.title", "expected": "Price your product with ease", "layout": "modal-title"}, {"selector": ".option:has(input[value=\"false\"]) .title", "messageId": "product.editor.toggle.false", "expected": "Simple", "layout": "navigation"}, {"selector": ".option:has(input[value=\"true\"]) .title", "messageId": "product.editor.toggle.true", "expected": "Advanced", "layout": "navigation"}, {"selector": ".infoContainer >:first-child", "state": "product-pricing-help-title", "layout": "field"}, {"selector": ".infoContainer >:nth-child(2)", "state": "product-pricing-help-body", "layout": "description"}]},
  {id:'native-visibility-tooltip',roots:'[class*="VisibilityIconButton__StyledVisibilityIconButton"]',source:'C ManageTags DOM; 0heiyexf2l7f2.js native isVisible controls default Hide/Show title; explicit caller titles preserved',slots:[{selector:':scope',state:'native-visibility-tooltip',attributes:['title'],bilingualAttribute:'append',layout:'plain'}]},
  {
    "id": "portfolio-bulk-dialog",
    "roots": ":is([class*=\"ModalBase__StyledReactModal\"],.vg__sc-cf8b5bd2-0,.ReactModal__Content):has(:is([class*=\"BaseBulkEditShowcasesModal__Container\"],.vg__sc-6475ca63-1))",
    "source": "Native 11wdx3e-2gui8 BulkEditShowcasesModal and shared status, tag, discovery, VSONA, sensitive-content forms. Fixed UI only; no submitted values, tag names, character titles, input values or callbacks.",
    "slots": [
      {
        "selector": ":is([class*=\"BaseBulkEditShowcasesModal__Container\"],.vg__sc-6475ca63-1) :is([class*=\"InputFieldAutocomplete__Container\"],.vg__sc-23b5b92f-0) :is([class*=\"FieldLabel__Container\"],.vg__sc-f50eea68-0) .labelLine, :is([class*=\"BaseBulkEditShowcasesModal__Container\"],.vg__sc-6475ca63-1) :is([class*=\"InputFieldAutocomplete__Container\"],.vg__sc-23b5b92f-0) :is([class*=\"FieldLabel__Container\"],.vg__sc-f50eea68-0) .labelLine > :not(.tipText)",
        "messageId": "showcase.tags.label",
        "expected": "Search tags",
        "layout": "field"
      },
      {
        "selector": ":is([class*=\"BaseBulkEditShowcasesModal__Container\"],.vg__sc-6475ca63-1) :is([class*=\"InputFieldAutocomplete__Container\"],.vg__sc-23b5b92f-0) :is([class*=\"FieldLabel__Container\"],.vg__sc-f50eea68-0) .labelLine > .tipText",
        "messageId": "vsona.galleryEditor.maxTags",
        "expected": "Max 20",
        "layout": "description"
      },
      {
        "selector": ":is([class*=\"BaseBulkEditShowcasesModal__Container\"],.vg__sc-6475ca63-1) :is([class*=\"TagSearch__StringSuggesterContainer\"],.vg__sc-26c3c287-2) .suggestedText:not(.comma)",
        "messageId": "service.tags.suggested",
        "expected": "Suggested",
        "layout": "description"
      },
      {
        "selector": ":is([class*=\"BaseBulkEditShowcasesModal__Container\"],.vg__sc-6475ca63-1) :is([class*=\"BulkEditShowcaseTagsModal__ShowcaseItemContainer\"],.vg__sc-125ade44-1) > :is(p,span)",
        "messageId": "portfolio.bulk.dialog.noIndividualTags",
        "expected": "No unique individual showcase tags",
        "layout": "description"
      },
      {
        "selector": ":is([class*=\"BaseBulkEditShowcasesModal__Container\"],.vg__sc-6475ca63-1) :is([class*=\"BulkEditShowcaseTagsModal__ShowcaseItemContainer\"],.vg__sc-125ade44-1) > :is(p,span)",
        "messageId": "portfolio.bulk.dialog.noTags",
        "expected": "No showcase tags currently",
        "layout": "description"
      },
      {
        "selector": "[class*=\"BaseBulkEditShowcasesModal__FooterContainer\"] button .text,.vg__sc-6475ca63-2 button .text",
        "messageId": "portfolio.bulk.dialog.apply",
        "expected": "Apply to all",
        "layout": "action"
      },
      {
        "selector": "[class*=\"ModalHeader__Header\"] .center > p.bold,.vg__sc-cc0b1ec-0 .center > p.bold",
        "messageId": "portfolio.bulk.dialog.search",
        "expected": "Edit search tags",
        "layout": "heading"
      },
      {
        "selector": "[class*=\"ModalHeader__Header\"] .center > p.bold,.vg__sc-cc0b1ec-0 .center > p.bold",
        "messageId": "portfolio.bulk.dialog.characters",
        "expected": "Tag VSONA",
        "layout": "heading"
      },
      {
        "selector": "[class*=\"ModalHeader__Header\"] .center > p.bold,.vg__sc-cc0b1ec-0 .center > p.bold",
        "messageId": "portfolio.bulk.dialog.sensitive",
        "expected": "Tag sensitive content",
        "layout": "heading"
      },
      {
        "selector": ":is([class*=\"BaseBulkEditShowcasesModal__Container\"],.vg__sc-6475ca63-1) :is([class*=\"FieldLabel__Container\"],.vg__sc-f50eea68-0) .labelLine",
        "messageId": "portfolio.bulk.dialog.sharedTags",
        "expected": "Shared tags across showcases",
        "layout": "field"
      },
      {
        "selector": ":is([class*=\"BaseBulkEditShowcasesModal__Container\"],.vg__sc-6475ca63-1) :is([class*=\"FieldLabel__Container\"],.vg__sc-f50eea68-0) .labelLine",
        "messageId": "portfolio.bulk.dialog.individualTags",
        "expected": "Specific individual showcase tags",
        "layout": "field"
      },
      {
        "selector": "[class*=\"Alert__Container\"] .message",
        "messageId": "portfolio.bulk.dialog.discoveryHelp",
        "expected": "Tagging correctly make it easier for showcases to be found on VGen",
        "layout": "description"
      },
      {
        "selector": "[class*=\"BulkEditShowcaseDiscoveryTagsModal__ShowcaseOptionHeader\"] > div > span:first-child,.vg__sc-21f08bd5-3 > div > span:first-child",
        "messageId": "portfolio.bulk.dialog.currentTags",
        "expected": "Current tag(s):",
        "layout": "status"
      },
      {
        "selector": ":is([class*=\"BulkEditShowcaseDiscoveryTagsModal__ShowcaseOptionHeader\"],.vg__sc-21f08bd5-3) .tipText",
        "messageId": "portfolio.bulk.dialog.chooseMultiple",
        "expected": "Choose all that apply",
        "layout": "description"
      },
      {
        "selector": ":is([class*=\"BulkEditShowcaseDiscoveryTagsModal__ShowcaseOptionHeader\"],.vg__sc-21f08bd5-3) .tipText",
        "messageId": "portfolio.bulk.dialog.chooseOne",
        "expected": "Choose 1",
        "layout": "description"
      },
      {
        "selector": ":is([class*=\"BulkEditShowcaseDiscoveryTagsModal__ShowcaseOptionHeader\"],.vg__sc-21f08bd5-3) .tipText",
        "messageId": "portfolio.bulk.dialog.requiredMultiple",
        "expected": "*Required, Choose all that apply",
        "layout": "description"
      },
      {
        "selector": ":is([class*=\"BulkEditShowcaseDiscoveryTagsModal__ShowcaseOptionHeader\"],.vg__sc-21f08bd5-3) .tipText",
        "messageId": "portfolio.bulk.dialog.requiredOne",
        "expected": "*Required, Choose 1",
        "layout": "description"
      },
      {
        "selector": ":is([class*=\"BaseBulkEditShowcasesModal__Container\"],.vg__sc-6475ca63-1) :is([class*=\"FieldLabel__Container\"],.vg__sc-f50eea68-0) .labelLine",
        "messageId": "portfolio.bulk.dialog.currentCharacters",
        "expected": "Current tagged VSONAs",
        "layout": "field"
      },
      {
        "selector": "[class*=\"TextToggle__\"] :is(label,button) :is(.text,span)",
        "messageId": "portfolio.bulk.dialog.myVsona",
        "expected": "My VSONA",
        "layout": "action"
      },
      {
        "selector": "[class*=\"TextToggle__\"] :is(label,button) :is(.text,span)",
        "messageId": "portfolio.bulk.dialog.byUrl",
        "expected": "Add by URL",
        "layout": "action"
      },
      {
        "selector": "[class*=\"TagMyCharacter__StyledEmptyState\"] :is(p,span,.description)",
        "messageId": "portfolio.bulk.dialog.characterEmptyHelp",
        "expected": "When you create character profiles, they’ll show up here",
        "layout": "description"
      },
      {
        "selector": ":is([class*=\"BaseBulkEditShowcasesModal__Container\"],.vg__sc-6475ca63-1) :is([class*=\"FieldLabel__Container\"],.vg__sc-f50eea68-0) .labelLine",
        "messageId": "portfolio.bulk.dialog.sensitivityHelp",
        "expected": "Choose all options that apply to the selected showcases",
        "layout": "description"
      },
      {
        "selector": "[class*=\"BulkEditShowcaseContentWarningsModal__OtherLabelInputField\"] input,.vg__sc-3d62d4c4-2 input",
        "messageId": "portfolio.bulk.dialog.otherLabel",
        "expected": "Optional label (phobias, etc)",
        "layout": "plain",
        "attributes": [
          "placeholder"
        ]
      },
      {
        "selector": "[class*=\"BaseBulkEditShowcasesModal__Container\"] :is(p,span),.vg__sc-6475ca63-1 :is(p,span)",
        "messageId": "portfolio.bulk.dialog.ageHelp",
        "expected": "Users under 18 years old are not allowed to create mature content on VGen",
        "layout": "description"
      },
      {
        "selector": "[class*=\"BulkEditShowcaseContentWarningsModal__HelpGuideText\"] a > span,.vg__sc-3d62d4c4-3 a > span",
        "messageId": "portfolio.bulk.dialog.sensitiveGuide",
        "expected": "How to tag Sensitive Content on VGen",
        "layout": "action"
      },
      {
        "selector": ":is([class*=\"BulkEditShowcaseContentWarningsModal__StyledCheckbox\"],.vg__sc-3d62d4c4-4) :is([class*=\"Text__StyledSpan\"],span)",
        "messageId": "portfolio.bulk.dialog.nonSexual",
        "expected": "(non-sexual)",
        "layout": "description"
      },
      {
        "selector": "[class*=\"ModalHeader__Header\"] .center > p.bold,.vg__sc-cc0b1ec-0 .center > p.bold",
        "messageId": "portfolio.bulk.status",
        "expected": "Change status",
        "layout": "heading"
      },
      {
        "selector": "[class*=\"ModalHeader__Header\"] .center > p.bold,.vg__sc-cc0b1ec-0 .center > p.bold",
        "messageId": "portfolio.bulk.discovery",
        "expected": "Edit discovery tags",
        "layout": "heading"
      },
      {
        "selector": ".sectionLabel",
        "messageId": "settings.content.mature",
        "expected": "Mature content",
        "layout": "field"
      },
      {
        "selector": ".sectionLabel",
        "messageId": "settings.content.sensitive",
        "expected": "Sensitivities",
        "layout": "field"
      },
      {
        "selector": "[class*=\"TagMyCharacter__StyledEmptyState\"] :is(p,span,.title)",
        "messageId": "notification.empty.title",
        "expected": "Nothing here yet",
        "layout": "heading"
      },
      {
        "selector": "[class*=\"InputFieldAutocomplete__Container\"] input,.vg__sc-23b5b92f-0 input",
        "messageId": "showcase.tags.placeholder",
        "expected": "Add tags...",
        "layout": "plain",
        "attributes": [
          "placeholder"
        ]
      },
      {
        "selector": ".suggestedStringContainer:first-child > .suggestedText",
        "messageId": "vsona.owner.suggested",
        "expected": "Suggested",
        "layout": "plain"
      },
      {
        "selector": ".draftSelect select",
        "state": "showcase-publication",
        "layout": "field",
        "select": true
      },
      {
        "selector": ":is([class*=\"BulkEditShowcaseContentWarningsModal__StyledCheckbox\"],.vg__sc-3d62d4c4-4) :is([class*=\"Text__StyledSpan\"],span)",
        "messageId": "home.prefs.category.revealing",
        "expected": "Revealing clothes",
        "layout": "field"
      },
      {
        "selector": ":is([class*=\"BulkEditShowcaseContentWarningsModal__StyledCheckbox\"],.vg__sc-3d62d4c4-4) :is([class*=\"Text__StyledSpan\"],span)",
        "messageId": "home.prefs.category.artisticNudity",
        "expected": "Artistic nudity",
        "layout": "field"
      },
      {
        "selector": ":is([class*=\"BulkEditShowcaseContentWarningsModal__StyledCheckbox\"],.vg__sc-3d62d4c4-4) :is([class*=\"Text__StyledSpan\"],span)",
        "messageId": "home.prefs.category.suggestive",
        "expected": "Sexually suggestive (18+)",
        "layout": "field"
      },
      {
        "selector": ":is([class*=\"BulkEditShowcaseContentWarningsModal__StyledCheckbox\"],.vg__sc-3d62d4c4-4) :is([class*=\"Text__StyledSpan\"],span)",
        "messageId": "home.prefs.category.sexual",
        "expected": "Sexual nudity (18+)",
        "layout": "field"
      },
      {
        "selector": ":is([class*=\"BulkEditShowcaseContentWarningsModal__StyledCheckbox\"],.vg__sc-3d62d4c4-4) :is([class*=\"Text__StyledSpan\"],span)",
        "messageId": "home.prefs.category.violence",
        "expected": "Gore / heavy violence (18+)",
        "layout": "field"
      },
      {
        "selector": ":is([class*=\"BulkEditShowcaseContentWarningsModal__StyledCheckbox\"],.vg__sc-3d62d4c4-4) :is([class*=\"Text__StyledSpan\"],span)",
        "messageId": "home.prefs.category.flashing",
        "expected": "Flashing / epilepsy warning",
        "layout": "field"
      },
      {
        "selector": ":is([class*=\"BulkEditShowcaseContentWarningsModal__StyledCheckbox\"],.vg__sc-3d62d4c4-4) :is([class*=\"Text__StyledSpan\"],span)",
        "messageId": "home.prefs.category.blood",
        "expected": "Blood",
        "layout": "field"
      },
      {
        "selector": ":is([class*=\"BulkEditShowcaseContentWarningsModal__StyledCheckbox\"],.vg__sc-3d62d4c4-4) :is([class*=\"Text__StyledSpan\"],span)",
        "messageId": "home.prefs.category.other",
        "expected": "Other",
        "layout": "field"
      }
    ]
  },
  {
    "id": "portfolio-bulk-taxonomy",
    "roots": "[class*=\"BulkEditShowcaseDiscoveryTagsModal__ShowcaseOptionContainer\"],.vg__sc-21f08bd5-2",
    "source": "11wdx3e-2gui8 option/variant taxonomy; same semantic ID mapping as single-showcase editor.",
    "slots": [
      {
        "selector": "[class*=\"BulkEditShowcaseDiscoveryTagsModal__ShowcaseOptionHeader\"] .labelLine,.vg__sc-21f08bd5-3 .labelLine",
        "state": "showcase-discovery-group",
        "layout": "field"
      },
      {
        "selector": "[class*=\"RadioButton__Container\"] .title > span,[class*=\"Checkbox__Container\"] .label > span",
        "state": "showcase-discovery-variant",
        "layout": "action"
      }
    ]
  },
{"id": "portfolio-bulk-toolbar", "roots": "[class*=\"SelectShowcasesDesktopControls__Container\"]", "source": "C dom-61/source-62/63 2-f540z: desktop six fixed actions and native selected count. No selection is changed.", "slots": [{"selector": ":scope >[class*=\"Text__StyledSpan\"]", "state": "showcase-selection-count", "layout": "plain"}, {"selector": ".actionButtons button .text", "messageId": "portfolio.bulk.all", "expected": "Select all", "layout": "action", "ordinal": 0}, {"selector": ".actionButtons button .text", "messageId": "portfolio.bulk.status", "expected": "Change status", "layout": "action", "ordinal": 1}, {"selector": ".actionButtons button .text", "messageId": "portfolio.bulk.tags", "expected": "Edit tags", "layout": "action", "ordinal": 2}, {"selector": ".actionButtons button .text", "messageId": "portfolio.bulk.discovery", "expected": "Edit discovery tags", "layout": "action", "ordinal": 3}, {"selector": ".actionButtons button .text", "messageId": "portfolio.bulk.characters", "expected": "Edit characters", "layout": "action", "ordinal": 4}, {"selector": ".actionButtons button .text", "messageId": "portfolio.bulk.sensitive", "expected": "Mark as sensitive", "layout": "action", "ordinal": 5}, {"selector": ".actionButtons button .text", "messageId": "portfolio.bulk.none", "expected": "Deselect all", "layout": "action", "ordinal": 0}]},
{"id": "portfolio-featured-all", "roots": "[class*=\"ShowcasesScreenHeader__Container\"]", "source": "C source-120 07shjv: first featured tag is platform All; all later user tags and count node retained", "slots": [{"selector": ".featuredTags >button:first-child .featuredTagsText >[class*=\"Text__StyledSpan\"]:first-child", "messageId": "portfolio.featured.all", "expected": "All", "layout": "navigation"}]},
{"id": "public-review-system", "roots": "[class*=\"Review__Container\"]", "source": "C dom-79/source-82/83: Review fixed purchase captions, highlights/difficulties and native review.notables enum labels; reviewText/name stay user content", "exclude": ".reviewText,.responseText", "slots": [{"selector": ".reviewerDetails .subText", "messageId": "reviews.verified", "expected": "Verified purchase", "layout": "plain"}, {"selector": ".reviewerDetails .subText >span:first-child", "messageId": "reviews.verifiedFrom", "expected": "Verified purchase from", "layout": "plain"}, {"selector": ".reviewerDetails .subText .pursia", "messageId": "reviews.bundle", "expected": "bundle", "layout": "plain"}, {"selector": ".notableExpandableHeading", "messageId": "reviews.highlights", "expected": "Highlights", "layout": "field"}, {"selector": ".notableExpandableHeading", "messageId": "reviews.difficulties", "expected": "Difficulties", "layout": "field"}, {"selector": ".notableExpandableHeading", "messageId": "reviews.notable", "expected": "Notable", "layout": "field"}, {"selector": ".displayName", "state": "review-anonymous", "layout": "plain"}, {"selector": ".notable .tagName", "state": "review-notable-label", "layout": "compactBadge"}]},
{"id": "profile-collection-tabs", "roots": "[class*=\"ProfileSubTabsFrame__StyledTabs\"],[class*=\"ProfileScreen__Container\"] .primaryTopLevelTabHeaders", "source": "C source-124 native reserved collection tab names; no user-defined labels", "slots": [{"selector": ".tabTitle", "messageId": "profile.collections.requested", "expected": "Requested", "layout": "navigation"}, {"selector": ".tabTitle", "messageId": "profile.collections.characters", "expected": "Characters", "layout": "navigation"}, {"selector": ".tabTitle", "messageId": "profile.collections.saved", "expected": "Saved", "layout": "navigation"}, {"selector": ".tabTitle", "messageId": "profile.collections.liked", "expected": "Liked", "layout": "navigation"}]},
{"id": "profile-collection-privacy", "roots": "[class*=\"ProfilePrivacyToggle__Container\"]", "source": "C source-125 native fixed visibility prompt and PUBLIC_PREFERENCES visibility enum. Only labels, no toggle changes.", "slots": [{"selector": ":scope >[class*=\"Text__StyledSpan\"]", "messageId": "profile.collections.visibility", "expected": "Tab visibility", "layout": "plain"}, {"selector": ".option:has(input[value=\"PRIVATE\"]) .title", "messageId": "profile.collections.private", "expected": "Private", "layout": "navigation"}, {"selector": ".option:has(input[value=\"PUBLIC\"]) .title", "messageId": "profile.collections.public", "expected": "Public", "layout": "navigation"}]},
{"id": "products-empty-message", "roots": "[class*=\"ProductsScreen__Container\"]", "source": "C dom-3/source-7 045xjlzsoczpn native No products yet placeholder; product titles excluded", "exclude": ".productName,.serviceName,[data-user-content]", "slots": [{"selector": "[class*=\"SizeBound__Container\"] >[class*=\"Text__StyledSpan\"]", "messageId": "products.empty", "expected": "No products yet", "layout": "plain"}]},
{"id": "service-category-create", "roots": "[class*=\"CategoryHeadingContents__Container\"]", "source": "B source-36: native itemName Service default; same shared folder controls, user category labels excluded", "slots": [{"selector": ".newItemButton .text", "messageId": "service.list.new", "expected": "Service", "layout": "action"}]},
{"id": "editor-discount-label", "roots": "[class*=\"ServiceModal__Container\"] .serviceSideColumn .discountPriceContainer", "source": "B source-46: percent discount text and Discount fallback, numeric value preserved", "slots": [{"selector": "button .text", "state": "editor-discount-label", "layout": "action"}]},
{"id": "service-addon-group-headings", "roots": "[class*=\"ServiceModal__Container\"]", "source": "B source-55 2mhr_xrjb9147: keyed LICENSES/ADD-ONS and license-default-info/addon-default-info headers", "slots": [{"selector": ".addOnGroupHeader >[class*=\"Text__StyledSpan\"]:first-child", "state": "service-addon-group-heading", "layout": "field"}, {"selector": ".existingSelect select,select.existingSelect", "state": "service-policy-placeholder", "select": true, "layout": "field"}]},
{"id": "form-empty-name", "roots": "[class*=\"RequestFormModal__Container\"]", "source": "B source-89: name fallback only when native body.name is empty", "slots": [{"selector": ".alertInfoHeading >h2", "state": "form-empty-name", "layout": "heading"}]},
{"id": "form-name-placeholder", "roots": "[class*=\"RequestFormEditor__Container\"]", "source": "B 20jfl1-_9-2xf.js native form name input placeholder, value is never changed", "slots": [{"selector": "input[placeholder]", "messageId": "form.name.new", "expected": "New Form", "layout": "field", "attributes": ["placeholder"]}]},
{"id": "native-unsaved-confirm", "roots": "[class*=\"ConfirmModalContent__Container\"]", "source": "B source-89 RequestFormModal fixed unsaved confirmation props; preserves handlers and other confirmations", "slots": [{"selector": "h2", "state": "unsaved-confirm-title", "layout": "modal-title"}, {"selector": ".subHeading", "state": "unsaved-confirm-description", "layout": "description"}, {"selector": ".lowerControls button .text", "state": "unsaved-confirm-continue", "layout": "action"}, {"selector": ".lowerControls button .text", "state": "unsaved-confirm-discard", "layout": "action"}]},
{"id": "service-public-payment-availability", "roots": "[class*=\"ServiceDetailsModal__Container\"]", "source": "B dom-110/source-114/115 public badge shares native service availability model and fixed payment label", "slots": [{"selector": ".paymentOptions >p", "messageId": "service.public.accepts", "expected": "Accepts", "layout": "field"}, {"selector": "[class*=\"ServiceDetailsModal__StyledServiceAvailabilityBadge\"] .text", "state": "service-availability-label", "layout": "compactBadge"}]},
{"id": "commissions-search-placeholder", "roots": "[class*=\"CommissionsSearchBar__Container\"]", "source": "A source-48/152 native responsive search placeholder; actual input value untouched", "slots": [{"selector": ":scope >input", "messageId": "search.commissions", "expected": "Search by service, commission ID, or client", "layout": "field", "attributes": ["placeholder"]}, {"selector": ":scope >input", "messageId": "search.short", "expected": "Search", "layout": "field", "attributes": ["placeholder"]}]},
{"id": "orders-search-placeholder", "roots": "[class*=\"OrdersSearchBar__Container\"]", "source": "A source-48/152 native responsive search placeholder; actual input value untouched", "slots": [{"selector": ":scope >input", "messageId": "search.orders", "expected": "Search by product, order ID, or client", "layout": "field", "attributes": ["placeholder"]}, {"selector": ":scope >input", "messageId": "search.short", "expected": "Search", "layout": "field", "attributes": ["placeholder"]}]},
{"id": "category-modal-fields", "roots": "[class*=\"CategoryModal__Container\"]", "source": "C source-21 native CategoryModal fixed Name field, edit/create action and placeholder; real category name untouched", "slots": [{"selector": ".labelContainer .labelText", "messageId": "category.name", "expected": "Name", "layout": "field"}, {"selector": "button .text", "messageId": "category.save", "expected": "Save", "layout": "action"}, {"selector": "button .text", "messageId": "category.create", "expected": "Create", "layout": "action"}, {"selector": "input[placeholder]", "messageId": "category.editPlaceholder", "expected": "Edit folder", "layout": "field", "attributes": ["placeholder"]}, {"selector": "input[placeholder]", "messageId": "category.newPlaceholder", "expected": "New folder", "layout": "field", "attributes": ["placeholder"]}]},
  {id:'commission-selection-actions',roots:'[class*="SelectViewActions__Container"]',source:'MiMo group-A prior dom-59/image-58; 3f6w_ymr5ev0n.js SelectViewActions: selectedCount numeric node plus fixed suffix, archiveButtonText enum and fixed Decline/Waitlist siblings. No selection or handlers changed.',slots:[
    {selector:'.selectedCount',messageId:'commission.selection.suffix',expected:'selected',layout:'plain'},
    {selector:'.selectActionButtons >button:first-child .text',state:'commission-selection-archive',layout:'action'},
    {selector:'.selectActionButtons >button:nth-child(2) .text',messageId:'commission.selection.decline',expected:'Decline',layout:'action'},
    {selector:'.selectActionButtons >button .text',messageId:'commission.selection.waitlist',expected:'Waitlist',layout:'action'}
  ]},
  {id:'commission-group-workflow-edit',roots:'[class*="ServiceWorkflowBoard__WorkflowBox"]',source:'MiMo source-91/image-89; 3f6w_ymr5ev0n.js fixed boardHeaderControls Edit workflow action, boardTitle/phase titles remain user content',slots:[
    {selector:'.boardHeaderControls >button .text',messageId:'commission.board.editWorkflow',expected:'Edit workflow',layout:'action'}
  ]},
  {id:'commission-help',roots:'[class*="HowCommissionsWorkModal__Container"]',source:'MiMo dom-100/image-99; 0b2ezz63ys2i8.js HowCommissionsWorkModal REQUEST_PROCESS tabs, steps keyed add-services/potential-clients/accept-proposal/instant-order/mark-wip/leave-review. Key identifies step across 5-step proposal and 4-step instant branches.',slots:[
    {selector:'.mainModalContent >h2',messageId:'commission.help.title',expected:'How VGen commissions work',layout:'modal-title'},
    {selector:'.option:has(input[value="PROPOSAL"]) .title',messageId:'commission.help.proposal',expected:'Custom proposal',layout:'navigation'},
    {selector:'.option:has(input[value="INSTANT_ORDER"]) .title',messageId:'commission.help.instant',expected:'Instant order',layout:'navigation'},
    {selector:'[class*="HowCommissionsWorkStep__Step"] .stepTextHeading,[class*="HowCommissionsWorkStep__Step"] .descriptors .title',state:'commission-help-step-title',layout:'heading'},
    {selector:'[class*="HowCommissionsWorkStep__Step"] .stepTextBody,[class*="HowCommissionsWorkStep__Step"] .descriptors .description',state:'commission-help-step-body',layout:'description'}
  ]},
{
  "id": "form-fixed-client-previews",
  "roots": "[class*=\"RequestFormEditor__Container\"]",
  "source": "MiMo form-visible-controls-closeout remaining Name/Email previews; 20jfl1-_9-2xf.js fixed first client name group adjacent to Client details FieldLabel, and Email mobileAlignTop group. Only native disabled previews, not customer values or custom question placeholders.",
  "slots": [
    {
      "selector": ":scope >[class*=\"FieldLabel__Container\"] +.inputCollectionGroup .inputCollectionName >.labelText",
      "messageId": "form.client.name",
      "expected": "Name",
      "layout": "field"
    },
    {
      "selector": ":scope >[class*=\"FieldLabel__Container\"] +.inputCollectionGroup .inputCollectionField input:disabled",
      "messageId": "form.client.namePlaceholder",
      "expected": "Name / nickname",
      "attributes": [
        "placeholder"
      ],
      "layout": "field"
    },
    {
      "selector": ".inputCollectionGroup.mobileAlignTop .inputCollectionName >.labelText",
      "messageId": "form.client.email",
      "expected": "Email",
      "layout": "field"
    },
    {
      "selector": ".inputCollectionGroup.mobileAlignTop .inputCollectionField input:disabled",
      "messageId": "form.client.emailPlaceholder",
      "expected": "Email",
      "attributes": [
        "placeholder"
      ],
      "layout": "field"
    },
    {
      "selector": ":scope >.inputCollectionGroup .inputCollectionField input:disabled",
      "state": "form-social-username-placeholder",
      "attributes": ["placeholder"],
      "layout": "field"
    }
  ]
},

{
  "id": "public-service-description-review-tabs",
  "roots": "[class*=\"ServiceDetailsModal__Container\"] .tabs",
  "source": "MiMo public Description/reviews tab navigation; 32qzlc0j7cnzp.js te: fixed Description then service.artistReviewStats averageRating.toFixed(1) and totalReviews. Ratings/counts kept native, no caption count inference.",
  "slots": [
    {
      "selector": "[role=\"tab\"] .tabTitle",
      "state": "service-details-tab",
      "layout": "navigation"
    }
  ]
},

{
  "id": "public-service-metadata-cards",
  "roots": "[class*=\"ServiceDetailsModal__Container\"] [class*=\"ServiceMetadataCard__Container\"]",
  "source": "MiMo public dom-134/source-135; 32qzlc0j7cnzp.js ServiceMetadataCard variant/service/mode; native formatter module213187 in0qtq-8eg6rs0a.js preserves approximate average-duration buckets. User service title/body excluded.",
  "slots": [
    {
      "selector": "[class*=\"ServiceMetadataCard__TextContainer\"] >:first-child",
      "state": "service-metadata-title",
      "layout": "field"
    },
    {
      "selector": "[class*=\"ServiceMetadataCard__TextContainer\"] >:nth-child(2)",
      "state": "service-metadata-description",
      "layout": "description"
    }
  ]
},

{
  "id": "public-service-standard-licenses",
  "roots": ":is([class*=\"ServiceDetailsModal__Container\"],[class*=\"CommissionModal__Container\"],[class*=\"ServiceModal__Container\"]) [class*=\"RequestFormLicensesDisplay__Container\"]",
  "source": "MiMo public dom-47/source-63/69; 3atac242r-es0.js maps licenseTypes with originalIndex, filters custom/additional separately. Shared native renderer also confirmed in A dom-157/160; only standard enum-owned labels, never editable custom labels or price parameters.",
  "slots": [
{"selector": ".customLicensesHeader >[class*=\"Text__StyledSpan\"]", "state": "service-additional-license-count", "layout": "field"},
    {
      "selector": ".licenseCheckboxDisplayContainer .labelLine >[class*=\"Text__StyledSpan\"],.licenseCheckboxContainer.free [class*=\"Text__StyledSpan\"],.licenseCheckboxDisplayContainer .licenseRow [class*=\"Text__StyledSpan\"]",
      "state": "service-details-standard-license",
      "layout": "field"
    },
    {
      "selector": ".licenseCheckboxDisplayContainer >[class*=\"RequestFormLicensesDisplay__DisplayAddOnText\"]",
      "messageId": "service.license.included",
      "expected": "Included",
      "layout": "plain"
    }
  ]
},

{
  "id": "public-service-details",
  "roots": "[class*=\"ServiceDetailsModal__Container\"]",
  "source": "MiMo public dom-47/source-59/68/75; 32qzlc0j7cnzp.js service props, personalNote fallback and status/isCustomInquiry. r6 only scrolls to terms. Native money, service names, custom personalNote and policy body excluded.",
  "slots": [
    {
      "selector": ".servicePrice .discountContainer",
      "messageId": "service.price.from",
      "expected": "From",
      "layout": "plain"
    },
    {
      "selector": ".personalMessage >p",
      "state": "service-details-intro",
      "layout": "description"
    },
    {
      "selector": ".floatingButtonsContainer >button.floatingButton .text",
      "state": "service-details-terms-action",
      "layout": "action"
    }
  ]
},

{
  "id": "template-mobile-navbar",
  "roots": ".mobileNavbar",
  "source": "MiMo workflow/policy hidden navbar DOM; 2wi34i24zq6au.js, 41_ou1q73nk3t.js, 05o--nix-t273.js: route-owned title and Add opens new template. Hidden DOM is not a visual pass.",
  "slots": [
    {
      "selector": ".center h1",
      "state": "template-mobile-heading",
      "layout": "heading"
    },
    {
      "selector": ".right button .text",
      "state": "template-mobile-add",
      "layout": "action"
    }
  ]
},
{
  "id": "policy-dialog-label",
  "roots": ".ReactModal__Content:has([class*=\"PolicyModal__Container\"])",
  "source": "MiMo Policy modal inspect: aria-label Edit check on native ReactModal; restrict to the PolicyModal child rather than every generic dialog.",
  "slots": [
    {
      "selector": ":scope",
      "state": "policy-dialog-label",
      "bilingualAttribute": "append",
      "attributes": [
        "aria-label"
      ],
      "layout": "plain"
    }
  ]
},
{
  "id": "policy-section-heading",
  "roots": "[class*=\"PolicyModal__Container\"] .policyInputColumn >.inputGroup",
  "source": "MiMo follow-up mainModalContent DOM and 05o--nix-t273.js fixed inputSectionSeparator h3 Policy; not policy name or editable body.",
  "slots": [
    {
      "selector": ":scope >.inputSectionSeparator >h3",
      "messageId": "policy.editor.heading",
      "expected": "Policy",
      "layout": "heading"
    }
  ]
},

{
  "id": "workflow-phase-confirm",
  "roots": "[class*=\"ConfirmModalContent__Container\"]",
  "source": "MiMo templates dom-45 and 3f6w_ymr5ev0n.js WorkflowPhaseLineItem; portal React phase owner, never caption classification.",
  "slots": [
    {
      "selector": ":scope >h1,:scope >h2",
      "state": "workflow-phase-confirm-title",
      "layout": "modal-title"
    },
    {
      "selector": ".subHeading",
      "state": "workflow-phase-confirm-description",
      "layout": "description"
    },
    {
      "selector": ".lowerControls >button:first-child .text",
      "state": "workflow-phase-confirm-delete",
      "layout": "action"
    },
    {
      "selector": ".lowerControls >button:last-child .text",
      "state": "workflow-phase-confirm-cancel",
      "layout": "action"
    }
  ]
},
{
  "id": "form-inquiry-fields",
  "roots": "[class*=\"RequestFormEditor__Container\"]",
  "source": "20jfl1-_9-2xf.js isCustomInquiry renders Project name then Intro message in two customInquiryInputCollectionSection siblings; fixed previews only.",
  "slots": [
    {
      "selector": ".customInquiryInputCollectionSection .labelLine",
      "ordinal": 0,
      "messageId": "form.inquiry.project",
      "expected": "Project name",
      "layout": "field"
    },
    {
      "selector": ".customInquiryInputCollectionSection .labelDescription",
      "ordinal": 0,
      "messageId": "form.inquiry.projectHelp",
      "expected": "For potential clients to name their inquiry",
      "layout": "description"
    },
    {
      "selector": ".customInquiryInputCollectionSection .labelLine",
      "ordinal": 1,
      "messageId": "form.inquiry.intro",
      "expected": "Intro message",
      "layout": "field"
    },
    {
      "selector": ".customInquiryInputCollectionSection input",
      "ordinal": 0,
      "messageId": "form.inquiry.projectPlaceholder",
      "expected": "e.g. VTuber outfit design, animated emote",
      "layout": "field",
      "attributes": [
        "placeholder"
      ]
    },
    {
      "selector": ".customInquiryInputCollectionSection input",
      "ordinal": 1,
      "messageId": "form.inquiry.introPlaceholder",
      "expected": "A place for clients to write something personal to you about their inquiry~",
      "layout": "field",
      "attributes": [
        "placeholder"
      ]
    }
  ]
},
{
  "id": "form-reference-preview",
  "roots": "[class*=\"RequestFormEditor__Container\"] [class*=\"ReferenceUploader__Container\"]",
  "source": "2mtmlp8_4jjca.js ReferenceUploader types map FILE/LINK/CHARACTER_PROFILE to fixed addButtons, untouched user questions and attachment names.",
  "slots": [
    {
      "selector": ".addButtons >button .text,.addButtons >label .text",
      "state": "form-reference-action",
      "layout": "action"
    }
  ]
},

  {id:'commission-submission-metadata',roots:'[class*="CommissionModal__Container"] .commissionInfoHeading',source:'MiMo orders dom-73; 1bxb-o0s9nqyp.js: ID paragraph then user heading then Submitted im.body.created formatted MMM D, YYYY [at] h:mma. Phase dropdown label is phase.name and must remain custom text.',slots:[
    {selector:':scope >p.commissionInfoSecondary',ordinal:1,state:'commission-submitted-date',layout:'plain'}
  ]},
  {id:'order-table-metadata',roots:'[class*="ArtistOrderScreen__Container"] .tableListRow',source:'MiMo orders dom-16; 2a8agm3__309n.js eS native contents: purchase date/time in column 2, products.length in column 3. Preserve native payment/hold/created choice and timezone; never target IDs, amounts or customer cells.',slots:[
    {selector:'.tableListData:nth-child(2) >div >p:first-child',state:'order-table-date',layout:'plain'},
    {selector:'.tableListData:nth-child(2) >div >p:nth-child(2)',state:'order-table-clock',layout:'plain'},
    {selector:'.tableListData:nth-child(3) >div >p:nth-child(2)',state:'order-table-item-count',layout:'plain'}
  ]},
  {id:'order-product-filter-menu',roots:'[class*="OrderScreenProductDropdown__FloatingContainer"]',source:'MiMo orders dom-34; 2a8agm3__309n.js native product filter portal fixed label and footer. Custom category/product labels and checkbox values excluded.',slots:[
    {selector:'.menuLabel',messageId:'orders.filter.product.help',expected:'Filter with what your customers ordered',layout:'description'},
    {selector:'.menuFooter button:first-child .text',messageId:'filters.clear',expected:'Clear',layout:'action'},
    {selector:'.menuFooter button:last-child .text',messageId:'filters.save',expected:'Save',layout:'action'}
  ]},
  {id:'order-empty-guide',roots:'.emptyOrdersGuide',source:'MiMo order-view-components-review: Archived guide is outside the table container. 2a8agm3__309n.js fixed summary and four guidePoint JSX entries identify this native root; shop-link value remains native.',slots:[
    {selector:'.summary',messageId:'orders.empty.summary',expected:"No orders yet. Let's change that!",layout:'heading'},
    {selector:'.guidePointHeading',ordinal:0,messageId:'orders.empty.share.heading',expected:'Share your shop link to your social bios and / or pinned posts',layout:'heading'},
    {selector:'.guidePointBody',ordinal:0,messageId:'orders.empty.share.body',expected:'Let people find and access your shop easily to increase discovery!',layout:'description'},
    {selector:'.guidePointHeading',ordinal:1,messageId:'orders.empty.optimize.heading',expected:'Optimize your product listings',layout:'heading'},
    {selector:'.guidePointBody',ordinal:1,messageId:'orders.empty.optimize.body',expected:'Use relevant keywords and eye catching titles to make your listings more appealing and discoverable by your target audience!',layout:'description'},
    {selector:'.guidePointHeading',ordinal:2,messageId:'orders.empty.social.heading',expected:'Post content on social media to increase shop engagement',layout:'heading'},
    {selector:'.guidePointBody',ordinal:2,messageId:'orders.empty.social.body',expected:'Create compelling content of your products by sharing behind the scenes / your products in-use / special offers to drive customers to your shop!',layout:'description'},
    {selector:'.guidePointHeading',ordinal:3,messageId:'orders.empty.trends.heading',expected:'Leverage trends to create products / content in demand',layout:'heading'},
    {selector:'.guidePointBody',ordinal:3,messageId:'orders.empty.trends.body',expected:'Pay attention to trends and market demands in your niche to create relevant and unique products~',layout:'description'}
  ]},
  {id:'commission-card-date',roots:'[class*="CommissionCardDateDisplay__Container"]',source:'MiMo source-20..23: 2a4s7v8-boei8.js CommissionCardDateDisplay native formatter; estimated start MMM YYYY, due/final/request MMM D, YYYY. Preserve native timezone and month precision.',slots:[
    {selector:'.timelineItem .date',state:'commission-card-date',layout:'plain'}
  ]},
  {id:'commission-completed-column',roots:'[class*="CommissionBoard__CompletedColumn"]',source:'MiMo source-19: 3f6w_ymr5ev0n.js COMPLETED status branch fixed EmptyState and InfoNote; no drag/drop or order mutation',slots:[
    {selector:'.emptyStateText .title',messageId:'commission.completed.encouragement',expected:'You got this!',layout:'heading'},
    {selector:'.emptyStateText .description',messageId:'commission.completed.deliveryHelp',expected:"Drag card here when you're ready for Final Delivery!",layout:'description'},
    {selector:'.infoNote',messageId:'commission.completed.listHelp',expected:'All completed commissions can be viewed in the completed tab.',layout:'description'}
  ]},
  {id:'artist-stats-dialog',roots:'[class*="ArtistStatsModal__Container"]',source:'MiMo DOM dom-6 and loaded 2py1ernxa312t.js: ArtistStatsModal isEditing, native TextToggle choices/selected, ordered ArtistStatCard props; no preference writes',slots:[
    {selector:'.modalHeader .center >[class*="Text__StyledSpan"]',state:'artist-stats-title',layout:'modal-title'},
    {selector:'.modalHeader button .text',messageId:'actions.save',expected:'Save',layout:'action'},
    {selector:'.toggleStateText',state:'artist-stats-visibility',layout:'description'},
    {selector:'.textToggle .title',ordinal:0,messageId:'artistStats.private',expected:'Private',layout:'navigation'},
    {selector:'.textToggle .title',ordinal:1,messageId:'artistStats.public',expected:'Public',layout:'navigation'},
    {selector:'[class*="ArtistStatCard__Container"] .subtitle',state:'artist-stats-metric',layout:'description'},
    {selector:'[class*="ArtistStatCard__Container"] .title',state:'artist-stats-placeholder',layout:'heading'},
    {selector:'.footerContainer [class*="InfoNote__Text"]',messageId:'artistStats.period',expected:'Data collected from the last 12 months',layout:'description'}
  ]},
  {id:'portfolio-reorder-dialog',roots:'[class*="ReorderShowcasesModal__Container"]',source:'11wdx3e-2gui8.js ReorderShowcasesModal fixed header/help; data changes only in onDragEnd, never invoked during review',slots:[
    {selector:'.modalHeaderTitle',messageId:'portfolio.reorder',expected:'Reorder',layout:'modal-title'},
    {selector:'.autosaveText',messageId:'portfolio.reorder.autosaved',expected:'Autosaved',layout:'status'},
    {selector:'.realContainer >p',messageId:'portfolio.reorder.help',expected:'Our masonry layout places each showcase in order of the shortest available column, so the order may differ from your expectations.',layout:'description'},
    {selector:'.draftText',messageId:'showcase.publication.draft',expected:'Draft',layout:'compactBadge'}
  ]},
  {id:'portfolio-heading-actions',roots:'[class*="CreatorPageHeading__Actions"]',source:'Portfolio native heading action order: reorder then create; 11wdx3e-2gui8.js opens read-only reorder dialog, writes only on drag',slots:[
    {selector:'button:first-child .text',state:'portfolio-heading-reorder',layout:'action'}
  ]},
  {id:'shop-sort-control',roots:'[class*="SortDropdown__SortDropdownContainer"]',source:'07tla6-gnbqfe.js SortDropdown.value/options; shop FOLDER/LATEST/OLDEST enums, original menu behavior retained',slots:[
    {selector:':scope >label',messageId:'shop.sort.heading',expected:'Sort by:',layout:'plain'},
    {selector:':scope >:nth-child(2)',state:'shop-sort-selected',layout:'navigation'}
  ]},
  {id:'shop-sort-menu',roots:'[class*="SortDropdown__FloatingContainer"]',source:'07tla6-gnbqfe.js option keyed by options[].value; not user folder names',slots:[
    {selector:'[class*="SortDropdown__OptionText"]',state:'shop-sort-option',layout:'menu'}
  ]},
  {id:'service-settings-summary',roots:'.serviceSideColumn [class*="OptionDescriptionGroup__Container"]:has(+ [class*="Divider__Container"] + [class*="ServiceStatsOptionDescriptionGroupContainer"])',source:'1gq0gxq0mrgyx.js ServiceSettings selector snapshots communicationStyle/type; adjacent native statistics group identifies this summary',slots:[
    {selector:'.description',state:'service-settings-summary',layout:'description'}
  ]},
  {id:'form-template-state',roots:'[class*="RequestFormModal__Container"],[class*="PolicyModal__Container"]',source:'05o--nix-t273.js PolicyModal and 41_ou1q73nk3t.js RequestFormModal services/requestForm selector join; field-type menu uses existing FieldAdder component',slots:[
    {selector:'.serviceSideColumn .badgeContainer .text',state:'form-template-status',layout:'compactBadge'},
    {selector:'.formInputColumn .inputGroup >button .text',messageId:'form.saveAndPublish',expected:'Save and publish',layout:'action'}
  ]},
  {id:'profile-badge-cards',roots:'[class*="UserBadgeBaseCard__Card"]',source:'37_x16ex9su7r.js UserBadgeCard.badgeURL; 1gnne6-lontdr.js prebuilt badge metadata, labels separate from user content',slots:[
    {selector:'.userBadgeLabel',state:'profile-badge-label',layout:'compactBadge'}
  ]},
  {id:'service-category-state',roots:'[class*="FilterScrollTabsSection__Container"]',source:'3omnwzn-5mgs-.js ServiceCollection aggregates categoryStatus from service enums into section.statusText; custom category title excluded',slots:[
    {selector:'.statusBadge .text',state:'service-category-status',layout:'compactBadge'}
  ]},
  {id:'service-public-actions',roots:'[class*="ServiceListing__Container"]',source:'2nk75izp1uf63.js request action status/customInquiry/moderation branches; 0204afnor6hen.js availability state. Model header/tagline are editable and excluded.',slots:[
    {selector:'.requestButtonContainer button .text',state:'service-request-action',layout:'action'},
    {selector:'.saleTimerContainer >*',state:'service-sale-deadline',layout:'compactBadge'},
    {selector:'.serviceAvailabilityBadge .text',state:'service-availability-label',layout:'compactBadge'}
  ]},
  {id:'discount-page',roots:'[class*="discounts__Container"]',source:'42h4_0en19vra.js native discount navigation/tabs; names and existing rows are not captions',slots:[
    {selector:'[class*="CreatorPageHeading"] button .text',messageId:'discount.create',expected:'Discount',layout:'action'}
  ]},
  {id:'discount-editor',roots:'[class*="DiscountModal__Container"]',source:'3dlq9_renfux-.js DiscountModal/SideColumns/EditForm; fixed fields, native publication enum and two fixed supplemental settings',slots:[
    {selector:'.serviceControls button .text',state:'discount-save',layout:'action'},
    {selector:'.publishedAt',messageId:'editor.publication.unpublished',expected:'Not published yet',layout:'description'},
    {selector:'.sideColumn select option',state:'discount-status-option',select:true,layout:'menu'},
    {selector:'[class*="DiscountModalSideColumns"] >.header',messageId:'discount.duration',expected:'Discount duration',layout:'field'},
    {selector:'[class*="DiscountModalSideColumns"] >.subheader',state:'discount-duration-help',layout:'description'},
    {selector:'.discountDateInputContainer >div:first-child .timeSelectHeader',messageId:'discount.start',expected:'Start',layout:'field'},
    {selector:'.discountDateInputContainer >div:last-child .timeSelectHeader',messageId:'discount.end',expected:'End',layout:'field'},
    {selector:'[class*="DiscountModalEditForm"] .nameInput .labelText',messageId:'discount.name',expected:'Name',layout:'field'},
    {selector:'.timezoneInfoContainer >p',messageId:'service.availability.timezone',expected:'Timezone: ',layout:'plain'},
    {selector:'.timezoneInfoContainer .settingsLink',messageId:'service.availability.timezoneSettings',expected:'edit in settings',layout:'plain'},
    {selector:'.percentageLabel',messageId:'discount.percentage',expected:'Discount value',layout:'field'},
    {selector:'.percentageDescription',messageId:'discount.percentage.help',layout:'description'},
    {selector:'.percentageSelect select option',state:'discount-percentage-option',select:true,layout:'menu'},
    {selector:'.additionalSettingsLabel',messageId:'discount.additional',expected:'Additional settings',layout:'field'},
    {selector:'.switchLabel',ordinal:0,messageId:'discount.includeLicenses',expected:'Apply to extra licensing fees',layout:'field'},
    {selector:'.switchLabel',ordinal:1,messageId:'discount.includeAddons',expected:'Apply to commission add-ons',layout:'field'},
    {selector:'.itemsUsingDiscountLabel',messageId:'discount.items',expected:'Items using discount',layout:'field'},
    {selector:'[class*="DiscountModalEditForm"] [class*="Alert__Container"] .message',messageId:'discount.items.requirePercentage',expected:'Please choose a discount value.',layout:'description'},
    {selector:'.itemsUsingDiscountButtonsContainer button:first-child .text',messageId:'discount.addServices',expected:'Add services',layout:'action'},
    {selector:'.itemsUsingDiscountButtonsContainer button:last-child .text',messageId:'discount.addProducts',expected:'Add products',layout:'action'}
  ]},
  {id:'invoice-download-dialog',roots:'[class*="DownloadAllInvoicesModal__Container"]',source:'22txdfvstox7e.js DownloadAllInvoicesModal read-only initial dialog; POST only on confirm, never invoked in real verification',slots:[
    {selector:'.downloadAllInvoicesTitle',messageId:'wallet.invoices.heading',expected:'Download all invoices',layout:'modal-title'},
    {selector:'.downloadAllInvoicesTitle +p',state:'invoice-download-summary',layout:'description'},
    {selector:'[class*="DownloadAllInvoicesModal__FileFormatContainer"] .labelLine',messageId:'wallet.invoices.fileFormat',expected:'File format',layout:'field'},
    {selector:'.confirmButton .text',messageId:'wallet.invoices.download',expected:'Download',layout:'action'},
    {selector:'.cancelLink >p',messageId:'actions.cancel',expected:'Cancel',layout:'action'}
  ]},
  {id:'wallet-controls',roots:'[class*="wallet__Container"]',source:'22txdfvstox7e.js wallet filter children: itemKind, transaction type, status, date; PayPal account link; never transaction bodies',slots:[
    {selector:'a[href*="section=payments"] .text',messageId:'wallet.settings',expected:'Settings',layout:'action'},
    {selector:'.paypalDisclaimer',messageId:'wallet.paypal.help',layout:'description'},
    {selector:'.payoutAccount a[href*="paypal.com"] .text',messageId:'wallet.paypal.open',expected:'Go to PayPal',layout:'action'},
    {selector:'.payoutHeading .text',state:'wallet-paypal-status',layout:'compactBadge'},
    {selector:'.stockLimitToggle .title',state:'wallet-item-kind',layout:'navigation'},
    {selector:'[class*="wallet__FilterContainer"] button .text',state:'wallet-filter-trigger',layout:'action'},
    {selector:'[class*="wallet__RightAligned"] .text',messageId:'wallet.invoices.downloadAll',expected:'Download all',layout:'action'},
    {selector:'[class*="wallet__MobileButtons"] button:first-child .text',messageId:'wallet.filters',expected:'Filters',layout:'action'},
    {selector:'[class*="wallet__MobileButtons"] button:last-child .text',messageId:'wallet.invoices.downloadAll',expected:'Download all',layout:'action'}
  ]},
  {id:'wallet-date-menu',roots:'[class*="RadioButtonPicker__MenuScreen"]',source:'22txdfvstox7e.js TransactionDateFilterDropdownMenu native choices.value and fixed date fields',slots:[
    {selector:'.menuLabel',state:'wallet-date-heading',layout:'description'},
    {selector:'.menuRadioButton .title',state:'wallet-date-option',layout:'menu'},
    {selector:'.menuFooter button:first-child .text',messageId:'filters.clear',expected:'Clear',layout:'action'},
    {selector:'.menuFooter button:last-child .text',messageId:'filters.save',expected:'Save',layout:'action'}
  ]},
  {id:'quest-overview',roots:'[class*="quests__Container"],[class*="ShopQuestsTeaser__Container"]',source:'15ex1ul4w77-p.js QuestsScreen fixed guidance and read-only scroll actions',slots:[
    {selector:'.alertBar .bar >span',messageId:'quests.overview.help',layout:'description'},
    {selector:'.scrollUpButtonContainer .text',messageId:'quests.overview.previous',expected:'See previous quests',layout:'action'},
    {selector:'.scrollToBottomContainer .text',messageId:'quests.overview.more',expected:'See more',layout:'action'},
    {selector:'.headerText',messageId:'quests.overview.teaser',expected:'Stay tuned for more...',layout:'heading'},
    {selector:'[class*="Badge__Container"] .text',messageId:'quests.overview.soon',expected:'Coming soon',layout:'compactBadge'}
  ]},
  {
    id:'quest-page',roots:'[id^="quest-component-"]',
    source:'15ex1ul4w77-p.js QuestExpandable.id, SubQuest.indexNumber, TaskList.map and questProgress starSeller state',
    slots:[
      {selector:'.questTitle,.subQuestTitle',state:'quest-page-title',layout:'heading'},
      {selector:'.questDescription,.questDescription >span,.subQuestDescription',state:'quest-page-description',layout:'description'},
      {selector:'[class*="Task__Container"] .desktopContent .title,[class*="Task__Container"] .mobileTitle',state:'quest-page-task-title',layout:'field'},
      {selector:'[class*="Task__Container"] .desktopContent .description,[class*="Task__Container"] .mobileDescription',state:'quest-page-task-description',layout:'description'},
      {selector:'.questStatusContainer .text,.subQuestStatusContainer .text',state:'quest-page-status',layout:'compactBadge'},
      {selector:'.questWarningNote .message,.questWarningNote .message >span,.questWarningNote .message >span >span,.subQuestWarningNote .message',state:'quest-page-warning',layout:'description'},
      {selector:'.markDoneButton .text',messageId:'quests.task.markDone',expected:'Mark as done',layout:'action'},
      {selector:'.conjunction',messageId:'quests.task.or',expected:'or',layout:'plain'}
    ]
  },
  {
    "id": "creator-navigation",
    "roots": "[class*=\"CreatorSidebar__Container\"],[class*=\"SidebarLinks__List-\"]",
    "source": "LegacyCreatorDashboardLayout / SidebarLinks: native destinations; labels are assertions only",
    "slots": [
      {
        "selector": "a[href=\"/creator/portfolio\"] .title",
        "messageId": "navigation.creator.portfolio",
        "layout": "navigation",
        "expected": "Portfolio"
      },
      {
        "selector": "a[href=\"/creator/wallet\"] .title",
        "messageId": "navigation.creator.wallet",
        "layout": "navigation",
        "expected": "Wallet"
      },
      {
        "selector": "a[href=\"/creator/quests\"] .title",
        "messageId": "navigation.creator.quests",
        "layout": "navigation",
        "expected": "Quests"
      },
      {
        "selector": "a[href=\"/creator/discounts\"] .title",
        "messageId": "navigation.creator.discounts",
        "layout": "navigation",
        "expected": "Discounts"
      },
      {
        "selector": "a[href=\"/creator/commissions\"] .title",
        "messageId": "navigation.creator.commissions",
        "layout": "navigation",
        "expected": "Commissions"
      },
      {
        "selector": "a[href=\"/creator/commissions/services\"] .title",
        "messageId": "navigation.creator.services",
        "layout": "navigation",
        "expected": "Services"
      },
      {
        "selector": "a[href=\"/creator/commissions/workflows\"] .title",
        "messageId": "navigation.creator.workflows",
        "layout": "navigation",
        "expected": "Workflows"
      },
      {
        "selector": "a[href=\"/creator/commissions/forms\"] .title",
        "messageId": "navigation.creator.forms",
        "layout": "navigation",
        "expected": "Forms"
      },
      {
        "selector": "a[href=\"/creator/commissions/policies\"] .title",
        "messageId": "navigation.creator.policies",
        "layout": "navigation",
        "expected": "Policies"
      },
      {
        "selector": "a[href=\"/creator/orders\"] .title",
        "messageId": "navigation.creator.orders",
        "layout": "navigation",
        "expected": "Orders"
      },
      {
        "selector": "a[href=\"/creator/products\"] .title",
        "messageId": "navigation.creator.products",
        "layout": "navigation",
        "expected": "Products"
      },
      {
        "selector": "a[href=\"/creator/bundles\"] .title",
        "messageId": "navigation.creator.bundles",
        "layout": "navigation",
        "expected": "Bundles"
      },
      {
        "selector": ".profileLinkButton .text",
        "messageId": "navigation.creator.profile",
        "layout": "navigation",
        "expected": "Go to my profile"
      },
      {
        "selector": ".sectionTitle",
        "messageId": "navigation.creator.section.commissions",
        "layout": "navigation",
        "expected": "Commissions",
        "ordinal": 0
      },
      {
        "selector": ".sectionTitle",
        "messageId": "navigation.creator.section.shop",
        "layout": "navigation",
        "expected": "Shop",
        "ordinal": 1
      }
    ]
  },
  {
    "id": "creator-heading",
    "roots": "[class*=\"CreatorPageHeading__Heading\"]",
    "source": "CreatorNavbar and native route heading/actions",
    "slots": [
      {
        "selector": "h1",
        "state": "route-heading",
        "layout": "heading"
      },
      {
        "selector": ":scope > div:first-child > p",
        "state": "creator-section",
        "layout": "status"
      },
      {
        "selector": "button:last-child .text",
        "state": "route-create",
        "layout": "action"
      },
      {
        "selector": "button:first-of-type .text",
        "state": "portfolio-reorder",
        "layout": "action"
      }
    ]
  },
  {
    "id": "portfolio-tools",
    "roots": "[class*=\"ShowcasesScreenHeader__Container\"],[class*=\"ShowcasesScreenHeader__AdminContainer\"]",
    "source": "1vfr7ceuvcudx.js ShowcasesScreenHeader fixed action group",
    "slots": [
      {
        "selector": "[class*=\"AdminControlsContainer\"] > button:not([class*=\"StyledButton\"]) .text",
        "messageId": "portfolio.manageTags",
        "layout": "action",
        "expected": "Manage tags"
      },
      {
        "selector": ".selectButton .text",
        "state": "portfolio-selection",
        "layout": "action"
      },
      {
        "selector": ".option:has(input[value=\"false\"]) .title",
        "messageId": "portfolio.filter.all",
        "layout": "navigation",
        "expected": "All"
      },
      {
        "selector": ".option:has(input[value=\"true\"]) .title",
        "messageId": "portfolio.filter.commissions",
        "layout": "navigation",
        "expected": "Commissions"
      }
    ]
  },
  {
    "id": "showcase-commission",
    "roots": "[class*=\"Showcase__Container\"] .commissionBadge",
    "source": "2b4q1eywfm8zo.js: showcase isFromVerifiedCommission renders commissionBadge",
    "slots": [
      {
        "selector": ":scope > .text",
        "messageId": "portfolio.showcaseCard.commissionBadge",
        "layout": "compactBadge",
        "expected": "Commission"
      }
    ]
  },
  {
    "id": "profile",
    "roots": "[class*=\"ProfileScreen__Container\"],[class*=\"ProfileSidebar__ProfileInnerContent\"]",
    "source": "27ky3n2mc-uv5.js ProfileScreen, ProfileSidebar native controls",
    "slots": [
      {
        "selector": ".statusText",
        "state": "profile-availability",
        "layout": "status"
      },
      {
        "selector": "[class*=\"ProfileSidebar__ProfileInnerContent\"] > button .text",
        "messageId": "profile.about",
        "layout": "navigation",
        "expected": "About me"
      },
      {
        "selector": ".followButtonContainer > div > button .text",
        "messageId": "profile.edit",
        "layout": "action",
        "expected": "Edit profile"
      },
      {
        "selector": ".sideBySideButtons > button:first-child .text",
        "messageId": "profile.followers",
        "layout": "action",
        "expected": "Followers"
      },
      {
        "selector": ".sideBySideButtons > button:nth-child(2) .text",
        "messageId": "profile.following",
        "layout": "action",
        "expected": "Following"
      },
      {
        "selector": ".primaryTopLevelTabHeaders .tabTitle",
        "messageId": "profile.tab.commissions",
        "layout": "navigation",
        "expected": "Commissions"
      },
      {
        "selector": ".primaryTopLevelTabHeaders .tabTitle",
        "messageId": "profile.tab.shop",
        "layout": "navigation",
        "expected": "Shop"
      },
      {
        "selector": ".primaryTopLevelTabHeaders .tabTitle",
        "messageId": "profile.tab.portfolio",
        "layout": "navigation",
        "expected": "Portfolio"
      },
      {
        "selector": ".primaryTopLevelTabHeaders .tabTitle",
        "messageId": "profile.tab.collection",
        "layout": "navigation",
        "expected": "Collection"
      },
      {
        "selector": ".chipButton:has(.starIcon) .regularText,.reviewButton .reviewCount",
        "state": "profile-review-count",
        "layout": "status"
      },
      {
        "selector": ".chipButton:not(:has(.starIcon)) .regularText",
        "messageId": "profile.completion",
        "expected": "Completion",
        "layout": "status"
      },
      {
        "selector": ".previewToggleText > p",
        "messageId": "profile.preview",
        "expected": "Preview",
        "layout": "action"
      }
    ],
    "exclude": ".bio,.socialLinks,[class*=\"SocialMediaLinks\"],.displayName,.username,.profileName,.showcaseTitle,.productName,.serviceName"
  },
  {
    "id": "follow-button",
    "roots": "[class*=\"FollowButton__Container\"]",
    "source": "0099m6k4ktr50.js: current native hook flags, not rendered CTA",
    "slots": [
      {
        "selector": "button[class*=\"FollowButton__StyledButton\"] .text",
        "state": "follow-action",
        "layout": "action"
      }
    ]
  },
  {
    "id": "profile-clock",
    "roots": "[class*=\"ProfileDetails__Container\"]",
    "source": "ProfileDetails fixed clock JSX slot; language/user fields excluded",
    "slots": [
      {
        "selector": "[class*=\"ProfileDetails__Detail\"]",
        "state": "profile-clock",
        "layout": "status"
      }
    ]
  },
  {
    "id": "announcement",
    "roots": "[class*=\"AnnouncementBubble__Container\"]",
    "source": "AnnouncementBubble lastUpdated field, never announcement body",
    "slots": [
      {
        "selector": ".bubbleUpdated",
        "state": "announcement-updated",
        "layout": "description"
      }
    ]
  },
  {
    "id": "bundle-card",
    "roots": "[class*=\"BundleCard__Container\"]",
    "source": "BundleCard fixed label/count/discount, not product title",
    "slots": [
      {
        "selector": ".bundleLabel",
        "messageId": "shop.bundle.type",
        "layout": "compactBadge",
        "expected": "Bundle"
      },
      {
        "selector": ".bundleInfo >p,.bundleInfo > [class*=\"Text__StyledSpan\"],.topRightDiscountBadge .text,.inlineDiscountBadge .text",
        "state": "bundle-metadata",
        "layout": "compactBadge"
      }
    ]
  },
  {
    "id": "showcase-editor",
    "editor": true,
    "roots": "[class*=\"ShowcaseModal__Container\"],.vg__sc-ab8eb32f-0",
    "source": "1uitfax367x64.js ShowcaseModal / ShowcaseOptionsForm static field slots",
    "slots": [
      {
        "selector": "[class*=\"InputField__Container\"].inputField .headlineContainer .labelText",
        "messageId": "showcase.title.label",
        "layout": "field",
        "expected": "Title"
      },
      {
        "selector": ".inputField input",
        "messageId": "showcase.title.placeholder",
        "layout": "field",
        "expected": "New Showcase",
        "attributes": [
          "placeholder"
        ]
      },
      {
        "selector": ".inputField > [class*=\"FieldLabel__Container\"] .labelLine",
        "messageId": "showcase.media.label",
        "layout": "field",
        "expected": "Media"
      },
      {
        "selector": ".descriptionEditor .labelContainer",
        "messageId": "showcase.description.label",
        "layout": "field",
        "expected": "Description"
      },
      {
        "selector": "[class*=\"StyledTagSearch\"] [class*=\"FieldLabel\"] .labelLine",
        "messageId": "showcase.tags.label",
        "layout": "field",
        "expected": "Search tags"
      },
      {
        "selector": "[class*=\"StyledTagSearch\"] input",
        "messageId": "showcase.tags.placeholder",
        "layout": "field",
        "expected": "Add tags...",
        "attributes": [
          "placeholder"
        ]
      },
      {
        "selector": "[class*=\"StyledShowcaseOptionsForm\"] > [class*=\"FieldLabel\"] .labelLine",
        "messageId": "showcase.discovery.label",
        "layout": "field",
        "expected": "Discovery tags"
      },
      {
        "selector": ".commissionMarker .descriptors > .title",
        "messageId": "showcase.options.linkService",
        "layout": "field",
        "expected": "Link commission service",
        "ordinal": 0
      },
      {
        "selector": ".commissionMarker .descriptors > .description",
        "messageId": "showcase.options.linkService.help",
        "layout": "description",
        "expected": "Invite visitors to request if available",
        "ordinal": 0
      },
      {
        "selector": ".commissionMarker .descriptors > .title",
        "messageId": "showcase.options.character",
        "layout": "field",
        "expected": "Tag Character Profile",
        "ordinal": 1
      },
      {
        "selector": ".commissionMarker .descriptors > .description",
        "messageId": "showcase.options.character.help",
        "layout": "description",
        "expected": "To be featured in the character’s gallery",
        "ordinal": 1
      },
      {
        "selector": ".serviceSideColumn > [class*=\"OptionDescriptionGroup\"] .title",
        "messageId": "showcase.options.sensitive",
        "layout": "field",
        "expected": "Mark as Sensitive Content"
      },
      {
        "selector": ".serviceSideColumn > [class*=\"OptionDescriptionGroup\"] .description",
        "messageId": "showcase.options.sensitive.help",
        "layout": "description",
        "expected": "Not suitable for all audiences"
      },
      {
        "selector": ".draftSelect select",
        "state": "showcase-publication",
        "layout": "field",
        "select": true
      },
      {
        "selector": "[class*=\"ModalHeader\"] button .text",
        "messageId": "showcase.publish",
        "layout": "action",
        "expected": "Publish"
      },
      {selector:".serviceSideColumn .alertInfoHeading > p.publishedDate",state:"showcase-saved",layout:"status"},
      {
        "selector": ".serviceSideColumn .publishedDate",
        "messageId": "showcase.publication.unpublished",
        "expected": "Unpublished draft",
        "layout": "status"
      }
    ],
    "exclude": ".showcaseTitle,.selectedTag,.tagName,.fileName,.parentCategory"
  },
  {
  "id": "commission-detail",
  "roots": "[class*=\"CommissionModal__Container\"]",
  "source": "1bxb-o0s9nqyp.js CommissionModal: commission.status/paymentStatus, proposal section hierarchy",
  "slots": [
    {
      "selector": ".commissionSideColumn .infoTextGroup > .value",
      "state": "commission-summary-date",
      "layout": "plain"
    },
    {
      "selector": ".commissionSideColumn .infoTextGroup > .label",
      "state": "commission-summary-label",
      "layout": "field"
    },
    {
      "selector": ".inputGroupHeader > .inputGroupTitle",
      "state": "commission-section-heading",
      "layout": "heading"
    },
    {
      "selector": ".proposalContainer > .inputSection:nth-child(1) > .groupSubHeader",
      "messageId": "commission.proposal.scope",
      "layout": "field",
      "expected": "Scope"
    },
    {
      "selector": ".proposalContainer > .inputSection:nth-child(2) > .groupSubHeader",
      "messageId": "commission.proposal.timeline",
      "layout": "field",
      "expected": "Timeline"
    },
    {
      "selector": ".proposalContainer > .inputSection:nth-child(3) > .groupSubHeader",
      "messageId": "commission.proposal.payment",
      "layout": "field",
      "expected": "Payment"
    },
    {
      "selector": ".modalHeaderControls > button .text",
      "state": "commission-primary",
      "layout": "action"
    },
    {
      "selector": ".sideControlButtons > button .text",
      "messageId": "commission.actions.copyProposal",
      "layout": "action",
      "expected": "Copy client link to proposal",
      "ordinal": 0
    },
    {
      "selector": ".sideControlButtons > button .text",
      "messageId": "commission.actions.invoices",
      "layout": "action",
      "expected": "Download invoices",
      "ordinal": 1
    },
    {
      "selector": ".userInfoGroup > button .text",
      "messageId": "commission.actions.updatePayments",
      "layout": "action",
      "expected": "Update payments",
      "ordinal": 0
    },
    {
      "selector": ".userInfoGroup > button .text",
      "messageId": "commission.actions.requestExtension",
      "layout": "action",
      "expected": "Request extension",
      "ordinal": 1
    },
    {
      "selector": ".proposalContainer > button .text",
      "messageId": "commission.proposal.locked",
      "layout": "action",
      "expected": "Paid and locked in"
    },
    {
      "selector": ".paymentInputGroup [class*=\"OptionDescriptionGroup\"] .title",
      "messageId": "commission.timeline.estimatedStart",
      "layout": "field",
      "expected": "Estimated start",
      "ordinal": 0
    },
    {
      "selector": ".paymentInputGroup [class*=\"OptionDescriptionGroup\"] .title",
      "messageId": "commission.timeline.guaranteedDelivery",
      "layout": "field",
      "expected": "Guaranteed delivery",
      "ordinal": 1
    },
    {
      "selector": ".paymentInputGroup [class*=\"OptionDescriptionGroup\"] .title",
      "messageId": "commission.timeline.dynamicDelivery",
      "layout": "field",
      "expected": "Dynamic guaranteed delivery",
      "ordinal": 2
    },
    {
      "selector": ".commissionSideColumn .notes textarea",
      "messageId": "commission.privateNote.placeholder",
      "layout": "field",
      "expected": "Note to self about this commission...",
      "attributes": [
        "placeholder"
      ]
    },
    {
      "selector": ".commissionSideColumn .infoTextGroup [class*=\"Badge__Container\"] .text",
      "state": "business-status",
      "layout": "compactBadge"
    },
    {
      "selector": ".modalHeaderControls .controlButton:nth-child(1) .controlText",
      "messageId": "commission.actions.prioritize",
      "expected": "Prioritize",
      "layout": "action"
    },
    {
      "selector": ".modalHeaderControls .controlButton:nth-child(2) .controlText",
      "messageId": "commission.actions.pause",
      "expected": "Pause",
      "layout": "action"
    },
    {
      "selector": ".paymentInputGroup [class*=\"OptionDescriptionGroup\"] .description",
      "messageId": "commission.timeline.help.start",
      "expected": "When you expect to start work",
      "layout": "description",
      "ordinal": 0
    },
    {
      "selector": ".paymentInputGroup [class*=\"OptionDescriptionGroup\"] .description",
      "messageId": "commission.timeline.help.delivery",
      "expected": "Client may request full refund after this date",
      "layout": "description",
      "ordinal": 1
    },
    {
      "selector": ".paymentInputGroup [class*=\"OptionDescriptionGroup\"] .description",
      "messageId": "commission.timeline.help.dynamic",
      "expected": "Adjust based on when the client pays",
      "layout": "description",
      "ordinal": 2
    }
  ],
  "exclude": "[class*=\"BaseField\"],[class*=\"RequestFormScreenCommon\"],.customInquiryIntroMessage,.userDetails,.commissionInfoHeading h2,.scope [contenteditable]"
},
  {
    "id": "commission-status",
    "roots": "[class*=\"CommissionStatusBadge__Container\"],[class*=\"OrderStatusBadge__Container\"],.commissionCard .commBadges > [class*=\"Badge__Container\"],[class*=\"ArtistOrderScreen__Container\"] .badgeContainer > [class*=\"Badge__Container\"],[class*=\"CommissionScreen__Container\"] .badgeContainer > [class*=\"Badge__Container\"]",
    "source": "Native status/paymentStatus enum props",
    "slots": [
      {
        "selector": ".text",
        "state": "business-status",
        "componentId": "commission.statusBadge",
        "layout": "compactBadge"
      }
    ]
  },
  {
  "id": "service-editor",
  "roots": "[class*=\"ServiceModal__Container\"]",
  "source": "2mhr_xrjb9147.js DetailsTab fixed business containers and direct sibling contracts; no page-wide field ordinals",
  "slots": [
    {
      "selector": "button.saveButton .text,button.saveFormButton .text",
      "messageId": "service.editor.save",
      "componentId": "service.editor.saveButton",
      "layout": "action",
      "expected": "Save and publish"
    },
    {
      "selector": ".serviceTabs [class*=\"InputField__Container\"].inputField .headlineContainer .labelText",
      "messageId": "service.editor.name",
      "layout": "field",
      "expected": "Service name",
      "ordinal": 0
    },
    {
      "selector": ".serviceTabs [class*=\"Tabs__Tab-\"] .tabTitle",
      "messageId": "service.tab.details",
      "layout": "navigation",
      "expected": "Details",
      "ordinal": 0
    },
    {
      "selector": ".serviceTabs [class*=\"Tabs__Tab-\"] .tabTitle",
      "messageId": "service.tab.workflow",
      "layout": "navigation",
      "expected": "Workflow",
      "ordinal": 1
    },
    {
      "selector": ".serviceTabs [class*=\"Tabs__Tab-\"] .tabTitle",
      "messageId": "service.tab.form",
      "layout": "navigation",
      "expected": "Request Form",
      "ordinal": 2
    },
    {
      "selector": ".serviceTabs [class*=\"Tabs__Tab-\"] .tabTitle",
      "messageId": "service.tab.policy",
      "layout": "navigation",
      "expected": "Terms of Service",
      "ordinal": 3
    },
    {
      "selector": ".serviceTabs .inputGroup > [class*=\"FieldLabel__Container\"]:has(+ [class*=\"DetailsTab__RequestProcessToggleContainer\"]) .labelLine",
      "messageId": "service.details.requestProcess",
      "expected": "Requesting process",
      "layout": "field"
    },
    {
      "selector": "[class*=\"DetailsTab__PriceTimelineContainer\"] > div:first-child > [class*=\"FieldLabel__Container\"] .labelLine",
      "layout": "field",
      "state": "service-editor-price-label"
    },
    {
      "selector": ".inputField:has(> [class*=\"MediaSelectorGallery__Container\"]) > [class*=\"FieldLabel__Container\"] .labelLine",
      "messageId": "service.details.samples",
      "expected": "Samples",
      "layout": "field"
    },
    {
      "selector": ".serviceTabs .inputGroup > [class*=\"FieldLabel__Container\"]:has(+ .inputField [class*=\"RichTextEditor\"]) .labelLine",
      "messageId": "service.details.description",
      "expected": "Description",
      "layout": "field"
    },
    {
      "selector": ".serviceTabs .inputGroup > [class*=\"FieldLabel__Container\"]:has(+ div + [class*=\"AddDiscountsSection__Container\"]) .labelLine",
      "messageId": "service.details.discounts",
      "expected": "Discounts",
      "layout": "field"
    },
    {
      "selector": "[class*=\"DetailsTab__ServiceTagSearchContainer\"] .labelLine",
      "messageId": "service.details.searchTags",
      "expected": "Search tags",
      "layout": "field"
    },
    {
      "selector": "[class*=\"TextToggle__Option\"]:has(input[value=\"PROPOSAL\"]) .title",
      "messageId": "service.request.PROPOSAL",
      "expected": "Custom proposal",
      "layout": "action"
    },
    {
      "selector": "[class*=\"TextToggle__Option\"]:has(input[value=\"INSTANT_ORDER\"]) .title",
      "messageId": "service.request.INSTANT_ORDER",
      "expected": "Instant order",
      "layout": "action"
    },
    {
      "selector": "[class*=\"AddOnsSummaryAccordion__HeaderTextContainer\"] > p",
      "messageId": "service.addons.heading",
      "expected": "Add-ons + licenses",
      "layout": "field",
      "ordinal": 0
    },
    {
      "selector": "#service-proposal-template .customHeader > div > p",
      "messageId": "service.proposal.heading",
      "expected": "Proposal template",
      "layout": "field",
      "ordinal": 0
    },
    {
      "selector": "[class*=\"DetailsTab__PriceTimelineContainer\"] > div:first-child > [class*=\"FieldLabel__Container\"] .labelDescription",
      "layout": "description",
      "state": "service-editor-price-help"
    },
    {
      "selector": "[class*=\"AddOnsSummaryAccordion__HeaderTextContainer\"] > p",
      "messageId": "service.addons.summary",
      "expected": "Summary view only. Edit in",
      "layout": "description",
      "ordinal": 1
    },
    {
      "selector": "[class*=\"AddOnsSummaryAccordion__RequestFormLink\"]",
      "messageId": "service.addons.form",
      "expected": "Request form",
      "layout": "action"
    },
    {
      "selector": "#service-proposal-template .customHeader > div > p",
      "messageId": "service.proposal.help",
      "expected": "Auto-filled but customizable for each new request",
      "layout": "description",
      "ordinal": 1
    },
    {
      "selector": "#service-proposal-template .templateInputLabel",
      "messageId": "service.proposal.scope",
      "expected": "Scope",
      "layout": "field",
      "ordinal": 0
    }
  ],
  "exclude": ".serviceName,.productName,.workflowName,.formName,.policyName,.phaseName,.questionText,.questionDescription,[class*=\"BaseField\"]"
},
  {
    "id": "workflow-editor",
    "roots": "[class*=\"WorkflowEditForm__Container\"]",
    "source": "Native workflow editor field groups, fixed actions and tab order",
    "slots": [
      {
        "selector": "button.saveButton .text,button.saveFormButton .text",
        "messageId": "workflow.editor.save",
        "componentId": "workflow.editor.saveButton",
        "layout": "action",
        "expected": "Save and publish"
      },
      {
        "selector": "button.addPhase .text",
        "messageId": "workflow.phases.add",
        "layout": "action",
        "expected": "Add phase"
      },
      {
        "selector": ".publishedDate",
        "messageId": "editor.publication.unpublished",
        "expected": "Not published yet",
        "layout": "status"
      },
      {
        "selector": ":scope > [class*=\"Text__StyledSpan\"]",
        "messageId": "workflow.editor.name",
        "expected": "Workflow name",
        "layout": "field",
        "ordinal": 0
      },
      {
        "selector": ":scope > [class*=\"Text__StyledSpan\"]",
        "messageId": "workflow.editor.nameHelp",
        "expected": "Not publicly displayed. Only for your internal use.",
        "layout": "description",
        "ordinal": 1
      },
      {
        "selector": ":scope > [class*=\"Text__StyledSpan\"]",
        "messageId": "workflow.editor.phases",
        "expected": "Phases",
        "layout": "field",
        "ordinal": 2
      },
      {
        "selector": ":scope > [class*=\"Text__StyledSpan\"]",
        "messageId": "workflow.editor.phasesHelp",
        "expected": "Not publicly displayed. Only for your internal use unless you choose to display specific phases for clients to track their commission progress.",
        "layout": "description",
        "ordinal": 3
      },
      {
        "selector": ".defaultText",
        "messageId": "workflow.phase.default",
        "expected": "Default",
        "layout": "status"
      },
      {
        "selector": ".new.bar [class*=\"Text__StyledSpan\"]",
        "messageId": "commission.status.NEW",
        "expected": "NEW",
        "layout": "status"
      },
      {
        "selector": ".waitlist.bar [class*=\"Text__StyledSpan\"]",
        "messageId": "commission.status.WAITLIST",
        "expected": "Waitlist",
        "layout": "status"
      },
      {
        "selector": ".pending.bar [class*=\"Text__StyledSpan\"]",
        "messageId": "commission.status.PENDING",
        "expected": "Pending",
        "layout": "status"
      },
      {
        "selector": ".ready.bar [class*=\"Text__StyledSpan\"]",
        "messageId": "commission.status.READY",
        "expected": "Ready",
        "layout": "status"
      },
      {
        "selector": ".wip.bar [class*=\"Text__StyledSpan\"]",
        "messageId": "commission.status.WIP",
        "expected": "WIP",
        "layout": "status"
      }
    ],
    "exclude": ".serviceName,.productName,.workflowName,.formName,.policyName,.phaseName,.questionText,.questionDescription,[class*=\"BaseField\"]"
  },
  {
    "id": "form-editor",
    "roots": "[class*=\"RequestFormEditor__Container\"]",
    "source": "Native form editor field groups, fixed actions and tab order",
    "slots": [
      {
        "selector": "button.saveButton .text,button.saveFormButton .text",
        "messageId": "form.editor.save",
        "layout": "action",
        "expected": "Save and publish"
      },
      {
        "selector": "[class*=\"FieldLabel__Container\"] .labelLine",
        "messageId": "form.editor.name",
        "layout": "field",
        "expected": "Form name",
        "ordinal": 0
      },
      {
        "selector": "[class*=\"FieldAdder__Container\"] > button .text",
        "messageId": "form.questions.add",
        "layout": "action",
        "expected": "Add question"
      },
      {
        "selector": "[class*=\"FieldLabel__Container\"] .labelDescription,.descriptionLine > span",
        "messageId": "form.editor.nameHelp",
        "expected": "Not publicly displayed. Only for your internal use.",
        "ordinal": 0,
        "layout": "description"
      },
      {
        "selector": "[class*=\"FieldLabel__Container\"] .labelLine",
        "messageId": "form.editor.currency",
        "expected": "Form currency",
        "ordinal": 1,
        "layout": "field"
      },
      {
        "selector": "[class*=\"InputField__Container\"][type=\"textarea\"] .labelText",
        "messageId": "form.editor.personalNote",
        "expected": "Personal note",
        "layout": "field"
      },
{
      "selector": ":scope >[class*=\"FieldLabel__Container\"]:has(+ .inputCollectionGroup) .labelLine",
      "messageId": "form.editor.clientDetails",
      "expected": "Client details",
      "layout": "field"
},
{
      "selector": ":scope >[class*=\"FieldLabel__Container\"]:has(+ .inputCollectionGroup) .labelDescription",
      "messageId": "form.editor.clientDetailsHelp",
      "expected": "You'll be able to DM clients with VGen accounts.",
      "layout": "description"
},
      {
        "selector": ".publishedDate",
        "messageId": "editor.publication.unpublished",
        "expected": "Not published yet",
        "layout": "status"
      },
      {
        "selector": "textarea",
        "messageId": "form.editor.notePlaceholder",
        "expected": "This will be shown to clients before they submit their request",
        "layout": "field",
        "attributes": [
          "placeholder"
        ]
      },
      {
        "selector": "[class*=\"RequestFormScreenCommon__RequestFormScreenContainer\"] > [class*=\"FieldLabel\"] .labelLine",
        "messageId": "form.editor.content",
        "expected": "Form content",
        "layout": "field"
      },
      {
        "selector": "[class*=\"FieldLabel\"] .labelDescription",
        "messageId": "form.editor.currencyHelp",
        "expected": "This form's currency must match your service's base price currency in order for built-in fix-price add-ons to be applicable to this service.",
        "layout": "description",
        "ordinal": 1
      }
    ],
    "exclude": ".serviceName,.productName,.workflowName,.formName,.policyName,.phaseName,.questionText,.questionDescription,[class*=\"BaseField\"]"
  },
  {
    "id": "policy-editor",
    "roots": "[class*=\"PolicyEditForm__Container\"]",
    "source": "Native policy editor field groups, fixed actions and tab order",
    "slots": [
      {
        "selector": "button.saveButton .text,button.saveFormButton .text",
        "messageId": "policy.editor.save",
        "layout": "action",
        "expected": "Save and publish"
      },
      {
        "selector": "[class*=\"FieldLabel__Container\"] .labelLine",
        "messageId": "policy.editor.name",
        "layout": "field",
        "expected": "Policy name",
        "ordinal": 0
      },
      {
        "selector": "[class*=\"FieldLabel__Container\"] .labelDescription,.descriptionLine > span",
        "messageId": "policy.editor.nameHelp",
        "expected": "Not publicly displayed. Only for your internal use.",
        "ordinal": 0,
        "layout": "description"
      },
      {
        "selector": ".publishedDate",
        "messageId": "editor.publication.unpublished",
        "expected": "Not published yet",
        "layout": "status"
      },
      {
        "selector": "[class*=\"FieldLabel\"] .labelLine",
        "messageId": "policy.editor.terms",
        "expected": "Terms of Service",
        "layout": "field",
        "ordinal": 1
      },
      {
        "selector": ".alertMessageTitle",
        "messageId": "policy.currency.warning",
        "expected": "Please remove any \"payments must be in X currency\"",
        "layout": "description"
      },
      {
        "selector": ".alertMessageDescription",
        "messageId": "policy.currency.help",
        "expected": "With our payment system, your payout will be in your local currency no matter what clients choose to pay in - they'll be responsible for their own currency conversion fees.",
        "layout": "description"
      },
      {
        "selector": ".policyAcceptanceCheckbox .mainText",
        "messageId": "policy.payment.accept",
        "expected": "I understand that all payments must be processed via VGen",
        "layout": "field"
      },
      {
        "selector": ".policyAcceptanceCheckbox .moreText",
        "messageId": "policy.payment.help",
        "expected": "Off-platform payments are against VGen ToS and may result in bans",
        "layout": "description"
      }
    ],
    "exclude": ".serviceName,.productName,.workflowName,.formName,.policyName,.phaseName,.questionText,.questionDescription,[class*=\"BaseField\"]"
  },
  {
  "id": "product-editor",
  "roots": "[class*=\"ProductModal__Container\"]",
  "source": "Native product editor field groups, fixed actions and tab order",
  "slots": [
    {
      "selector": "button.saveButton .text,button.saveFormButton .text",
      "messageId": "product.editor.save",
      "layout": "action",
      "expected": "Save and publish"
    },
    {
      "selector": "[class*=\"ProductDetailsTab__Container\"] > .productInputContainer > [class*=\"InputField__Container\"] .labelText",
      "messageId": "product.editor.name",
      "layout": "field",
      "expected": "Product name"
    }
  ],
  "exclude": ".serviceName,.productName,.workflowName,.formName,.policyName,.phaseName,.questionText,.questionDescription,[class*=\"BaseField\"]"
},
  {
    "id": "modal-header",
    "roots": "[class*=\"ModalHeader__Header\"],[class*=\"ModalHeader__Container\"]",
    "source": "Known modal module controls",
    "slots": [
      {
        "selector": ".title,.center h1,.center h2,.center h3,.center > p",
        "state": "modal-heading",
        "layout": "modal-title"
      },
      {
        "selector": "button .text",
        "state": "modal-primary",
        "layout": "action"
      }
    ]
  },
  {
    "id": "profile-editor",
    "roots": "[class*=\"EditProfileModal__Container\"]",
    "source": "3d4h84isw6zhx.js EditProfileModal field sequence and own fixed controls",
    "slots": [
      {
        "selector": ".inputField .labelText",
        "messageId": "profile.editor.username",
        "layout": "field",
        "expected": "Username",
        "ordinal": 0
      },
      {
        "selector": ".inputField .labelText",
        "messageId": "profile.editor.displayName",
        "layout": "field",
        "expected": "Display name",
        "ordinal": 1
      },
      {
        "selector": ".inputField .labelText",
        "messageId": "profile.editor.bio",
        "layout": "field",
        "expected": "Bio",
        "ordinal": 2
      },
      {
        "selector": ".publicQueueSettings .fieldTitle",
        "messageId": "profile.editor.queue",
        "layout": "field",
        "expected": "Work queue"
      },
      {
        "selector": ".customizeButton .text",
        "messageId": "profile.editor.customizeQueue",
        "layout": "action",
        "expected": "Customize your queue"
      },
      {
        "selector": ".languages > [class*=\"FieldLabel\"] .labelLine",
        "messageId": "profile.editor.languages",
        "layout": "field",
        "expected": "Languages"
      },
      {
        "selector": ".languages > .actionButton .text",
        "messageId": "profile.editor.addLanguage",
        "layout": "action",
        "expected": "Add language"
      },
      {
        "selector": ".inputWithWarning .warning > p",
        "messageId": "profile.editor.usernameHelp",
        "expected": "Updating your username will also update your profile URL, which means you'll need to change it anywhere that you've already shared it.",
        "layout": "description"
      },
      {
        "selector": ".imageUploadDetailsContainer button .text",
        "messageId": "profile.editor.sizes",
        "expected": "Recommended sizes",
        "layout": "action"
      },
      {
        "selector": ".withSpaceBelow > [class*=\"FieldLabel\"] .labelLine",
        "messageId": "profile.editor.accountType",
        "expected": "Account type",
        "layout": "field"
      },
      {
        "selector": ".withSpaceBelow > .actionButton .text",
        "messageId": "profile.editor.groupStatus",
        "expected": "Update group status",
        "layout": "action"
      }
    ],
    "exclude": ".bio,.socialLinks,.displayName,.username"
  },
  {
    "id": "notification-panel",
    "roots": ".menuContainer:has([class*=\"NotificationList__Container\"])",
    "source": "Native NavMenu contentSections/upper heading and sibling NotificationList, not only NotificationNavMenu trigger root",
    "slots": [
      {
        "selector": ".heading",
        "messageId": "notification.heading",
        "layout": "heading",
        "expected": "Notifications"
      },
      {
        "selector": "button .text",
        "messageId": "notification.markRead",
        "layout": "action",
        "expected": "Mark all as read"
      },
      {
        "selector": ".filterMenuLink,.filterMenuLink >span",
        "messageId": "notification.category.all",
        "layout": "menu",
        "expected": "All"
      },
      {
        "selector": ".filterMenuLink,.filterMenuLink >span",
        "messageId": "notification.category.commissions",
        "layout": "menu",
        "expected": "Commissions"
      },
      {
        "selector": ".filterMenuLink,.filterMenuLink >span",
        "messageId": "notification.category.shop",
        "layout": "menu",
        "expected": "Shop"
      },
      {
        "selector": ".filterMenuLink,.filterMenuLink >span",
        "messageId": "notification.category.requests",
        "layout": "menu",
        "expected": "My Requests"
      },
      {
        "selector": ".filterMenuLink,.filterMenuLink >span",
        "messageId": "notification.category.orders",
        "layout": "menu",
        "expected": "My Orders"
      },
      {
        "selector": ".filterMenuLink,.filterMenuLink >span",
        "messageId": "notification.category.updates",
        "layout": "menu",
        "expected": "Updates"
      },
      {
        "selector": ".filterMenuLink,.filterMenuLink >span",
        "messageId": "notification.category.characters",
        "layout": "menu",
        "expected": "Characters"
      },
      {
        "selector": ".filterMenuLink,.filterMenuLink >span",
        "messageId": "notification.category.challenges",
        "layout": "menu",
        "expected": "Challenges"
      }
    ]
  },
  {
    "id": "notification",
    "roots": "[class*=\"Notification__Container\"]",
    "source": "22__njc6pszwu.js activityCode and JSX parameter schema",
    "slots": [
      {
        "selector": ".notificationTitle,.notificationTitle > span,.notificationTitle > span > span:not(.bolded),.notificationTitle >span >a,.notificationTitle >span >span.bolded,.notificationSubtitle,.notificationDate",
        "state": "notification",
        "layout": "notification"
      },
      {
        "selector": ".notificationTitle .inlineSubtitle",
        "state": "notification",
        "layout": "notification"
      }
    ]
  },
  {
    "id": "chat-ui",
    "roots": ".str-chat__message-input,.str-chat__empty-channel,.str-chat__message--deleted,.str-chat__loading-channels,.str-chat__tooltip",
    "source": "Published Stream component roles; user messages excluded",
    "slots": [
      {
        "selector": "textarea",
        "messageId": "chat.composer.placeholder",
        "layout": "field",
        "expected": "Type your message",
        "attributes": [
          "placeholder"
        ]
      },
      {
        "selector": ":scope > .str-chat__message--deleted-inner",
        "messageId": "chat.deleted",
        "layout": "description",
        "expected": "This message was deleted..."
      }
    ],
    "exclude": ".str-chat__message-text,.str-chat__quoted-message-text,.username,.displayName"
  },
  {"id":"chat-quoted-message-heading","roots":"[class*=\"ChatQuotedMessage__YouRepliedToUserMessageContainer\"],.vg__sc-8b9bca8f-5","source":"VGen 4987da1 1m-oj8ywhpgcm.js ChatQuotedMessage: committed reply direction and user parameter.","slots":[{"selector":":scope > :is(span,p)","state":"chat-reply-heading","layout":"description","componentId":"chat-ui.description"}]},
  {"id":"chat-quoted-message-media","roots":"[class*=\"ChatQuotedMessage__ChatQuotedMessageMediaContainer\"],.vg__sc-8b9bca8f-1","source":"VGen 4987da1 1m-oj8ywhpgcm.js: fixed attachment caption, distinct from quoted user text.","slots":[{"selector":":scope > :is(span,p)","messageId":"chat.reply.attachment","expected":"Click to see attachment","layout":"description","componentId":"chat-ui.description"}]},
  {"id":"chat-quoted-message-composer","roots":"[class*=\"ChatQuotedMessagePreview__QuotedMessageHeader\"],.vg__sc-7549cecf-1","source":"VGen 4987da1 1m-oj8ywhpgcm.js ChatQuotedMessagePreview: reply draft target.","slots":[{"selector":":scope","state":"chat-reply-composer","layout":"description","componentId":"chat-ui.description"}]},
  {
    "id": "account-menu",
    "roots": "[class*=\"ExpandedCreatorNavMenu__Container\"],[class*=\"ExpandedProfileNavMenu__Container\"],[class*=\"NavMenuFooter__Container\"],[class*=\"ExpandedMobileCreatorMenu__Container\"]",
    "source": "Native account-menu route destinations",
    "slots": [
      {
        "selector": "a[href=\"/creator\"] .linkInner,a[href=\"/creator\"] .text,a[href=\"https://vgen.co/creator\"] .linkInner,a[href=\"https://vgen.co/creator\"] .text",
        "messageId": "account.menu.dashboard",
        "layout": "menu",
        "expected": "Artist dashboard"
      },
      {
        "selector": "a[href=\"/settings\"] .linkInner,a[href=\"/settings\"] .text,a[href=\"https://vgen.co/settings\"] .linkInner,a[href=\"https://vgen.co/settings\"] .text",
        "messageId": "account.menu.settings",
        "layout": "menu",
        "expected": "Settings"
      },
      {
        "selector": "a[href=\"/my-orders\"] .linkInner,a[href=\"/my-orders\"] .text,a[href=\"https://vgen.co/my-orders\"] .linkInner,a[href=\"https://vgen.co/my-orders\"] .text",
        "messageId": "account.menu.orders",
        "layout": "menu",
        "expected": "My orders"
      },
      {
        "selector": "a[href=\"/my-requests\"] .linkInner,a[href=\"/my-requests\"] .text,a[href=\"https://vgen.co/my-requests\"] .linkInner,a[href=\"https://vgen.co/my-requests\"] .text",
        "messageId": "account.menu.requests",
        "layout": "menu",
        "expected": "My requests"
      },
      {
        "selector": "a[href=\"https://vgen.co/creator/invites\"] .linkInner,a[href=\"/creator/invites\"] .linkInner",
        "messageId": "navigation.invites",
        "expected": "Invite codes",
        "layout": "menu"
      }
    ]
  },
  {
    "id": "public-navigation",
    "roots": "[class*=\"Navbar__Container\"],[class*=\"NavbarNavigationLinks__Container\"]",
    "source": "Native public Navbar dashboard destination",
    "slots": [
      {
        "selector": "a[href=\"/creator\"] .text,a[href=\"https://vgen.co/creator\"] .text ,a[href=\"/creator/commissions\"] .text,a[href=\"https://vgen.co/creator/commissions\"] .text",
        "messageId": "navigation.dashboard",
        "expected": "Artist dashboard",
        "layout": "navigation"
      },
      {
        "selector": "a.navigationLink[href=\"/commission\"],a.navigationLink[href=\"https://vgen.co/commission\"]",
        "messageId": "navigation.public.commissions",
        "expected": "Commission",
        "layout": "navigation"
      },
      {
        "selector": "a.navigationLink[href=\"/shop\"],a.navigationLink[href=\"https://vgen.co/shop\"]",
        "messageId": "navigation.public.shop",
        "expected": "Shop",
        "layout": "navigation"
      },
      {
        "selector": "a.navigationLink[href=\"/challenge\"],a.navigationLink[href=\"https://vgen.co/challenge\"]",
        "messageId": "navigation.public.challenges",
        "expected": "Challenge",
        "layout": "navigation"
      }
    ]
  },
  {
    "id": "creator-navbar",
    "roots": "[class*=\"CreatorNavbar__Header\"]",
    "source": "CreatorNavbar own fixed slots; nested notification/menu roots are independent",
    "slots": [
      {
        "selector": ".dashboardText",
        "messageId": "navigation.dashboard",
        "layout": "heading",
        "expected": "Dashboard"
      },
      {
        "selector": "a[href=\"/creator/invites\"] .text",
        "messageId": "navigation.invites",
        "layout": "action",
        "expected": "Invite codes"
      }
    ]
  },
  {
    "id": "template-list-row",
    "roots": "[class*=\"ListScreen__Container\"]",
    "source": "24yz-w4_trtc2.js ListScreen: usedBy prop, lastPublishDate prop; no formName reader",
    "slots": [
      {
        "selector": ".badgeContainer .text",
        "state": "template-use-status",
        "layout": "status"
      },
      {
        "selector": ".usedByNumber",
        "state": "template-use-count",
        "layout": "status"
      },
      {
        "selector": ".publishedDate",
        "state": "template-published",
        "layout": "description"
      }
    ]
  },
  {
    "id": "service-availability",
    "roots": "[class*=\"ServiceAvailabilitySelector__Container\"]",
    "source": "ServiceAvailabilitySelector: three stable availability controls; no native settings changed",
    "slots": [
      {
        "selector": "button .text",
        "messageId": "service.availability.slots",
        "expected": "Slots",
        "layout": "action",
        "ordinal": 0
      },
      {
        "selector": "button .text",
        "messageId": "service.availability.start",
        "expected": "Start time",
        "layout": "action",
        "ordinal": 1
      },
      {
        "selector": "button .text",
        "messageId": "service.availability.end",
        "expected": "End time",
        "layout": "action",
        "ordinal": 2
      }
    ]
  },
  {
    "id": "service-sidebar",
    "roots": "[class*=\"ServiceModal__Container\"] .serviceSideColumn",
    "source": "ServiceModal fixed option order; SensitiveContentTagging dedicated native root",
    "slots": [
      {
        "selector": "[class*=\"OptionDescriptionGroup\"]:not(.sensitive) .title",
        "messageId": "service.notify.title",
        "expected": "Notify followers on status change",
        "layout": "field",
        "ordinal": 0
      },
      {
        "selector": "[class*=\"OptionDescriptionGroup\"]:not(.sensitive) .description",
        "messageId": "service.notify.help",
        "expected": "When changed to OPEN or WAITLIST",
        "layout": "description",
        "ordinal": 0
      },
      {
        "selector": ".sensitive .title",
        "messageId": "content.sensitive.title",
        "expected": "Mark as Sensitive Content",
        "layout": "field"
      },
      {
        "selector": ".sensitive .description",
        "messageId": "content.sensitive.help",
        "expected": "Not suitable for all audiences",
        "layout": "description"
      },
      {
        "selector": "[class*=\"OptionDescriptionGroup\"]:not(.sensitive) .title",
        "messageId": "service.category.title",
        "expected": "Search category",
        "layout": "field",
        "ordinal": 1
      }
    ]
  },
  {
  "id": "template-chooser",
  "roots": "[class*=\"SelectOrCreate__Container\"]",
  "source": "1cy06wzsybojs.js SelectOrCreate renders create and duplicate with the same createNewButton class, fixed sibling order; selected template titles are user content",
  "slots": [
    {
      "selector": ".createNewButton .text",
      "ordinal": 0,
      "messageId": "templates.create",
      "expected": "Create new",
      "layout": "action"
    },
    {
      "selector": ".createNewButton .text",
      "ordinal": 1,
      "messageId": "templates.duplicate",
      "expected": "Duplicate",
      "layout": "action"
    }
  ]
},
  {
    "id": "settings-frame",
    "roots": "[class*=\"settings__Container\"]",
    "source": "28zyytqvch_wi.js legacy desktop/mobile settings layout",
    "slots": [
      {
        "selector": ".pageHeading > h1",
        "messageId": "settings.heading",
        "expected": "Settings",
        "layout": "heading"
      },
      {
        "selector": ".profileBlock button .text",
        "messageId": "profile.edit",
        "expected": "Edit profile",
        "layout": "action"
      }
    ]
  },
  {
    "id": "settings-sections",
    "roots": "[class*=\"settings__Container\"] .accordionSectionHeader",
    "source": "D dom-28/70 and 3hs9314f1ly90.js: Accordion stable section ids. Header owns its labels so a nearer registered field section cannot swallow tab-remount updates.",
    "slots": [
      {
        "selector": "#personal-info > .accordionSectionHeader .title",
        "messageId": "settings.section.personal-info",
        "expected": "Personal info",
        "layout": "field"
      },
      {
        "selector": "#security > .accordionSectionHeader .title",
        "messageId": "settings.section.security",
        "expected": "Security",
        "layout": "field"
      },
      {
        "selector": "#preferences > .accordionSectionHeader .title",
        "messageId": "settings.section.preferences",
        "expected": "Content preferences",
        "layout": "field"
      },
      {
        "selector": "#more > .accordionSectionHeader .title",
        "messageId": "settings.section.more",
        "expected": "More",
        "layout": "field"
      },
      {
        "selector": "#channels > .accordionSectionHeader .title",
        "messageId": "settings.section.channels",
        "expected": "How you get notified",
        "layout": "field"
      },
      {
        "selector": "#account > .accordionSectionHeader .title",
        "messageId": "settings.section.account",
        "expected": "Account",
        "layout": "field"
      },
      {
        "selector": "#following > .accordionSectionHeader .title",
        "messageId": "settings.section.following",
        "expected": "Following",
        "layout": "field"
      },
      {
        "selector": "#artist > .accordionSectionHeader .title",
        "messageId": "settings.section.artist",
        "expected": "Artist",
        "layout": "field"
      },
      {
        "selector": "#vsona > .accordionSectionHeader .title",
        "messageId": "settings.section.vsona",
        "expected": "VSONA",
        "layout": "field"
      },
      {
        "selector": "#vgen > .accordionSectionHeader .title",
        "messageId": "settings.section.vgen",
        "expected": "From VGen",
        "layout": "field"
      },
      {
        "selector": "#personal-info > .accordionSectionHeader .description",
        "messageId": "settings.personal.help",
        "expected": "Strictly confidential between you and VGen",
        "layout": "description"
      },
      {
        "selector": "#channels > .accordionSectionHeader .description",
        "messageId": "settings.channels.help",
        "expected": "Note: important notifications such as commission request will not be affected",
        "layout": "description"
      }
    ]
  },
  {
    "id": "settings-account-controls",
    "roots": "[class*=\"settings__Container\"] #security",
    "source": "28zyytqvch_wi.js security native password row, not every button in the section; account values untouched",
    "slots": [
      {
        "selector": ".sectionGroup:first-child > [class*=\"OptionDescriptionGroup\"]:first-child button .text",
        "messageId": "settings.security.update",
        "expected": "Update",
        "layout": "action"
      },
      {
        "selector": ".accordionSectionHeader .description",
        "messageId": "settings.security.help",
        "expected": "You'll be able to log in to VGen using your password OR any of your connected socials",
        "layout": "description"
      }
    ]
  },
  {
  "id": "form-publication",
  "roots": "[class*=\"RequestFormModal__Container\"]",
  "source": "MiMo templates source-94/source-106: native body ID, created/modified, services join and sidebar branches. Editable names and policy text excluded.",
  "slots": [
    {
      "selector": ".serviceSideColumn .publishedDate",
      "state": "template-sidebar-published",
      "layout": "status"
    },
    {
      "selector": ".serviceSideColumn .explainer .highlighted",
      "state": "template-sidebar-header",
      "layout": "description"
    },
    {
      "selector": ".serviceSideColumn .explainer .extra",
      "state": "template-sidebar-description",
      "layout": "description"
    },
    {
      "selector": ".serviceSideColumn .servicesInUseWarning .warningText",
      "messageId": "form.sidebar.deleteWarning",
      "layout": "description"
    }
  ]
},
  {
  "id": "policy-publication",
  "roots": "[class*=\"PolicyModal__Container\"]",
  "source": "MiMo templates source-94/source-106: native body ID, created/modified, services join and sidebar branches. Editable names and policy text excluded.",
  "slots": [
    {
      "selector": ".serviceSideColumn .publishedDate",
      "state": "template-sidebar-published",
      "layout": "status"
    },
    {
      "selector": ".serviceSideColumn .explainer .highlighted",
      "state": "template-sidebar-header",
      "layout": "description"
    },
    {
      "selector": ".serviceSideColumn .explainer .extra",
      "state": "template-sidebar-description",
      "layout": "description"
    },
    {
      "selector": ".serviceSideColumn .servicesInUseWarning .warningText",
      "messageId": "policy.sidebar.deleteWarning",
      "layout": "description"
    }
  ]
},
  {
    "id": "workflow-publication",
    "roots": "[class*=\"WorkflowModal__Container\"]",
    "source": "MiMo evidence: 3f6w_ymr5ev0n.js module 310155 WorkflowModalSideColumn; workflow.created and services.workflowID join. Title/service names excluded.",
    "slots": [
      {
        "selector": "[class*=\"WorkflowModalSideColumn__Container\"] .publishedDate,[class*=\"WorkflowModalSideColumn__Container\"] .publishedAt",
        "state": "workflow-sidebar-published",
        "layout": "status"
      },
      {
        "selector": "[class*=\"WorkflowModalSideColumn__Container\"] .header",
        "state": "workflow-sidebar-header",
        "layout": "description"
      },
      {
        "selector": "[class*=\"WorkflowModalSideColumn__Container\"] .subheader",
        "state": "workflow-sidebar-description",
        "layout": "description"
      },
      {"selector":"[class*=\"WorkflowModalSideColumn__Container\"] .badgeContainer .text","state":"workflow-sidebar-status","layout":"compactBadge"},
      {"selector":"[class*=\"WorkflowModalSideColumn__Container\"] .serviceInUseWarning p","messageId":"workflow.sidebar.deleteWarning","expected":"This workflow cannot be deleted until it is inactive (no services using this workflow).","layout":"description"}
    ]
  },
  {
    "id": "form-client-controls",
    "roots": "[class*=\"RequestFormEditor__Container\"] .inputCollectionGroup",
    "source": "1a9-pm-gcxiv4.js fixed collection controls; never custom question text",
    "slots": [
      {
        "selector": ".switchLabel.disabled",
        "messageId": "form.client.guestRequired",
        "expected": "Required for Guests",
        "layout": "field"
      },
      {
        "selector": ".switchWithLabelGroup:not(:has(.disabled)) .switchLabel",
        "messageId": "form.client.userRequired",
        "expected": "Required for VGen Users",
        "layout": "field"
      },
      {
        "selector": ".switchLabel",
        "messageId": "form.client.required",
        "expected": "Required",
        "layout": "field"
      },
      {
        "selector": ".switchLabel",
        "messageId": "form.client.collect",
        "expected": "Collect",
        "layout": "field"
      }
    ]
  },
  {
    "id": "settings-notification-row",
    "roots": "[class*=\"NotificationRow__NotificationRowContainer\"],[class*=\"settings__Container\"] .notificationHeader",
    "source": "28zyytqvch_wi.js NotificationRow row.key shared desktop/mobile schema",
    "slots": [
      {
        "selector": ":scope > div:first-child > p,.title > p",
        "state": "settings-notification-row",
        "layout": "description"
      }
    ]
  },
  {
    "id": "settings-notification-subsection",
    "roots": "[class*=\"NotificationSubSection__NotificationSubSectionContainer\"]",
    "source": "NotificationSubSection subsection.rows[0].key determines subsection semantics across desktop/mobile",
    "slots": [
      {
        "selector": ".subsectionHeader > p",
        "state": "settings-notification-subsection",
        "layout": "field"
      }
    ]
  },
  {
    "id": "settings-notification-channel",
    "roots": "[class*=\"NotificationChannels__NotificationChannelContainer\"]",
    "source": "NotificationChannels supported channel key; Email label only, switches stay native",
    "slots": [
      {
        "selector": ":scope > p",
        "state": "settings-notification-channel",
        "layout": "field"
      }
    ]
  },
  {
    "id": "profile-badge-field",
    "roots": "[class*=\"UserBadgesSelectField__Container\"]",
    "source": "3d4h84isw6zhx.js UserBadgesSelectField fixed heading/help, actual badges remain native",
    "slots": [
      {
        "selector": "[class*=\"FieldLabel\"] .labelLine",
        "messageId": "profile.editor.badges",
        "expected": "Badges",
        "layout": "field"
      },
      {
        "selector": ".labelDescription",
        "messageId": "profile.editor.badgesHelp",
        "expected": "Choose a badge to show off beside your name everywhere on VGen!",
        "layout": "description"
      }
    ]
  },
  {
    "id": "portfolio-tag-manager",
    "roots": "[class*=\"ManageTagsModal__Container\"]",
    "source": "11wdx3e-2gui8.js ManageTagsModal and TagSelection HTML/state branches; tag names excluded",
    "slots": [
      {
        "selector": "[class*=\"ModalHeader\"] .center > p",
        "messageId": "portfolio.tags.heading",
        "expected": "Manage tag",
        "layout": "modal-title"
      },
      {
        "selector": ".saveButton .text",
        "messageId": "portfolio.tags.save",
        "expected": "Save",
        "layout": "action"
      },
      {
        "selector": ".badgeAndText > p",
        "messageId": "portfolio.tags.featureHeading",
        "expected": "Feature Tags",
        "layout": "field"
      },
      {
        "selector": ".badgeAndText [class*=\"Badge\"] .text",
        "messageId": "portfolio.tags.new",
        "expected": "NEW",
        "layout": "status"
      },
      {
        "selector": ".sectionHeading > p > span",
        "messageId": "portfolio.tags.help",
        "expected": "Featured tags appear as tabs on your portfolio page. You can feature up to five.",
        "layout": "description"
      },
      {
        "selector": ".text-default",
        "messageId": "portfolio.tags.featured",
        "expected": "Featured",
        "layout": "action"
      },
      {
        "selector": ".text-hover",
        "messageId": "portfolio.tags.unfeature",
        "expected": "Unfeature",
        "layout": "action"
      }
    ]
  },
  {
    "id": "product-setup",
    "roots": "[class*=\"ProductSetupCard__Container\"]",
    "source": "0m7o4dsp1bp9z.js ProductSetupCard: DIGITAL/PHYSICAL enum radio choices and fixed setup controls",
    "slots": [
      {
        "selector": ".titleText",
        "messageId": "product.setup.heading",
        "expected": "Setup",
        "layout": "heading"
      },
      {
        "selector": ".searchCategoryButtonContainer button .text",
        "messageId": "product.setup.category",
        "expected": "Choose search category",
        "layout": "action"
      },
      {
        "selector": ".formContainer > div:first-child > p",
        "messageId": "product.setup.type",
        "expected": "Product type",
        "layout": "field"
      },
      {
        "selector": ".comingSoonBadge .text",
        "messageId": "product.type.comingSoon",
        "expected": "Coming soon",
        "layout": "status"
      },
      {
        "selector": ".linkedServiceContainer .header > div > p",
        "messageId": "product.setup.linkService",
        "expected": "Link commission service",
        "layout": "field"
      },
      {
        "selector": ".nextButton .text",
        "messageId": "product.setup.next",
        "expected": "Next",
        "layout": "action"
      },
      {
        "selector": ".subtleInfo",
        "messageId": "product.setup.editLater",
        "expected": "You'll be able to edit these later if you change your mind",
        "layout": "description"
      },
      {
        "selector": ".productTypeOptionsContainer .title > span",
        "state": "product-type-label",
        "layout": "field"
      },
      {
        "selector": ".productTypeOptionsContainer .description",
        "state": "product-type-description",
        "layout": "description"
      },
      {
        "selector": ".linkedServiceContainer .header > div > p",
        "messageId": "product.setup.linkServiceHelp",
        "expected": "Invite visitors to request a similar commission service if available",
        "layout": "description",
        "ordinal": 1
      }
    ]
  },
  {
    "id": "products-featured-bundles",
    "roots": "[class*=\"ProductsScreenBundlesWrapper__AdminOuterContainer\"],[class*=\"ProductsScreenBundlesWrapper__ClientOuterContainer\"]",
    "source": "42q9ugc0wapw8.js FeaturedBundles heading/display options; never bundle titles",
    "slots": [
      {
        "selector": ".heading",
        "messageId": "products.bundles.heading",
        "expected": "Featured bundles",
        "layout": "field"
      },
      {
        "selector": ".headingAndToggleContainer [class*=\"SizeBound\"] > p",
        "messageId": "products.bundles.display",
        "expected": "Display bundles in",
        "layout": "description"
      },
      {
        "selector": ".viewToggle .option:has(input[value=\"GRID\"]) .title",
        "messageId": "products.bundles.grid",
        "expected": "Grid",
        "layout": "action"
      },
      {
        "selector": ".viewToggle .option:has(input[value=\"CAROUSEL\"]) .title",
        "messageId": "products.bundles.carousel",
        "expected": "Carousel",
        "layout": "action"
      }
    ]
  },
  {
    "id": "commission-view-toggle",
    "roots": "[class*=\"BoardViewToggle__StyledTextToggle\"]",
    "source": "BoardViewToggle BOARD/TABLE native enum values",
    "slots": [
      {
        "selector": ".option:has(input[value=\"BOARD\"]) .title",
        "messageId": "commission.view.board",
        "expected": "Board",
        "layout": "action"
      },
      {
        "selector": ".option:has(input[value=\"TABLE\"]) .title",
        "messageId": "commission.view.table",
        "expected": "Table",
        "layout": "action"
      }
    ]
  },
  {
    "id": "commission-board-filters",
    "roots": "[class*=\"BoardViewFilters__Container\"]",
    "source": "3f6w_ymr5ev0n.js BoardViewFilters native groupBy enum and fixed filter order",
    "slots": [
      {
        "selector": ".byGroupToggle .option:has(input[value=\"all\"]) .title",
        "messageId": "commission.group.all",
        "expected": "All",
        "layout": "action"
      },
      {
        "selector": ".byGroupToggle .option:has(input[value=\"service\"]) .title",
        "messageId": "commission.group.service",
        "expected": "By service",
        "layout": "action"
      },
      {
        "selector": ".byGroupToggle .option:has(input[value=\"workflow\"]) .title",
        "messageId": "commission.group.workflow",
        "expected": "By workflow",
        "layout": "action"
      },
      {
        "selector": ".artistButtonsInner > button .text",
        "messageId": "commission.board.sort",
        "expected": "Sort",
        "layout": "action"
      },
      {
        "selector": "[class*=\"SelectViewToggle\"] .selectButton .text",
        "messageId": "commission.board.select",
        "expected": "Select",
        "layout": "action"
      },
      {
        "selector": ".filters .menuController .text",
        "messageId": "commission.filter.payment",
        "expected": "Payment",
        "layout": "action",
        "ordinal": 0
      },
      {
        "selector": ".filters .menuController .text",
        "messageId": "commission.filter.tags",
        "expected": "Tags",
        "layout": "action",
        "ordinal": 1
      },
      {
        "selector": ".filters .menuController .text",
        "messageId": "commission.filter.note",
        "expected": "Note to self",
        "layout": "action",
        "ordinal": 2
      },
      {
        "selector": ".filters .modalController .text",
        "messageId": "commission.filter.payment",
        "expected": "Payment",
        "layout": "action",
        "ordinal": 0
      },
      {
        "selector": ".filters .modalController .text",
        "messageId": "commission.filter.tags",
        "expected": "Tags",
        "layout": "action",
        "ordinal": 1
      }
    ]
  },
  {
    "id": "service-status-select",
    "roots": "[class*=\"ServiceStatusSelect__Container\"],[class*=\"ServiceListing__Container\"]",
    "source": "1gq0gxq0mrgyx.js ServiceStatusSelect native select option values, no rebuilt select",
    "slots": [
      {
        "selector": "select",
        "select": true,
        "state": "service-status-option",
        "layout": "status"
      }
    ]
  },
  {
    "id": "product-status-options",
    "roots": ".productStatusSelectContainer",
    "source": "0m7o4dsp1bp9z.js/42q9ugc0wapw8.js ProductListing native select states",
    "slots": [
      {
        "selector": "select",
        "select": true,
        "state": "product-status-option",
        "layout": "status"
      }
    ]
  },
  {
    "id": "product-category-actions",
    "roots": "[class*=\"CategoryHeadingContents__Container\"]",
    "source": "42q9ugc0wapw8.js category fixed edit/new item controls; folder name untouched",
    "slots": [
      {
        "selector": ".editButton .text",
        "messageId": "products.folder.edit",
        "expected": "Edit",
        "layout": "action"
      },
      {
        "selector": ".newItemButton .text",
        "messageId": "products.folder.product",
        "expected": "Product",
        "layout": "action"
      }
    ]
  },
  {
    "id": "order-table-headings",
    "roots": "[class*=\"ArtistOrderScreen__Container\"]",
    "source": "2a8agm3__309n.js ArtistOrderScreen six fixed table headings; data cells never targeted",
    "slots": [
      {
        "selector": ".tableListHeadingTitle .titleContainer > p",
        "messageId": "orders.column.order",
        "expected": "Order",
        "layout": "field",
        "ordinal": 0
      },
      {
        "selector": ".tableListHeadingTitle .titleContainer > p",
        "messageId": "orders.column.date",
        "expected": "Purchase date",
        "layout": "field",
        "ordinal": 1
      },
      {
        "selector": ".tableListHeadingTitle .titleContainer > p",
        "messageId": "orders.column.total",
        "expected": "Total",
        "layout": "field",
        "ordinal": 2
      },
      {
        "selector": ".tableListHeadingTitle .titleContainer > p",
        "messageId": "orders.column.payment",
        "expected": "Payment",
        "layout": "field",
        "ordinal": 3
      },
      {
        "selector": ".tableListHeadingTitle .titleContainer > p",
        "messageId": "orders.column.status",
        "expected": "Status",
        "layout": "field",
        "ordinal": 4
      },
      {
        "selector": ".tableListHeadingTitle .titleContainer > p",
        "messageId": "orders.column.customer",
        "expected": "Customer",
        "layout": "field",
        "ordinal": 5
      }
    ]
  },
  {
    "id": "order-date-filter",
    "roots": "[class*=\"OrderScreenDateFilterDropdown__Container\"]",
    "source": "2a8agm3__309n.js declared native filter controller, open-only verification",
    "slots": [
      {
        "selector": ".menuController .text",
        "messageId": "orders.filter.date",
        "expected": "All time",
        "layout": "action"
      }
    ]
  },
  {
    "id": "order-product-filter",
    "roots": "[class*=\"OrderScreenProductDropdown__Container\"]",
    "source": "2a8agm3__309n.js declared native filter controller, open-only verification",
    "slots": [
      {
        "selector": ".menuController .text",
        "messageId": "orders.filter.product",
        "expected": "Products",
        "layout": "action"
      }
    ]
  },
  {
    "id": "order-price-filter",
    "roots": "[class*=\"OrderScreenPriceFilterDropdown__Container\"]",
    "source": "2a8agm3__309n.js declared native filter controller, open-only verification",
    "slots": [
      {
        "selector": ".menuController .text",
        "messageId": "orders.filter.price",
        "expected": "Price",
        "layout": "action"
      }
    ]
  },
  {
  "id": "product-sidebar-options",
  "roots": "[class*=\"ProductModal__Container\"] .productSideColumn",
  "source": "0m7o4dsp1bp9z.js ProductModal sidebar option order: notify, one-of-kind, sensitive; native controls retained",
  "slots": [
    {
      "selector": "select",
      "select": true,
      "state": "product-status-option",
      "layout": "status"
    },
    {
      "selector": "[class*=\"OptionDescriptionGroup\"] .title",
      "messageId": "product.notify.title",
      "expected": "Notify followers on status change",
      "layout": "field",
      "ordinal": 0
    },
    {
      "selector": "[class*=\"OptionDescriptionGroup\"] .description",
      "messageId": "product.notify.help",
      "expected": "When changed to PUBLISHED",
      "layout": "description",
      "ordinal": 0
    },
    {
      "selector": "[class*=\"OptionDescriptionGroup\"] .title",
      "messageId": "product.oneOfKind.title",
      "expected": "One of a kind",
      "layout": "field",
      "ordinal": 1
    },
    {
      "selector": "[class*=\"OptionDescriptionGroup\"] .description",
      "messageId": "product.oneOfKind.help",
      "expected": "Never restocked after selling out",
      "layout": "description",
      "ordinal": 1
    },
    {
      "selector": ".sensitive .title",
      "messageId": "content.sensitive.title",
      "expected": "Mark as Sensitive Content",
      "layout": "field"
    },
    {
      "selector": ".sensitive .description",
      "messageId": "content.sensitive.help",
      "expected": "Not suitable for all audiences",
      "layout": "description"
    },
    {
      "selector": "[class*=\"OptionDescriptionGroup\"]:not(.sensitive) .title",
      "ordinal": 2,
      "messageId": "product.setup.linkService",
      "expected": "Link commission service",
      "layout": "field"
    },
    {
      "selector": "[class*=\"OptionDescriptionGroup\"]:not(.sensitive) .description",
      "ordinal": 2,
      "messageId": "product.setup.linkServiceHelp",
      "expected": "Invite visitors to request if available",
      "layout": "description"
    },
    {
      "selector": "[class*=\"OptionDescriptionGroup\"]:not(.sensitive) .title",
      "ordinal": 3,
      "messageId": "service.category.title",
      "expected": "Search category",
      "layout": "field"
    },
    {
      "selector": "button .text",
      "messageId": "actions.edit",
      "expected": "Edit",
      "layout": "action"
    },
    {
      "selector": ".alertInfoHeading .parentCategory",
      "layout": "field",
      "state": "product-folder-caption"
    }
  ]
},
  {
    "id": "business-page-tabs",
    "roots": "[class*=\"Tabs__Container\"]",
    "source": "Native Tabs JSX key is the tab configuration identity; separate route-specific semantic maps for templates/commission/orders/settings. Direct header only, never tab content.",
    "slots": [
      {
        "selector": ":scope > [class*=\"Tabs__TabListContainer\"] .tabTitle",
        "state": "business-page-tab",
        "layout": "navigation"
      }
    ]
  },
  {
    "id": "creator-heading-actions",
    "roots": "[class*=\"CreatorPageHeading__Actions\"]",
    "source": "Native page heading actions are a sibling of Heading. Route and fixed action order define the slot.",
    "slots": [
      {
        "selector": "button .text",
        "state": "creator-primary-action",
        "layout": "action"
      }
    ]
  },
  {
    "id": "commission-empty-column",
    "roots": "[class*=\"CommissionScreen__Container\"] .emptyStateSkeleton",
    "source": "3f6w_ymr5ev0n.js droppableArea empty-state branch; phase title and cards stay native",
    "slots": [
      {
        "selector": ".emptyStateText",
        "messageId": "commission.board.empty",
        "expected": "Nothing in here yet",
        "layout": "description"
      }
    ]
  }
  ,{
    id:'creator-quest-progress',roots:'[class*="QuestProgressDisplay__Container"]',
    source:'3vh0o76jg7epc.js useQuestProgress native quest enum; 0a2ixby9xdnrc.js quest definitions',
    slots:[
      {selector:'.nextText',messageId:'creator.quest.next',expected:'Next up',layout:'status'},
      {selector:'.questName',state:'creator-quest',layout:'navigation'},
      {selector:'.readyText',messageId:'creator.quest.ready',expected:'Ready to claim!',layout:'status'}
    ]
  },{
    id:'product-sales',roots:'[class*="ProductListing__Container"]',
    source:'14sg_bfjk4i3b.js ProductListing product.salesCount/stockLimit/status and followerCount; numerical variants stay native',
    slots:[{selector:'.salesCountSpan',state:'product-sales',layout:'compactBadge'},
      {selector:'.salesCountContainer',state:'product-sales-label',attributes:['title'],layout:'plain'}]
  },{
    id:'product-folder-metadata',roots:'[class*="FilterScrollTabsSection__Container"]',
    source:'42q9ugc0wapw8.js category isDefault and rendered product/bundle children; custom folder names untouched',
    slots:[{selector:'.sectionTitleText',state:'product-folder-title',layout:'heading'},
      {selector:'.sectionDescription',state:'product-folder-help',layout:'description'}]
  },{
    id:'featured-bundles-guidance',roots:'[class*="ProductsScreenBundlesWrapper__AdminOuterContainer"]',
    source:'42q9ugc0wapw8.js totalBundleCount and featureBundlesHereText empty branch',
    slots:[{selector:'.featureBundlesHereText > p',state:'featured-bundles-help',layout:'description'},
      {selector:'button .text',messageId:'products.bundles.add',expected:'Bundles',layout:'action'}]
  },{
    id:'template-empty-state',roots:'[class*="CreatorDashboardPlaceholder__Container"]',
    source:'1qv0hbaamt38t.js / 24yz-w4_trtc2.js native placeholder and CTA; route determines family, native Tabs.activeTab distinguishes all vs filtered empty (41_ou1q73nk3t and siblings)',
    slots:[{selector:':scope > div > p',state:'template-empty',layout:'description'},
      {selector:'.cta button .text',state:'template-empty-action',layout:'action'}]
  },{
    id:'form-question-adder',roots:'[class*="FieldAdder__Container"]',
    source:'3atac242r-es0.js FieldAdder six fixed QUESTION_TYPES controls, no custom question/value translation',
    slots:[
      {selector:'.addFieldButton .text',messageId:'form.question.add',expected:'Add field',layout:'action'},
      {selector:'.choiceButton:nth-child(1) .text',messageId:'form.question.type.SHORT_TEXT',expected:'Short text',layout:'action'},
      {selector:'.choiceButton:nth-child(2) .text',messageId:'form.question.type.LONG_TEXT',expected:'Long text',layout:'action'},
      {selector:'.choiceButton:nth-child(3) .text',messageId:'form.question.type.CHOICES',expected:'Choices',layout:'action'},
      {selector:'.choiceButton:nth-child(4) .text',messageId:'form.question.type.DATE',expected:'Date',layout:'action'},
      {selector:'.choiceButton:nth-child(5) .text',messageId:'form.question.type.FILE_LINK_UPLOAD',expected:'Uploads',layout:'action'},
      {selector:'.choiceButton:nth-child(6) .text',messageId:'form.question.type.NUMBER',expected:'Quantity',layout:'action'}
    ]
  },
{
  "id": "commission-sort-panel",
  "roots": "[class*=\"SortCommissionsModal__Container\"]",
  "source": "3f6w_ymr5ev0n.js SortCommissionsModal native radio values and fixed heading/action slots",
  "slots": [
    {
      "selector": ".mainModalContent > h2,[class*=\"ModalHeader\"] .center > p",
      "messageId": "commission.sort.heading",
      "layout": "modal-title",
      "expected": "Sort by"
    },
    {
      "selector": "[class*=\"ModalHeader\"] .right button .text",
      "messageId": "commission.sort.reset",
      "layout": "action",
      "expected": "Reset"
    },
    {
      "selector": "[class*=\"SortCommissionsModal__LabelText\"]:first-of-type",
      "messageId": "commission.sort.type",
      "layout": "field",
      "expected": "Type"
    },
    {
      "selector": "[class*=\"SortCommissionsModal__LabelText\"]:last-of-type",
      "messageId": "commission.sort.order",
      "layout": "field",
      "expected": "Order"
    },
    {
      "selector": ".confirmButton .text",
      "messageId": "commission.sort.apply",
      "layout": "action",
      "expected": "Apply"
    },
    {
      "selector": ".radioButtonLabel:has(input[value=\"CREATED\"]) .title",
      "messageId": "commission.sort.CREATED",
      "layout": "menu",
      "expected": "Submission date"
    },
    {
      "selector": ".radioButtonLabel:has(input[value=\"STATUS\"]) .title",
      "messageId": "commission.sort.STATUS",
      "layout": "menu",
      "expected": "Status"
    },
    {
      "selector": ".radioButtonLabel:has(input[value=\"PAYMENT_STATUS\"]) .title",
      "messageId": "commission.sort.PAYMENT_STATUS",
      "layout": "menu",
      "expected": "Payment status"
    },
    {
      "selector": ".radioButtonLabel:has(input[value=\"CLIENT\"]) .title",
      "messageId": "commission.sort.CLIENT",
      "layout": "menu",
      "expected": "Client name"
    },
    {
      "selector": ".radioButtonLabel:has(input[value=\"ARTIST\"]) .title",
      "messageId": "commission.sort.ARTIST",
      "layout": "menu",
      "expected": "Artist name"
    },
    {
      "selector": ".radioButtonLabel:has(input[value=\"CONFIRMED\"]) .title",
      "messageId": "commission.sort.CONFIRMED",
      "layout": "menu",
      "expected": "Confirmed date"
    },
    {
      "selector": ".radioButtonLabel:has(input[value=\"TIMELINE\"]) .title",
      "messageId": "commission.sort.TIMELINE",
      "layout": "menu",
      "expected": "Timeline"
    },
    {
      "selector": ".radioButtonLabel:has(input[value=\"ASCENDING\"]) .title",
      "messageId": "commission.sort.ASCENDING",
      "layout": "menu",
      "expected": "Ascending"
    },
    {
      "selector": ".radioButtonLabel:has(input[value=\"DESCENDING\"]) .title",
      "messageId": "commission.sort.DESCENDING",
      "layout": "menu",
      "expected": "Descending"
    }
  ]
},
{
  "id": "order-date-panel",
  "roots": "[class*=\"OrderScreenDateFilterDropdown__FloatingContainer\"]",
  "source": "2a8agm3__309n.js order date filter menu, native DateRangeFilter enum",
  "slots": [
    {
      "selector": ".menuLabel",
      "messageId": "orders.filter.date.help",
      "layout": "description",
      "expected": "Filter sales within a date range"
    },
    {
      "selector": ".menuFooter button .text",
      "messageId": "filters.save",
      "layout": "action",
      "expected": "Save"
    }
  ]
},
{
  "id": "order-price-panel",
  "roots": "[class*=\"OrderScreenPriceFilterDropdown__FloatingContainer\"]",
  "source": "2a8agm3__309n.js native price filter menu, values PAID_ONLY/FREE_ONLY/ALL",
  "slots": [
    {
      "selector": ".menuLabel",
      "messageId": "orders.filter.price.help",
      "layout": "description",
      "expected": "Filter sales by order total"
    },
    {
      "selector": ".menuFooter button .text",
      "messageId": "filters.save",
      "layout": "action",
      "expected": "Save"
    }
  ]
},
{
  "id": "order-date-options",
  "roots": "[class*=\"DateRangeFilter__Container\"]",
  "source": "2a8agm3__309n.js DateRangeFilter native enum; date inputs untouched",
  "slots": [
    {
      "selector": ".dateRangeRadioButton:has(input[value=\"LAST_30_DAYS\"]) .title",
      "messageId": "orders.filter.date.LAST_30_DAYS",
      "layout": "menu",
      "expected": "Last 30 days"
    },
    {
      "selector": ".dateRangeRadioButton:has(input[value=\"LAST_3_MONTHS\"]) .title",
      "messageId": "orders.filter.date.LAST_3_MONTHS",
      "layout": "menu",
      "expected": "Last 3 months"
    },
    {
      "selector": ".dateRangeRadioButton:has(input[value=\"THIS_YEAR\"]) .title",
      "messageId": "orders.filter.date.THIS_YEAR",
      "layout": "menu",
      "expected": "This year"
    },
    {
      "selector": ".dateRangeRadioButton:has(input[value=\"LAST_YEAR\"]) .title",
      "messageId": "orders.filter.date.LAST_YEAR",
      "layout": "menu",
      "expected": "Last year"
    },
    {
      "selector": ".dateRangeRadioButton:has(input[value=\"ALL_TIME\"]) .title",
      "messageId": "orders.filter.date.ALL_TIME",
      "layout": "menu",
      "expected": "All time"
    },
    {
      "selector": ".dateRangeRadioButton:has(input[value=\"CUSTOM_RANGE\"]) .title",
      "messageId": "orders.filter.date.CUSTOM_RANGE",
      "layout": "menu",
      "expected": "Custom range"
    },
    {
      "selector": ".startInputField .dateInputLabel",
      "messageId": "orders.filter.date.start",
      "layout": "field",
      "expected": "Start date"
    },
    {
      "selector": ".endInputField .dateInputLabel",
      "messageId": "orders.filter.date.end",
      "layout": "field",
      "expected": "End date"
    }
  ]
},
{
  "id": "order-price-options",
  "roots": "[class*=\"PriceFilter__Container\"]",
  "source": "2a8agm3__309n.js PriceFilter native radio values",
  "slots": [
    {
      "selector": ".priceRadioButton:has(input[value=\"PAID_ONLY\"]) .title",
      "messageId": "orders.filter.price.PAID_ONLY",
      "layout": "menu",
      "expected": "Paid only"
    },
    {
      "selector": ".priceRadioButton:has(input[value=\"FREE_ONLY\"]) .title",
      "messageId": "orders.filter.price.FREE_ONLY",
      "layout": "menu",
      "expected": "Free only"
    },
    {
      "selector": ".priceRadioButton:has(input[value=\"ALL\"]) .title",
      "messageId": "orders.filter.price.ALL",
      "layout": "menu",
      "expected": "All"
    }
  ]
},
{
  "id": "products-view-selector",
  "roots": "[class*=\"ProductsScreen__Container\"]",
  "source": "42q9ugc0wapw8.js products view enum ALL/FOLDER and folderFilter controller; folder names excluded",
  "slots": [
    {
      "selector": ".option:has(input[value=\"ALL\"]) .title",
      "messageId": "products.view.ALL",
      "layout": "action",
      "expected": "All"
    },
    {
      "selector": ".option:has(input[value=\"FOLDER\"]) .title",
      "messageId": "products.view.FOLDER",
      "layout": "action",
      "expected": "By folder"
    },
    {
      "selector": "[class*=\"ChecklistPicker__Container\"] .menuController .text",
      "messageId": "products.filter.folder",
      "layout": "action",
      "expected": "Folder"
    }
  ]
},
{
  "id": "checklist-filter-panel",
  "roots": "[class*=\"ChecklistPicker__MenuScreen\"]",
  "source": "015b8bgkk45f5.js shared native footer; React owner identity selects BoardViewFilters or ProductsScreen folder slots. User folder names excluded.",
  "slots": [
    {
      "selector": ".menuLabel",
      "state": "checklist-heading",
      "layout": "description"
    },
    {
      "selector": ".menuCheckboxLabel",
      "state": "checklist-option",
      "layout": "menu"
    },
    {
      "selector": ".menuFooter button:first-child .text",
      "messageId": "filters.clear",
      "expected": "Clear",
      "layout": "action"
    },
    {
      "selector": ".menuFooter button:last-child .text",
      "messageId": "filters.save",
      "expected": "Save",
      "layout": "action"
    }
  ]
},
{
  "id": "public-product-sales",
  "roots": "[class*=\"ProductListing__Container\"]",
  "source": "14sg_bfjk4i3b.js salesCountAndReviews uses native salesCount/freeSalesCount; user titles and amounts excluded",
  "slots": [
    {
      "selector": ".salesCountAndReviews > .salesCount",
      "state": "product-sales-public",
      "layout": "compactBadge"
    }
  ]
},
{
  "id": "public-profile-navigation",
  "roots": "[class*=\"ProfileNavbar__Header\"]",
  "source": "2pvhul0bpzz8u.js public ProfileNavbar desktopOnlyButton creator link (separate from artist navbar)",
  "slots": [
    {
      "selector": ".desktopOnlyButton .text",
      "messageId": "navigation.public.dashboard",
      "expected": "Artist dashboard",
      "layout": "action"
    }
  ]
},
{
  "id": "profile-editor-secondary",
  "roots": "[class*=\"EditProfileModal__Container\"]",
  "source": "3d4h84isw6zhx.js confirmed queue values hidden/queue/link, social display enum, localTime/languages groups; never social names/URLs",
  "slots": [
    {
      "selector": ".publicQueueSettings .option:has(input[value=\"hidden\"]) .title",
      "messageId": "profile.queue.hidden",
      "expected": "Hidden",
      "layout": "action"
    },
    {
      "selector": ".publicQueueSettings .option:has(input[value=\"queue\"]) .title",
      "messageId": "profile.queue.queue",
      "expected": "VGen Queue",
      "layout": "action"
    },
    {
      "selector": ".publicQueueSettings .option:has(input[value=\"link\"]) .title",
      "messageId": "profile.queue.link",
      "expected": "External link",
      "layout": "action"
    },
    {
      "selector": ".withSpaceBelow:has(.socialLinksList) > [class*=\"FieldLabel\"] .labelLine",
      "messageId": "profile.social.heading",
      "expected": "Links",
      "layout": "field"
    },
    {
      "selector": ".option:has(input[value=\"ICON_ONLY\"]) .title",
      "messageId": "profile.social.icons",
      "expected": "Icon only",
      "layout": "action"
    },
    {
      "selector": ".option:has(input[value=\"DISPLAY_LABELS\"]) .title",
      "messageId": "profile.social.labels",
      "expected": "Display labels",
      "layout": "action"
    },
    {
      "selector": ".withSpaceBelow:has(.socialLinksList) > .actionButton .text",
      "messageId": "profile.social.add",
      "expected": "Add link",
      "layout": "action"
    },
    {
      "selector": ".localTime > [class*=\"FieldLabel\"] .labelLine",
      "messageId": "profile.localTime.heading",
      "expected": "Local time",
      "layout": "field"
    },
    {
      "selector": ".localTime > [class*=\"FieldLabel\"] .labelDescription",
      "messageId": "profile.localTime.help",
      "expected": "Publicly displaying “Local time” helps others’ manage expectations about your reply times. Will NOT display location or timezone name.",
      "layout": "description"
    },
    {
      "selector": ".localTime .optionsGroup > div:nth-child(1) .descriptors > .title",
      "messageId": "profile.localTime.profile",
      "expected": "Display on profile",
      "layout": "field"
    },
    {
      "selector": ".localTime .optionsGroup > div:nth-child(2) .descriptors > .title",
      "messageId": "profile.localTime.chat",
      "expected": "Display in DMs",
      "layout": "field"
    },
    {
      "selector": ".localTime .infoNote > span > span",
      "messageId": "profile.localTime.settings",
      "expected": "View and update your timezone in ",
      "layout": "description"
    },
    {
      "selector": ".localTime .infoNote > span > a",
      "messageId": "profile.localTime.settingsLink",
      "expected": "Settings",
      "layout": "navigation"
    },
    {
      "selector": ".languages > [class*=\"FieldLabel\"] .labelDescription",
      "messageId": "profile.language.help",
      "expected": "You can professionally communicate in",
      "layout": "description"
    },
    {
      "selector": ".languages .languageItem .descriptors > .title",
      "state": "profile-editor-language-name",
      "layout": "status"
    },
    {
      "selector": ".languages .languageItem .descriptors > .description",
      "state": "profile-editor-language-proficiency",
      "layout": "status"
    }
  ]
},
{
  "id": "profile-language-modal",
  "roots": "[class*=\"LanguageModal__Container\"]",
  "source": "3d4h84isw6zhx.js LanguageModal; isEditing, native Select choice values and static field order",
  "slots": [
    {
      "selector": ".mainModalContent > [class*=\"FieldLabel\"]:nth-child(1) .labelLine",
      "messageId": "profile.language.field",
      "expected": "Language",
      "layout": "field"
    },
    {
      "selector": ".mainModalContent > [class*=\"FieldLabel\"]:nth-child(3) .labelLine",
      "messageId": "profile.language.proficiencyField",
      "expected": "Proficiency",
      "layout": "field"
    },
    {
      "selector": "[class*=\"InfoNote__Text\"]",
      "messageId": "profile.language.warning",
      "expected": "Do not include any languages you would not feel comfortable offering or requesting commissions in (No Elementary Proficiency)",
      "layout": "description"
    },
    {
      "selector": "[class*=\"ModalHeader\"] .center > p",
      "state": "profile-language-heading",
      "layout": "modal-title"
    },
    {
      "selector": "[class*=\"ModalHeader\"] .right button .text",
      "messageId": "actions.save",
      "expected": "Save",
      "layout": "action"
    },
    {
      "selector": ".selectField select",
      "ordinal": 0,
      "state": "profile-language-option",
      "select": true,
      "layout": "field"
    },
    {
      "selector": ".selectField select",
      "ordinal": 1,
      "state": "profile-proficiency-option",
      "select": true,
      "layout": "field"
    }
  ]
},
{
  "id": "profile-social-modal",
  "roots": "[class*=\"SocialLinkModal__Container\"]",
  "source": "3w94tuqh1x1pt.js SocialLinkModal index null/new versus edit; URL/Name always present even for linked SSO",
  "slots": [
    {
      "selector": ".mainModalContent [class*=\"InputField\"]:nth-child(1) .labelText",
      "messageId": "profile.social.url",
      "expected": "URL",
      "layout": "field"
    },
    {
      "selector": ".mainModalContent > [class*=\"InputField\"]:last-child .labelText",
      "messageId": "profile.social.name",
      "expected": "Name",
      "layout": "field"
    },
    {
      "selector": "[class*=\"ModalHeader\"] .center > p",
      "state": "profile-social-heading",
      "layout": "modal-title"
    },
    {
      "selector": "[class*=\"ModalHeader\"] .right button .text",
      "messageId": "actions.save",
      "expected": "Save",
      "layout": "action"
    }
  ]
},
{
  "id": "profile-about-details",
  "roots": "[class*=\"ProfileAboutModal__Container\"]",
  "source": "27ky3n2mc-uv5.js ProfileAboutModal subHeadings fixed positions, native user.created and language/proficiency enums; bio/socials excluded",
  "slots": [
    {
      "selector": ".sectionHeading",
      "messageId": "profile.about.languages",
      "expected": "Languages",
      "layout": "field"
    },
    {
      "selector": ".subHeadings > .subHeading:nth-child(2)",
      "state": "profile-about-joined",
      "layout": "status"
    },
    {
      "selector": ".subHeadings > .subHeading:nth-child(3)",
      "state": "profile-about-clock",
      "layout": "status"
    },
    {
      "selector": ".languageName",
      "state": "profile-language-name",
      "layout": "plain"
    },
    {
      "selector": ".language",
      "state": "profile-language-proficiency",
      "layout": "plain"
    }
  ]
},
{
  "id": "profile-follow-list",
  "roots": "[class*=\"FollowListModal__Container\"]",
  "source": "43cvyty5vvp-0.js FollowListModal variant follower/following; fixed privacy and Users/Characters tabs",
  "slots": [
    {
      "selector": ".privateText > div:first-of-type",
      "messageId": "profile.followList.private",
      "expected": "Only visible to you",
      "layout": "status"
    },
    {
      "selector": ".privateText > div:last-of-type",
      "messageId": "profile.followList.privateCompact",
      "expected": "Private",
      "layout": "status"
    },
    {
      "selector": ".followModalTabsList .tabTitle",
      "messageId": "profile.followList.users",
      "expected": "Users",
      "layout": "navigation",
      "ordinal": 0
    },
    {
      "selector": ".followModalTabsList .tabTitle",
      "messageId": "profile.followList.characters",
      "expected": "Characters",
      "layout": "navigation",
      "ordinal": 1
    },
    {
      "selector": ".modalHeading",
      "state": "follow-list-heading",
      "layout": "modal-title"
    }
  ]
},
{
  "id": "profile-review-summary",
  "roots": "[class*=\"ReviewsModal__Container\"]",
  "source": "0sxkkzxq7emw0.js ReviewsModal totalReviews and native pagination currentPage/totalPages",
  "slots": [
    {
      "selector": ".numReviews",
      "state": "reviews-total",
      "layout": "status"
    },
    {
      "selector": ".pageIndex",
      "state": "pagination-page",
      "layout": "status"
    }
  ]
},
{
  "id": "product-folder-filter-label",
  "roots": "[class*=\"ProductsScreen__Container\"]",
  "source": "42q9ugc0wapw8.js filter anchors derive from section.title; associate with native section.isDefault, never translated names",
  "slots": [
    {
      "selector": ".filterMenuLink",
      "state": "product-folder-filter-title",
      "layout": "menu"
    }
  ]
},
{
  "id": "product-card-discount",
  "roots": "[class*=\"ProductListing__Container\"]",
  "source": "14sg_bfjk4i3b.js native original-price sibling carries formatted percentage, separate from user title/amount",
  "slots": [
    {
      "selector": ":scope :has(> .withStrikethrough)",
      "state": "discount-percent",
      "layout": "compactBadge"
    }
  ]
},
{
  "id": "service-listing-metadata",
  "roots": "[class*=\"ServiceListing__Container\"]",
  "source": "2nk75izp1uf63.js ServiceListing basePrice null/numeric, original-price percentage and native status prop; descriptions/titles untouched",
  "slots": [
    {
      "selector": ".basePrice",
      "state": "service-price-prefix",
      "layout": "status"
    },
    {
      "selector": ":scope :has(> .withStrikethrough)",
      "state": "discount-percent",
      "layout": "compactBadge"
    },
    {
      "selector": ".serviceStatusBadgeContainer .text",
      "state": "service-status-label",
      "layout": "compactBadge"
    }
  ]
},
{
  "id": "settings-personal-fields",
  "roots": "[class*=\"settings__Container\"] #personal-info",
  "source": "28zyytqvch_wi.js personal-info fixed label order; email, birthdate and timezone values not translated",
  "slots": [
    {
      "selector": "[class*=\"OptionDescriptionGroup\"] .descriptors > .title",
      "messageId": "settings.personal.email",
      "expected": "Email",
      "layout": "field",
      "ordinal": 0
    },
    {
      "selector": "[class*=\"OptionDescriptionGroup\"] .descriptors > .title",
      "messageId": "settings.personal.email",
      "expected": "Email",
      "attributes": ["title"],
      "bilingualAttribute": "append",
      "layout": "field",
      "ordinal": 0
    },
    {
      "selector": "[class*=\"OptionDescriptionGroup\"] .descriptors > .title",
      "messageId": "settings.personal.birthdate",
      "expected": "Your birthdate",
      "layout": "field",
      "ordinal": 1
    },
    {
      "selector": "[class*=\"OptionDescriptionGroup\"] .descriptors > .title",
      "messageId": "settings.personal.birthdate",
      "expected": "Your birthdate",
      "attributes": ["title"],
      "bilingualAttribute": "append",
      "layout": "field",
      "ordinal": 1
    },
    {
      "selector": "[class*=\"OptionDescriptionGroup\"] .description",
      "messageId": "settings.personal.birthdateHelp",
      "expected": "Review your birthdate",
      "layout": "description",
      "ordinal": 1
    },
    {
      "selector": "[class*=\"OptionDescriptionGroup\"] .descriptors > .title",
      "messageId": "settings.personal.timezone",
      "expected": "Timezone",
      "layout": "field",
      "ordinal": 2
    },
    {
      "selector": "[class*=\"OptionDescriptionGroup\"] .description",
      "messageId": "settings.personal.timezoneHelp",
      "expected": "Your timezone is only used to help us calculate time differences",
      "layout": "description",
      "ordinal": 2
    },
    {
      "selector": ".sectionGroup > p:first-of-type",
      "messageId": "settings.personal.timezone",
      "expected": "Timezone",
      "layout": "field"
    },
    {
      "selector": ".sectionGroup > p:nth-of-type(2)",
      "messageId": "settings.personal.timezoneMobileHelp",
      "expected": "Set your timezone to help us calculate time differences",
      "layout": "description"
    },
    {
      "selector": "[class*=\"OptionDescriptionGroup\"] button .text",
      "messageId": "settings.personal.update",
      "expected": "Update",
      "layout": "action"
    },
    {
      "selector": ".infoNote > span > span",
      "messageId": "settings.personal.publicTime",
      "expected": "Choose to publicly display your Local Time in ",
      "layout": "description"
    },
    {
      "selector": ".infoNote > span > a",
      "messageId": "settings.personal.editProfile",
      "expected": "Edit Profile",
      "layout": "navigation"
    }
  ]
},
{
  "id": "settings-security-password",
  "roots": "[class*=\"settings__Container\"] #security .sectionGroup:first-child",
  "source": "28zyytqvch_wi.js tS password row and tT linked SSO providerConfig/isConnected",
  "slots": [
    {
      "selector": ":scope > [class*=\"OptionDescriptionGroup\"]:first-child .descriptors > .title",
      "messageId": "settings.security.password",
      "expected": "Password",
      "layout": "field"
    },
    {
      "selector": "[class*=\"OptionDescriptionGroup\"] .description,[class*=\"OptionDescriptionGroup\"] .description a,[class*=\"OptionDescriptionGroup\"] .description span",
      "state": "settings-sso-state",
      "layout": "status"
    },
    {
      "selector": "[class*=\"OptionDescriptionGroup\"] button .text",
      "state": "settings-sso-action",
      "layout": "action"
    }
  ]
},
{
  "id": "settings-security-twofactor",
  "roots": "[class*=\"settings__Container\"] #security .sectionGroup:nth-child(2)",
  "source": "28zyytqvch_wi.js second security group, 2FA plus optional recovery-code row, native controls preserved",
  "slots": [
    {
      "selector": "[class*=\"OptionDescriptionGroup\"] .descriptors > .title",
      "messageId": "settings.security.twofactor",
      "expected": "2-step verification",
      "layout": "field",
      "ordinal": 0
    },
    {
      "selector": "[class*=\"OptionDescriptionGroup\"] .description",
      "messageId": "settings.security.twofactorHelp",
      "expected": "Protect your account with an authenticator app",
      "layout": "description",
      "ordinal": 0
    },
    {
      "selector": "[class*=\"OptionDescriptionGroup\"] .descriptors > .title",
      "messageId": "settings.security.recovery",
      "expected": "Recovery codes",
      "layout": "field",
      "ordinal": 1
    },
    {
      "selector": "[class*=\"OptionDescriptionGroup\"] .description",
      "messageId": "settings.security.recoveryHelp",
      "expected": "Save these in case you lose access to your authenticator app; they can only be viewed once.",
      "layout": "description",
      "ordinal": 1
    },
    {
      "selector": "button .text",
      "messageId": "settings.security.regenerate",
      "expected": "Regenerate",
      "layout": "action"
    }
  ]
},
{
  "id": "settings-preferences-body",
  "roots": "[class*=\"settings__Container\"] #preferences",
  "source": "28zyytqvch_wi.js preferences section groups; 2tyx63_75-6e3.js native tag keys and matureTextToggle values true/false",
  "slots": [
    {
      "selector": ".sectionGroup:nth-child(1) > .sectionGroupHeading",
      "messageId": "settings.content.numbers",
      "expected": "Numbers",
      "layout": "field"
    },
    {
      "selector": ".sectionGroup:nth-child(1) [class*=\"OptionDescriptionGroup\"] .descriptors > .title",
      "messageId": "settings.content.likes",
      "expected": "See Like count",
      "layout": "field",
      "ordinal": 0
    },
    {
      "selector": ".sectionGroup:nth-child(1) [class*=\"OptionDescriptionGroup\"] .description",
      "messageId": "settings.content.likesHelp",
      "expected": "Choose whether you want to see number of Likes on all showcases",
      "layout": "description",
      "ordinal": 0
    },
    {
      "selector": ".sectionGroup:nth-child(1) [class*=\"OptionDescriptionGroup\"] .descriptors > .title",
      "messageId": "settings.content.views",
      "expected": "See View count",
      "layout": "field",
      "ordinal": 1
    },
    {
      "selector": ".sectionGroup:nth-child(1) [class*=\"OptionDescriptionGroup\"] .description",
      "messageId": "settings.content.viewsHelp",
      "expected": "Choose whether you want to see number of Views on all showcases",
      "layout": "description",
      "ordinal": 1
    },
    {
      "selector": ".sectionGroup:nth-child(2) > .sectionGroupHeading > span",
      "messageId": "settings.content.mature",
      "expected": "Mature content",
      "layout": "field"
    },
    {
      "selector": ".sectionGroup:nth-child(3) > .sectionGroupHeading > span",
      "messageId": "settings.content.sensitive",
      "expected": "Sensitivities",
      "layout": "field"
    },
    {
      "selector": ".taggingInfoLink > span",
      "messageId": "settings.content.helpLink",
      "expected": "What do these mean?",
      "layout": "navigation"
    },
    {
      "selector": ".matureInfoNote",
      "messageId": "settings.content.requestNote",
      "expected": "My Requests in hidden categories will appear blurred, not hidden",
      "layout": "description"
    },
    {
      "selector": ".matureTextToggle .option:has(input[value=\"true\"]) .title",
      "messageId": "settings.content.blur",
      "expected": "Blur",
      "layout": "action"
    },
    {
      "selector": ".matureTextToggle .option:has(input[value=\"false\"]) .title",
      "messageId": "settings.content.unblur",
      "expected": "Unblur",
      "layout": "action"
    },
    {
      "selector": "[class*=\"OptionDescriptionGroup\"] .descriptors > .title > span",
      "state": "settings-content-tag",
      "layout": "field"
    },
    {
      "selector": "[class*=\"OptionDescriptionGroup\"] .description",
      "state": "settings-content-tag-help",
      "layout": "description"
    }
  ]
},
{
  "id": "settings-more-body",
  "roots": "[class*=\"settings__Container\"] #more",
  "source": "28zyytqvch_wi.js more native deactivate entry; display adaptation only",
  "slots": [
    {
      "selector": "button .text",
      "messageId": "settings.account.deactivate",
      "expected": "Deactivate Account",
      "layout": "action"
    }
  ]
},
{
  "id": "settings-payment-body",
  "roots": "[class*=\"settings__Container\"] #payment-processing",
  "source": "28zyytqvch_wi.js payment processing PayPal slots; no currency or provider change",
  "slots": [
    {
      "selector": ":scope > .accordionSectionHeader .title",
      "messageId": "settings.payment.heading",
      "expected": "Payment processing",
      "layout": "field"
    },
    {
      "selector": ":scope > .accordionSectionHeader .description",
      "messageId": "settings.payment.help",
      "expected": "Processor availability depends on where you're located. Actual payout method depends on how clients choose to pay.",
      "layout": "description"
    },
    {
      "selector": ".operatingCurrencyGroup .descriptors > .title",
      "messageId": "settings.payment.operatingCurrency",
      "expected": "Operating currency",
      "layout": "field"
    },
    {
      "selector": ".operatingCurrencyGroup .descriptors > .title",
      "messageId": "settings.payment.operatingCurrency",
      "expected": "Operating currency",
      "attributes": ["title"],
      "bilingualAttribute": "append",
      "layout": "field"
    },
    {
      "selector": ".operatingCurrencyGroup .description",
      "messageId": "settings.payment.operatingHelp",
      "expected": "Default currency your prices are set in from now on. Does NOT update existing prices.",
      "layout": "description"
    },
    {
      "selector": ".payoutCurrency .descriptors > .title",
      "messageId": "settings.payment.payoutCurrency",
      "expected": "Payout currency",
      "layout": "field"
    },
    {
      "selector": ".payoutCurrency .descriptors > .title",
      "messageId": "settings.payment.payoutCurrency",
      "expected": "Payout currency",
      "attributes": ["title"],
      "bilingualAttribute": "append",
      "layout": "field"
    },
    {
      "selector": ".payoutCurrency .description",
      "messageId": "settings.payment.payoutHelp",
      "expected": "PayPal transactions will be received in this currency.",
      "layout": "description"
    },
    {
      "selector": ".paymentMethodToggle .smallScreensOnly .text",
      "messageId": "settings.payment.unlink",
      "expected": "Unlink",
      "layout": "action"
    },
    {
      "selector": ".paymentMethodToggle .largeScreensOnly .text",
      "messageId": "settings.payment.unlinkAccount",
      "expected": "Unlink account",
      "layout": "action"
    },
    {
      "selector": ".payoutAccount button .text",
      "messageId": "settings.payment.manage",
      "expected": "Manage",
      "layout": "action"
    },
    {
      "selector": ".payoutAccount .descriptors > .title",
      "state": "settings-payout-state",
      "layout": "field"
    },
    {
      "selector": ".payoutAccount .descriptors > .title",
      "state": "settings-payout-state",
      "attributes": ["title"],
      "bilingualAttribute": "append",
      "layout": "field"
    }
  ]
},
{
  "id": "settings-sales-tax-heading",
  "roots": "[class*=\"settings__Container\"] #sales-tax",
  "source": "28zyytqvch_wi.js sales-tax Accordion label and description; item editor not yet visually accepted",
  "slots": [
    {
      "selector": ":scope > .accordionSectionHeader .title",
      "messageId": "settings.tax.heading",
      "expected": "Sales tax",
      "layout": "field"
    },
    {
      "selector": ":scope > .accordionSectionHeader .description",
      "messageId": "settings.tax.help",
      "expected": "You'll be able to add sales tax profiles directly in your proposals. Note that these should only be used for government-reported sales taxes.",
      "layout": "description"
    }
  ]
},
{
  "id": "settings-safety-commissions",
  "roots": "[class*=\"settings__Container\"] #commissions",
  "source": "28zyytqvch_wi.js safety native choice values distinguish requester, character tagging and own-email groups; no positional assumption for BASIC-only rows",
  "slots": [
    {
      "selector": ":scope > .accordionSectionHeader .title",
      "messageId": "settings.safety.commissions",
      "expected": "Commissions",
      "layout": "field"
    },
    {
      "selector": ".sectionGroup:has(input[value=\"REGISTERED_USERS\"]) .sectionGroupHeading",
      "messageId": "settings.safety.requesters",
      "expected": "Allow requests from",
      "layout": "field"
    },
    {
      "selector": ".radioButtonLabel:has(input[value=\"ALL\"]) .title",
      "messageId": "settings.safety.requesters.ALL",
      "expected": "Guests (no VGen account) + VGen users",
      "layout": "field"
    },
    {
      "selector": ".radioButtonLabel:has(input[value=\"REGISTERED_USERS\"]) .title",
      "messageId": "settings.safety.requesters.REGISTERED_USERS",
      "expected": "VGen users only",
      "layout": "field"
    },
    {
      "selector": ".radioButtonLabel:has(input[value=\"ALL\"]) .description",
      "messageId": "settings.safety.guestHelp",
      "expected": "More convenient for clients",
      "layout": "description"
    },
    {
      "selector": ".radioButtonLabel:has(input[value=\"REGISTERED_USERS\"]) .description",
      "messageId": "settings.safety.registeredHelp",
      "expected": "More protection against spam",
      "layout": "description"
    },
    {
      "selector": ".sectionGroup:has(input[value=\"ONLY_ME\"]) .sectionGroupHeading",
      "messageId": "settings.safety.characterTaggers",
      "expected": "Allow showcase character tags from",
      "layout": "field"
    },
    {
      "selector": ".sectionGroup:has(input[value=\"ONLY_ME\"]) .radioButtonLabel:has(input[value=\"ALL\"]) .title",
      "messageId": "settings.safety.characterTaggers.ALL",
      "expected": "All VGen users",
      "layout": "field"
    },
    {
      "selector": ".sectionGroup:has(input[value=\"ONLY_ME\"]) .radioButtonLabel:has(input[value=\"ALL\"]) .description",
      "messageId": "settings.safety.characterApproval",
      "expected": "Curator approval required.",
      "layout": "description"
    },
    {
      "selector": ".radioButtonLabel:has(input[value=\"ONLY_ME\"]) .title",
      "messageId": "settings.safety.characterTaggers.ONLY_ME",
      "expected": "Only me",
      "layout": "field"
    },
    {
      "selector": ".sectionGroup:has(input[value=\"true\"]) .sectionGroupHeading",
      "messageId": "settings.safety.ownEmail",
      "expected": "Allow guest requests using my account email",
      "layout": "field"
    },
    {
      "selector": ".radioButtonLabel:has(input[value=\"true\"]) .title",
      "messageId": "settings.safety.ownEmail.true",
      "expected": "Yes",
      "layout": "field"
    },
    {
      "selector": ".radioButtonLabel:has(input[value=\"false\"]) .title",
      "messageId": "settings.safety.ownEmail.false",
      "expected": "No",
      "layout": "field"
    },
    {
      "selector": ".sectionGroup:has(.settingsCheckboxGroup) .sectionGroupHeading",
      "messageId": "settings.safety.chat",
      "expected": "Allow DMs from prospective clients (VGen users only)",
      "layout": "field"
    },
    {
      "selector": ".settingsCheckboxGroup .descriptors > .title",
      "messageId": "settings.safety.chatProfile",
      "expected": "\"Chat\" button on profile",
      "layout": "field",
      "ordinal": 0
    },
    {
      "selector": ".settingsCheckboxGroup .descriptors > .title",
      "messageId": "settings.safety.chatService",
      "expected": "\"Chat\" button on services",
      "layout": "field",
      "ordinal": 1
    }
  ]
},
{
  "id": "settings-safety-shop",
  "roots": "[class*=\"settings__Container\"] #shop",
  "source": "28zyytqvch_wi.js allowShopOrdersFrom native radio enum",
  "slots": [
    {
      "selector": ":scope > .accordionSectionHeader .title",
      "messageId": "settings.safety.shop",
      "expected": "Shop",
      "layout": "field"
    },
    {
      "selector": ".sectionGroupHeading",
      "messageId": "settings.safety.shopBuyers",
      "expected": "Allow shop orders from",
      "layout": "field"
    },
    {
      "selector": ".radioButtonLabel:has(input[value=\"ALL\"]) .title",
      "messageId": "settings.safety.shopBuyers.ALL",
      "expected": "Guests (no VGen account) + VGen users",
      "layout": "field"
    },
    {
      "selector": ".radioButtonLabel:has(input[value=\"REGISTERED_USERS\"]) .title",
      "messageId": "settings.safety.shopBuyers.REGISTERED_USERS",
      "expected": "VGen users only",
      "layout": "field"
    },
    {
      "selector": ".radioButtonLabel:has(input[value=\"ALL\"]) .description",
      "messageId": "settings.safety.shopGuestHelp",
      "expected": "More convenient for clients",
      "layout": "description"
    },
    {
      "selector": ".radioButtonLabel:has(input[value=\"REGISTERED_USERS\"]) .description",
      "messageId": "settings.safety.shopRegisteredHelp",
      "expected": "More protection against spam",
      "layout": "description"
    }
  ]
},
{
  "id": "settings-block-list-controls",
  "roots": "[class*=\"settings__Container\"] #block-list",
  "source": "28zyytqvch_wi.js blocked list fixed controls only; names and user cards not localized",
  "slots": [
    {
      "selector": ":scope > .accordionSectionHeader .title",
      "messageId": "settings.block.heading",
      "expected": "Blocked",
      "layout": "field"
    },
    {
      "selector": ".unblockUserRow button .text",
      "messageId": "settings.block.unblock",
      "expected": "Unblock",
      "layout": "action"
    },
    {
      "selector": ".unblockUserRow > p",
      "messageId": "settings.block.empty",
      "expected": "No blocked users",
      "layout": "description"
    }
  ]
},
{
  "id": "settings-invoice-preview",
  "roots": "[class*=\"settings__Container\"] #preview",
  "source": "28zyytqvch_wi.js invoice preview toggle values commission/shop; preview document contents excluded",
  "slots": [
    {
      "selector": ".previewHeader > p",
      "messageId": "settings.invoice.preview",
      "expected": "Preview",
      "layout": "field"
    },
    {
      "selector": ".option:has(input[value=\"commission\"]) .title",
      "messageId": "settings.invoice.preview.commission",
      "expected": "Commission",
      "layout": "action"
    },
    {
      "selector": ".option:has(input[value=\"shop\"]) .title",
      "messageId": "settings.invoice.preview.shop",
      "expected": "Shop",
      "layout": "action"
    }
  ]
},
{
  "id": "settings-invoice-seller",
  "roots": "[class*=\"settings__Container\"] #your-info",
  "source": "28zyytqvch_wi.js fixed seller fields and future-invoice Callout; never identity values/descriptions",
  "slots": [
    {
      "selector": ":scope > .accordionSectionHeader .title",
      "messageId": "settings.invoice.seller.heading",
      "expected": "Your info",
      "layout": "field"
    },
    {
      "selector": ":scope > .accordionSectionHeader .description",
      "messageId": "settings.invoice.seller.help",
      "expected": "This shows up under the “FROM” section in all of your invoices. ",
      "layout": "description"
    },
    {
      "selector": "[class*=\"Callout__Container\"] > p",
      "messageId": "settings.invoice.seller.change",
      "expected": "Edits will apply to future-generated invoices. Previously downloaded invoices will be outdated.",
      "layout": "description"
    },
    {
      "selector": "[class*=\"OptionDescriptionGroup\"] .descriptors > .title",
      "messageId": "settings.invoice.seller.business",
      "expected": "Business name",
      "layout": "field",
      "ordinal": 0
    },
    {
      "selector": "[class*=\"OptionDescriptionGroup\"] .descriptors > .title",
      "messageId": "settings.invoice.seller.contact",
      "expected": "Contact name",
      "layout": "field",
      "ordinal": 1
    },
    {
      "selector": "[class*=\"OptionDescriptionGroup\"] .descriptors > .title",
      "messageId": "settings.invoice.seller.email",
      "expected": "Email",
      "layout": "field",
      "ordinal": 2
    },
    {
      "selector": "[class*=\"OptionDescriptionGroup\"] .descriptors > .title",
      "messageId": "settings.invoice.seller.address",
      "expected": "Address",
      "layout": "field",
      "ordinal": 3
    },
    {
      "selector": "[class*=\"OptionDescriptionGroup\"] button .text",
      "messageId": "settings.invoice.update",
      "expected": "Update",
      "layout": "action"
    }
  ]
},
{
  "id": "settings-invoice-client",
  "roots": "[class*=\"settings__Container\"] #client-info",
  "source": "28zyytqvch_wi.js client-info fixed field order and RequiresClientInfoToggle.checked, no collection setting changes",
  "slots": [
    {
      "selector": ":scope > .accordionSectionHeader .title",
      "messageId": "settings.invoice.client.heading",
      "expected": "Client info",
      "layout": "field"
    },
    {
      "selector": ":scope > .accordionSectionHeader .description",
      "messageId": "settings.invoice.client.help",
      "expected": "Choose what client details you need in order to process your taxes.",
      "layout": "description"
    },
    {
      "selector": ".calloutGroup > [class*=\"Callout__Container\"]:nth-child(1) > p",
      "messageId": "settings.invoice.client.addressNote",
      "expected": "“Billing address” section will appear in all your request form. Collected details will appear in your invoices.",
      "layout": "description"
    },
    {
      "selector": ".calloutGroup > [class*=\"Callout__Container\"]:nth-child(2) > p",
      "messageId": "settings.invoice.client.privacyNote",
      "expected": "Asking for ANY personal details may deter clients, but may be necessary for your tax compliance.",
      "layout": "description"
    },
    {
      "selector": ".calloutGroup > [class*=\"Callout__Container\"]:nth-child(3) > p",
      "messageId": "settings.invoice.client.futureNote",
      "expected": "Edits will apply to future requests. You can manually update missing information for existing commissions in your Commission details or Wallet.",
      "layout": "description"
    },
    {
      "selector": ".sectionGroupHeading",
      "messageId": "settings.invoice.client.billing",
      "expected": "Billing address",
      "layout": "field"
    },
    {
      "selector": "[class*=\"RequiresClientInfoToggle\"] .descriptors > .title",
      "messageId": "settings.invoice.client.country",
      "expected": "Country",
      "layout": "field",
      "ordinal": 0
    },
    {
      "selector": "[class*=\"RequiresClientInfoToggle\"] .descriptors > .title",
      "messageId": "settings.invoice.client.province",
      "expected": "State / province",
      "layout": "field",
      "ordinal": 1
    },
    {
      "selector": "[class*=\"RequiresClientInfoToggle\"] .descriptors > .title",
      "messageId": "settings.invoice.client.postal",
      "expected": "ZIP / Postal code",
      "layout": "field",
      "ordinal": 2
    },
    {
      "selector": "[class*=\"RequiresClientInfoToggle\"] .descriptors > .title",
      "messageId": "settings.invoice.client.city",
      "expected": "City",
      "layout": "field",
      "ordinal": 3
    },
    {
      "selector": "[class*=\"RequiresClientInfoToggle\"] .descriptors > .title",
      "messageId": "settings.invoice.client.street",
      "expected": "Street details",
      "layout": "field",
      "ordinal": 4
    }
  ]
},
{
  "id": "invoice-required-control",
  "roots": "[class*=\"settings__Container\"] #client-info [class*=\"RequiresClientInfoToggle__Container\"]",
  "source": "28zyytqvch_wi.js RequiresClientInfoToggle.checked determines required caption, never English matching",
  "slots": [
    {
      "selector": ".switchLabelGroup > p",
      "state": "settings-client-info-required",
      "layout": "status"
    }
  ]
},
{
  "id": "settings-invoice-footer",
  "roots": "[class*=\"settings__Container\"] #footer-note",
  "source": "28zyytqvch_wi.js footer labels and future-invoice Callout; defaultFooter/defaultFooterShop user text left intact",
  "slots": [
    {
      "selector": ":scope > .accordionSectionHeader .title",
      "messageId": "settings.invoice.footer.heading",
      "expected": "Footer note",
      "layout": "field"
    },
    {
      "selector": ":scope > .accordionSectionHeader .description",
      "messageId": "settings.invoice.footer.help",
      "expected": "This shows up under the “NOTE” section in all of your invoices unless it is overwritten in specific invoices.",
      "layout": "description"
    },
    {
      "selector": "[class*=\"Callout__Container\"] > p",
      "messageId": "settings.invoice.footer.future",
      "expected": "Edits will apply to future-generated invoices. You can manually update missing information for existing commissions in your Commission details or Wallet.",
      "layout": "description"
    },
    {
      "selector": ".sectionGroupHeading",
      "messageId": "settings.invoice.footer.defaults",
      "expected": "Default custom messages",
      "layout": "field"
    },
    {
      "selector": "[class*=\"OptionDescriptionGroup\"] .descriptors > .title",
      "messageId": "settings.invoice.footer.commission",
      "expected": "Commission",
      "layout": "field",
      "ordinal": 0
    },
    {
      "selector": "[class*=\"OptionDescriptionGroup\"] .descriptors > .title",
      "messageId": "settings.invoice.footer.shop",
      "expected": "Shop",
      "layout": "field",
      "ordinal": 1
    },
    {
      "selector": "[class*=\"OptionDescriptionGroup\"] button .text",
      "messageId": "settings.invoice.update",
      "expected": "Update",
      "layout": "action"
    }
  ]
},
{
  "id": "user-dashboard-navbar-heading",
  "roots": "[class*=\"UserDashboardNavbar__Header\"]",
  "source": "Native UserDashboardNavbar.pageName in the /settings layout; public profile usernames are not this slot",
  "slots": [
    {
      "selector": ".pageName",
      "state": "user-dashboard-heading",
      "layout": "navigation"
    }
  ]
},
{
  "id": "sales-tax-entry",
  "roots": "[class*=\"SalesTaxItemEditor__Container\"]",
  "source": "28zyytqvch_wi.js SalesTaxItemEditor empty/list entry opens local modal only",
  "slots": [
    {
      "selector": "[class*=\"SalesTaxItemEditor__StyledButton\"] .text",
      "messageId": "settings.tax.create",
      "expected": "Create tax item",
      "layout": "action"
    }
  ]
},
{
  "id": "sales-tax-modal",
  "roots": ".ReactModal__Content:has([class*=\"SalesTaxItemEditorModal__FormContainer\"])",
  "source": "0_i1xnux35s5w.js module 270974 SalesTaxItemEditorModal salesTaxItem presence, fixed form fields and native country choice codes; no tax values changed",
  "slots": [
    {
      "selector": "[class*=\"ModalHeader\"] .center > p",
      "state": "settings-tax-heading",
      "layout": "modal-title"
    },
    {
      "selector": "[class*=\"ModalHeader\"] .right button .text",
      "messageId": "actions.save",
      "expected": "Save",
      "layout": "action"
    },
    {
      "selector": "[class*=\"SalesTaxItemEditorModal__CountryInputLabel\"]",
      "messageId": "settings.tax.country",
      "expected": "Country",
      "layout": "field"
    },
    {
      "selector": "[class*=\"SalesTaxItemEditorModal__CountryInputLabel\"] + [class*=\"Select__Container\"] select",
      "state": "country-option",
      "select": true,
      "layout": "field"
    },
    {
      "selector": "[class*=\"SalesTaxItemEditorModal__JurisdictionMessageContainer\"] > p",
      "messageId": "settings.tax.jurisdiction",
      "expected": "Note that this tax item will only be applied to clients who live in the selected region above.",
      "layout": "description"
    },
    {
      "selector": "[class*=\"SalesTaxItemEditorModal__EditWarningContainer\"] > p",
      "messageId": "settings.tax.editNote",
      "expected": "Edits only apply to new proposals.",
      "layout": "description"
    },
    {
      "selector": "[class*=\"SalesTaxItemEditorModal__FormContainer\"] [class*=\"InputField\"] .labelText",
      "ordinal": 0,
      "messageId": "settings.tax.rate",
      "expected": "Tax amount",
      "layout": "field"
    },
    {
      "selector": "[class*=\"SalesTaxItemEditorModal__FormContainer\"] [class*=\"InputField\"] .labelText",
      "ordinal": 1,
      "messageId": "settings.tax.name",
      "expected": "Name of tax",
      "layout": "field"
    },
    {
      "selector": "[class*=\"SalesTaxItemEditorModal__FormContainer\"] [class*=\"InputField\"] .labelText",
      "ordinal": 2,
      "messageId": "settings.tax.identifier",
      "expected": "Tax ID",
      "layout": "field"
    },
    {
      "selector": "[class*=\"SalesTaxItemEditorModal__FormContainer\"] > [class*=\"InputField\"]:last-child .headlineContainer > p",
      "messageId": "settings.tax.identifierHelp",
      "expected": "Displayed in all applicable invoices.",
      "layout": "description"
    },
    {
      "selector": "[class*=\"SalesTaxItemEditorModal__ProvinceInputSwitchContainer\"] > p",
      "messageId": "settings.tax.region",
      "layout": "field"
    }
  ]
},
{
  "id": "native-input-qualifier",
  "roots": "[class*=\"InputField__Container\"]",
  "source": "3c2yinqlbn9_a.js InputField optional/recommended flags and fixed qualifier span order; labelText, descriptions and values are not translated by this adapter",
  "slots": [
    {
      "selector": ".headlineContainer > .labelContainer > span:not(.labelText)",
      "state": "input-qualifier",
      "layout": "compactBadge"
    }
  ]
},
{
  "id": "settings-notification-columns",
  "roots": "[class*=\"NotificationRow__ChannelColumnContainer\"]",
  "source": "28zyytqvch_wi.js n9(channel) renders native channel key email/push/onsite as JSX key",
  "slots": [
    {
      "selector": ":scope > p",
      "state": "settings-notification-column",
      "layout": "status"
    }
  ]
},
{id:'settings-notification-actions',roots:'[class*="NotificationRow__NotificationRowContainer"]',source:'28zyytqvch_wi.js notification sections row.key supplies Action; native followings modal open callbacks are unchanged',slots:[{selector:'[class*="NotificationActions__StyledButton"] .text',state:'settings-notification-action',layout:'menu'}]},
{
  "id": "service-details-guidance",
  "roots": "[class*=\"ServiceModal__Container\"]",
  "source": "2mhr_xrjb9147.js DetailsTab media/description/discount contracts; 3k72bvzz54lf3.js fixed discount actions; native TagSearch tagLimit",
  "slots": [
    {
      "selector": ".inputField:has(> [class*=\"MediaSelectorGallery__Container\"]) > [class*=\"FieldLabel__Container\"] .labelDescription",
      "messageId": "service.samples.help",
      "layout": "description"
    },
    {
      "selector": ".serviceTabs .inputGroup > [class*=\"FieldLabel__Container\"]:has(+ .inputField [class*=\"RichTextEditor\"]) .labelDescription",
      "messageId": "service.description.help",
      "layout": "description"
    },
    {
      "selector": ".serviceTabs .inputGroup > [class*=\"FieldLabel__Container\"]:has(+ div + [class*=\"AddDiscountsSection__Container\"]) .labelDescription",
      "messageId": "service.discounts.help",
      "layout": "description"
    },
    {
      "selector": "[class*=\"DetailsTab__ServiceTagSearchContainer\"] input",
      "messageId": "service.tags.placeholder",
      "layout": "description",
      "attributes": [
        "placeholder"
      ]
    },
    {
      "selector": "[class*=\"DetailsTab__ServiceTagSearchContainer\"] .suggestedStringContainer:first-child > .suggestedText",
      "messageId": "service.tags.suggested",
      "layout": "description",
      "expected": "Suggested"
    },
    {
      "selector": "[class*=\"DetailsTab__ServiceTagSearchContainer\"] .tipText",
      "state": "service-tags-limit",
      "layout": "compactBadge"
    },
    {
      "selector": "[class*=\"MediaSelectorGallery__Container\"] .uploadButton .text",
      "messageId": "editor.media.upload",
      "layout": "action",
      "expected": "Upload file"
    },
    {
      "selector": "[class*=\"MediaSelectorGallery__Container\"] .addButton .text",
      "messageId": "editor.media.link",
      "layout": "action",
      "expected": "Add link"
    },
    {
      "selector": "[class*=\"AddDiscountsSection__Container\"] .btnContainer > button:first-child .text",
      "messageId": "editor.discount.existing",
      "layout": "action",
      "expected": "Add existing"
    },
    {
      "selector": "[class*=\"AddDiscountsSection__Container\"] .btnContainer > button:last-child .text",
      "messageId": "editor.discount.create",
      "layout": "action",
      "expected": "Create new"
    },
    {
      "selector": ".serviceSideColumn .alertInfoHeading .parentCategory",
      "messageId": "service.folder.label",
      "expected": "Folder:",
      "layout": "field"
    },
    {
      "selector": ".serviceSideColumn [class*=\"OptionDescriptionGroup\"] button .text",
      "messageId": "actions.edit",
      "layout": "action",
      "expected": "Edit"
    }
  ]
},
{
  "id": "service-proposal-timeline-sidebar",
  "roots": "[class*=\"ServiceModal__Container\"]",
  "source": "2mhr_xrjb9147.js ProposalTemplateAccordion/FixedTimelineSelector offset objects; 1gq0gxq0mrgyx.js service sidebar and stats display",
  "slots": [
    {
      "selector": ".serviceSideColumn .alertInfoHeading .priceContainer > p",
      "messageId": "service.price.from",
      "layout": "field",
      "expected": "From"
    },
    {
      "selector": "#service-proposal-template .templateInputLabel:has(+ [class*=\"FixedTimelineSelector__Container\"])",
      "messageId": "service.proposal.timeline",
      "layout": "field",
      "expected": "Timeline"
    },
    {
      "selector": "#service-proposal-template .templateInputLabel:has(+ .paymentInfo)",
      "messageId": "service.proposal.payment",
      "layout": "field",
      "expected": "Payment"
    },
    {
      "selector": "#service-proposal-template .paymentInfo > p",
      "messageId": "service.proposal.paymentHelp",
      "layout": "description"
    },
    {
      "selector": "#service-proposal-template .timelineInfo > p",
      "messageId": "service.proposal.timelineHelp",
      "layout": "description"
    },
    {
      "selector": "#service-proposal-template .scopeInputGroup [class*=\"ReferenceUploader\"] .uploadButton .text",
      "messageId": "editor.media.upload",
      "layout": "action",
      "expected": "Upload file"
    },
    {
      "selector": "#service-proposal-template .scopeInputGroup [class*=\"ReferenceUploader\"] button.addButton .text",
      "messageId": "editor.media.link",
      "layout": "action",
      "expected": "Add link"
    },
    {
      "selector": "[class*=\"FixedTimelineSelector__Container\"] [class*=\"FixedTimelineSelector__RowContainer\"]:nth-child(1) [class*=\"FixedTimelineSelector__TextContainer\"] > p:first-child",
      "messageId": "service.timeline.start",
      "layout": "field",
      "expected": "Estimated start"
    },
    {
      "selector": "[class*=\"FixedTimelineSelector__Container\"] [class*=\"FixedTimelineSelector__RowContainer\"]:nth-child(1) [class*=\"FixedTimelineSelector__TextContainer\"] > p:last-child",
      "messageId": "service.timeline.startHelp",
      "layout": "description"
    },
    {
      "selector": "[class*=\"FixedTimelineSelector__Container\"] [class*=\"FixedTimelineSelector__RowContainer\"]:nth-child(2) [class*=\"FixedTimelineSelector__TextContainer\"] > p:first-child",
      "messageId": "service.timeline.delivery",
      "layout": "field",
      "expected": "Guaranteed delivery within"
    },
    {
      "selector": "[class*=\"FixedTimelineSelector__Container\"] [class*=\"FixedTimelineSelector__RowContainer\"]:nth-child(2) [class*=\"FixedTimelineSelector__TextContainer\"] > p:last-child",
      "messageId": "service.timeline.deliveryHelp",
      "layout": "description"
    },
    {
      "selector": "[class*=\"FixedTimelineSelector__Container\"] select",
      "state": "service-timeline-option",
      "select": true,
      "layout": "action"
    },
    {
      "selector": ".serviceSideColumn > [class*=\"OptionDescriptionGroup\"]:not(.sensitive) .title",
      "messageId": "service.settings.heading",
      "layout": "field",
      "ordinal": 2,
      "expected": "Service settings"
    },
    {
      "selector": ".serviceSideColumn [class*=\"ServiceStatsOptionDescriptionGroupContainer\"] .title",
      "messageId": "service.stats.display",
      "layout": "field",
      "expected": "Display service stat"
    },
    {
      "selector": ".serviceSideColumn [class*=\"ServiceStatsOptionDescriptionGroupContainer\"] .description",
      "messageId": "service.stats.displayHelp",
      "layout": "description",
      "expected": "In service details"
    },
    {
      "selector": ".serviceSideColumn .expandableTitle",
      "messageId": "service.stats.view",
      "layout": "action",
      "expected": "View stats"
    },
    {
      "selector": ".serviceSideColumn .expandableContent .descriptionText",
      "messageId": "service.stats.averageHelp",
      "layout": "description"
    },
    {
      "selector": ".serviceSideColumn .expandableContent .estimateText",
      "state": "service-stats-average",
      "layout": "status"
    }
  ]
},
{
  "id": "service-settings-dialog",
  "roots": ".ReactModal__Content:has([class*=\"ServiceSettingsModal__ContentContainer\"])",
  "source": "1gq0gxq0mrgyx.js ServiceSettingsModal fixed two groups; 1qys21ujjs6_0.js TYPE/COMMUNICATION_STYLE native enum keys",
  "slots": [
    {
      "selector": "[class*=\"ModalHeader\"] .center > p",
      "messageId": "service.settings.heading",
      "expected": "Service settings",
      "layout": "heading"
    },
    {
      "selector": "[class*=\"ModalHeader\"] .right button .text",
      "messageId": "actions.save",
      "expected": "Save",
      "layout": "action"
    },
    {
      "selector": "[class*=\"ServiceSettingsModal__ContentContainer\"] > div:first-child > p",
      "messageId": "service.settings.type",
      "expected": "Service Type",
      "layout": "field"
    },
    {
      "selector": "[class*=\"ServiceSettingsModal__ContentContainer\"] > div:last-child > p",
      "messageId": "service.settings.communication",
      "expected": "Communication Style",
      "layout": "field"
    },
    {
      "selector": "[class*=\"ServiceSettingsModal__RadioButtonContainer\"] .title",
      "state": "service-setting-choice",
      "layout": "field"
    },
    {
      "selector": "[class*=\"ServiceSettingsModal__RadioButtonContainer\"] .description",
      "state": "service-setting-choice-help",
      "layout": "description"
    }
  ]
},
{
  "id": "service-availability-slots",
  "roots": ".ReactModal__Content:has([class*=\"ServiceAvailabilitySlotsModal__ModalContentContainer\"])",
  "source": "1gq0gxq0mrgyx.js native ServiceAvailabilitySlotsModal__ groups/defaultValue and request-type enums; never invoke onSave/onDelete",
  "slots": [
    {
      "selector": "[class*=\"ModalHeader\"] .center > p",
      "state": "availability-heading",
      "layout": "heading"
    },
    {
      "selector": "[class*=\"ModalHeader\"] .right button .text",
      "messageId": "actions.save",
      "expected": "Save",
      "layout": "action"
    },
    {
      "selector": "[class*=\"ServiceAvailabilitySlotsModal__AvailabilityStatusSelectorContainer\"] [class*=\"ServiceAvailabilitySlotsModal__InputLabelContainer\"] >p",
      "messageId": "service.availability.changeStatus",
      "expected": "Change service status to",
      "layout": "field"
    },
    {
      "selector": "[class*=\"ServiceAvailabilitySlotsModal__ModalContentContainer\"] >div:first-child >[class*=\"ServiceAvailabilitySlotsModal__InputLabelContainer\"] >p",
      "messageId": "service.availability.after",
      "expected": "After",
      "layout": "field"
    },
    {
      "selector": "[class*=\"ServiceAvailabilitySlotsModal__VisibilityCheckboxContainer\"] p",
      "messageId": "service.availability.displaySlots",
      "layout": "field"
    },
    {
      "selector": "[class*=\"ServiceAvailabilitySlotsModal__StyledSelect\"] select",
      "state": "availability-slot-type",
      "select": true,
      "layout": "action"
    }
  ]
},
{
  "id": "service-availability-starttime",
  "roots": ".ReactModal__Content:has([class*=\"ServiceAvailabilityStartTimeModal__ModalContentContainer\"])",
  "source": "1gq0gxq0mrgyx.js native ServiceAvailabilityStartTimeModal__ groups/defaultValue and request-type enums; never invoke onSave/onDelete",
  "slots": [
    {
      "selector": "[class*=\"ModalHeader\"] .center > p",
      "state": "availability-heading",
      "layout": "heading"
    },
    {
      "selector": "[class*=\"ModalHeader\"] .right button .text",
      "messageId": "actions.save",
      "expected": "Save",
      "layout": "action"
    },
    {
      "selector": "[class*=\"ServiceAvailabilityStartTimeModal__AvailabilityStatusSelectorContainer\"] [class*=\"ServiceAvailabilityStartTimeModal__InputLabelContainer\"] >p",
      "messageId": "service.availability.changeStatus",
      "expected": "Change service status to",
      "layout": "field"
    },
    {
      "selector": "[class*=\"ServiceAvailabilityStartTimeModal__ModalContentContainer\"] >div:first-child >[class*=\"ServiceAvailabilityStartTimeModal__InputLabelContainer\"] >p",
      "messageId": "service.availability.at",
      "expected": "At",
      "layout": "field"
    },
    {
      "selector": "[class*=\"ServiceAvailabilityStartTimeModal__VisibilityCheckboxContainer\"] p",
      "messageId": "service.availability.display",
      "layout": "field"
    },
    {
      "selector": "[class*=\"ServiceAvailabilityStartTimeModal__TimezoneInfoContainer\"] p",
      "messageId": "service.availability.timezone",
      "expected": "Timezone:",
      "layout": "description"
    },
    {
      "selector": "[class*=\"ServiceAvailabilityStartTimeModal__TimezoneInfoContainer\"] a",
      "messageId": "service.availability.timezoneSettings",
      "expected": "edit in settings",
      "layout": "action"
    },
    {
      "selector": "label[for=\"availability-start-date\"]",
      "messageId": "service.availability.date",
      "expected": "Date",
      "layout": "field"
    },
    {
      "selector": "label[for=\"availability-start-time\"]",
      "messageId": "service.availability.time",
      "expected": "Time",
      "layout": "field"
    }
  ]
},
{
  "id": "service-availability-endtime",
  "roots": ".ReactModal__Content:has([class*=\"ServiceAvailabilityEndTimeModal__ModalContentContainer\"])",
  "source": "1gq0gxq0mrgyx.js native ServiceAvailabilityEndTimeModal__ groups/defaultValue and request-type enums; never invoke onSave/onDelete",
  "slots": [
    {
      "selector": "[class*=\"ModalHeader\"] .center > p",
      "state": "availability-heading",
      "layout": "heading"
    },
    {
      "selector": "[class*=\"ModalHeader\"] .right button .text",
      "messageId": "actions.save",
      "expected": "Save",
      "layout": "action"
    },
    {
      "selector": "[class*=\"ServiceAvailabilityEndTimeModal__AvailabilityStatusSelectorContainer\"] [class*=\"ServiceAvailabilityEndTimeModal__InputLabelContainer\"] >p",
      "messageId": "service.availability.changeStatus",
      "expected": "Change service status to",
      "layout": "field"
    },
    {
      "selector": "[class*=\"ServiceAvailabilityEndTimeModal__ModalContentContainer\"] >div:first-child >[class*=\"ServiceAvailabilityEndTimeModal__InputLabelContainer\"] >p",
      "messageId": "service.availability.afterTime",
      "expected": "After",
      "layout": "field"
    },
    {
      "selector": "[class*=\"ServiceAvailabilityEndTimeModal__VisibilityCheckboxContainer\"] p",
      "messageId": "service.availability.display",
      "layout": "field"
    },
    {
      "selector": "[class*=\"ServiceAvailabilityEndTimeModal__TimezoneInfoContainer\"] p",
      "messageId": "service.availability.timezone",
      "expected": "Timezone:",
      "layout": "description"
    },
    {
      "selector": "[class*=\"ServiceAvailabilityEndTimeModal__TimezoneInfoContainer\"] a",
      "messageId": "service.availability.timezoneSettings",
      "expected": "edit in settings",
      "layout": "action"
    },
    {
      "selector": "label[for=\"availability-end-date\"]",
      "messageId": "service.availability.date",
      "expected": "Date",
      "layout": "field"
    },
    {
      "selector": "label[for=\"availability-end-time\"]",
      "messageId": "service.availability.time",
      "expected": "Time",
      "layout": "field"
    }
  ]
},
{
  "id": "service-template-workflow",
  "roots": "[class*=\"WorkflowTab__Container\"]",
  "source": "1cy06wzsybojs.js / 33dv12idvhv3t.js / 1bxb-o0s9nqyp.js native embedded template banner, save and bottom disclaimer; user field bodies excluded",
  "slots": [
    {
      "selector": ":scope > .infoMessage .alertMessageDescription,:scope > [class*=\"AlertMessage\"] > .alertMessageTextContainer > .alertMessageDescription,.bottomDisclaimer > p",
      "messageId": "templates.shared.workflow",
      "layout": "description"
    },
    {
      "selector": "button.saveButton .text",
      "messageId": "templates.save.workflow",
      "layout": "action"
    }
  ]
},
{
  "id": "service-template-form",
  "roots": ".serviceTabs .formEditGroup:has([class*=\"RequestFormEditor__Container\"])",
  "source": "1cy06wzsybojs.js / 33dv12idvhv3t.js / 1bxb-o0s9nqyp.js native embedded template banner, save and bottom disclaimer; user field bodies excluded",
  "slots": [
    {
      "selector": ":scope > .infoMessage .alertMessageDescription,:scope > [class*=\"AlertMessage\"] > .alertMessageTextContainer > .alertMessageDescription,.bottomDisclaimer > p",
      "messageId": "templates.shared.form",
      "layout": "description"
    },
    {
      "selector": "button.saveFormButton .text",
      "messageId": "templates.save.form",
      "layout": "action"
    }
  ]
},
{
  "id": "service-template-policy",
  "roots": ".serviceTabs .formEditGroup:has([class*=\"PolicyEditForm__Container\"])",
  "source": "1cy06wzsybojs.js / 33dv12idvhv3t.js / 1bxb-o0s9nqyp.js native embedded template banner, save and bottom disclaimer; user field bodies excluded",
  "slots": [
    {
      "selector": ":scope > .infoMessage .alertMessageDescription,:scope > [class*=\"AlertMessage\"] > .alertMessageTextContainer > .alertMessageDescription,.bottomDisclaimer > p",
      "messageId": "templates.shared.policy",
      "layout": "description"
    },
    {
      "selector": "button.saveButton .text,button.saveFormButton .text",
      "messageId": "templates.save.policy",
      "layout": "action"
    }
  ]
},
{
  "id": "form-currency-compatibility",
  "roots": "[class*=\"RequestFormEditor__FormCurrencyContainer\"]",
  "source": "1a9-pm-gcxiv4.js service/form currency equality drives AlertMessage variant success/error",
  "slots": [
    {
      "selector": "[class*=\"AddOnMessage__AddOnMessageContainer\"] > p",
      "state": "form-currency-compatible",
      "layout": "description"
    }
  ]
},
{
  "id": "form-platform-guidance",
  "roots": "[class*=\"RequestFormScreenCommon__RequestFormScreenContainer\"]",
  "source": "1a9-pm-gcxiv4.js fixed sequential add-on warning; only direct platform alert, no question descriptions",
  "slots": [
    {
      "selector": ":scope > [class*=\"AlertMessage__Container\"] .alertMessageTitle",
      "messageId": "form.addons.sequential",
      "layout": "field"
    },
    {
      "selector": ":scope > [class*=\"AlertMessage__Container\"] .alertMessageDescription",
      "messageId": "form.addons.sequentialHelp",
      "layout": "description"
    }
  ]
},
{
  "id": "form-choice-count",
  "roots": "[class*=\"ChoicesField__Container\"]",
  "source": "3atac242r-es0.js maxChoices supplies fixed questionTip; choices and question text remain user content",
  "slots": [
    {
      "selector": ".questionHeading > .questionTip",
      "state": "form-choice-count",
      "layout": "compactBadge"
    }
  ]
},
{
  "id": "form-standard-licenses",
  "roots": "[class*=\"LicensesField__Container\"]",
  "source": "3atac242r-es0.js standard licenseRow React key personal/commercialContent/commercialMerchandising; AdditionalLicenses and editable labels excluded",
  "slots": [
    {
      "selector": ".licenseInputs .licenseRow > p,.licenseInputs .licenseRow > .licenseCheckboxLabel > p,.licenseInputs .licenseRow > .licenseCheckboxLabel > span",
      "state": "form-standard-license",
      "layout": "field"
    }
  ]
},
{
  "id": "product-details-native-fields",
  "roots": "[class*=\"ProductDetailsTab__Container\"]",
  "source": "0m7o4dsp1bp9z.js ProductDetailsTab fixed React JSX slots 6..13 (not DOM field ordinals); native variant/gallery values and price/license/sales-tax subcomponents",
  "slots": [
    {
      "selector": ":scope > .productInputContainer > [class*=\"FieldLabel__Container\"] .labelLine",
      "state": "product-details-field",
      "layout": "field"
    },
    {
      "selector": ":scope > .productInputContainer > [class*=\"FieldLabel__Container\"] .labelDescription",
      "state": "product-details-help",
      "layout": "description"
    },
    {
      "selector": ":scope > .productInputContainer > [class*=\"FieldLabel__Container\"] .labelLineWithInfoIcon",
      "state": "product-details-field",
      "layout": "field"
    },
    {
      "selector": ".imageUploadSection > [class*=\"FieldLabel__Container\"] .labelLine",
      "messageId": "product.media.desktop",
      "layout": "field",
      "expected": "Desktop display"
    },
    {
      "selector": ".imageUploadSection > [class*=\"FieldLabel__Container\"] .labelDescription",
      "messageId": "product.media.desktopHelp",
      "layout": "description"
    },
    {
      "selector": ".textToggleWithHintContainer [class*=\"TextToggle__Option\"] .title",
      "state": "product-editor-toggle",
      "layout": "action"
    },
    {
      "selector": ".additionalSettingsLabel ~ .toggleSetting:nth-child(2) .labelLine",
      "messageId": "product.settings.sales",
      "layout": "field",
      "expected": "Publicly show the number of sales on your product page"
    },
    {
      "selector": ".toggleSettingLabel .labelLine",
      "messageId": "product.settings.excludeTax",
      "layout": "field",
      "expected": "Exclude sales tax"
    },
    {
      "selector": ".toggleSettingLabel .labelDescription",
      "state": "product-tax-help",
      "layout": "description"
    },
    {
      "selector": ".searchTags .labelLine",
      "messageId": "service.details.searchTags",
      "layout": "field",
      "expected": "Search tags"
    },
    {
      "selector": ".searchTags .tipText",
      "state": "service-tags-limit",
      "layout": "compactBadge"
    },
    {
      "selector": ".searchTags input",
      "messageId": "service.tags.placeholder",
      "layout": "field",
      "attributes": [
        "placeholder"
      ]
    },
    {
      "selector": ".searchTags .suggestedStringContainer:first-child >.suggestedText",
      "messageId": "service.tags.suggested",
      "layout": "field",
      "expected": "Suggested"
    },
    {
      "selector": ".productWarningAlertMessage .alertMessageTitle",
      "messageId": "product.warning.heading",
      "layout": "description"
    },
    {
      "selector": ".productWarningAlertMessage .alertMessageDescription >span",
      "state": "product-warning-body",
      "layout": "description"
    },
    {
      "selector": ".productWarningAlertMessage .alertMessageDescription a",
      "messageId": "navigation.creator.services",
      "layout": "field",
      "expected": "Services"
    },
    {
      "selector": "[class*=\"ProductVariantsSection__Container\"] > .simplePriceSection [class*=\"ProductPriceEditor__Container\"] .priceInputOuterContainer > [class*=\"FieldLabel__Container\"] .labelLine",
      "messageId": "product.price.label",
      "layout": "field",
      "expected": "Price"
    },
    {
      "selector": "[class*=\"ProductPriceEditor__Container\"] .payWhatYouWantToggle >p",
      "messageId": "product.price.payWhatYouWant",
      "layout": "field"
    },
    {
      "selector": "[class*=\"ProductLicensesEditor__Container\"] > [class*=\"FieldLabel__Container\"] .labelLine",
      "messageId": "product.licenses.heading",
      "layout": "field",
      "expected": "Allowed uses"
    },
    {
      "selector": "[class*=\"ProductLicensesEditor__Container\"] .licenseCheckboxes .labelLine",
      "state": "form-standard-license",
      "layout": "field"
    },
    {
      "selector": "[class*=\"ProductLicensesEditor__Container\"] .licenseCheckboxes .labelDescription",
      "state": "standard-license-help",
      "layout": "description"
    },
    {
      "selector": "[class*=\"ProductLicensesEditor__Container\"] .addMoreButton .text",
      "messageId": "product.licenses.custom",
      "layout": "action",
      "expected": "Add custom"
    },
    {
      "selector": ".productInputContainer:has([data-rbd-droppable-id=\"additionalDetails\"]) >button .text",
      "messageId": "product.details.addDetail",
      "layout": "action",
      "expected": "Add"
    },
    {
      "selector": "[class*=\"MediaSelectorGallery__Container\"] .uploadButton .text",
      "messageId": "editor.media.upload",
      "layout": "action",
      "expected": "Upload file"
    },
    {
      "selector": "[class*=\"MediaSelectorGallery__Container\"] button.addButton .text",
      "messageId": "editor.media.link",
      "layout": "action",
      "expected": "Add link"
    },
    {
      "selector": "[class*=\"AddDiscountsSection__Container\"] .btnContainer >button:first-child .text",
      "messageId": "editor.discount.existing",
      "layout": "action",
      "expected": "Add existing"
    },
    {
      "selector": "[class*=\"AddDiscountsSection__Container\"] .btnContainer >button:last-child .text",
      "messageId": "editor.discount.create",
      "layout": "action",
      "expected": "Create new"
    }
  ]
},
{
  "id": "product-editor-tabs",
  "roots": "[class*=\"ProductModal__Container\"] .productTabs",
  "source": "0m7o4dsp1bp9z.js fixed two product tabs",
  "slots": [
    {
      "selector": "[class*=\"Tabs__Tab-\"] .tabTitle",
      "messageId": "product.tab.details",
      "layout": "navigation",
      "ordinal": 0,
      "expected": "Details"
    },
    {
      "selector": "[class*=\"Tabs__Tab-\"] .tabTitle",
      "messageId": "product.tab.deliverables",
      "layout": "navigation",
      "ordinal": 1,
      "expected": "Deliverables"
    }
  ]
},
{
  "id": "native-license-cost-state",
  "roots": "[class*=\"LicenseExtraCostToggle__Container\"]",
  "source": "2vi6_nlooyakm.js license.key/isEnabled/isExtraCost and areCustomCostsEnabled drive badge; inputs unchanged",
  "slots": [
    {
      "selector": "[class*=\"Badge__Container\"] .text",
      "state": "license-cost-status",
      "layout": "compactBadge"
    },
    {
      "selector": ".extraCostToggle >p",
      "messageId": "license.cost.extra",
      "expected": "Extra cost",
      "layout": "field"
    }
  ]
},
{
  "id": "product-secondary-guidance",
  "roots": "[class*=\"ProductDetailsTab__Container\"]",
  "source": "0m7o4dsp1bp9z.js product tax warning/invoice link and native gallery add entry",
  "slots": [
    {
      "selector": "[class*=\"ProductLicensesEditor__Container\"] .allowedUsesLabel",
      "messageId": "product.licenses.heading",
      "expected": "Allowed uses",
      "layout": "field"
    },
    {
      "selector": ":scope > .productInputContainer > [class*=\"Alert__Container\"] .messageContainer > .message",
      "messageId": "product.tax.collectionWarning",
      "expected": "Taxes will not be collected for orders. To collect taxes, enable \"Country\" and \"State / province\" collection in your",
      "layout": "description"
    },
    {
      "selector": ":scope > .productInputContainer > [class*=\"Alert__Container\"] a[href=\"/settings?section=invoices\"]",
      "messageId": "settings.invoices.link",
      "expected": "Invoice settings",
      "layout": "action"
    },
    {
      "selector": ".imageUploadSection [class*=\"MediaSelectorGallery__Container\"] button.addButton .text",
      "messageId": "editor.media.add",
      "expected": "Add",
      "layout": "action"
    }
  ]
},
{
  "id": "product-deliverables",
  "roots": "[class*=\"ProductDeliverablesTab__Container\"]",
  "source": "0m7o4dsp1bp9z.js ProductDeliverablesTab stable accordion ids, delivery message fields and license-key uploaders; file names/content excluded",
  "slots": [
    {
      "selector": ":scope > h4",
      "messageId": "product.deliverables.heading",
      "layout": "heading",
      "expected": "Deliverables"
    },
    {
      "selector": ":scope > p",
      "messageId": "product.deliverables.help",
      "layout": "description"
    },
    {
      "selector": ":scope > [class*=\"Alert__Container\"] .messageContainer > .message",
      "state": "product-delivery-notice",
      "layout": "description"
    },
    {
      "selector": "#product-deliverables-for-all-customers > .accordionSectionHeader [class*=\"ProductDeliverablesTab__AccordionSectionHeaderContainer\"] >p",
      "messageId": "product.deliverables.all",
      "layout": "field",
      "expected": "For all customers"
    },
    {
      "selector": "#product-deliverables-licenses > .accordionSectionHeader [class*=\"ProductDeliverablesTab__AccordionSectionHeaderContainer\"] >p:first-child",
      "messageId": "product.deliverables.licenses",
      "layout": "field",
      "expected": "Licenses"
    },
    {
      "selector": "#product-deliverables-licenses .descriptionWithInfoIcon",
      "messageId": "product.deliverables.licensesHelp",
      "layout": "description",
      "expected": "Add-on files for customers who order this specific license."
    },
    {
      "selector": "#product-deliverables-variant-specific-content > .accordionSectionHeader [class*=\"ProductDeliverablesTab__AccordionSectionHeaderContainer\"] >p:first-child",
      "messageId": "product.deliverables.variants",
      "layout": "field",
      "expected": "Variant-specific content"
    },
    {
      "selector": "#product-deliverables-variant-specific-content > .accordionSectionHeader [class*=\"ProductDeliverablesTab__AccordionSectionHeaderContainer\"] >.description",
      "messageId": "product.deliverables.variantsHelp",
      "layout": "description"
    },
    {
      "selector": ".deliverablesField:has(> [class*=\"InputField__Container\"]) .labelLine",
      "messageId": "product.deliverables.thanks",
      "layout": "field",
      "expected": "Custom thank you message"
    },
    {
      "selector": ".deliverablesField:has(> [class*=\"InputField__Container\"]) .labelDescription",
      "messageId": "product.deliverables.thanksHelp",
      "layout": "description"
    },
    {
      "selector": ".deliverablesField:has(> [class*=\"InputField__Container\"]) textarea",
      "messageId": "product.deliverables.thanksPlaceholder",
      "layout": "field",
      "attributes": [
        "placeholder"
      ]
    },
    {
      "selector": ".deliverablesField:has(> div:not([class])) .labelLine",
      "messageId": "product.deliverables.instructions",
      "layout": "field",
      "expected": "Instructions"
    },
    {
      "selector": ".deliverablesField:has(> div:not([class])) .labelDescription",
      "messageId": "product.deliverables.instructionsHelp",
      "layout": "description"
    },
    {
      "selector": "[class*=\"LicenseDeliverablesUploader__Container\"] .labelLine",
      "state": "form-standard-license",
      "layout": "field"
    },
    {
      "selector": "[class*=\"LicenseDeliverablesUploader__Container\"] .labelDescription",
      "state": "standard-license-help",
      "layout": "description"
    },
    {
      "selector": "[class*=\"ReferenceUploader__Container\"] .uploadButton .text",
      "messageId": "editor.media.upload",
      "layout": "action",
      "expected": "Upload file"
    },
    {
      "selector": "[class*=\"ReferenceUploader__Container\"] button.addButton .text",
      "messageId": "editor.media.link",
      "layout": "action",
      "expected": "Add link"
    }
  ]
},
{
  "id": "native-uploader-actions",
  "roots": "[class*=\"ReferenceUploader__Container\"] [class*=\"Dropdown__DropdownMenu\"]",
  "source": "2mtmlp8_4jjca.js uploaded item action schema from item.type, hasVersionHistory and rename callback presence; no action invoked",
  "slots": [
    {
      "selector": ":scope > .dropdownMenuItem",
      "state": "uploader-action",
      "layout": "menu"
    }
  ]
},
{
  "id": "bundle-editor",
  "roots": "[class*=\"BundleModal__Container\"]",
  "source": "301jd8gszvhok.js fixed name/discount/description fields, categories and product section; user names/folders excluded",
  "slots": [
    {
      "selector": ".inputColumn >.inputGroup >[class*=\"FieldLabel__Container\"] .labelLine",
      "messageId": "bundle.editor.name",
      "layout": "field",
      "ordinal": 0,
      "expected": "Bundle name"
    },
    {
      "selector": ".inputColumn >.inputGroup >[class*=\"FieldLabel__Container\"] .labelDescription",
      "messageId": "bundle.editor.nameHelp",
      "layout": "description",
      "ordinal": 0
    },
    {
      "selector": ".inputColumn >.inputGroup >[class*=\"FieldLabel__Container\"] .labelLine",
      "messageId": "bundle.editor.discount",
      "layout": "field",
      "ordinal": 1,
      "expected": "Bundle discount"
    },
    {
      "selector": ".inputColumn >.inputGroup >[class*=\"FieldLabel__Container\"] .labelDescription",
      "messageId": "bundle.editor.discountHelp",
      "layout": "description",
      "ordinal": 1
    },
    {
      "selector": ".inputColumn >.inputGroup >[class*=\"FieldLabel__Container\"] .labelLine",
      "messageId": "bundle.editor.description",
      "layout": "field",
      "ordinal": 2,
      "expected": "Bundle description"
    },
    {
      "selector": ".inputColumn >.inputGroup >[class*=\"FieldLabel__Container\"] .tipText",
      "messageId": "input.optional",
      "layout": "compactBadge",
      "expected": "Optional"
    },
    {
      "selector": ".inputColumn >.inputGroup >[class*=\"InputField__Container\"][type=\"textarea\"] textarea",
      "messageId": "bundle.editor.descriptionPlaceholder",
      "layout": "field",
      "attributes": [
        "placeholder"
      ]
    },
    {
      "selector": ".inputColumn >.inputGroup >[class*=\"Select__Container\"] select",
      "state": "bundle-discount-option",
      "select": true,
      "layout": "action"
    },
    {
      "selector": ".sideColumn >[class*=\"Select__Container\"] select",
      "state": "bundle-status-option",
      "select": true,
      "layout": "status"
    },
    {
      "selector": "[class*=\"ModalHeader\"] button .text",
      "messageId": "bundle.editor.publish",
      "layout": "action",
      "expected": "Publish"
    },
    {
      "selector": ".infoHeading .badgeContainer [class*=\"Badge__Container\"] .text",
      "messageId": "bundle.feature.featured",
      "layout": "compactBadge",
      "expected": "Featured"
    },
    {
      "selector": "[class*=\"CategoriesFeaturedInSection__Container\"] >.extra",
      "messageId": "bundle.folders.help",
      "layout": "description"
    },
    {
      "selector": "[class*=\"CategoriesFeaturedInSection__Container\"] >.highlighted",
      "state": "bundle-featured-folders",
      "layout": "field"
    },
    {
      "selector": "[class*=\"CategoriesFeaturedInSection__Container\"] .addButton .text",
      "messageId": "bundle.folders.action",
      "layout": "action",
      "expected": "Feature in folder"
    },
    {
      "selector": "[class*=\"BundleModalProductsSection__Container\"] >[class*=\"FieldLabel__Container\"] .labelLine",
      "messageId": "bundle.products.heading",
      "layout": "field",
      "expected": "Bundle products"
    },
    {
      "selector": "[class*=\"BundleModalProductsSection__Container\"] >[class*=\"FieldLabel__Container\"] .labelDescription",
      "messageId": "bundle.products.help",
      "layout": "description"
    },
    {
      "selector": "[class*=\"BundleModalProductsSection__Container\"] >.alerts >[class*=\"Alert__Container\"]:first-child .message",
      "messageId": "bundle.products.featureHelp",
      "layout": "description"
    },
    {
      "selector": "[class*=\"BundleModalProductsSection__Container\"] .addProductButton .text",
      "messageId": "bundle.products.add",
      "layout": "action",
      "expected": "Add"
    },
    {
      "selector": ".infoHeading >.publishedDate",
      "state": "bundle-publication",
      "layout": "status"
    },
    {
      "selector": "[class*=\"CategoriesFeaturedInSection__Container\"] .categoryInfo >p:last-child",
      "messageId": "bundle.folder.productUnit",
      "expected": "products",
      "layout": "status"
    }
  ]
},
{
  "id": "bundle-list-row",
  "roots": "[class*=\"BundlesScreenRow__BundleRowContainer\"]",
  "source": "34t8hsf_jgzlq.js sales/isFeatured/status props; immutable model values only",
  "slots": [
    {
      "selector": ".salesCountContainer >p",
      "state": "bundle-sales",
      "layout": "status"
    },
    {
      "selector": ".adminControlSection [class*=\"Badge__Container\"] .text",
      "state": "bundle-row-feature",
      "layout": "compactBadge"
    },
    {
      "selector": ".adminControlSection select",
      "state": "bundle-status-option",
      "select": true,
      "layout": "status"
    },
    {
      "selector": ".discountBadgeContainer [class*=\"Badge__Container\"] .text",
      "state": "bundle-discount-badge",
      "layout": "compactBadge"
    }
  ]
},
{
  "id": "bundle-feature-control",
  "roots": "[class*=\"BundleModalProduct__Container\"],[class*=\"ProductBundlesSection__Container\"]",
  "source": "3zf07qqgfjdt5.js Feature button isFeatured/hasMaxFeaturedBundles/showMaxFeaturedMessage flags; never invoke callbacks",
  "slots": [
    {
      "selector": "button .text",
      "state": "bundle-feature-control",
      "layout": "action"
    }
  ]
},
{
  "id": "bundle-product-picker",
  "roots": "[class*=\"AddProductsModal__Container\"]",
  "source": "3zf07qqgfjdt5.js AddProductsModal native header, category actions and count formatter; no product selection changes",
  "slots": [
    {
      "selector": "[class*=\"ModalHeader\"] .center >p",
      "messageId": "bundle.products.add",
      "expected": "Add Products",
      "layout": "heading"
    },
    {
      "selector": "button .text",
      "messageId": "actions.save",
      "expected": "Save",
      "layout": "action"
    },
    {
      "selector": ".categorySelectAll",
      "messageId": "bundle.products.selectAll",
      "expected": "Select all",
      "layout": "action"
    },
    {
      "selector": ".productCard .salesCount",
      "state": "product-picker-sales",
      "layout": "status"
    }
  ]
},
{
  "id": "bundle-folder-picker",
  "roots": "[class*=\"AddCategoriesModal__Container\"]",
  "source": "301jd8gszvhok.js AddCategoriesModal categories native model and React row key; family owner CategoriesFeaturedInSection; category names are user data",
  "slots": [
    {
      "selector": "[class*=\"ModalHeader\"] .center >p",
      "state": "bundle-folder-picker-heading",
      "layout": "heading"
    },
    {
      "selector": "button .text",
      "messageId": "actions.save",
      "expected": "Save",
      "layout": "action"
    },
    {
      "selector": ".categoryInfo >p:first-child",
      "state": "category-picker-default",
      "layout": "field"
    },
    {
      "selector": ".categoryInfo >p:last-child",
      "state": "category-picker-product-unit",
      "layout": "status"
    }
  ]
},
{
  "id": "showcase-discovery-options",
  "roots": "[class*=\"ShowcaseOptionsForm__StyledExpandableSection\"]",
  "source": "1uitfax367x64.js option.slug, option.variants[].variantID/slug and allowMultipleSelections; native RadioButton value is variantID, not rendered English",
  "slots": [
    {
      "selector": ".showcaseOptionTitle .labelLine",
      "state": "showcase-discovery-group",
      "layout": "field"
    },
    {
      "selector": ".showcaseOptionTitle .labelDescription",
      "state": "showcase-discovery-help",
      "layout": "description"
    },
    {
      "selector": ".showcaseOptionTitle .tipText",
      "state": "showcase-discovery-selected",
      "layout": "status"
    },
    {
      "selector": "[class*=\"RadioButton__Container\"] .title > span,[class*=\"Checkbox__Container\"] .label > span",
      "state": "showcase-discovery-variant",
      "layout": "action"
    }
  ]
},
{
  "id": "showcase-native-guidance",
  "roots": "[class*=\"ShowcaseModal__Container\"]",
  "source": "1uitfax367x64.js Showcase title/media groups; native gallery emptyUploadCTA text pair (1--7b1oo8ujun.js), no upload is triggered",
  "slots": [
    {
      "selector": ".inputGroup .inputField:has([class*=\"MediaSelectorGallery__Container\"]) > [class*=\"FieldLabel__Container\"] .labelDescription",
      "messageId": "product.details.media.help",
      "layout": "description"
    },
    {
      "selector": "[class*=\"MediaSelectorGallery__Container\"] button.addButton .text",
      "messageId": "editor.media.add",
      "layout": "action",
      "expected": "Add"
    },
    {
      "selector": ".emptyUploadCTA >p:first-of-type",
      "messageId": "editor.media.drop",
      "layout": "field",
      "expected": "Drag and drop"
    },
    {
      "selector": ".emptyUploadCTA >p:last-of-type",
      "messageId": "editor.media.orButton",
      "layout": "description",
      "expected": "or click a button"
    },
    {
      "selector": "[class*=\"StyledShowcaseOptionsForm\"] >[class*=\"FieldLabel\"] .tipText",
      "messageId": "input.required",
      "layout": "compactBadge",
      "expected": "Required"
    },
    {
      "selector": "[class*=\"ShowcaseModal__StyledTagSearch\"] [class*=\"InputFieldAutocomplete\"] .tipText",
      "state": "service-tags-limit",
      "layout": "compactBadge"
    },
    {
      "selector": "[class*=\"ShowcaseModal__StyledTagSearch\"] [class*=\"InputFieldAutocomplete\"] input",
      "messageId": "service.tags.placeholder",
      "layout": "field",
      "attributes": [
        "placeholder"
      ]
    },
    {
      "selector": "[class*=\"ShowcaseModal__StyledTagSearch\"] .suggestedStringContainer:first-child >.suggestedText",
      "messageId": "service.tags.suggested",
      "layout": "field",
      "expected": "Suggested"
    },
    {
      "selector": ".serviceSideColumn h2",
      "state": "showcase-new-heading",
      "layout": "heading"
    }
  ]
},
{
  "id": "commission-accepted-detail",
  "roots": "[class*=\"CommissionModal__Container\"]",
  "source": "1bxb-o0s9nqyp.js native expandable content anchors and isClient/paymentStatus; direct derivative price role and operatingEstimate fee group; invoice accordion header is separate from private client panel",
  "slots": [
    {
      "selector": ".commissionSideColumn .sidePanelSectionHeader",
      "state": "commission-sidebar-heading",
      "layout": "field"
    },
    {
      "selector": ".proposalContainer .derivativePrices >.priceOptionGroup .title",
      "state": "commission-paid-summary",
      "layout": "field"
    },
    {
      "selector": ".proposalContainer .derivativePrices >.priceOptionGroup .description",
      "messageId": "commission.payment.help.conversion",
      "layout": "description",
      "expected": "Currency conversion fees may apply"
    },
    {
      "selector": ".proposalContainer .derivativePrices .operatingEstimate .title",
      "messageId": "commission.payment.summary.fees",
      "layout": "field",
      "expected": "Total fees"
    },
    {
      "selector": ".proposalContainer .derivativePrices .operatingEstimate .description",
      "messageId": "commission.payment.help.fees",
      "layout": "description",
      "expected": "Service + payment processing fees"
    },
    {
      "selector": ".proposalContainer .derivativePrices .derivativePriceOptionGroup:not(.operatingEstimate) .title",
      "state": "commission-paid-payout",
      "layout": "field"
    },
    {
      "selector": ".proposalContainer .derivativePrices .derivativePriceOptionGroup:not(.operatingEstimate) .description",
      "messageId": "commission.payment.summary.payoutHelp",
      "layout": "description",
      "expected": "Your total payout after all fees"
    },
    {
      "selector": ".invoiceInfoHeaderGroup >p:first-child",
      "messageId": "commission.invoice.heading",
      "layout": "field",
      "expected": "Invoice info"
    },
    {
      "selector": ".invoiceInfoHeaderGroup >p:last-child",
      "messageId": "commission.invoice.privacy",
      "layout": "description",
      "expected": "Contains private information"
    },
    {
      "selector": ".invoiceInfoHeader button .text",
      "messageId": "actions.download",
      "layout": "action",
      "expected": "Download"
    },
    {
      "selector": ".proposalContainer >.information",
      "state": "commission-locked-help",
      "layout": "description"
    },
    {
      "selector": ".proposalContainer .paymentSection button .text",
      "messageId": "commission.payment.refund",
      "expected": "Refund",
      "layout": "action"
    }
  ]
},
{
  "id": "commission-accepted-license-summary",
  "roots": "[class*=\"RequestFormLicenseUses__Container\"]",
  "source": "1zjpp93b92q95.js native LICENSES form field, licenseTypes map index -> standard key; custom/additional labels excluded",
  "slots": [
    {
      "selector": ".licenseHeader >p",
      "messageId": "product.licenses.heading",
      "expected": "Allowed uses",
      "layout": "field"
    },
    {
      "selector": ".licenseCheckboxContainer .labelLine >p",
      "state": "accepted-license-label",
      "layout": "field"
    }
  ]
}
];
