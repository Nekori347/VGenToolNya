import type {Adapter} from './adapters';
import type {MessageDescriptor} from './resources';
// CommissionModal and MilestoneEditor (3gwc6kh15b8-u), ProjectSubtotalSummaryAccordion (2njvyx65g-elj).
// Match the native component and owned slot first, then map its fixed captions in a single pass.
const source='VGen native commission proposal, quote and payment components';
const captions:Record<string,Record<string,string>>={
 "commission-new-order-head": {
  "Prioritize": "commission.actions.prioritize",
  "Prioritized": "commission.editor.prioritized",
  "Pause": "commission.actions.pause",
  "Paused": "commission.status.PAUSED",
  "Decline": "commission.selection.decline",
  "Send proposal": "commission.editor.sendProposal",
  "Edit proposal": "commission.editor.editProposal"
 },
 "commission-new-order-side": {
  "Move to waitlist": "commission.editor.moveToWaitlist",
  "Copy client link to proposal": "commission.editor.copyClientLinkToProposal"
 },
 "commission-new-order-quick": {
  "Quick math": "commission.editor.quickMath",
  "Internal reference use only": "commission.editor.internalReferenceUseOnly",
  "Base price": "service.details.basePrice",
  "From service": "commission.editor.fromService",
  "Project subtotal": "rework.subtotal",
  "For all services": "rework.allServices",
  "Savings": "feedback26.proposal.18"
 },
 "commission-new-order-pay": {
  "Payment": "rework.table.payment",
  "Due now": "commission.editor.dueNow",
  "Payment due": "commission.editor.paymentDue",
  "Project subtotal": "rework.subtotal",
  "Project total": "commission.editor.projectTotal",
  "For all services": "rework.allServices",
  "For services": "feedback26.proposal.15",
  "For milestone": "commission.editor.forMilestone",
  "Milestone subtotal": "feedback26.proposal.14",
  "Add-on subtotal": "commission.editor.addOnSubtotal",
  "Extra subtotal": "commission.editor.extraSubtotal",
  "Payment subtotal": "commission.editor.paymentSubtotal",
  "Deposit subtotal": "commission.editor.depositSubtotal",
  "Total": "commission.editor.total",
  "Sales tax": "feedback26.proposal.19",
  "Savings": "feedback26.proposal.18",
  "Client pays total": "commission.editor.clientPaysTotal",
  "Client paid": "commission.editor.clientPaid",
  "Client total due": "feedback26.proposal.23",
  "Currency conversion fees may apply": "commission.payment.help.conversion",
  "VGen service fee": "commission.editor.vGenServiceFee",
  "5% to keep our lights on": "commission.editor.5ToKeepOurLightsOn",
  "Your PayPal balance will receive": "commission.editor.yourPayPalBalanceWillReceive",
  "You can update this in your Settings page": "commission.editor.youCanUpdateThisInYourSettingsPage",
  "Payment processing fee": "commission.editor.paymentProcessingFee",
  "Based on client's payment method": "commission.editor.basedOnClientSPaymentMethod",
  "If PayPal": "commission.editor.ifPayPal",
  "If VGen Payments": "commission.editor.ifVGenPayments",
  "International payout fee": "commission.editor.internationalPayoutFee",
  "Estimated total payout": "commission.editor.estimatedTotalPayout",
  "May fluctuate with currency conversions": "commission.editor.mayFluctuateWithCurrencyConversions",
  "Estimated total payout after all fees": "commission.editor.estimatedTotalPayoutAfterAllFees",
  "You'll receive": "commission.editor.youLlReceive",
  "Total fees": "feedback26.order.6",
  "Service + payment processing fees": "commission.editor.servicePaymentProcessingFees",
  "Your total payout after all fees": "commission.editor.yourTotalPayoutAfterAllFees",
  "Client paid to date": "commission.editor.clientPaidToDate",
  "Fees to date": "commission.editor.feesToDate",
  "Received to date": "commission.editor.receivedToDate",
  "Funds sent to your payout account, after fees": "commission.editor.fundsSentToYourPayoutAccountAfterFees",
  "Estimated prices below. Exact prices confirmed at checkout.": "commission.editor.estimatedPricesBelowExactPricesConfirmedAtCheckout"
 },
 "commission-new-order-tax": {
  "Add sales tax": "feedback26.proposal.24"
 },
 "commission-new-order-invoice": {
  "Add installment": "feedback26.proposal.26",
  "PayPal pricing page": "commission.editor.payPalPricingPage",
  "Delete Milestone": "feedback26.proposal.25"
 },
 "commission-new-order-proposal": {
  "Send proposal and invoice": "commission.editor.sendProposalAndInvoice",
  "Send new proposal": "commission.editor.sendNewProposal",
  "Click to unlock editing": "commission.editor.clickToUnlockEditing"
 },
 "commission-new-order-fees": {
  "PayPal fees are subject to the terms applicable to your PayPal account.": "commission.editor.payPalFeesAreSubjectToTheTermsApplicableToYourPayPalAccount",
  "Contact PayPal directly": "commission.editor.contactPayPalDirectly",
  "or visit the": "commission.editor.orVisitThe",
  "PayPal pricing page": "commission.editor.payPalPricingPage",
  "for more details.": "commission.editor.forMoreDetails"
 },
 "commission-new-order-terms": {
  "Once accepted by the Client, these": "commission.editor.onceAcceptedByTheClientThese",
  "Project": "commission.editor.project",
  "Commission": "home.mobileCommission",
  "Terms will be locked in. Any revisions will require Client approval where they may choose to accept the revised Terms, keep existing Terms, or request to cancel the project without penalty.": "commission.editor.termsWillBeLockedInAnyRevisionsWillRequireClientApprovalWhereTheyMayChooseToAcceptTheRevisedTermsKeepExistingTermsOrRequestToCancelTheProjectWithoutPenalty"
 }
};
export function commissionCaption(role:string,raw:string):MessageDescriptor|null {
 const values=captions[role],expected=raw.trim();
 return values&&Object.hasOwn(values,expected)?{messageId:values[expected],expected}:null;
}
export const commissionEditorAdapters:Adapter[]=[{id:"commission-new-order-head",roots:":is(.vg__sc-4c2cde4-1,[class*=\"CommissionModal__Container\"])",source,slots:[{"selector":".modalHeaderControls .controlText,.modalHeaderControls button .text","state":"commission-new-order-head","layout":"action"}]},
{id:"commission-new-order-side",roots:":is(.vg__sc-4c2cde4-1,[class*=\"CommissionModal__Container\"])",source,slots:[{"selector":".sideControlButtons .waitlistButton .text","state":"commission-new-order-side","layout":"action"}]},
{id:"commission-new-order-quick",roots:":is(.vg__sc-1c05b5de-0,[class*=\"ProjectSubtotalSummaryAccordion__Container\"])",source,slots:[{"selector":":is(.vg__sc-1c05b5de-2,[class*=\"ProjectSubtotalSummaryAccordion__HeaderTextContainer\"]) > span,:is(.vg__sc-1c05b5de-4,[class*=\"ProjectSubtotalSummaryAccordion__ProjectSubtotalTextContainer\"]) > span","state":"commission-new-order-quick","layout":"field"}]},
{id:"commission-new-order-pay",roots:":is(.vg__sc-4c2cde4-1,[class*=\"CommissionModal__Container\"]) .paymentSection,:is(.vg__sc-4c2cde4-1,[class*=\"CommissionModal__Container\"]) .paymentOptionsContainer,:is(.vg__sc-4c2cde4-1,[class*=\"CommissionModal__Container\"]) .milestonePaymentInfo,:is(.vg__sc-f9474754-0,[class*=\"MilestoneEditor__Container\"])",source,slots:[{"selector":".innerOptionDescriptionContent > .descriptors > :is(.title,.description),.paymentHeaderGroup > .groupSubHeader,.groupSubHeader,.paymentOptionToggle .title,.paymentProcessingFeeText","state":"commission-new-order-pay","layout":"field"}]},
{id:"commission-new-order-tax",roots:":is(.vg__sc-4c2cde4-1,[class*=\"CommissionModal__Container\"]) .paymentSection,:is(.vg__sc-4c2cde4-1,[class*=\"CommissionModal__Container\"]) .paymentOptionsContainer,:is(.vg__sc-4c2cde4-1,[class*=\"CommissionModal__Container\"]) .milestonePaymentInfo,:is(.vg__sc-f9474754-0,[class*=\"MilestoneEditor__Container\"])",source,slots:[{"selector":":is(.vg__sc-a863e8b7-0,[class*=\"SalesTaxItemSelector__SalesTaxButtonTextContainer\"]),:is(.vg__sc-a863e8b7-0,[class*=\"SalesTaxItemSelector__SalesTaxButtonTextContainer\"]) > span","state":"commission-new-order-tax","layout":"action"}]},
{id:"commission-new-order-invoice",roots:":is(.vg__sc-4c2cde4-1,[class*=\"CommissionModal__Container\"])",source,slots:[{"selector":".paymentSection button .text,.paymentOptionsContainer button .text,.linkForButton button .text,.milestones button .text","state":"commission-new-order-invoice","layout":"action"}]},
{id:"commission-new-order-proposal",roots:":is(.vg__sc-4c2cde4-1,[class*=\"CommissionModal__Container\"])",source,slots:[{"selector":"button .text","state":"commission-new-order-proposal","layout":"action"}]},
{id:"commission-new-order-fees",roots:":is(.vg__sc-4c2cde4-1,[class*=\"CommissionModal__Container\"])",source,slots:[{"selector":".paypalFeeInfo span,.paypalFeeInfo .infoNoteLink","state":"commission-new-order-fees","layout":"description"}]},
{id:"commission-new-order-terms",roots:":is(.vg__sc-4c2cde4-1,[class*=\"CommissionModal__Container\"])",source,slots:[{"selector":".information:is(.vg__sc-2e23c01-0,[class*=\"InfoNote__Text\"]),.information :is(.vg__sc-2e23c01-0,[class*=\"InfoNote__Text\"]),.information span,.information p","state":"commission-new-order-terms","layout":"description"}]},
{id:"commission-new-order-phase",roots:":is(.vg__sc-4c2cde4-1,[class*=\"CommissionModal__Container\"]) .statusAndDropdownContainer,:is(.vg__sc-a9ab873b-3,[class*=\"Dropdown__DropdownMenu\"]).dropdownMenu",source,slots:[{"selector":".selectButtonLabel,.dropdownMenuItem","state":"commission-editor-phase","layout":"menu"}]},
{id:"commission-new-order-milestone-input",roots:":is(.vg__sc-f9474754-0,[class*=\"MilestoneEditor__Container\"])",source,slots:[{"selector":".descriptionInputField input","messageId":"feedback26.proposal-placeholders.0","expected":"Description","layout":"field","attributes":["placeholder"],"bilingualAttribute":"append"},{"selector":"select.selectX","select":true,"state":"commission-editor-milestone","layout":"field"}]},{id:'native-reference-actions',roots:':is(.vg__sc-c85d3850-0,[class*="ReferenceUploader__Container"])',source:'Native ReferenceUploader 421909; only action bar captions, not attachment labels.',slots:[
 {selector:'.addButtons > label.addButton > button.uploadButton .text',messageId:'editor.media.upload',expected:'Upload file',layout:'action'},
 {selector:'.addButtons > label.addButton > button.uploadButton .text',messageId:'editor.media.uploading',expected:'Uploading...',layout:'action'},
 {selector:'.addButtons > button.addButton .text',messageId:'editor.media.link',expected:'Add link',layout:'action'},
 {selector:'.addButtons > button.addButton .text',messageId:'editor.media.character',expected:'Tag character',layout:'action'},
 {selector:'.addButtons > button.addButton .text',messageId:'uploader.downloadAll',expected:'Download all',layout:'action'},
 {selector:'.explanation > .explanationTitle',messageId:'uploader.references.title',expected:'References and files',layout:'heading'},
 {selector:'.explanation > .explanationDescription',messageId:'uploader.references.description',expected:'Character reference sheets, PSD for rigging, mood boards, sample of poses / angles / expressions, any other relevant files or links.',layout:'description'},
 {selector:'.tosWarning > p,.tosWarning > span',messageId:'uploader.tosWarning',expected:'TOS/Abuse of the image system may result in action taken against the account.',layout:'description'}
 ]},
{id:'commission-editor-tax-menu',roots:'[role="listbox"]:has(> :is(.vg__sc-a863e8b7-1,[class*="SalesTaxItemSelector__GovernmentWarningContainer"]))',source:'Native SalesTaxItemSelector floating palette; fixed items are direct children, saved artist items are nested in role=option.',slots:[
 {selector:':scope > :is(.vg__sc-a863e8b7-1,[class*="SalesTaxItemSelector__GovernmentWarningContainer"]) > span',messageId:'commission.editor.taxNotice',expected:'Note to only use these for government-reported sales taxes.',layout:'description'},
 {selector:':scope > :is(.vg__sc-a863e8b7-4,[class*="SalesTaxItemSelector__StyledSalesTaxItemSelectorOption"]) > :is(.vg__sc-858f8a37-1,[class*="SalesTaxItemSelectorOption__TextContainer"]) > span',messageId:'feedback26.proposal.19',expected:'Sales tax',layout:'menu'},
 {selector:':scope > :is(.vg__sc-a863e8b7-4,[class*="SalesTaxItemSelector__StyledSalesTaxItemSelectorOption"]) :is(.vg__sc-858f8a37-2,[class*="SalesTaxItemSelectorOption__DescriptionText"]) > span',messageId:'commission.editor.taxCustom',expected:'Custom',layout:'menu'},
 {selector:':scope > :is(.vg__sc-a863e8b7-4,[class*="SalesTaxItemSelector__StyledSalesTaxItemSelectorOption"]) :is(.vg__sc-858f8a37-2,[class*="SalesTaxItemSelectorOption__DescriptionText"]) > span',messageId:'commission.editor.taxOneTime',expected:'One-time use',layout:'menu'},
 {selector:':scope > :is(.vg__sc-a863e8b7-4,[class*="SalesTaxItemSelector__StyledSalesTaxItemSelectorOption"]) :is(.vg__sc-a863e8b7-3,[class*="SalesTaxItemSelector__CreateNewTaxItemText"])',messageId:'commission.editor.taxCreate',expected:'Create new tax item',layout:'menu'}
 ]},
{id:'commission-editor-start-month',roots:':is(.vg__sc-4c2cde4-1,[class*="CommissionModal__Container"]) .inputSection:not(.paymentSection) > .paymentInputGroup',source:'Native proposal estimated-start month: Select 932764 choice value is ISO; date input and saved dates unchanged.',slots:[
 {selector:'.priceOptionGroup .priceInputField select.formField',state:'commission-editor-start-month',select:true,layout:'field'}
 ]}];
