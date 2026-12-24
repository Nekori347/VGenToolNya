type Mode={displayMode:string;locale:string};

const articleContent='.article-title,.article-body,.article-sidebar,.article-toc,.table-of-contents,.toc-container';
const articlePaintAnchor='.article-title,.article-body';
const isLocalized=(value:Mode)=>value.displayMode==='localized'&&/^zh(?:-(?:CN|Hans)(?:-|$)|$)/i.test(value.locale);
export function holdHelpArticle(doc:Document,maxHoldMs=250){
 const win=doc.defaultView;
 if(!win||!doc.head)return ()=>{};
 const style=doc.createElement('style');
 style.textContent=articleContent+'{visibility:hidden!important}';
 doc.head.append(style);
 const deadline=win.setTimeout(()=>style.remove(),maxHoldMs);
 return ()=>{win.clearTimeout(deadline);style.remove();};
}
export function prepareHelpArticle(doc:Document,maxHoldMs=250){
 const win=doc.defaultView;
 const article=/^\/hc\/en-us\/articles\/\d+(?:-[^/]+)?\/?$/.test(doc.location.pathname);
 let early=article&&!!win,style:HTMLStyleElement|undefined,frame:number|undefined,deadline:number|undefined;
 let stopReady=()=>{};
 const clearGate=()=>{
  early=false;
  if(frame!==undefined)win?.cancelAnimationFrame(frame);
  if(deadline!==undefined)win?.clearTimeout(deadline);
  style?.remove();style=undefined;
 };
 // Observe parsing until the article can paint, then use a single rAF to close
 // the gate window. No per-frame page scan while the response is in flight.
 const armFirstFrame=()=>{
  if(!win||!early||frame!==undefined||!doc.querySelector(articlePaintAnchor))return;
  frame=win.requestAnimationFrame(()=>{
   if(!early)return;
   if(style)deadline=win.setTimeout(clearGate,maxHoldMs);
   else early=false;
  });
 };
 const ready=new Promise<void>(resolve=>{
  armFirstFrame();
  if(!win||!article||doc.readyState!=='loading'){
   if(doc.readyState!=='loading'||!win){
    if(win&&early&&frame===undefined){
     const appear=new win.MutationObserver(()=>{armFirstFrame();if(frame!==undefined)appear.disconnect();});
     appear.observe(doc.documentElement??doc,{childList:true,subtree:true});
     stopReady=()=>appear.disconnect();
    }
    resolve();return;
   }
   const finish=()=>{doc.removeEventListener('DOMContentLoaded',finish);resolve();};
   doc.addEventListener('DOMContentLoaded',finish,{once:true});stopReady=finish;return;
  }
  const finish=()=>{armFirstFrame();observer.disconnect();doc.removeEventListener('DOMContentLoaded',finish);resolve();};
  // Article markup can arrive before the voting/footer widget. Once it is
  // parsed, translate the visible article immediately; the observer handles
  // the remaining document as it arrives.
  const parsed=()=>{
   const body=article&&doc.querySelector('.article-body');
   const lead=body&&body.firstElementChild;
   const title=doc.querySelector('.article-title');
   // A following element proves the leading block is complete. The rest of
   // the article may still be streaming, but its first frame is already due.
   return !!(title?.textContent?.trim()&&body&&(lead?.nextElementSibling||body.nextElementSibling||body.parentElement?.nextElementSibling));
  };
  if(parsed()){resolve();return;}
  const observer=new win.MutationObserver(()=>{armFirstFrame();if(parsed())finish();});
  observer.observe(doc.documentElement??doc,{childList:true,subtree:true});
  doc.addEventListener('DOMContentLoaded',finish,{once:true});
  stopReady=finish;
 });
 return {
  ready,
  confirm(value:Mode){
   if(!win||!early||!isLocalized(value)||style||!doc.documentElement)return;
   style=doc.createElement('style');
   style.textContent=articleContent+'{visibility:hidden!important}';
   (doc.head??doc.documentElement).append(style);
  },
  dispose(){clearGate();stopReady();},
 };
}
