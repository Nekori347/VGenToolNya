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
export async function startFieldDownload(tabId:number,client:unknown,files:unknown){
 if(!fieldValid(client,files)||!await chrome.permissions.contains({permissions:['downloads']}))return {native:true};
 const session=chrome.storage.session,batch=crypto.randomUUID(),items:Ticket[]=[];
 // Bound stale session records even when tabs are closed before polling finishes.
 const keys=await session.getKeys();const stale=keys.filter(k=>k.startsWith(prefix)&&Number(k.slice(prefix.length).split(':')[0])<Date.now()-86400000);
 if(stale.length)await session.remove(stale);
 const key=Date.now()+':'+batch;
 for(const [index,file] of files.entries()){
  try{const id=await enqueue(file,client+'/'+file.name);items.push({index,id,expectedHtml:/\.(?:html?|xhtml?|shtml)$/i.test(file.name)})}catch{items.push({index})}
 }
 await session.set({[prefix+key]:{tabId,items}});
 return {batch:key,items:items.map(({index,id})=>({index,state:id==null?'failed':'started'}))};
}
export async function fieldDownloadStatus(tabId:number,batch:unknown){
 if(typeof batch!=='string'||!/^\d{13}:[a-f0-9-]{36}$/i.test(batch))return null;
 const key=prefix+batch,record=(await chrome.storage.session.get(key))[key] as {tabId:number,items:Ticket[]}|undefined;
 if(!record||record.tabId!==tabId)return null;
 const items=await Promise.all(record.items.map(async({index,id,expectedHtml})=>{
  if(id==null)return {index,state:'failed'};
  try{const [file]=await chrome.downloads.search({id});return {index,state:file?.state==='in_progress'?'started':file?.state==='complete'&&!invalidResponse(file,expectedHtml===true)?'complete':'failed'}}catch{return {index,state:'failed'}}
 }));
 if(items.every(x=>x.state!=='started'))await chrome.storage.session.remove(key);
 return {items};
}
