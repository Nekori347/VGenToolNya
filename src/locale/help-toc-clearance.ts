// Native Help has a right-hand sticky list, plus independent fixed support widgets.
// Bound the list's own scrolling area only when their visible rectangles collide.
export function mountHelpTocClearance(doc:Document){
 const win=doc.defaultView;
 if(!win||doc.location.origin!=='https://help.vgen.co')return ()=>{};
 const navSelector='aside.article-sidebar.toc-container > .collapsible-sidebar > nav.toc-list';
 const widgetSelector='iframe#launcher,iframe[title="来自公司的消息"],iframe[title="Message from company"],iframe[title="关闭消息"],iframe[title="Close message"]';
 const marker='data-nya-help-toc-clearance', limit='--nya-help-toc-height';
 const style=doc.createElement('style');
 style.textContent='['+marker+']{max-height:var('+limit+')!important;overflow-y:auto!important;scrollbar-width:thin}';
 doc.head.append(style);
 let nav:HTMLElement|null=null, sidebar:HTMLElement|null=null, frame=0;
 const frameParents=new Set<Element>();
 const widgets=new Set<HTMLElement>();
 const visual=win.visualViewport;
 const clear=(node:HTMLElement|null)=>{if(node?.hasAttribute(marker)){node.removeAttribute(marker);node.style.removeProperty(limit);}};
 const schedule=()=>{if(!frame)frame=win.requestAnimationFrame(sync);};
 const resize=new ResizeObserver(schedule);
 let list:HTMLElement|null=null;
 function sync(){
  frame=0;
  const next=doc.querySelector<HTMLElement>(navSelector);
  const newList=next?.querySelector<HTMLElement>(':scope > ul#toc')??null;
  if(next!==nav||newList!==list){
   clear(nav);
   if(list)resize.unobserve(list);
   nav=next;list=newList;sidebar=nav?.closest<HTMLElement>('aside.toc-container')??null;
   if(list)resize.observe(list);
  }
  if(!nav||!list||!sidebar||win!.getComputedStyle(sidebar).position!=='sticky'){clear(nav);return;}
  const rect=nav.getBoundingClientRect();
  const viewHeight=visual?.height??win!.innerHeight;
  const nativeHeight=nav.scrollHeight;
  let boundary=Infinity;
  for(const widget of widgets){
   if(!widget.isConnected||!widget.getClientRects().length)continue;
   const css=win!.getComputedStyle(widget);
   if(css.visibility==='hidden'||css.display==='none')continue;
   const target=widget.getBoundingClientRect();
   if(target.width<1||target.height<1||target.top>=viewHeight||target.bottom<=0)continue;
   if(target.left>=rect.right||target.right<=rect.left||target.bottom<=rect.top)continue;
   boundary=Math.min(boundary,target.top-8);
  }
  const available=Math.floor(boundary-rect.top);
  if(!Number.isFinite(available)||available<48||nativeHeight<=available+1){clear(nav);return;}
  const value=available+'px';
  if(nav.style.getPropertyValue(limit)!==value)nav.style.setProperty(limit,value);
  if(!nav.hasAttribute(marker))nav.setAttribute(marker,'');
 }
 function refreshWidgets(){
  for(const w of widgets)resize.unobserve(w);
  widgets.clear();frameParents.clear();
  for(const w of doc.querySelectorAll<HTMLElement>(widgetSelector)){
   widgets.add(w);resize.observe(w);
   for(let e:Element|null=w,n=0;e&&n<5&&e!==doc.body;e=e.parentElement,n++)frameParents.add(e);
  }
 }
 function moved(m:MutationRecord){
  if(m.type==='attributes')return frameParents.has(m.target as Element)||m.attributeName==='title'&&(m.target as Element).matches(widgetSelector);
  return [...m.addedNodes,...m.removedNodes].some(node=>node instanceof Element&&(
   node.matches('iframe,'+navSelector)||node.querySelector('iframe,'+navSelector)
  ));
 }
 refreshWidgets();
 const observer=new MutationObserver(ms=>{if(ms.some(moved)){refreshWidgets();schedule();}});
 observer.observe(doc.body,{subtree:true,childList:true,attributes:true,attributeFilter:['style','class','hidden','title']});
 win.addEventListener('scroll',schedule,{passive:true});
 win.addEventListener('resize',schedule);
 visual?.addEventListener('resize',schedule);
 schedule();
 return ()=>{
  if(frame)win.cancelAnimationFrame(frame);
  win.removeEventListener('scroll',schedule);
  win.removeEventListener('resize',schedule);
  visual?.removeEventListener('resize',schedule);
  observer.disconnect();resize.disconnect();
  clear(nav);style.remove();
 };
}
