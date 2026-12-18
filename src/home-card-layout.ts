import {foreignTranslation} from './locale/isolation';
import {changesHostSlot} from './host-slot';

const source='data-nya-home-translated-source',output='data-nya-home-translation',vertical='data-nya-home-translation-after';
const feed='data-nya-home-feed-extra',author='data-nya-home-feed-author-extra';
const selector='[class*="Showcase__Container"].showcaseListing > .titleContainer';
const bodySlots=':scope > .title,.artistDisplayName,.artistUsername';
const actualService='.servicesPreview [class*="ServiceGrid__SingleRowPreview"] [class*="ServiceGridCard__GridCard"]';
const store='[class*="ProductGrid__SingleRowPreview"] [class*="ProductListing__Container"]';
const cards=actualService+','+store;
const flowCSS=`
[data-nya-home-translated-source]{white-space:normal!important;overflow:visible!important;text-overflow:clip!important;overflow-wrap:anywhere;overflow-block:visible;-webkit-line-clamp:unset!important}
[data-nya-home-translation]{display:block!important;position:static!important;inset:auto!important;overflow-wrap:anywhere;white-space:normal!important;line-height:1.3;max-inline-size:100%;min-inline-size:0;margin-block:3px 0!important}
[data-nya-home-translation] *{white-space:normal!important;overflow-wrap:anywhere}
.serviceNameContainer[data-nya-home-translation-after],.artistInfo[data-nya-home-translation-after],[class*="ServiceGridCard__ProfileDisplayNameContainer"][data-nya-home-translation-after]{flex-wrap:wrap;align-items:flex-start}
.serviceNameContainer[data-nya-home-translation-after]>[data-nya-home-translation],.artistInfo[data-nya-home-translation-after]>[data-nya-home-translation],[class*="ServiceGridCard__ProfileDisplayNameContainer"][data-nya-home-translation-after]>[data-nya-home-translation]{flex:0 0 100%}
.showcaseListing > .titleContainer[data-nya-home-feed-extra]{height:auto!important}
.showcaseListing > .titleContainer[data-nya-home-feed-extra] > [data-nya-home-translation]{margin-block-end:3px!important}
.showcaseListing > .titleContainer[data-nya-home-feed-author-extra] :is([class*="Showcase__ArtistLinkBoundary"],.userContainer){height:auto!important;min-height:var(--artist-row-height)}
.showcaseListing > .titleContainer[data-nya-home-feed-author-extra] .userInfo{position:relative!important}
.showcaseListing > .titleContainer[data-nya-home-feed-author-extra] .userText{align-items:flex-start;flex-direction:column;overflow:visible}
.showcaseListing > .titleContainer[data-nya-home-feed-author-extra] .artistDisplayNameContainer{flex-wrap:wrap;overflow:visible}
.showcaseListing > .titleContainer[data-nya-home-feed-author-extra] .artistDisplayNameContainer > [data-nya-home-translation]{flex:0 0 100%}
`;
const changes:MutationObserverInit={subtree:true,childList:true,characterData:true,attributes:true,
 attributeFilter:['class','hidden','aria-hidden','data-immersive-translate-translation-element','data-immersive-translate-translation-element-mark']};

function realTranslations(field:HTMLElement){
 const out:Element[]=[];
 const take=(el:Element)=>el.matches(foreignTranslation)&&!el.matches('[class*="immersive-translate-loading-spinner"]')&&
  !el.closest('[hidden],[aria-hidden=true]')&&/\S/.test(el.textContent||'')&&getComputedStyle(el).display!=='none';
 for(const node of field.querySelectorAll(foreignTranslation))if(take(node)&&!out.some(el=>el.contains(node)))out.push(node);
 let adjacent:Element|null=field.nextElementSibling;
 for(;adjacent?.matches(foreignTranslation);adjacent=adjacent.nextElementSibling)if(take(adjacent))out.push(adjacent);
 return out;
}
function observeSlots(root:HTMLElement,fields:string,changed:(translated:HTMLElement[],owner:HTMLElement|null,previous:HTMLElement|null)=>void,slot?:string){
 let frame=0,disposed=false;
 let owner:HTMLElement|null=null;
 let active=new Set<HTMLElement>(),outputNodes=new Set<Element>(),after=new Set<HTMLElement>();
 const measure=()=>{
  if(disposed||!root.isConnected)return;
  const previous=owner;
  owner=slot?root.querySelector<HTMLElement>(slot):root;
  if(previous!==owner){
   if(previous&&previous!==root)resize.unobserve(previous);
   if(owner&&owner!==root)resize.observe(owner);
  }
  const next=new Set<HTMLElement>(),nodes=new Set<Element>(),siblings=new Set<HTMLElement>();
  // VGen renders empty native <object> link boundaries. Avoid reading layout (and
  // waking their CSP check) until a real translator output needs this path.
  if(owner?.querySelector(foreignTranslation))for(const field of owner.querySelectorAll<HTMLElement>(fields)){
   const matches=realTranslations(field);
   if(!matches.length||!field.getClientRects().length)continue;
   next.add(field);field.toggleAttribute(source,true);
   for(const translation of matches){
    if(translation.parentElement===field.parentElement){siblings.add(field.parentElement);field.parentElement.toggleAttribute(vertical,true)}
    nodes.add(translation);translation.toggleAttribute(output,true);
   }
  }
  for(const field of active)if(!next.has(field))field.removeAttribute(source);
  for(const node of outputNodes)if(!nodes.has(node))node.removeAttribute(output);
  for(const node of after)if(!siblings.has(node))node.removeAttribute(vertical);
  active=next;outputNodes=nodes;after=siblings;changed([...active],owner,previous);
 };
 const schedule=()=>{if(!frame&&!disposed)frame=requestAnimationFrame(()=>{frame=0;measure()})};
 // Watch the stable virtualized tile, not the transient footer. With a footer
 // mounted, ignore sibling artwork churn unless it can replace the slot.
 const mutate=new MutationObserver(records=>{if(!slot||changesHostSlot(root,owner,slot,records))schedule()});
 mutate.observe(root,changes);
 const resize=new ResizeObserver(schedule);resize.observe(root);
 measure();
 return ()=>{disposed=true;mutate.disconnect();resize.disconnect();cancelAnimationFrame(frame);
  for(const field of active)field.removeAttribute(source);for(const node of outputNodes)node.removeAttribute(output);for(const node of after)node.removeAttribute(vertical)};
}

