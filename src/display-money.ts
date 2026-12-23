import {commissionMoneyRoot,createCreatorMoney,creatorMoneyCSS,creatorMoneyFieldScope,creatorMoneySlots,ownsCreatorPublicSlot} from './creator-money';
import {isPagePluginNode} from './dom-safe';
import {displayCurrencyCode} from './display-exchange-rates';
import {foreignTranslation} from './locale/isolation';

const rootProduct=':is([class*="ProductListing__Container"],.vg__sc-64217339-2)';
const profileService=':is([class*="ServiceListing__Container"],.vg__sc-bff4e98f-0)';
const compactProduct=':is([class*="ProductCard__Container"],.vg__sc-62ed2a49-0)';
const rootService='[class*="ServiceGridCard__ServiceInfoSection"]';
const productDetail=':is([class*="ProductDetails__FixedPriceDisplayContainer"],.vg__sc-51377b53-15)';
const orderRoots=':is([class*="OrderModal__Container"],[class*="CommissionModal__Container"],.vg__sc-4c2cde4-1)';
const text=':is([class*="Text__StyledSpan"],.vg__sc-391e093d-0)';
const moneySlots=[
 rootProduct+' .productPriceContainer > .productPrice > p:first-child',
 rootProduct+' .productPriceContainer > .productPrice > span:first-child'+text,
 rootService+' .priceContainer > :first-child'+text,
 profileService+' .serviceBody .infoContainer .mainInfo .priceContainer > p.basePrice'+text,
 compactProduct+' .productPrice'+text,
 ':is([class*="OrderModalArtistBundle__Container"],.vg__sc-d375669a-0) .priceContainer > '+text+':first-child',
 '[class*="ServiceDetailsModal__Container"] .detailsHeading > p.servicePrice > .discountContainer > span:first-child',
 productDetail+' > '+text+':first-child',
 '[class*="SingleCartView__CartItemContainer"] .itemPrice > :first-child'+text,
].join(',');
const receiptSlots=orderRoots+' .priceInfo .priceOptionGroup .priceInputField input[readonly][disabled]';
const allSlots=moneySlots+','+receiptSlots;
const added='[data-nya-money-proxy],[data-nya-money-comparison]';
const serviceDual=':has(.mainInfo .priceContainer > [data-nya-money-two])';
const css=`
[data-nya-money-hidden]{display:none!important}
[data-nya-money-proxy][data-nya-money-two]{display:inline-grid!important;grid-template-columns:minmax(0,1fr);justify-items:start;align-content:center;min-inline-size:0;max-inline-size:100%;flex-shrink:1;white-space:normal!important;overflow:visible!important}
[data-nya-money-proxy][data-nya-money-two] > span{max-inline-size:100%;overflow-wrap:anywhere}
[data-nya-money-second],[data-nya-money-comparison]{display:block;opacity:.76;font-size:.79em;font-weight:normal;line-height:1.25;white-space:normal;overflow-wrap:anywhere}
[data-nya-money-comparison]{margin-block-start:3px}
:is(.productPrice,.priceContainer,.discountContainer,.itemPrice):has(>[data-nya-money-two]){min-inline-size:0;flex-wrap:wrap}
/* Keep the native card height as a floor. Only the title/price stack and
   CTA can require more height; the size-contained description cannot. */
@media(min-width:61.9375rem){
  ${profileService} .serviceBody${serviceDual}{
    block-size:auto;min-block-size:11.5rem
  }
  ${profileService} .serviceBody .infoContainer${serviceDual}{
    align-self:stretch;block-size:auto;padding-block:clamp(1rem,2vw,2rem) .875rem
  }
  ${profileService} .serviceBody .infoContainerInner${serviceDual}{min-block-size:min-content}
  ${profileService} .serviceBody .infoContainerInner${serviceDual} > .mainInfo{margin-block-end:.375rem}
  ${profileService} .serviceBody .infoContainerInner${serviceDual} > .serviceDescription{
    contain:size;flex:1 1 0;min-block-size:0;margin-block-end:0
  }
  ${profileService} .serviceBody .infoContainer${serviceDual} > .requestButtons{flex-shrink:0}
}
@media(75rem <= width < 100rem){
  ${profileService} .serviceBody${serviceDual}{min-block-size:13.65rem}
  /* In the fixed card the 400×225 carousel was already clipped at 13.65rem. */
  ${profileService} .serviceBody${serviceDual} > .carouselContainer{max-block-size:13.65rem;overflow:hidden}
  ${profileService} .serviceBody .infoContainer${serviceDual}{padding-block:1rem .875rem}
  ${profileService} .serviceBody .infoContainerInner${serviceDual} > .serviceDescription{max-block-size:1.25rem}
}
@media(min-width:100rem){
  ${profileService} .serviceBody${serviceDual}{min-block-size:18.3125rem}
  ${profileService} .serviceBody .infoContainer${serviceDual}{padding-block:2rem}
}
`;
export type MoneyColumns=Record<string,Record<string,number>>;
export type MoneyView={main:string;secondary:string;locale:string;columns:MoneyColumns;priceTemplates?:{before:string;after:string}[]};
const knownFormatter='en-US'; // native public renderer uses toLocaleString('en-US', {style:'currency', currency})
const supported=(Intl as any).supportedValuesOf?.('currency') as string[]|undefined;
const currencyForSymbol=new Map<string,string>();
for(const currency of supported??['USD','EUR','CNY','TWD','JPY','HKD','GBP','CAD','AUD','KRW','SGD']){
 const symbol=new Intl.NumberFormat(knownFormatter,{style:'currency',currency}).formatToParts(1).find(part=>part.type==='currency')?.value;
 if(symbol)currencyForSymbol.set(symbol,currencyForSymbol.has(symbol)?'':currency);
}
for(const [symbol,code] of [['US$','USD'],['JP¥','JPY'],['NT$','TWD'],['C$','CAD'],['A$','AUD']])if(!currencyForSymbol.has(symbol))currencyForSymbol.set(symbol,code);
const amountPattern='(?:\\d{1,3}(?:,\\d{3})+|\\d+)(?:\\.\\d{1,4})?';
const formatted=new RegExp('^(?<prefix>From\\s+)?(?<sign>[−-])?\\s*(?<symbol>[^\\d\\s]+)\\s*(?<number>'+amountPattern+')(?:\\s+(?<code>[A-Z]{3}))?\\s*(?<suffix>\\+)?$','i');
const suffixCode=new RegExp('^(?<prefix>From\\s+)?(?<sign>[−-])?\\s*(?<number>'+amountPattern+')\\s+(?<code>[A-Z]{3})\\s*(?<suffix>\\+)?$','i');
export function parseNativeMoney(value:string,templates:MoneyView['priceTemplates']=[],allowZero=false){
 const raw=value.replace(/[\u00a0\u202f]/g,' ').trim();
 let cleaned=raw,prefix='',after='';
 for(const template of templates){
  const start=template.before.replace(/[\u00a0\u202f]/g,' '),end=template.after.replace(/[\u00a0\u202f]/g,' ');
  if((start||end)&&raw.startsWith(start)&&raw.endsWith(end)&&raw.length>start.length+end.length){
   prefix=start;after=end;cleaned=raw.slice(start.length,raw.length-end.length).trim();break
  }
 }
 const parts=(formatted.exec(cleaned)??suffixCode.exec(cleaned))?.groups;if(!parts)return null;
 const tagged=displayCurrencyCode(parts.code);
 const inferred=currencyForSymbol.get(parts.symbol)??displayCurrencyCode(parts.symbol);
 const source=tagged??inferred;
 if(!source||parts.symbol&&!inferred||tagged&&inferred&&tagged!==inferred)return null;
 const amount=Number(parts.number.replaceAll(',',''))*(parts.sign?-1:1);
 if(!Number.isFinite(amount)||Math.abs(amount)>1e12||!allowZero&&amount===0)return null;
 return {source,amount,prefix:prefix||parts.prefix||'',suffix:parts.suffix??'',raw,...(after?{after}:{})};
}
// Intl formatters are immutable for a (locale, currency) pair. Keep a bounded
// cache; an unrelated price change must not recreate all visible formatters.
const moneyFormatters=new Map<string,Intl.NumberFormat>();
function moneyFormat(value:number,currency:string,locale:string){
 const key=locale+'|'+currency;let format=moneyFormatters.get(key);
 if(!format){
  try{format=new Intl.NumberFormat(locale,{style:'currency',currency})}
  catch{format=new Intl.NumberFormat('en-US',{style:'currency',currency})}
  if(moneyFormatters.size>=32)moneyFormatters.delete(moneyFormatters.keys().next().value!);
  moneyFormatters.set(key,format);
 }
 return format.format(value);
}
function convert(value:number,source:string,target:string,columns:MoneyColumns){
 if(source===target)return value;
 const rate=columns[source]?.[target];
 return Number.isFinite(rate)&&rate>0?value*rate:null;
}
export function displayMoney(value:ReturnType<typeof parseNativeMoney>,options:MoneyView){
 if(!value)return null;
 const main=options.main||value.source;
 const newAmount=convert(value.amount,value.source,main,options.columns);
 const primary=main===value.source||newAmount===null?null:value.prefix+moneyFormat(newAmount,main,options.locale)+value.suffix+(value.after??'');
 const secondary=options.secondary&&options.secondary!==(primary?main:value.source)?options.secondary:'';
 const secondaryAmount=secondary?convert(value.amount,value.source,secondary,options.columns):null;
 if(!primary&&secondaryAmount===null)return null;
 return {main:primary??value.raw,secondary:secondaryAmount===null?'':'≈ '+moneyFormat(secondaryAmount,secondary,options.locale)+value.suffix};
}

