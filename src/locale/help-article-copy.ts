import reviewed from './help-article-copy.json';

type Book=Readonly<Record<string,Readonly<Record<string,readonly string[]>>>>;
const book:Book=reviewed;
export function readHelpArticleCopy(address:string){
 let id:string|undefined;
 try{
  const url=new URL(address);
  if(url.origin!=='https://help.vgen.co')return;
  id=/^\/hc\/en-us\/articles\/(\d+)(?:-[^/]+)?\/?$/.exec(url.pathname)?.[1];
 }catch{return;}
 const page=id&&book[id];
 if(!page)return;
 return async(parts:readonly string[])=>{
  const signature=JSON.stringify(parts.map(s=>s.trim().replace(/\s+/gu,' ')));
  const bytes=new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(signature)));
  const stamp=Array.from(bytes.subarray(0,12),n=>n.toString(16).padStart(2,'0')).join('');
  return page[stamp];
 };
}
