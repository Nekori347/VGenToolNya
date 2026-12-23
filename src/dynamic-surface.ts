/**
 * Route-scoped native UI discovery. Only the caller's business host is
 * watched as a subtree; its ancestor links are watched shallowly so that
 * replacing the host never strands a listener on detached markup.
 */
type Mounted={dispose():void;attached?():boolean};
type SurfaceOptions<T>={
 doc:Document;
 route():string|null;
 host():Element|null;
 locate(host:Element):T|null;
 anchors(target:T):readonly Element[];
 candidates:string;
 attributes:readonly string[];
 bootstrap?():Element|null;
 mount(target:T,host:Element,signal:AbortSignal):Mounted;
};
const isElement=(node:Node):node is Element=>node.nodeType===1;
const sameAnchors=(a:readonly Element[],b:readonly Element[])=>a.length===b.length&&a.every((v,i)=>v===b[i]);

export function watchDynamicSurface<T>(options:SurfaceOptions<T>){
 const {doc}=options,win=doc.defaultView;
 let routeKey:string|null=null,host:Element|null=null,boot:Element|null=null;
 let active:{anchors:readonly Element[];abort:AbortController;mount:Mounted}|undefined;
 let stopped=false,paused=false;
 function stopMount(){
  const current=active;active=undefined;
  if(current){current.abort.abort();current.mount.dispose();}
 }
 const relevant=(record:MutationRecord)=>{
  if(record.type==='attributes'){
   return isElement(record.target)&&(record.target===host||active?.anchors.includes(record.target)||record.target.matches(options.candidates));
  }
  return [...record.addedNodes,...record.removedNodes].some(n=>isElement(n)&&(n.matches(options.candidates)||!!n.querySelector(options.candidates)));
 };
 const update=(records:MutationRecord[])=>{
  if((host&&!host.isConnected)||(boot&&!boot.isConnected)||active?.anchors.some(node=>!node.isConnected)||options.route()!==routeKey||records.some(relevant))refresh();
 };
 const discovery=new MutationObserver(update);
 const structure=new MutationObserver(update);
 function refresh(){
  if(stopped)return;
  const key=paused?null:options.route();
  const nextHost=key?options.host():null;
  const nextBoot=key&&!nextHost?(options.bootstrap?.()??doc.body):null;
  const moved=key!==routeKey||nextHost!==host||nextBoot!==boot;
  if(moved){
   // Abort before rebinding so stale async work has no accepted lease.
   stopMount();routeKey=key;host=nextHost;boot=nextBoot;
   discovery.disconnect();structure.disconnect();
   if(!key)return;
   if(host)discovery.observe(host,{subtree:true,childList:true,...(options.attributes.length?{attributes:true,attributeFilter:[...options.attributes]}:{})});
   // While waiting, discovery must reach an existing shell's grandchildren, including
   // nodes whose native identity is attached after insertion. Switch to the business
   // host's local observer as soon as one is available; never scan text or own writes.
   if(boot)discovery.observe(boot,{childList:true,subtree:true,...(options.attributes.length?{attributes:true,attributeFilter:[...options.attributes]}:{})});
   for(let e=(host??boot)?.parentElement??null;e;e=e.parentElement)structure.observe(e,{childList:true});
  }
  const target=host&&options.locate(host);
  const anchors=target?options.anchors(target):null;
  if(!target||!anchors?.length||anchors.some(node=>!node.isConnected)){
   stopMount();return;
  }
  if(active&&sameAnchors(anchors,active.anchors)&&active.mount.attached?.()!==false)return;
  stopMount();
  const abort=new AbortController();
  try{active={anchors,abort,mount:options.mount(target,host!,abort.signal)};}
  catch(error){abort.abort();throw error;}
 }
 const hide=()=>{paused=true;refresh();};
 const show=()=>{paused=false;refresh();};
 const routeChanged=()=>refresh();
 const events=['popstate','hashchange','nya-route'] as const;
 for(const event of events)win?.addEventListener(event,routeChanged);
 const navigation=(win as (Window&{navigation?:EventTarget})|null)?.navigation;
 navigation?.addEventListener('currententrychange',routeChanged);
 win?.addEventListener('pagehide',hide);
 win?.addEventListener('pageshow',show);
 return {refresh,dispose(){
  if(stopped)return;
  stopped=true;stopMount();discovery.disconnect();structure.disconnect();
  for(const event of events)win?.removeEventListener(event,routeChanged);
  navigation?.removeEventListener('currententrychange',routeChanged);
  win?.removeEventListener('pagehide',hide);
  win?.removeEventListener('pageshow',show);
 }};
}

