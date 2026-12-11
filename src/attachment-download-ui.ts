import {requestAttachmentBatch} from './native-attachment-field';
import {downloadLeaf,fieldValid} from './attachment-downloads';
export function installAttachmentDownloads(enabled:()=>boolean, originalLanguage:()=>boolean=()=>false){
 const passOnce=new WeakSet<Element>(), busy=new WeakSet<Element>();
 const send=async(type:string,data:object={})=>{const r=await chrome.runtime.sendMessage({type,...data});if(!r?.ok)throw Error();return r.value};
 const t=(en:string,zh:string)=>originalLanguage()?en:zh;
 function tell(message:string){
  const n=document.createElement('div');n.setAttribute('role','status');n.setAttribute('data-vgentoolnya','attachment-download');
  Object.assign(n.style,{position:'fixed',bottom:'24px',left:'50%',transform:'translateX(-50%)',maxWidth:'min(85vw, 640px)',zIndex:'2147483646',borderRadius:'12px',padding:'9px 16px',background:'#23232e',color:'#fff',font:'14px/1.5 system-ui',pointerEvents:'none'});n.textContent=message;document.body.append(n);setTimeout(()=>n.remove(),5500);
 }
 const fallback=(button:Element)=>{passOnce.add(button);tell(t('Click Download All again to use VGen’s download.','再点一次「下载全部」即可使用 VGen 原生下载。'))};
 async function follow(batch:string,names:string[]){
  for(let i=0;;i++){
   const s=await send('attachment-download-status',{batch});if(!s)return;
   const pending=s.items.some(x=>x.state==='started');
   if(!pending){const failed=s.items.filter(x=>x.state==='failed'),ok=s.items.length-failed.length;
    tell(failed.length?t('Downloaded '+ok+'/'+s.items.length+'; failed: ','已下载 '+ok+'/'+s.items.length+'；失败：')+failed.map(x=>names[x.index]).join('、'):t('Downloaded '+ok+' files.','已下载 '+ok+' 个文件。'));return}
   await new Promise(r=>setTimeout(r,i<5?750:document.hidden?8000:2500));
  }
 }
 document.addEventListener('click',e=>{
  if(!enabled()||!e.isTrusted||e.defaultPrevented||e.button!==0||e.ctrlKey||e.shiftKey||e.altKey||e.metaKey)return;
  const btn=(e.target instanceof Element?e.target.closest('button.downloadAllButton,[role=button].downloadAllButton'):null);if(!btn)return;
  if(passOnce.delete(btn))return;
  const data=requestAttachmentBatch(btn as HTMLElement);if(!data)return;
  const files=data.files.map(f=>({name:downloadLeaf(f.filename),url:f.url}));if(!fieldValid(data.buyerHandle,files))return;
  e.preventDefault();e.stopImmediatePropagation();if(busy.has(btn))return;busy.add(btn);
  // Dispatch in the trusted click itself, before any await, so the worker receives a user gesture.
  const permit=send('attachment-download-permission');
  void (async()=>{try{if(!await permit.catch(()=>false))return fallback(btn);const result=await send('attachment-download-start',{client:data.buyerHandle,files});
   if(!result||result.native)return fallback(btn);
   tell(t('Downloading '+files.length+' files…','正在下载 '+files.length+' 个文件…'));
   await follow(result.batch,files.map(f=>f.name));
  }catch{tell(t('Download status unavailable. Check Chrome downloads before retrying.','暂时无法获取下载状态，请先查看 Chrome 下载记录再重试。'))}finally{busy.delete(btn)}})();
 },true);
}
