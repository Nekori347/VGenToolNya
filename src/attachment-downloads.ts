// Browser-side boundary: accept only a complete native field and safe original filenames.
export type FieldFile={url:string,name:string};
const safeName=(s:unknown):s is string=>typeof s==='string'&&s.length>0&&s.length<=240&&!/[<>:"/\\|?*\x00-\x1f\x7f]/.test(s)&&!/[. ]$/.test(s)&&!(/^(?:con|prn|aux|nul|com[1-9¹²³]|lpt[1-9¹²³])(?:\.|$)/i).test(s);
// Chrome needs a relative Windows-safe basename. Only replace characters the filesystem rejects.
export function downloadLeaf(original:string){
 let leaf=original.replace(/[<>:"/\\|?*\x00-\x1f\x7f]/g,'_').replace(/[. ]+$/,'');
 if(!leaf)return 'attachment';
 if(/^(?:con|prn|aux|nul|com[1-9¹²³]|lpt[1-9¹²³])(?:\.|$)/i.test(leaf))leaf='_'+leaf;
 if(leaf.length>220){
  const ext=leaf.match(/\.[^.]{1,20}$/)?.[0]??'';
  leaf=leaf.slice(0,220-ext.length).replace(/[\uD800-\uDBFF]$/,'')+ext;
 }
 return leaf;
}
export function attachmentUrl(raw:unknown){
 if(typeof raw!=='string'||raw.length>16000)return false;
 try{const u=new URL(raw);
 if(u.protocol!=='https:'||u.port||u.username||u.password||u.hash)return false;
 return (u.hostname==='api.vgen.co'&&u.pathname==='/download'&&!!u.searchParams.get('encodedFileName')&&u.searchParams.get('party')==='client'&&u.searchParams.get('reference')==='true'&&!!u.searchParams.get('commissionID'))||
 (u.hostname==='storage.vgen.co'&&/^\/uploads\/.+/.test(u.pathname))||
 (u.hostname==='storage.googleapis.com'&&['vgen-production-storage','storage.vgen.co'].includes(u.pathname.split('/')[1])&&
 (/^\/[^/]+\/uploads\/.+/.test(u.pathname)||(u.searchParams.get('X-Goog-Algorithm')==='GOOG4-RSA-SHA256'&&
 ['X-Goog-Credential','X-Goog-Date','X-Goog-Expires','X-Goog-SignedHeaders','X-Goog-Signature'].every(k=>u.searchParams.has(k)))));
 }catch{return false}
}
export function fieldValid(client:unknown,files:unknown):files is FieldFile[]{
 return typeof client==='string'&&/^@[\w.-]{1,100}$/.test(client)&&!/[. ]$/.test(client)&&Array.isArray(files)&&files.length>0&&files.length<=200&&
 files.every(f=>f&&typeof f==='object'&&safeName(f.name)&&attachmentUrl(f.url));
}
type Ticket={index:number,id?:number,expectedHtml?:boolean};
function invalidResponse(file:chrome.downloads.DownloadItem,expectedHtml:boolean){
 // HTML itself can be a valid attachment. A redirect to VGen sign-in is never that attachment.
 try{const u=new URL(file.finalUrl);if(['vgen.co','www.vgen.co','accounts.vgen.co'].includes(u.hostname)&&/^\/(?:auth(?:\/|$)|log-?in(?:\/|$)|sign-?in(?:\/|$))/.test(u.pathname))return true}catch{}
 return !expectedHtml&&/^(?:text\/html|application\/xhtml\+xml)(?:\s*;|$)/i.test(file.mime??'');
}
// Chromium ignores DownloadOptions.filename when a filename listener is active.
const suggestedNames=new Map<number,string>();
const awaitingName=new Map<number,(path?:string)=>void>();
let installing=0,filenameListener=false;
function registerFilenameListener(){
 const event=chrome.downloads?.onDeterminingFilename;
 if(filenameListener||!event)return;
 event.addListener((item,suggest)=>{
  if(item.byExtensionId!==chrome.runtime.id){suggest();return}
  const send=(path?:string)=>path?suggest({filename:path,conflictAction:'uniquify'}):suggest();
  const name=suggestedNames.get(item.id);
  if(name){suggestedNames.delete(item.id);send(name);return}
  if(!installing){suggest();return}
  const timer=setTimeout(()=>{awaitingName.delete(item.id);send()},1000);
  awaitingName.set(item.id,path=>{clearTimeout(timer);send(path)});
  return true;
 });
 filenameListener=true;
}
export function watchAttachmentFilenames(){registerFilenameListener()}
async function enqueue(file:FieldFile,path:string){
 registerFilenameListener();installing++;
 try{
  const id=await chrome.downloads.download({url:file.url,filename:path,conflictAction:'uniquify'});
  if(filenameListener){
   const callback=awaitingName.get(id);
   if(callback){awaitingName.delete(id);callback(path)}
   else {suggestedNames.set(id,path);setTimeout(()=>suggestedNames.delete(id),10000)}
  }
  return id;
 }finally{installing--}
}
const prefix='vgFieldDownload:';
type BatchRecord={tabId:number;fingerprint?:string;slots?:number[];items:(Ticket&{unknown?:boolean})[]};
type Receipt={batch:string;slots:number[];items:{index:number;state:string}[]};
const creating=new Map<string,Promise<Receipt>>();
const validId=(s:unknown)=>typeof s==='string'&&/^[\w-]{1,100}$/.test(s);
export function validAttachmentSource(source:unknown):source is {account:string;order:string}{const s=source as {account?:unknown;order?:unknown}|undefined;return !!s&&validId(s.account)&&validId(s.order)}
const sourceURL=(raw:string)=>{const u=new URL(raw);if(u.hostname==='storage.googleapis.com')for(const key of [...u.searchParams.keys()])if(/^x-goog-(?:algorithm|credential|date|expires|signedheaders|signature|security-token)$/i.test(key))u.searchParams.delete(key);u.searchParams.sort();return u.href};
export function attachmentManifest(files:FieldFile[]){return files.map((f,i)=>({key:JSON.stringify([f.name,sourceURL(f.url)]),i})).sort((a,b)=>a.key<b.key?-1:a.key>b.key?1:a.i-b.i)}
async function fingerprint(client:unknown,manifest:ReturnType<typeof attachmentManifest>,source:unknown){
 if(!validAttachmentSource(source))return undefined;const owner=source;
 const bytes=new TextEncoder().encode(JSON.stringify([owner.account,owner.order,client,manifest.map(m=>m.key)]));
 return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');
}
const inspect=async(items:BatchRecord['items'])=>Promise.all(items.map(async({index,id,unknown,expectedHtml})=>{
 if(id==null)return {index,state:unknown?'unknown':'failed'};
 try{
  const [file]=await chrome.downloads.search({id});if(!file)return {index,state:'unknown'};
  return {index,state:file.state==='in_progress'?'started':file.state==='complete'&&!invalidResponse(file,expectedHtml===true)?'complete':'failed'};
 }catch{return {index,state:'unknown'}}
}));
const pending=(items:{state:string}[])=>items.some(i=>i.state==='started'||i.state==='unknown');
export async function startFieldDownload(tabId:number,client:unknown,files:unknown,source?:unknown){
 if(!fieldValid(client,files)||!await chrome.permissions.contains({permissions:['downloads']}))return {native:true};
 // Scope to the requesting browser tab too: another tab cannot inspect its tickets.
 const manifest=attachmentManifest(files),slots=files.map(()=>0);manifest.forEach(({i},rank)=>slots[i]=rank);
 const toCaller=(r:Receipt)=>({batch:r.batch,items:r.items,positions:r.slots.map(rank=>manifest[rank].i)});
 const fp=await fingerprint(client,manifest,source);if(!fp)return {native:true};
 const lock=tabId+':'+fp;
 const ongoing=creating.get(lock);if(ongoing)return toCaller(await ongoing);
 const run=async()=>{
  const session=chrome.storage.session,keys=(await session.getKeys()).filter(k=>k.startsWith(prefix));
  const cutoff=Date.now()-86400000,stale=keys.filter(k=>Number(k.slice(prefix.length).split(':')[0])<cutoff);
  if(stale.length)await session.remove(stale);
  if(fp){const fresh=keys.filter(k=>!stale.includes(k));if(fresh.length){const candidates=await session.get(fresh);
   for(const k of fresh){const record=candidates[k] as BatchRecord|undefined;
    if(record?.tabId!==tabId||record.fingerprint!==fp)continue;
    const items=await inspect(record.items);if(pending(items))return {batch:k.slice(prefix.length),items,slots:record.slots??slots};
    await session.remove(k);
   }
  }}
  const batch=Date.now()+':'+crypto.randomUUID(),key=prefix+batch;
  const record:BatchRecord={tabId,fingerprint:fp,slots,items:files.map((_,index)=>({index,unknown:true}))};
  // Reserve before the browser call. If its worker dies between acceptance and receipt,
  // retain an unknown ticket rather than submitting the same batch again.
  await session.set({[key]:record});
  for(const [index,file] of files.entries()){
   try{const id=await enqueue(file,client+'/'+file.name);record.items[index]={index,id,expectedHtml:/\.(?:html?|xhtml?|shtml)$/i.test(file.name)}}
   catch{record.items[index]={index}}
   await session.set({[key]:record});
  }
  return {batch,slots,items:record.items.map(({index,id})=>({index,state:id==null?'failed':'started'}))};
 };
 const job=run();creating.set(lock,job);
 try{return toCaller(await job)}finally{if(creating.get(lock)===job)creating.delete(lock)}
}
export async function fieldDownloadStatus(tabId:number,batch:unknown){
 if(typeof batch!=='string'||!/^\d{13}:[a-f0-9-]{36}$/i.test(batch))return null;
 const key=prefix+batch,record=(await chrome.storage.session.get(key))[key] as BatchRecord|undefined;
 if(!record||record.tabId!==tabId)return null;
 const items=await inspect(record.items);
 if(!pending(items))await chrome.storage.session.remove(key);
 return {items};
}
