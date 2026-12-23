// MAIN-world observer. File objects are ephemeral identity keys only.
// Neither binary data nor native field values cross the extension bridge.
type Labels=Record<'busy'|'done'|'failed'|'partial'|'count',string>;
type Config={enabled:boolean;labels:Labels};
type Task={started:boolean;settled:boolean;failed:boolean;retrying?:boolean;fileID?:string|number};
// Only project an opaque ID from a small, successful attachment acknowledgement.
// Never consume the native stream. The branch is capped even when length is absent.
async function acknowledgement(r:Response){
 if(!r.ok||!r.headers.get('content-type')?.toLowerCase().includes('application/json'))return;
 const reader=r.clone().body?.getReader();if(!reader)return;
 const decoder=new TextDecoder();let text='',size=0;
 try{
  for(;;){
   const {value,done}=await reader.read();if(done)break;
   size+=value.byteLength;
   if(size>65536){void reader.cancel().catch(()=>{});return}
   text+=decoder.decode(value,{stream:true});
  }
  const id=JSON.parse(text+decoder.decode())?.fileID;
  if(typeof id==='string'&&id.length>0&&id.length<=256||typeof id==='number'&&Number.isSafeInteger(id))return id;
 }finally{reader.releaseLock()}
}
type Batch={
 root:HTMLElement;owner:any;kind:'files'|'media';tasks:Task[];generation:number;
 baseline:Set<unknown>;slots:Map<Task,{index:number;id?:unknown;prior?:any}>;
 views:Map<Task,HTMLElement>;finished:Map<Task,number>;seen:Set<Task>;closed:boolean;idleSince?:number;expiry?:number;
};
const css=`
[data-nya-upload-status]{box-sizing:border-box;display:flex;flex-direction:column;gap:7px;pointer-events:none;font:600 .8125rem/1.35 system-ui,sans-serif;min-width:0;color:inherit;padding:9px 1px 4px;overflow-wrap:anywhere}
[data-nya-upload-status] .nya-line{display:flex;justify-content:space-between;gap:4px;flex-wrap:wrap}
[data-nya-upload-status] .nya-count{font-variant-numeric:tabular-nums;white-space:nowrap}
[data-nya-upload-status] i{display:block;height:4px;flex:none;overflow:hidden;background:#9291a538;border-radius:4px}
[data-nya-upload-status] i:before{content:"";display:block;width:38%;height:100%;background:var(--theme-ACCENT-4-NEON,#b8ff26);border-radius:inherit;animation:nya-upload-motion 1.45s ease-in-out infinite;box-shadow:inset 0 0 0 1px #47771530}
@keyframes nya-upload-motion{from{transform:translateX(-100%)}to{transform:translateX(265%)}}
@media(prefers-reduced-motion:reduce){[data-nya-upload-status] i:before{animation:none;width:100%;opacity:.7}}
[data-nya-upload-status="media"]{position:absolute;inset:0;z-index:7;background:#191923ac;backdrop-filter:blur(5px);color:white;align-items:center;justify-content:center;text-align:center;border-radius:inherit;padding:5%;font-size:clamp(11px,2.2vw,14px)}
[data-nya-upload-status="media"] i{width:80%;background:#ffffff42}
.galleryItem:has(>[data-nya-upload-status="media"])>.loadingAnimationContainer{opacity:0}
.galleryItem:has(>[data-nya-upload-status="media"])>.topControls{z-index:8}
[data-nya-upload-status][data-error]{color:#b32945}
[data-nya-upload-status="media"][data-error],.dark [data-nya-upload-status][data-error],[data-theme="dark"] [data-nya-upload-status][data-error]{color:#ff9aa9}
`;

