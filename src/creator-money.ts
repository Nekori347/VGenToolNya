import {displayCurrencyCode} from './display-exchange-rates';
import {hostFiber,hostProps} from './locale/react-source';
import {parseNativeMoney,type MoneyView} from './display-money';

const editor='.priceInputContainer:has(select):has(.priceInputField input[type="number"])';
export const commissionMoneyRoot=':is([class*="CommissionModal__Container"],.vg__sc-4c2cde4-1,[class*="OrderModal__Container"])';
const nativePaymentField=':is(.priceOptionGroup,.derivativePriceOptionGroup,.milestonePriceOptionGroup) :is(.priceInputField,.milestonePriceInputField)';
const quickMathField=':is(.vg__sc-1c05b5de-0,[class*="ProjectSubtotalSummaryAccordion__Container"]) :is(.vg__sc-1c05b5de-6,[class*="ProjectSubtotalSummaryAccordion__StyledMonetaryAmountInputField"])';
const paymentField=nativePaymentField+','+quickMathField;
export const creatorMoneyFieldScope=[editor,'.priceOptionGroup','.derivativePriceOptionGroup','.milestonePriceOptionGroup',quickMathField].join(',');
const inline='.notificationTitle,[class*="FinalTipCTA__TipSection"] .tipHeader';
const rows='.adminControlContainerData .basePrice,.adminControlContainerMobile .basePrice,.bundleInfo .bundlePrice > *, .transactionBody .transactionAmountInfo > .amount,.productPriceContainer .productPrice > :first-child,.tableListRow .tableListData:nth-child(3) > div > :first-child';
export const creatorMoneySlots=[creatorMoneyFieldScope,inline,rows].join(',');
const quoteAttr='data-nya-creator-quote',styleAttr='data-nya-quote-style';
export const creatorMoneyCSS=`
[${quoteAttr}]::after{content:attr(${quoteAttr});display:block;color:inherit;opacity:.66;font:normal .79em/1.3 system-ui,sans-serif;white-space:normal;overflow-wrap:anywhere;pointer-events:none}
[${styleAttr}="line"]::after{margin-block-start:2px}
[${styleAttr}="inline"]::after{display:inline;margin-inline-start:.18em;white-space:nowrap}
[${styleAttr}="field"]::after{margin-block-start:2px;text-align:end}
[${styleAttr}="header"]{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:start;column-gap:.5rem}
[${styleAttr}="header"] > *{grid-column:1}
[${styleAttr}="header"]::after{grid-column:2;grid-row:1;margin-inline-start:auto;align-self:flex-start;white-space:nowrap}
`;
export function creatorComparison(amount:number,source:string,view:MoneyView){
 const target=displayCurrencyCode(view.secondary),code=displayCurrencyCode(source);
 if(!code||!target||target===code||!Number.isFinite(amount))return null;
 const rate=view.columns[code]?.[target];if(!Number.isFinite(rate)||rate<=0)return null;
 const fmt=(locale:string)=>new Intl.NumberFormat(locale,{style:'currency',currency:target,minimumFractionDigits:2,maximumFractionDigits:2}).format(amount*rate);
 try{return '≈ '+fmt(view.locale)}catch{return '≈ '+fmt('en-US')}
}
export function fieldAmount(raw:string){
 const s=raw.trim().replace(/^[−-]\s*/, '-');
 if(!/^-?(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d*)?$/.test(s))return null;
 const n=Number(s.replaceAll(',',''));return Number.isFinite(n)?n:null;
}
function sourceText(el:HTMLElement){
 // Localization can replace host text with spans. Read the original rendered
 // scalar from React when available; never parse a translated customer's title.
 const parts=hostProps(el)?.children;
 if(typeof parts==='string')return parts;
 if(Array.isArray(parts)&&parts.every(v=>typeof v==='string'||typeof v==='number'||v==null||v===false))return parts.filter(v=>v!==false&&v!=null).join('');
 return el.textContent??'';
}
function nativeScalar(el:Element|null|undefined){
 if(!el)return '';
 const children=hostProps(el)?.children;
 if(typeof children==='string')return children.trim();
 // InputField.Suffix renders [native currency string, optional icon].
 if(Array.isArray(children)&&typeof children[0]==='string')return children[0].trim();
 return [...el.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent??'').join('').trim();
}
export function nativeFieldCurrency(field:Element|null|undefined){
 return displayCurrencyCode(nativeScalar(field?.querySelector('.suffix,[class*="InputField__Suffix"]')));
}
function propsAbove(node:Element,key:string){
 for(let f=hostFiber(node),i=0;f&&i<32;f=f.return,i++){const v=f.memoizedProps?.[key];if(v)return v}
 return null;
}
export function tipSource(node:HTMLElement){
 const notif=node.closest('.notificationTitle');
 const data=notif?propsAbove(node,'notification'):propsAbove(node,'commission')?.finalDelivery?.tip;
 if(!data||notif&&(data.activityCode!==110||data.relatedCommissionData?.isOnHold))return null;
 const minor=notif?data.relatedCommissionData?.tipAmount:data.clientPaymentAmount;
 const code=displayCurrencyCode(notif?data.relatedCommissionData?.tipCurrency:data.clientCurrency);
 if(!Number.isSafeInteger(minor)||minor<=0||!code)return null;
 // Native minor-unit schema, modules 234429 / 875223 / 494844. It differs from Intl for MGA.
 const digits='BIF CLP DJF GNF JPY KMF KRW MGA PYG RWF VND VUV XAF XOF XPF'.split(' ').includes(code)?0:'BHD JOD KWD OMR TND'.split(' ').includes(code)?3:2;
 return {amount:minor/(10**digits),source:code};
}
export function ownsCreatorPublicSlot(el:Element,path:string){
 return /^\/creator\/products(?:\/|$)/.test(path)&&!!el.closest('.productPriceContainer .productPrice');
}
export function createCreatorMoney(document:Document){
 let previous=new Set<HTMLElement>();
 function clear(el:HTMLElement){el.removeAttribute(quoteAttr);el.removeAttribute(styleAttr)}
 return {
  refresh(view:MoneyView){
   const next=new Set<HTMLElement>(),path=document.location?.pathname??'';
   const put=(el:HTMLElement|null|undefined,amount:number|null,code:string,mode:string,quoteView=view)=>{
    if(!el||amount===null)return;let value=creatorComparison(amount,code,quoteView);if(!value)return;
    if(mode==='inline')value='（'+value+'）';
    if(el.getAttribute(quoteAttr)!==value)el.setAttribute(quoteAttr,value);
    if(el.getAttribute(styleAttr)!==mode)el.setAttribute(styleAttr,mode);next.add(el);
   };
   if(view.secondary){
    for(const group of document.querySelectorAll<HTMLElement>(editor)){
     const field=group.querySelector<HTMLInputElement>('.priceInputField input[type="number"]'),select=group.querySelector('select');
     if(!field||!select||field.disabled||field.readOnly)continue;
     // Native DetailsTab: field heading precedes PriceGroup; the other price
     // editor has a different DOM and isn't promoted to the service adapter.
     const priceGroup=group.parentElement,heading=priceGroup?.previousElementSibling;
     if(!heading||!priceGroup?.matches('[class*="DetailsTab__PriceGroup"]')&&!group.closest('[class*="DetailsTab__PriceTimelineContainer"]')&&!(path==='/creator/commissions/services'&&group.querySelectorAll(':scope > .priceInputField').length===2&&field.closest('.priceInputField')?.querySelector('.suffix')?.textContent?.trim()===select.value))continue;
     put(heading as HTMLElement,fieldAmount(field.value),select.value,'header');
    }
    for(const node of document.querySelectorAll<HTMLElement>(inline)){
     const v=tipSource(node);if(v)put(node,v.amount,v.source,'inline');
    }
    if(/^\/creator\//.test(path))for(const node of document.querySelectorAll<HTMLElement>(rows)){
     if(node.closest('[data-nya],[data-nya-money-proxy]'))continue;
     if(node.closest('.tableListRow')&&(path!=='/creator/orders'||!node.closest('tr')?.querySelector('.clientDetails')))continue;
     const s=sourceText(node).trim().replace(/^\+\s*/, '').replace(/^[-−]\s*/, '-');
     const m=parseNativeMoney(s,view.priceTemplates);if(m)put(node,m.amount,m.source,'line');
    }
   }
   for(const field of document.querySelectorAll<HTMLElement>(paymentField)){
    const input=field.querySelector<HTMLInputElement>('input');
    if(!input||!['text','number'].includes(input.type))continue;
    const scoped=!!field.closest(commissionMoneyRoot)||field.matches(quickMathField);
    if(!scoped&&!view.secondary)continue;
    if(!scoped&&!input.disabled&&!input.readOnly&&!field.closest('.paymentInputGroup,.derivativePrices'))continue;
    const code=nativeFieldCurrency(field);
    if(!code)continue;
    let amount=fieldAmount(input.value);
    if(amount!==null&&/^[\u2212-]$/.test(nativeScalar(field.querySelector('.prefix'))))amount=-Math.abs(amount);
    const quoteView=scoped&&!view.secondary?{...view,secondary:view.main}:view;
    put(field,amount,code,'field',quoteView);
   }
   for(const el of previous)if(!next.has(el))clear(el);previous=next;
  },clear(){for(const el of previous)clear(el);previous.clear()}
 };
}

