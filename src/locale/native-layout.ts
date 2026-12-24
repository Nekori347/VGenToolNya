import {foreignTranslation} from './isolation';
import {bellCSS,chatScrollCSS} from '../chat-list-style';

const currencySelect=':is([class*="DiscoveryNavbarActions__Container"],[class*="ProfileNavbar__Header"]) .currency > .formLabel > .selectWrapper > select.formField';
const currencySizing=new Map<HTMLSelectElement,MutationObserver>();
function syncCurrencyWidth(select:HTMLSelectElement){
 // Native selects default to the widest option. A translator can lengthen an
 // unselected item without changing the compact selected caption.
 const translated=[...select.options].some(option=>/^[A-Z]{3}$/.test(option.value)&&option.label.trim()!==option.value);
 select.toggleAttribute('data-nya-currency-caption-fit',translated);
}
export function discoverNativeCurrencySizing(root:Element){
 for(const select of [...(root.matches(currencySelect)?[root as HTMLSelectElement]:[]),...root.querySelectorAll<HTMLSelectElement>(currencySelect)]){
  if(currencySizing.has(select))continue;
  const observer=new MutationObserver(()=>syncCurrencyWidth(select));
  observer.observe(select,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['label','value']});
  currencySizing.set(select,observer);syncCurrencyWidth(select);
 }
}
export function pruneNativeCurrencySizing(all=false){
 for(const [select,observer] of currencySizing)if(all||!select.isConnected){
  observer.disconnect();select.removeAttribute('data-nya-currency-caption-fit');currencySizing.delete(select);
 }
}

const nativeChatPreview='[class*="ChatChannelListPreview__Container"]';

