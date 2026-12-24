import {requestAttachmentBatch} from './native-attachment-field';
import {downloadLeaf,fieldValid,validAttachmentSource,attachmentManifest} from './attachment-downloads';
import {applyUITypography,ui,uiList} from './locale/ui-language';
export function installAttachmentDownloads(enabled:()=>boolean){
 const passOnce=new WeakSet<Element>(), busy=new Set<string>();
 const send=async(type:string,data:object={})=>{const r=await chrome.runtime.sendMessage({type,...data});if(!r?.ok)throw Error();return r.value};
 function tell(message:string){
  const n=document.createElement('div');n.setAttribute('role','status');n.setAttribute('data-vgentoolnya','attachment-download');
  Object.assign(n.style,{position:'fixed',bottom:'24px',left:'50%',transform:'translateX(-50%)',maxWidth:'min(85vw, 640px)',zIndex:'2147483646',borderRadius:'12px',padding:'9px 16px',background:'#23232e',color:'#fff',font:'14px/1.5 system-ui',pointerEvents:'none'});applyUITypography(n);n.textContent=message;document.body.append(n);setTimeout(()=>n.remove(),5500);
 }
 const fallback=(button:Element)=>{passOnce.add(button);tell(ui('attachmentBatch.fallback'))};
 async function follow(batch:string,names:string[]){
  let unknown=0;for(let i=0;;i++){
   const s=await send('attachment-download-status',{batch}).catch(()=>undefined);
   if(!s||s.items.some(x=>x.state==='unknown')){if(++unknown>=3){tell(ui('attachmentBatch.unavailable'));return}await new Promise(r=>setTimeout(r,750*unknown));continue}unknown=0;
   const pending=s.items.some(x=>x.state==='started');
   if(!pending){const failed=s.items.filter(x=>x.state==='failed'),ok=s.items.length-failed.length;
    tell(failed.length?ui('attachmentBatch.partial',{ok,total:s.items.length,files:uiList(failed.map(x=>names[x.index]))}):ui('attachmentBatch.complete',{count:ok}));return}
   await new Promise(r=>setTimeout(r,i<5?750:document.hidden?8000:2500));
  }
 }
 document.addEventListener('click',e=>{
  if(!enabled()||!e.isTrusted||e.defaultPrevented||e.button!==0||e.ctrlKey||e.shiftKey||e.altKey||e.metaKey)return;
  const btn=(e.target instanceof Element?e.target.closest('button.downloadAllButton,[role=button].downloadAllButton'):null);if(!btn)return;
  if(passOnce.delete(btn))return;
  const field=btn.closest('[data-request-form-screen-item]');const read=(button:Element=btn)=>{const data=requestAttachmentBatch(button);if(!data||!validAttachmentSource(data.source))return;const files=data.files.map(f=>({name:downloadLeaf(f.filename),url:f.url}));if(!fieldValid(data.buyerHandle,files))return;return {data,files,group:JSON.stringify([data.source.account,data.source.order,data.buyerHandle,attachmentManifest(files).map(m=>m.key)])}};
  const initial=read();if(!initial)return;const group=initial.group;
  e.preventDefault();e.stopImmediatePropagation();if(busy.has(group))return;busy.add(group);
  // Dispatch in the trusted click itself, before any await, so the worker receives a user gesture.
  const permit=send('attachment-download-permission');
  void (async()=>{try{if(!await permit.catch(()=>false))return fallback(btn);const replacement=!btn.isConnected&&field?.isConnected?field.querySelectorAll('button.downloadAllButton,[role=button].downloadAllButton'):undefined;
   const current=read(replacement?.length===1?replacement[0]:btn);if(!enabled()||current?.group!==group){tell(ui('attachmentBatch.unavailable'));return}const {data,files}=current;const result=await send('attachment-download-start',{client:data.buyerHandle,files,source:data.source});
   if(!result||result.native)return fallback(btn);
   if(result.items?.some(i=>i.state==='started'))tell(ui('attachmentBatch.started',{count:result.items.filter(i=>i.state==='started').length}));
   await follow(result.batch,Array.isArray(result.positions)?result.positions.map(i=>files[i]?.name??''):files.map(f=>f.name));
  }catch{tell(ui('attachmentBatch.unavailable'))}finally{busy.delete(group)}})();
 },true);
}
