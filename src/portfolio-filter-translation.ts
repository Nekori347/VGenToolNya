import {foreignTranslation} from './locale/isolation';

const filter='.swipeableFilters';
const tag='.filterMenuContainer .filterPillWrapper:not(.prefixPill) .filterMenuLink,.filterMenuContainer .filterPillWrapper.filterMenuLink:not(.prefixPill),.activeFilterItemContainer > .filterMenuLink.active';
const active='data-nya-tag-bilingual', track='data-nya-tag-track', translation='data-nya-tag-translation';
const size='--nya-tag-track-height';
const publicFilter='[class*="ServicesScreen__Container"] .scrollableContainer [class*="FilterScrollTabs__Container"] .filterMenuContainer .filterMenu';
// Match native in-page category links within their own track, not the placement of
// wrappers around the menu, list or label. Other navigation and the rating stay native.
const publicTag='ul.filterMenuLinks li.filterMenuLink a[href^="#"]:not([href="#"])';
const publicInline='data-nya-public-inline';
// The marked translation already occupies its own row. The vendor's separator
// and paragraph spacing belong to the unadapted layout, not to a category label.
const bilingualRules=(chip:string,translated:string)=>`${chip}{
 position:relative;display:flex;flex-direction:column;justify-content:center;align-items:center;gap:.1rem;
 box-sizing:border-box;block-size:auto;min-block-size:2rem;inline-size:max-content;max-inline-size:none;flex-shrink:0;
 padding-block:.27rem;text-align:center;line-height:1rem;white-space:nowrap;overflow-wrap:normal;
}
${chip}:has(.activeFilterIcon){padding-inline:1.8rem}
${chip} .activeFilterIcon{position:absolute;inset-inline-end:.38rem;inset-block-start:50%;transform:translateY(-50%);margin:0}
${translated}{display:flex;justify-content:center;align-items:center;text-align:center;max-inline-size:none;line-height:1rem;white-space:nowrap;overflow-wrap:normal;font-size:.85em}
${translated} > br:first-child{display:none}
${translated} > .immersive-translate-target-translation-block-wrapper{margin-block:0!important}
`;
const portfolioCSS=`
.swipeableFilters[data-nya-tag-track]{align-items:center}
[class*="ShowcasesScreenHeader__AdminFiltersRow"][data-nya-tag-track]{align-items:center}
.swipeableFilters[data-nya-tag-track] :is(.filtersContainer,.filtersAndControls,.filterMenuContainer,.activeFilterItemContainer){min-block-size:var(--nya-tag-track-height,2rem)}
.swipeableFilters[data-nya-tag-track] :is(.filterMenuContainer,.activeFilterItemContainer){block-size:var(--nya-tag-track-height,2rem)}
.swipeableFilters[data-nya-tag-track] .filterMenuContainer :is(.filterPillWrapper,.pillRow){align-items:center}
.swipeableFilters[data-nya-tag-track] .filterMenuContainer > *{align-items:center}
.swipeableFilters[data-nya-tag-track] .activeFilterItemContainer{display:flex;align-items:center}
.swipeableFilters[data-nya-tag-track] [class*="SwipeableBar__ArrowButtonContainer"] .arrowButton{block-size:2rem}
${bilingualRules('.swipeableFilters [data-nya-tag-bilingual].filterMenuLink','.swipeableFilters [data-nya-tag-translation]')}
@media(max-width:767px){
 .swipeableFilters[data-nya-tag-track] .filterMenuContainer:has(.pillRow:nth-child(2)){block-size:calc(var(--nya-tag-track-height,2rem)*2 + .5rem)}
 .swipeableFilters[data-nya-tag-track] .filterMenuContainer .pillRow{block-size:var(--nya-tag-track-height,2rem)}
}`;

const publicOwner=publicFilter+'[data-nya-tag-track]';
const publicCSS=`
${publicOwner}{min-inline-size:0}
${publicOwner} .filterMenuLinks{align-items:center;min-inline-size:0}
${publicOwner} .filterMenuLinks .filterMenuLink:has(a[data-nya-tag-bilingual]){block-size:auto;flex:none}
${publicOwner}[data-nya-public-inline] > .filtersPrefix{align-self:flex-start;flex:none;margin-block-start:calc((var(--nya-tag-track-height,2rem) - 2rem)/2)}
${bilingualRules(publicOwner+' a[data-nya-tag-bilingual]',publicOwner+' a[data-nya-tag-bilingual] [data-nya-tag-translation]')}
`;

function visible(node:Element){
 if(node.closest('[hidden],[aria-hidden=true],script,style'))return false;
 const s=getComputedStyle(node);
 return s.display!=='none'&&s.visibility!=='hidden';
}
function originalPresent(chip:HTMLElement){
 const walker=document.createTreeWalker(chip,NodeFilter.SHOW_TEXT);
 for(let node=walker.nextNode();node;node=walker.nextNode()){
  const parent=node.parentElement;
  if(/\S/.test(node.textContent||'')&&parent&&!parent.closest(foreignTranslation+',svg')&&visible(parent))return true;
 }
 return false;
}
function output(chip:HTMLElement){
 const candidates=[...chip.querySelectorAll<HTMLElement>(foreignTranslation)].filter(node=>
  !node.matches('[class*="immersive-translate-loading-spinner"]')&&/\S/.test(node.textContent||'')&&visible(node));
 return candidates.filter(node=>!candidates.some(other=>other!==node&&other.contains(node)));
}