// Resolve the committed branch. React often leaves __reactFiber on the alternate.
function ownerOf(el:Element,test:(p:any)=>boolean){
 const key=Object.keys(el).find(k=>k.startsWith('__reactFiber$'));
 let node=key&&(el as any)[key];
 if(!node)return;
 let top=node;
 while(top.return)top=top.return;
 if(top.stateNode?.current&&top.stateNode.current!==top)node=node.alternate;
 for(let depth=0;node&&depth<80;depth++,node=node.return)
  if(node.memoizedProps&&test(node.memoizedProps))return node;
}
const filesOwner=(p:any)=>typeof p.addFile==='function'&&Array.isArray(p.items);
const galleryOwner=(p:any)=>Array.isArray(p.galleryItems)&&typeof p.handleUpload==='function';
const cardOwner=(p:any)=>Number.isInteger(p.galleryIndex)&&p.media&&typeof p.handleUpload==='function';
const same=(a:any,b:any)=>a&&b&&(a===b||a.alternate===b);
const validFile=(x:any)=>x?.type==='FILE'&&!!x.fileID;
function busyButton(root:Element){
 const button=root.querySelector('.uploadButton');
 return button?.matches(':disabled,[aria-disabled=true]')||button&&ownerOf(button,p=>typeof p.disabled==='boolean')?.memoizedProps.disabled;
}
export function installUploadStatus(){
 let config:Config,epoch=0,style:HTMLStyleElement,timer=0;
 let waiting=new WeakMap<File,{batch:Batch;task:Task}>();
 const running=new Set<Batch>();
 const latest=new WeakMap<Element,Batch>();
 function close(b:Batch){
  b.closed=true;clearTimeout(b.expiry);running.delete(b);
  for(const node of b.views.values())node.remove();
  b.views.clear();
  if(latest.get(b.root)===b)latest.delete(b.root);
  if(!running.size){style?.remove();style=undefined}
 }
 function reset(){
  epoch++;waiting=new WeakMap();clearTimeout(timer);timer=0;
  for(const b of running)close(b);
 }
 function render(b:Batch,t:Task,host:HTMLElement,state:keyof Labels,count=''){
  if(!style){style=document.createElement('style');style.textContent=css;document.head.append(style)}
  let box=b.views.get(t);
  if(!box){
   box=document.createElement('div');box.dataset.nyaUploadStatus=b.kind;box.dataset.nya='';
   box.className='notranslate';box.translate=false;box.setAttribute('role','status');
   const line=document.createElement('div');line.className='nya-line';
   const label=document.createElement('span'),n=document.createElement('span');n.className='nya-count';
   line.append(label,n);box.append(line);b.views.set(t,box);
  }
  if(b.kind==='files'){if(host.nextElementSibling!==box)host.after(box)}
  else if(box.parentElement!==host)host.append(box);
  const line=box.firstElementChild,txt=config.labels[state];
  if(line.firstChild.textContent!==txt)line.firstChild.textContent=txt;
  if(line.lastChild.textContent!==count)line.lastChild.textContent=count;
  box.toggleAttribute('data-error',state==='failed'||state==='partial');
  const track=box.querySelector('i');
  if(state==='busy'&&!track)box.append(document.createElement('i'));
  else if(state!=='busy'&&track)track.remove();
 }
 function finish(b:Batch,t:Task,failed=false){
  if(!b.finished.has(t))b.finished.set(t,performance.now()+(failed?3900:930));
 }
 function tickFiles(b:Batch){
  const input=b.root.querySelector('input[type=file]') as HTMLInputElement;
  const current=input&&ownerOf(input,filesOwner);
  if(!same(current,b.owner)||current.memoizedProps.disabled)return close(b);
  const total=b.tasks.length,first=b.tasks[0];
  const ids=new Set(current.memoizedProps.items.filter(validFile).map(x=>x.fileID).filter(id=>!b.baseline.has(id)));
  const matched=new Set(b.tasks.map(t=>t.fileID).filter(id=>id!=null&&ids.has(id)));
  const count=total>1&&!b.tasks.some(t=>t.settled&&!t.failed&&!t.retrying&&t.fileID==null)?config.labels.count+' '+matched.size+'/'+total:'';
  if(matched.size===total){render(b,first,b.root,'done',count);finish(b,first);return}
  const active=total===1?input.files?.length>0:busyButton(b.root);
  if(active){b.seen.add(first);b.idleSince=undefined}
  if(!active&&(b.seen.has(first)||b.tasks.some(t=>t.started))&&b.tasks.every(t=>!t.started||t.settled)){
   // Fetch may have resolved before the native list commits its new props.
   // Retain the busy view briefly, never promote an unmatched ID to success.
   if(b.tasks.some(t=>t.retrying||t.fileID!=null&&!matched.has(t.fileID))){
    b.idleSince??=performance.now();
    if(performance.now()-b.idleSince<1500)return render(b,first,b.root,'busy',count);
    return close(b);
   }
   if(b.tasks.some(t=>!t.failed&&t.fileID==null))return close(b);
   if(!b.tasks.some(t=>t.failed))return close(b);
   render(b,first,b.root,matched.size?'partial':'failed',count);finish(b,first,true);
  }else if(active||b.tasks.some(t=>t.started))render(b,first,b.root,'busy',count);
 }
 function tickMedia(b:Batch){
  const cards=Array.from(b.root.querySelectorAll<HTMLElement>('.galleryItem')).map(el=>({el,node:ownerOf(el,cardOwner)}))
   .filter(x=>x.node&&same(ownerOf(x.el,galleryOwner),b.owner));
  if(!cards.length)return close(b);
  for(const [t,slot] of b.slots){
   if(b.finished.has(t))continue;
   const card=cards.find(({node})=>slot.id!=null?node.memoizedProps.galleryItemID===slot.id:node.memoizedProps.galleryIndex===slot.index);
   if(!card){if(slot.id!=null||t.settled)finish(b,t);continue}
   const {el,node}=card,p=node.memoizedProps;
   if(p.disableEditing||p.galleryIndex<0){finish(b,t);b.views.get(t)?.remove();continue}
   slot.id??=p.galleryItemID;
   const busy=p.isInBulkUpload||el.querySelector(':scope > .loadingAnimationContainer')?.childElementCount>0;
   if(!busy&&p.media.url&&p.media!==slot.prior&&(p.media.url!==slot.prior?.url||t.settled&&!t.failed&&b.seen.has(t))){
    b.views.get(t)?.remove();finish(b,t);continue;
   }
   if(busy)b.seen.add(t);
   if(!busy&&(b.seen.has(t)&&(!t.started||t.settled))){
    render(b,t,el,'failed');finish(b,t,true);
   }else if(busy||t.started&&!t.settled)render(b,t,el,'busy');
  }
 }
 function poll(){
  timer=0;
  for(const b of running){
   try{
    if(!b.root.isConnected||b.generation!==epoch){close(b);continue}
    if(b.kind==='files'){if(!b.finished.size)tickFiles(b)}
    else tickMedia(b);
    const complete=b.kind==='files'?1:b.tasks.length;
    for(const [t,time] of b.finished)if(time<=performance.now())b.views.get(t)?.remove();
    if(b.finished.size===complete&&[...b.finished.values()].every(time=>time<=performance.now()))close(b);
   }catch{close(b)}
  }
  if(running.size)timer=window.setTimeout(poll,85);
 }
 function wake(b:Batch){
  if(b.closed||b.generation!==epoch||!b.root.isConnected)return;
  clearTimeout(b.expiry);b.expiry=window.setTimeout(()=>close(b),240000);
  running.add(b);if(!timer)timer=window.setTimeout(poll,0);
 }
 function capture(e:Event){
  if(!config?.enabled||!(e.target instanceof Element))return;
  const target=e.target,files=e instanceof DragEvent?e.dataTransfer?.files:target instanceof HTMLInputElement&&target.type==='file'?target.files:null;
  if(!files?.length)return;
  const card=ownerOf(target,cardOwner)?.memoizedProps;
  const owner=ownerOf(target,card?galleryOwner:filesOwner);
  if(!owner||owner.memoizedProps.disabled||card&&(card.disableEditing||card.galleryIndex<0||card.isInBulkUpload))return;
  const root=target.closest<HTMLElement>(card?'.selectorGrid':'.addButtons');
  if(!root)return;
  const props=owner.memoizedProps;
  const chosen=Array.from(files).slice(0,props.multiUploadProhibited?1:files.length);
  const tasks=chosen.map(()=>({started:false,settled:false,failed:false}));
  const batch:Batch={root,owner,kind:card?'media':'files',tasks,generation:epoch,seen:new Set(),finished:new Map(),views:new Map(),closed:false,
   slots:new Map(),baseline:new Set(card?[]:props.items.filter(validFile).map(x=>x.fileID))};
  if(!card){const old=latest.get(root);if(old)close(old);latest.set(root,batch)}
  tasks.forEach((task,d)=>{
   if(card){
    // Native MediaSelectorGallery assigns additional inputs from the end.
    const index=d===0?card.galleryIndex:props.galleryItems.length+tasks.length-1-d;
    const prior=props.galleryItems[index];
    for(const b of running)if(b.root===root)for(const [other,s] of b.slots)
     if(prior?.id!=null?s.id===prior.id:s.index===index){b.views.get(other)?.remove();finish(b,other)}
    batch.slots.set(task,{index,id:prior?.id,prior});
   }
   waiting.set(chosen[d],{batch,task});
  });
  if(card||tasks.length>1)wake(batch);
 }
 function safeCapture(e:Event){try{capture(e)}catch{/* Native control always wins. */}}
 for(const event of ['nya-route','popstate','pagehide'])window.addEventListener(event,reset);
 return {
  configure(next:Config){
   if(!next?.enabled){reset();for(const e of ['change','drop'])document.removeEventListener(e,safeCapture,true)}
   else if(!config?.enabled)for(const e of ['change','drop'])document.addEventListener(e,safeCapture,{capture:true,passive:true});
   config=next;
  },
  // Called from the one existing passive transport observer. Only the exact
  // File already seen on a supported input may wake a task, never a filename.
  observe(body:unknown,result:Promise<Response>,kind:Batch["kind"]){
   if(!config?.enabled||!(body instanceof FormData))return;
   const file=body.get('file');if(!(file instanceof File))return;
   const hit=waiting.get(file);if(!hit)return;
   const {task,batch}=hit;if(kind!==batch.kind||batch.closed||batch.generation!==epoch)return;
   batch.idleSince=undefined;task.started=true;task.settled=false;task.retrying=false;task.failed=false;wake(batch);
   if(batch.kind==='files'&&batch.tasks.length===1)batch.seen.add(task);
   result.then(async r=>{
    task.retrying=r.status===401;task.failed=!r.ok&&!task.retrying;
    if(batch.kind==='files'&&r.ok&&!batch.closed)try{task.fileID=await acknowledgement(r)}catch{/* Missing proof: omit the count. */}
    task.settled=true;
   },()=>{
    task.settled=true;task.failed=true; // AbortController also fires for a timeout, not necessarily a cancel.
   });
  }
 };
}