/** Only inspected component slots are adjusted; document/root geometry is untouched. */
export const nativeLayoutCSS=`
/* The native attachment quote clips at 2.5rem; grow only its localized bilingual caption. */
[data-nya-language="bilingual"] :is([class*="ChatQuotedMessage__QuotedMessageContainer"],.vg__sc-8b9bca8f-7):has(:is([class*="ChatQuotedMessage__ChatQuotedMessageMediaContainer"],.vg__sc-8b9bca8f-1) > [data-nya-localized] > [data-nya-i18n]){max-height:none;min-width:0}

/* Boost shadows and icons intentionally bleed beyond their own card. When the
   upload helper makes the sticky sidebar a scrollport, reserve only that card's
   paint area inside the clip; keep the native frame, toggle and scroll behavior. */
:is([class*="ShowcaseModal__Container"],.vg__sc-ab8eb32f-0) .serviceSideColumn[data-nya-upload-sidebar-scroll] > :is([class*="BoostDetails__Container"],.vg__sc-1df09ec1-0){margin-inline:max(.625em,.625rem);margin-block:.5rem}

/* The native right slot has a 30% basis and the action labels are hidden below
   VGen's MD breakpoint. Above it, reserve label geometry without changing that breakpoint. */
:is([data-nya-language="zh"],[data-nya-language="bilingual"]) :is(.vg__sc-4c2cde4-1,[class*="CommissionModal__Container"]) > :is(.vg__sc-cc0b1ec-0,[class*="ModalHeader__Header"]) > .right:has(> .modalHeaderControls){flex-basis:auto;min-inline-size:max-content}
:is([data-nya-language="zh"],[data-nya-language="bilingual"]) :is(.vg__sc-4c2cde4-1,[class*="CommissionModal__Container"]) .modalHeaderControls > .controlButton:has(> .controlText){flex:0 0 auto}
:is([data-nya-language="zh"],[data-nya-language="bilingual"]) :is(.vg__sc-4c2cde4-1,[class*="CommissionModal__Container"]) .modalHeaderControls > .controlButton > .controlText{inline-size:max-content;min-inline-size:max-content!important;max-inline-size:none!important;white-space:nowrap!important}
[data-nya-language="bilingual"] :is(.vg__sc-4c2cde4-1,[class*="CommissionModal__Container"]) .modalHeaderControls > .controlButton > .controlText > [data-nya-i18n]{white-space:nowrap!important;overflow-wrap:normal}
/* Keep the native tax palette anchored to its trigger and allow long captions to wrap vertically. */
:is([data-nya-language="zh"],[data-nya-language="bilingual"]) [role="listbox"]:has(> :is(.vg__sc-a863e8b7-1,[class*="SalesTaxItemSelector__GovernmentWarningContainer"])){max-inline-size:calc(100vw - 24px);overflow-wrap:anywhere;box-sizing:border-box}
:is([data-nya-language="zh"],[data-nya-language="bilingual"]) [role="listbox"]:has(> :is(.vg__sc-a863e8b7-1,[class*="SalesTaxItemSelector__GovernmentWarningContainer"])) :is(.vg__sc-a863e8b7-1,.vg__sc-858f8a37-1,.vg__sc-858f8a37-2,[class*="SalesTaxItemSelector__GovernmentWarningContainer"],[class*="SalesTaxItemSelectorOption__TextContainer"],[class*="SalesTaxItemSelectorOption__DescriptionText"]){min-inline-size:0;flex-wrap:wrap}

/* Keep localized option labels in the native menu, but fit the closed caption. */
@supports(field-sizing:content){${currencySelect}[data-nya-currency-caption-fit]{field-sizing:content;inline-size:auto}[class*="ProfileNavbar__Header"] .currency:has(> .formLabel > .selectWrapper > select.formField[data-nya-currency-caption-fit]){inline-size:auto}}
/* Workflow status bars have two text lines in bilingual mode. */
[data-nya-language="bilingual"] [class*="WorkflowEditForm__Container"] :is(.new,.waitlist,.pending,.ready,.wip).bar{height:auto;box-sizing:border-box}
/* Native 3f6w_ymr5ev0n.js also fixes the paired header's flex row at 32px. */
[data-nya-language="bilingual"] [class*="WorkflowEditForm__Container"] [class*="WorkflowEditForm__NewAndWaitlistBar"]{height:auto}
/* CommissionModal's native 36px summary row cannot hold both language lines. */
[data-nya-language="bilingual"] [class*="CommissionModal__Container"] .commissionSideColumn .infoTextGroup{height:auto;box-sizing:border-box}
:is([data-nya-language="zh"],[data-nya-language="bilingual"]) [class*="ShowcaseModal__Container"] .inputGroup{min-inline-size:0;max-inline-size:100%;box-sizing:border-box}
:is([data-nya-language="zh"],[data-nya-language="bilingual"]) [class*="ShowcaseModal__Container"] .inputGroup :is(.inputField,[class*="InputField__Container"],[class*="MediaSelector__Container"]){min-inline-size:0;max-inline-size:100%}
:is([data-nya-language="zh"],[data-nya-language="bilingual"]) :is([class*="ServiceModal__Container"],[class*="ProductModal__Container"],[class*="ShowcaseModal__Container"]) .mainModalContent :is(.serviceInputColumn,.productInputColumn){min-inline-size:0;container-type:inline-size}
:is([data-nya-language="zh"],[data-nya-language="bilingual"]) :is([class*="ServiceModal__Container"],[class*="ProductModal__Container"],[class*="ShowcaseModal__Container"]) :is(.serviceTabs,.productTabs) .content,
:is([data-nya-language="zh"],[data-nya-language="bilingual"]) :is([class*="ServiceModal__Container"],[class*="ProductModal__Container"],[class*="ShowcaseModal__Container"]) :is(.serviceTabs,.productTabs) [class*="Tabs__Screen"]{min-inline-size:0;max-inline-size:100%}
[data-nya-language="bilingual"] :is([class*="ServiceModal__Container"],[class*="ProductModal__Container"],[class*="ShowcaseModal__Container"]) :is(.serviceTabs,.productTabs) [class*="Tabs__TabListContainer"]{overflow:visible;max-inline-size:100%}
[data-nya-language="bilingual"] :is([class*="ServiceModal__Container"],[class*="ProductModal__Container"],[class*="ShowcaseModal__Container"]) :is(.serviceTabs,.productTabs) [class*="Tabs__TabList-"]{flex-wrap:wrap;min-inline-size:0;max-inline-size:100%}
[data-nya-language="bilingual"] :is([class*="ServiceModal__Container"],[class*="ProductModal__Container"],[class*="ShowcaseModal__Container"]) :is(.serviceTabs,.productTabs) [class*="Tabs__Tab-"]{flex:0 1 auto;min-inline-size:0;max-inline-size:100%;white-space:normal}
[data-nya-language="bilingual"] :is([class*="ServiceModal__Container"],[class*="ProductModal__Container"],[class*="ShowcaseModal__Container"]) :is(.serviceTabs,.productTabs) .tabTitle{white-space:normal;overflow-wrap:break-word}
[data-nya-language="bilingual"] :is([class*="ServiceModal__Container"],[class*="ProductModal__Container"],[class*="ShowcaseModal__Container"]) [class*="WorkflowTab__Container"] .saveButton,
[data-nya-language="bilingual"] :is([class*="ServiceModal__Container"],[class*="ProductModal__Container"],[class*="ShowcaseModal__Container"]) .mainModalContent .saveFormButton{position:static;margin-block-start:1rem}
:is([data-nya-language="zh"],[data-nya-language="bilingual"]) :is([class*="ServiceModal__Container"],[class*="ProductModal__Container"],[class*="ShowcaseModal__Container"]) :is(.serviceTabs,.productTabs) [class*="Tabs__Screen"]>*{min-inline-size:0;max-inline-size:100%;box-sizing:border-box}
@container(max-width:650px){
:is([data-nya-language="zh"],[data-nya-language="bilingual"]) :is([class*="ServiceModal__Container"],[class*="ProductModal__Container"],[class*="ShowcaseModal__Container"]) [class*="SelectOrCreate__Container"]{flex-wrap:wrap;gap:6px}
:is([data-nya-language="zh"],[data-nya-language="bilingual"]) :is([class*="ServiceModal__Container"],[class*="ProductModal__Container"],[class*="ShowcaseModal__Container"]) [class*="SelectOrCreate__Container"] .existingSelect{flex:1 1 100%;min-inline-size:0;max-inline-size:100%;margin:0}
:is([data-nya-language="zh"],[data-nya-language="bilingual"]) :is([class*="ServiceModal__Container"],[class*="ProductModal__Container"],[class*="ShowcaseModal__Container"]) [class*="SelectOrCreate__Container"] .createNewButton{flex:1 1 calc(50% - 6px);min-inline-size:0;max-inline-size:100%;margin:0}
}
@media(min-width:768px) and (max-width:1100px){:is([data-nya-language="zh"],[data-nya-language="bilingual"]) :is([class*="ServiceModal__Container"],[class*="ProductModal__Container"],[class*="ShowcaseModal__Container"]) .mainModalContent :is(.serviceSideColumn,.productSideColumn){flex-basis:16rem;width:16rem;margin-inline-end:1.5rem}}

/* Native bundle switch reserves Latin widths. Let labels and action groups size to both languages. */
:is([data-nya-language="zh"],[data-nya-language="bilingual"]) :is([class*="ProductsScreenBundlesWrapper__AdminOuterContainer"],[class*="ProductsScreenBundlesWrapper__ClientOuterContainer"]) .header{flex-wrap:wrap;gap:.5rem}
:is([data-nya-language="zh"],[data-nya-language="bilingual"]) :is([class*="ProductsScreenBundlesWrapper__AdminOuterContainer"],[class*="ProductsScreenBundlesWrapper__ClientOuterContainer"]) .headingAndToggleContainer{flex-wrap:wrap;gap:.5rem;min-inline-size:0}
:is([data-nya-language="zh"],[data-nya-language="bilingual"]) :is([class*="ProductsScreenBundlesWrapper__AdminOuterContainer"],[class*="ProductsScreenBundlesWrapper__ClientOuterContainer"]) .viewToggle{flex-shrink:0}
:is([data-nya-language="zh"],[data-nya-language="bilingual"]) :is([class*="ProductsScreenBundlesWrapper__AdminOuterContainer"],[class*="ProductsScreenBundlesWrapper__ClientOuterContainer"]) .viewToggle .option{flex:0 0 auto;min-inline-size:max-content}
[data-nya-language="zh"] :is([class*="ProductsScreenBundlesWrapper__AdminOuterContainer"],[class*="ProductsScreenBundlesWrapper__ClientOuterContainer"]) .viewToggle .title{white-space:nowrap}
/* Character relation toggle is natively flex:0; reserve its translated labels. */
:is([data-nya-language="zh"],[data-nya-language="bilingual"]) [class*="ProfileCharactersTab__StyledCharacterRelationFilterTextToggle"]{flex:0 0 auto;min-inline-size:max-content}
:is([data-nya-language="zh"],[data-nya-language="bilingual"]) [class*="ProfileCharactersTab__StyledCharacterRelationFilterTextToggle"] .option{flex:0 0 auto;min-inline-size:max-content}
:is([data-nya-language="zh"],[data-nya-language="bilingual"]) [class*="ProfileCharactersTab__StyledCharacterRelationFilterTextToggle"] .option .title{white-space:nowrap}

[data-nya-language="bilingual"] [class*="FinalDeliveryChecklistModal__Container"] .welcome{display:flex!important;flex-direction:column!important;align-items:flex-start!important;white-space:normal!important}
[data-nya-language="bilingual"] [class*="FinalDeliveryChecklistModal__Container"] .welcome >small{white-space:normal!important;word-break:normal;flex-shrink:0}

[data-nya-language="bilingual"] [class*="AnnouncementModal__Container"] :is(.characterLimit,.lastUpdated,.notifyCheckbox){height:auto!important;min-height:1.5em}
[data-nya-language="bilingual"] [class*="AnnouncementModal__Container"] [class*="ModalHeader"]{height:auto!important;align-items:flex-start}
[data-nya-language="bilingual"] [class*="AnnouncementModal__Container"] .notifyCheckbox{align-items:flex-start;margin-top:1rem}

[data-nya-language="bilingual"] [class*="CommissionScreen__Container"] .dateTime :is(.date,.time){display:flex!important;flex-direction:column!important;align-items:flex-start!important;white-space:normal!important;gap:.1em!important}

:is([data-nya-language="zh"],[data-nya-language="bilingual"]) [class*="ImageUploaderWithCredits__CreditLabelContainer"]{min-inline-size:max-content;max-inline-size:none;flex-wrap:nowrap;align-items:center}
:is([data-nya-language="zh"],[data-nya-language="bilingual"]) [class*="ImageUploaderWithCredits__CreditLabelContainer"] >p{white-space:nowrap!important;word-break:normal;flex-shrink:0}

/* Native previews retain their original DOM/handlers in both timestamp layouts. */
${nativeChatPreview}{height:auto;min-height:4.75rem;padding-block:.65rem;box-sizing:border-box}
${nativeChatPreview} .mainSection{min-inline-size:0}
${nativeChatPreview} .mainSection .contentGrid{grid-template-areas:"name unread timestamp trailing" "last last last trailing";grid-template-columns:minmax(0,1fr) auto auto auto;grid-template-rows:auto auto;column-gap:.3rem;row-gap:.25rem;align-items:center}
${nativeChatPreview} .mainSection .nameGroup{flex-wrap:nowrap;gap:5px;align-items:center}
${nativeChatPreview} .mainSection .displayName{font-size:14px;line-height:20px;font-weight:600}
${nativeChatPreview} .mainSection .username{flex:0 1 auto;min-inline-size:min(3em,35%);font-size:12px;font-weight:400}
${nativeChatPreview} .mainSection .lastMsg{grid-area:last;white-space:pre-wrap;min-inline-size:0;overflow:visible;overflow-wrap:anywhere;text-overflow:clip;font-size:13px;font-weight:400;line-height:18px}
${nativeChatPreview} .mainSection .lastMsgTimestamp{grid-area:timestamp;justify-self:end;align-self:center;white-space:nowrap;font-size:12px;font-weight:400;line-height:1.25;margin-inline-end:.3rem}
${nativeChatPreview} [class*="ChatChannelListPreview__TrailingStack"]{display:contents}
${nativeChatPreview} [class*="ChatChannelListPreview__TrailingSection"]{grid-area:trailing;height:2rem;align-self:center}
${nativeChatPreview} .lastMsg :is(${foreignTranslation}){max-inline-size:100%;overflow-wrap:anywhere;white-space:pre-wrap}
${bellCSS(nativeChatPreview+' .lastMsg[data-nya-system-preview]')}
${chatScrollCSS('[class*="ChatChannelList__Container"] .str-chat__channel-list-react')}

[data-nya-language="bilingual"] [class*="MilestonePaymentBar__Container"] :is(.message,.secondaryMessage){display:flex!important;flex-direction:column!important;align-items:flex-start!important;white-space:nowrap!important;gap:.1em!important}
[data-nya-language="bilingual"] [class*="MilestonePaymentBar__Container"] .contentContainer{flex-wrap:wrap;gap:.5rem;min-inline-size:0}

[data-nya-language="bilingual"] [class*="ChatChannelList__Container"] .notificationCategoryFilters :is([class*="SwipeableBar__OuterContainer"],[class*="SwipeableBar__Container"],[class*="SwipeableBar__InnerContainer"]){height:auto!important}
[data-nya-language="bilingual"] [class*="ChatChannelList__Container"] .notificationCategoryFilters .filterMenuLink:has([data-nya-i18n]){height:auto!important;white-space:normal}
[data-nya-language="bilingual"] [class*="CommissionScreen__Container"] .tableListData:has(>.dateTime){min-inline-size:0}
[data-nya-language="bilingual"] [class*="CommissionScreen__Container"] .dateTime{inline-size:max-content}
[data-nya-language="bilingual"] [class*="CommissionScreen__Container"] .dateTime :is(.date,.time){white-space:nowrap!important}
`;