export function nativeMoneyText(leaf:Pick<Element,'childNodes'>){
 // Foreign translation output can appear or disappear after a price is mounted.
 // Keep the native text but reject other structured content as an unknown price.
 let value='';
 for(const child of leaf.childNodes){
  if(child.nodeType===3)value+=child.textContent??'';
  else if(child.nodeType===1&&!(child as Element).matches(foreignTranslation))return null;
 }
 return value;
}

export function installDisplayMoney(document:Document){
 const creator=createCreatorMoney(document);
 const mounts=new Map<HTMLElement,HTMLElement>();
 let settings:MoneyView={main:'',secondary:'',locale:'en-US',columns:{}};
 let frame=0,style:HTMLStyleElement|undefined,observing=false;
 const remove=(native:HTMLElement,proxy:HTMLElement)=>{proxy.remove();native.removeAttribute('data-nya-money-hidden');mounts.delete(native)};
 function clear(){creator.clear();for(const [native,proxy] of mounts)remove(native,proxy)}
 function receipt(element:HTMLElement){
  if(!(element instanceof HTMLInputElement)||!element.readOnly||!element.disabled)return null;
  const field=element.closest('.priceInputField');
  const currency=displayCurrencyCode(field?.querySelector(':is(.suffix,[class*="InputField__Suffix"])')?.textContent?.trim());
  const amount=Number(element.value);
  if(!currency||!element.value||!Number.isFinite(amount)||amount===0)return null;
  return {currency,amount,field};
 }
 function refresh(changed?:Set<HTMLElement>){
  if(!settings.main&&!settings.secondary)return;
  if(!changed)creator.refresh(settings);else for(const n of changed)if(creator.isPlainRow(n))creator.refreshRow(n,settings);
  const active=new Set([...(changed??document.querySelectorAll<HTMLElement>(allSlots))].filter(e=>e.isConnected&&!e.closest(added)&&!ownsCreatorPublicSlot(e,document.location.pathname)&&!(e.matches(receiptSlots)&&(settings.secondary||e.closest(commissionMoneyRoot)))));
  if(!changed)for(const [native,proxy]of mounts)if(!active.has(native)||!proxy.isConnected)remove(native,proxy);
  for(const native of active){
   const current=mounts.get(native);
   if(native.matches(receiptSlots)){
    const locked=receipt(native),target=settings.secondary||settings.main;
    const result=locked&&target!==locked.currency?convert(locked.amount,locked.currency,target,settings.columns):null;
    if(!locked||target===''||result===null){if(current)remove(native,current);continue}
    const output=current??document.createElement('span');if(!current){output.dataset.nyaMoneyComparison='';output.dataset.nya='';output.translate=false}
    const caption='≈ '+moneyFormat(result,target,settings.locale);
    if(output.textContent!==caption)output.textContent=caption;
    if(!current){locked.field.after(output);mounts.set(native,output)}
    continue;
   }
   const source=nativeMoneyText(native);
   const value=source===null?null:parseNativeMoney(source,settings.priceTemplates);
   const display=displayMoney(value,settings);
   if(!display){if(current)remove(native,current);continue}
   const proxy=current??document.createElement(native.tagName==='P'?'p':'span');
   if(!current){proxy.dataset.nyaMoneyProxy='';proxy.dataset.nya='';proxy.translate=false}
   const classes=native.classList.contains('notranslate')?native.className:native.className+' notranslate';
   if(proxy.className!==classes)proxy.className=classes;
   proxy.toggleAttribute('data-nya-money-two',!!display.secondary);
   if(proxy.title!==value.raw)proxy.title=value.raw;
   const first=proxy.firstElementChild??proxy.appendChild(document.createElement('span'));
   if(first.textContent!==display.main)first.textContent=display.main;
   let second=proxy.querySelector('[data-nya-money-second]');
   if(display.secondary){
    if(!second){second=document.createElement('span');(second as HTMLElement).dataset.nyaMoneySecond='';proxy.append(second)}
    if(second.textContent!==display.secondary)second.textContent=display.secondary;
   }else second?.remove();
   if(!current){native.after(proxy);native.dataset.nyaMoneyHidden='';mounts.set(native,proxy)}
  }
 }
 let whole=false;const dirty=new Set<HTMLElement>();
 const flush=()=>{frame=0;const work=whole?undefined:new Set(dirty);whole=false;dirty.clear();refresh(work)};
 const schedule=()=>{whole=true;dirty.clear();if(!frame)frame=requestAnimationFrame(flush)};
 const schedulePrice=(leaf:HTMLElement)=>{if(!whole)dirty.add(leaf);if(!frame)frame=requestAnimationFrame(flush)};
 const onField=(event:Event)=>{if(event.target instanceof Element&&event.target.closest(creatorMoneyFieldScope+",.priceInputContainer"))schedule()};
 const removeListeners=()=>{document.removeEventListener("input",onField,true);document.removeEventListener("change",onField,true)};
 const observer=new MutationObserver(records=>{
  for(const record of records){
   const element=record.target instanceof Element?record.target:record.target.parentElement;
   if(element&&(isPagePluginNode(element)||element.closest(added)))continue;
   const native=element?.closest<HTMLElement>(moneySlots);
   // Only a known public leaf whose own text changed qualifies for the fast
   // path. Structural, editable, receipt, owner and identity changes rediscover.
   if(native&&element===native&&!ownsCreatorPublicSlot(native,document.location.pathname)&&
      (!native.closest(creatorMoneySlots)||creator.isPlainRow(native))&&(record.type==='characterData'||
       record.type==='childList'&&[...record.addedNodes,...record.removedNodes].every(n=>n.nodeType===Node.TEXT_NODE))){
    schedulePrice(native);continue;
   }
   if(element?.closest(allSlots+","+creatorMoneySlots)||[...record.addedNodes,...record.removedNodes].some(node=>node instanceof Element&&
    !isPagePluginNode(node)&&!node.matches(added)&&(node.matches(allSlots+","+creatorMoneySlots)||!!node.querySelector(allSlots+","+creatorMoneySlots)))){
    schedule();break;
   }
  }
 });
 return {configure(next:MoneyView){
  settings=next;
  if(!settings.main&&!settings.secondary){observer.disconnect();removeListeners();observing=false;cancelAnimationFrame(frame);frame=0;whole=false;dirty.clear();clear();return}
  if(!style){style=document.createElement('style');style.dataset.nya='';style.textContent=css+creatorMoneyCSS;document.head?.append(style)}
  if(!observing){observing=true;document.addEventListener('input',onField,true);document.addEventListener('change',onField,true);observer.observe(document.documentElement,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['readonly','disabled','value']})}
  schedule();
 },schedule,dispose(){observer.disconnect();removeListeners();cancelAnimationFrame(frame);dirty.clear();clear();style?.remove()}};
}