function scopedStyle(doc:Document,css:string){
 const node=doc.createElement('style');node.dataset.nya='';node.textContent=css;doc.head.append(node);
 return ()=>node.remove();
}
// The two native catalogue ribbons are z=2200/2000, above the messages
// drawer's page layer. Keep their relative order and their hover cards inside
// the existing preview wrapper, only while the replacement drawer is open.
export const homeDrawerLayerCSS=`
 body:has(> [data-nya-messages-drawer]:not([hidden]))
 [class*="pages__Container-vg__sc-a41c5ca2-2"] [class*="HeroContent__HeroContainer"] [class*="MobileTabs__Wrapper"]{isolation:isolate}
`;
export const mountHomeFeedCardFlow=(doc:Document)=>scopedStyle(doc,flowCSS);
export function observeHomeFeedCard(tile:HTMLElement,nativeHeight:number,update:(total:number)=>void){
 let prior=-1;
 let active:HTMLElement|null=null;
 function clear(footer:HTMLElement|null){footer?.removeAttribute(feed);footer?.removeAttribute(author)}
 const dispose=observeSlots(tile,bodySlots,(fields,footer,previous)=>{
  if(previous!==footer)clear(previous);
  active=footer;
  footer?.toggleAttribute(feed,!!fields.length);
  footer?.toggleAttribute(author,fields.some(f=>f.matches('.artistDisplayName,.artistUsername')));
  const extra=footer&&fields.length?Math.max(0,Math.ceil(footer.getBoundingClientRect().height-nativeHeight)):0;
  if(prior!==extra){prior=extra;update(extra)}
 },selector);
 return ()=>{dispose();clear(active)};
}

/** Audited curated homepage preview cards flow naturally; they are not virtual Masonry slots. */
export function mountHomepagePreviewCardFlow(doc:Document){
 const disposeCSS=scopedStyle(doc,flowCSS+homeDrawerLayerCSS), activeCards=new Map<HTMLElement,()=>void>(),pending=new Set<HTMLElement>();
 let frame=0;
 function change(){
  frame=0;
  for(const [element,dispose] of activeCards)if(!element.isConnected){dispose();activeCards.delete(element)}
  for(const card of pending)if(card.isConnected&&!activeCards.has(card)){
   const curated=card.matches(actualService);
   activeCards.set(card,observeSlots(card,curated?'.serviceNameContainer > p,.serviceDisplayName':'.infoContainer .productName,.artistInfo > .displayName',()=>{}));
  }
  pending.clear();
 }
 const mutation=new MutationObserver(records=>{for(const record of records){
  for(const node of record.addedNodes)if(node instanceof HTMLElement&&!node.closest('.showcaseInfiniteScrollContainer')){
   if(node.matches(cards))pending.add(node);
   else node.querySelectorAll<HTMLElement>(cards).forEach(el=>pending.add(el));
  }
 }
 if(!frame&&(pending.size||[...activeCards.keys()].some(node=>!node.isConnected)))frame=requestAnimationFrame(change)});
 mutation.observe(doc.body,{subtree:true,childList:true});
 doc.querySelectorAll<HTMLElement>(cards).forEach(card=>pending.add(card));change();
 return ()=>{mutation.disconnect();cancelAnimationFrame(frame);pending.clear();for(const dispose of activeCards.values())dispose();activeCards.clear();disposeCSS()};
}
