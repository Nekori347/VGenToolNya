import {committedOwnerCursor} from './react-committed';

/** Field-level, read-only MAIN/ISOLATED adapter. No account reads, downloads or page-wide scraping. */
export type AttachmentBatch = {buyerHandle:string; source:{order:string;account:string}; files:Array<{url:string; filename:string}>};
const readEvent='nya-attachment-field-read', resultEvent='nya-attachment-field-result';
const fieldSelector='[data-request-form-screen-item][class*="FileLinkUploadField__Container"]';
const refsSelector='[class*="References__Container"]';
const batchSelector='button.downloadAllButton,[role="button"].downloadAllButton';
const bucketNames=new Set(['storage.vgen.co','vgen-production-storage']);

function directURL(raw:unknown):string|undefined {
 if(typeof raw!=='string')return;
 try{
  const url=new URL(raw);
  if(url.protocol!=='https:'||url.username||url.password||url.port||url.hash)return;
  if(url.hostname==='storage.vgen.co'&&url.pathname.startsWith('/uploads/'))return raw;
  const [,bucket,directory]=url.pathname.split('/');
  if(url.hostname==='storage.googleapis.com'&&bucketNames.has(bucket)&&
    (directory==='uploads'||(url.searchParams.get('X-Goog-Algorithm')==='GOOG4-RSA-SHA256'&&
      ['X-Goog-Credential','X-Goog-Date','X-Goog-Expires','X-Goog-SignedHeaders','X-Goog-Signature'].every(k=>url.searchParams.has(k)))))return raw;
 }catch{}
}
function fileEntry(item:any,commissionID:string){
 const name=item?.originalFileName,context=item?.extraIdentifiers;
 if(typeof name!=='string'||!name.trim()||context?.reference!==true||context?.party!=='client'||context.commissionID!==commissionID)return;
 if(typeof item.encodedFileName==='string'&&item.encodedFileName){
  const url=new URL('https://api.vgen.co/download');url.searchParams.set('encodedFileName',item.encodedFileName);
  if(item.fileID){if(typeof item.fileID!=='string'&&!Number.isSafeInteger(item.fileID))return;url.searchParams.set('fileID',String(item.fileID))}
  url.searchParams.set('reference','true');url.searchParams.set('commissionID',commissionID);url.searchParams.set('party','client');
  return {url:url.href,filename:name};
 }
 const url=directURL(item.url);if(url)return {url,filename:name};
}
function orderHandle(fiber:any,id:string){
 const seen=new Set<any>();
 for(let f=fiber,depth=0;f&&depth++<160;f=f.return){
  const props=f.memoizedProps,candidates=[props?.value?.store,props?.store];
  for(let c=f.dependencies?.firstContext,level=0;c&&level++<24;c=c.next)candidates.push(c.memoizedValue?.store);
  for(const store of candidates){
   if(!store||seen.has(store)||typeof store.getState!=='function'||typeof store.subscribe!=='function')continue;
   seen.add(store);const state=store.getState(),order=state?.commission,user=order?.clientUser,account=state?.session?.userID;
   if(typeof account!=='string'||!/^[\w-]{1,100}$/.test(account)||order?.isModalOpen===false||!([order?.body?.userID,order?.body?.clientUserID].includes(account)))continue;
   if(order?.body?.commissionID!==id||!order.body.clientUserID||!user?.username||
    (user.userID&&user.userID!==order.body.clientUserID))continue;
   if(typeof user.username==='string'&&/^[\w.-]{1,100}$/.test(user.username)&&!/^\.+$/.test(user.username))return {buyerHandle:'@'+user.username,source:{account,order:id}};
  }
 }
}
export function nativeAttachmentBatch(button:Element):AttachmentBatch|undefined{
 try{
  if(!button.isConnected||!button.matches(batchSelector)||button.matches(':disabled,[aria-disabled=true]'))return;
  const refs=button.closest(refsSelector),field=refs?.closest(fieldSelector);
  if(!refs||!field)return;
  // Match native References -> FileLinkUploadField by object identity; never borrow a neighbouring answer.
  const fiber=committedOwnerCursor(button);
  // Root the two reads in the actual References and field DOM containers. The button's
  // retained Fiber can belong to a previous render when SizeBound reuses the host node.
  const fieldFiber=committedOwnerCursor(field), refsFiber=committedOwnerCursor(refs);
  function find(start:any,key:string,limit:number){
   for(let f=start,i=0;f&&i++<limit;f=f.return){const v=f.memoizedProps?.[key];if(Array.isArray(v))return v}
  }
  const rendered=find(refsFiber,'references',12)??find(fiber,'references',24);
  const uploads=find(fieldFiber,'uploads',12)??find(fiber,'uploads',48);
  if(!rendered||rendered!==uploads)return;
  const items=rendered;
  const nativeFiles=items.filter(e=>e?.type==='FILE');
  const id=nativeFiles[0]?.extraIdentifiers?.commissionID;
  if(nativeFiles.length<2||typeof id!=='string'||!id)return;
  const identity=orderHandle(fiber,id)??orderHandle(committedOwnerCursor(field),id)??orderHandle(committedOwnerCursor(refs),id);if(!identity)return;
  const files:AttachmentBatch['files']=[];
  for(const item of nativeFiles){const value=fileEntry(item,id);if(!value)return;files.push(value)}
  return {...identity,files};
 }catch{return}
}
export function installNativeAttachmentReader(doc:Document){
 const read=(e:Event)=>{
  if(doc.location?.origin!=='https://vgen.co'||!(e.target instanceof Element))return;
  const batch=nativeAttachmentBatch(e.target);if(!batch)return;
  e.target.dispatchEvent(new CustomEvent(resultEvent,{detail:batch}));
 };
 doc.addEventListener(readEvent,read);
 return ()=>doc.removeEventListener(readEvent,read);
}
/** Called synchronously for the exact button of a real trusted click by the isolated-world controller. */
export function requestAttachmentBatch(button:Element):AttachmentBatch|undefined{
 if(!button.isConnected||button.ownerDocument.location?.origin!=='https://vgen.co'||!button.matches(batchSelector)||button.matches(':disabled,[aria-disabled=true]')||!button.closest(refsSelector)?.closest(fieldSelector))return;
 let result:AttachmentBatch|undefined;
 const receive=(e:Event)=>{result=(e as CustomEvent<AttachmentBatch>).detail};
 button.addEventListener(resultEvent,receive);
 try{button.dispatchEvent(new CustomEvent(readEvent,{bubbles:true}))}finally{button.removeEventListener(resultEvent,receive)}
 return result;
}