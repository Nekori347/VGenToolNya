import {foreignTranslation,protectOwnUI} from './locale/isolation';

export const portfolioTitleSelector='.showcaseListing .titleContainer > p.title';
const titleFlag='data-nya-portfolio-title';
const translationFlag='data-nya-portfolio-translation';
const extensionMark='[data-immersive-translate-translation-element-mark],[data-immersive-translate-translation-element]';
const topmost=(nodes:Element[])=>nodes.filter(node=>!nodes.some(other=>other!==node&&other.contains(node)));
function translations(title:HTMLElement){
 const inner=topmost([...title.querySelectorAll(foreignTranslation)]);
 // Some bilingual modes append their translation after the input element.
 const adjacent:HTMLElement[]=[];
 for(let node=title.nextElementSibling;node?.matches(foreignTranslation);node=node.nextElementSibling)adjacent.push(node as HTMLElement);
 return {inner,adjacent};
}
export function mountTitleStyle(doc:Document){
 const sheet=doc.createElement('style');
 sheet.dataset.nya='';sheet.dataset.nyaPortfolioTitleStyle='';
 sheet.textContent=
  '[data-nya-portfolio-title="allow"]{white-space:normal!important;overflow:visible!important;text-overflow:clip!important;overflow-wrap:anywhere}' +
  '[data-nya-portfolio-title="allow"] [data-nya-portfolio-translation],[data-nya-portfolio-title="allow"]~[data-nya-portfolio-translation]{display:block!important;position:static!important;inset:auto!important;margin-block-start:4px!important;white-space:normal!important;overflow-wrap:anywhere;line-height:1.4;font-size:.93em;font-weight:500;color:var(--theme-BLACK-LIGHTEST-2,currentColor);max-inline-size:100%}' +
  '[data-nya-portfolio-title="allow"] [data-nya-portfolio-translation] *,[data-nya-portfolio-title="allow"]~[data-nya-portfolio-translation] *{white-space:normal!important;overflow-wrap:anywhere}';
 doc.head.append(sheet);return ()=>sheet.remove();
}
export function observePortfolioTitle(tile:HTMLElement,updated:(extra:number)=>void){
 const title=tile.querySelector<HTMLElement>(portfolioTitleSelector);
 if(!title){updated(0);return ()=>{}}
 const owner=title.parentElement;
 const marked=new Set<Element>();
 let frame=0,extra=-1;
 function measure(){
  if(!title.isConnected)return;
  const {inner,adjacent}=translations(title);
  const group=new Set([...inner,...adjacent]);
  for(const node of marked)if(!group.has(node)){node.removeAttribute(translationFlag);marked.delete(node)}
  for(const node of group)if(!marked.has(node)){node.setAttribute(translationFlag,'');marked.add(node)}
  const style=getComputedStyle(title);
  const single=parseFloat(style.lineHeight)||parseFloat(style.fontSize)*1.3||20;
  const height=title.offsetHeight?Math.max(0,title.offsetHeight-single):0;
  const siblings=adjacent.reduce((sum,node)=>{
   const css=getComputedStyle(node);return sum+node.offsetHeight+(parseFloat(css.marginBlockStart)||0)+(parseFloat(css.marginBlockEnd)||0);
  },0);
  const next=Math.max(0,Math.round(height+siblings));
  if(next!==extra){extra=next;updated(next)}
 }
 function schedule(){if(!frame)frame=requestAnimationFrame(()=>{frame=0;measure()})}
 title.setAttribute(titleFlag,'allow');
 const observer=new MutationObserver(records=>{
  if(records.some(record=>record.type!=='attributes'||(record.target!==title&&record.target!==owner&&
   (record.attributeName!=='class'||(record.target as Element).matches(foreignTranslation+','+extensionMark)))))schedule();
 });
 observer.observe(owner,{subtree:true,childList:true,characterData:true,attributes:true,
  attributeFilter:['class','data-immersive-translate-translation-element-mark','data-immersive-translate-translation-element']});
 const resize=new ResizeObserver(schedule);
 resize.observe(title);resize.observe(owner);
 measure();
 return ()=>{
  resize.disconnect();observer.disconnect();cancelAnimationFrame(frame);
  title.removeAttribute(titleFlag);
  for(const node of marked)node.removeAttribute(translationFlag);
 };
}


/** Translation policy is a DOM concern, even when the site's virtualizer or reorder API is unknown. */
export function observeCreatorTitleBlock(root:HTMLElement){
 const lease=new Map<HTMLElement,{attr:string|null;hadClass:boolean}>();
 const release=(title:HTMLElement)=>{
  const prior=lease.get(title);if(!prior)return;
  if(title.getAttribute('translate')==='no'){
   if(prior.attr===null)title.removeAttribute('translate');else title.setAttribute('translate',prior.attr);
  }
  if(!prior.hadClass)title.classList.remove('notranslate');
  lease.delete(title);
 };
 const apply=(title:HTMLElement)=>{
  if(!root.contains(title))return;
  if(!lease.has(title))lease.set(title,{attr:title.getAttribute('translate'),hadClass:title.classList.contains('notranslate')});
  protectOwnUI(title);
  const {inner,adjacent}=translations(title);
  for(const output of [...inner,...adjacent])output.remove();
 };
 const scan=(node:Element,descendants:boolean)=>{
  const title=node.closest<HTMLElement>(portfolioTitleSelector);if(title)apply(title);
  else if(node.matches(foreignTranslation)&&node.parentElement?.matches('.showcaseListing .titleContainer')){
   const source=node.parentElement.querySelector<HTMLElement>(':scope > p.title');if(source)apply(source);
  }
  if(descendants&&!title)node.querySelectorAll<HTMLElement>(portfolioTitleSelector).forEach(apply);
 };
 const observer=new MutationObserver(records=>{
  let detach=false;
  for(const change of records){
   if(change.type==='attributes'){scan(change.target as Element,false);continue}
   if(change.removedNodes.length)detach=true;
   for(const node of change.addedNodes)if(node instanceof Element)scan(node,true);
  }
  if(detach)for(const title of lease.keys())if(!root.contains(title))release(title);
 });
 observer.observe(root,{subtree:true,childList:true,attributes:true,attributeFilter:['class','data-immersive-translate-translation-element-mark','data-immersive-translate-translation-element']});
 root.querySelectorAll<HTMLElement>(portfolioTitleSelector).forEach(apply);
 return ()=>{observer.disconnect();for(const title of lease.keys())release(title)};
}