type Surface={section:string;chip:string;style:string;row?:string;publicProfile?:boolean};
export function observePortfolioFilterTranslation(scope:HTMLElement){
 return observeFilterTranslations(scope,{section:filter,chip:tag,style:portfolioCSS,row:'[class*="ShowcasesScreenHeader__AdminFiltersRow"]'});
}
export function observePublicCommissionFilterTranslation(scope:HTMLElement){
 return observeFilterTranslations(scope,{section:publicFilter,chip:publicTag,style:publicCSS,publicProfile:true});
}
/** Dashboard and public commission navigation are the same native FilterScrollTabs component. */
export function observeCreatorCommissionFilterTranslation(scope:HTMLElement){
 return observePublicCommissionFilterTranslation(scope);
}
function observeFilterTranslations(scope:HTMLElement,surface:Surface):()=>void{
 const {section:selector,chip:chipSelector,style:rules,row,publicProfile}=surface;
 const style=document.createElement('style');style.dataset.nya='';style.textContent=rules;
 document.head.append(style);
 let frame=0,disposed=false;
 const dirty=new Set<HTMLElement>(), known=new Map<HTMLElement,Map<HTMLElement,Set<HTMLElement>>>();
 const observeSize=new ResizeObserver(entries=>{
  for(const entry of entries){const section=entry.target.closest<HTMLElement>(selector);if(section)measure(section)}
 });
 function measure(section:HTMLElement){
  const chips=known.get(section);
  const h=chips?.size?Math.ceil(Math.max(32,...[...chips.keys()].map(chip=>chip.getBoundingClientRect().height))):0;
  if(publicProfile)section.toggleAttribute(publicInline,!!h&&getComputedStyle(section).flexDirection==='row');
  if(h&&section.style.getPropertyValue(size)!==h+'px')section.style.setProperty(size,h+'px');
  if(!h&&section.style.getPropertyValue(size))section.style.removeProperty(size);
 }
 function reset(section:HTMLElement){
  const chips=known.get(section);
  for(const [chip,translations] of chips??[]){
   observeSize.unobserve(chip);chip.removeAttribute(active);
   translations.forEach(node=>node.removeAttribute(translation));
  }
  known.delete(section);
  section.removeAttribute(track);
  section.style.removeProperty(size);
  if(row)section.closest(row)?.removeAttribute(track);
  if(publicProfile){observeSize.unobserve(section);section.removeAttribute(publicInline)}
 }
 function update(section:HTMLElement){
  if(!scope.contains(section)){reset(section);return}
  const old=known.get(section)??new Map(), next=new Map<HTMLElement,Set<HTMLElement>>();
  for(const chip of section.querySelectorAll<HTMLElement>(chipSelector)){
   if(publicProfile&&chip.closest('.filterMenu')!==section)continue;
   const nodes=output(chip);
   if(!nodes.length||!originalPresent(chip))continue;
   const translated=new Set(nodes);next.set(chip,translated);
   chip.toggleAttribute(active,true);
   if(!old.has(chip))observeSize.observe(chip);
   nodes.forEach(node=>node.toggleAttribute(translation,true));
  }
  for(const [chip,nodes] of old){
   const retained=next.get(chip);
   for(const node of nodes)if(!retained?.has(node))node.removeAttribute(translation);
   if(!retained){observeSize.unobserve(chip);chip.removeAttribute(active)}
  }
  if(next.size){
   if(publicProfile&&!old.size)observeSize.observe(section);
   known.set(section,next);
  }else{
   if(publicProfile&&old.size)observeSize.unobserve(section);
   known.delete(section);
  }
  section.toggleAttribute(track,!!next.size);
  if(row)section.closest(row)?.toggleAttribute(track,!!next.size);
  measure(section);
 }
 function queue(){
  if(disposed||frame||!dirty.size)return;
  frame=requestAnimationFrame(()=>{frame=0;for(const item of dirty)update(item);dirty.clear()});
 }
 function check(node:Node,descendants:boolean){
  const e=node instanceof Element?node:node.parentElement;
  const section=e?.closest<HTMLElement>(selector);
  if(section&&scope.contains(section))dirty.add(section);
  // Only visit replacement filter sections; never enumerate portfolio cards.
  if(!section&&descendants&&!e?.closest(".masonryContainer"))e?.querySelectorAll<HTMLElement>(selector).forEach(item=>dirty.add(item));
 }
 const changes=new MutationObserver(records=>{
  for(const r of records){
   if(r.type==='attributes'&&r.attributeName==='style'&&(r.target as Element).matches(selector))continue;
   check(r.target,false);
   if(r.type==='childList')for(const node of r.addedNodes)if(node instanceof Element)check(node,true);
  }
  for(const section of known.keys())if(!scope.contains(section))dirty.add(section);
  queue();
 });
 changes.observe(scope,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['class','style','hidden','aria-hidden','data-immersive-translate-translation-element','data-immersive-translate-translation-element-mark']});
 scope.querySelectorAll<HTMLElement>(selector).forEach(section=>dirty.add(section));queue();
 return ()=>{disposed=true;changes.disconnect();observeSize.disconnect();cancelAnimationFrame(frame);for(const section of known.keys())reset(section);dirty.clear();style.remove()};
}
