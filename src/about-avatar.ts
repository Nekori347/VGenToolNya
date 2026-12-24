export const aboutAvatarURL='https://raw.githubusercontent.com/Nekori347/VGenToolNya/main/public/about/avatar.jpg';
export const aboutAvatarCacheKey='aboutAvatarV1';
const maxBytes=512*1024,maxDimension=2048,timeout=4500;
const refreshInterval=24*60*60_000,retryInterval=15*60_000;
const displayPrefix='data:image/jpeg;base64,';

function cachedAvatar(value:unknown){
 return typeof value==='string'&&value.length<=64*1024&&value.startsWith(displayPrefix)
  &&/^[A-Za-z0-9+/]+={0,2}$/.test(value.slice(displayPrefix.length))?value:undefined;
}
function jpegDimensions(bytes:Uint8Array){
 if(bytes[0]!==0xff||bytes[1]!==0xd8)throw Error('Invalid About avatar JPEG');
 for(let i=2;i+8<bytes.length;){
  if(bytes[i++]!==0xff)break;
  while(bytes[i]===0xff)i++;
  const marker=bytes[i++];
  if(marker===0xda||marker===0xd9)break;
  const length=(bytes[i]<<8)|bytes[i+1];
  if(length<2||i+length>bytes.length)break;
  if([0xc0,0xc1,0xc2].includes(marker)&&length>=8){
   const width=(bytes[i+5]<<8)|bytes[i+6],height=(bytes[i+3]<<8)|bytes[i+4];
   if(width>0&&height>0&&width<=maxDimension&&height<=maxDimension)return;
   break;
  }
  i+=length;
 }
 throw Error('Invalid About avatar dimensions');
}
async function fetchAvatar(){
 const controller=new AbortController();
 const timer=setTimeout(()=>controller.abort(),timeout);
 try{
  const response=await fetch(aboutAvatarURL,{credentials:'omit',redirect:'error',cache:'no-cache',referrerPolicy:'no-referrer',signal:controller.signal});
  if(!response.ok||!response.body||response.headers.get('Content-Type')?.split(';')[0].trim().toLowerCase()!=='image/jpeg'
    ||Number(response.headers.get('Content-Length'))>maxBytes)throw Error('About avatar unavailable');
  const reader=response.body.getReader(),buffer=new Uint8Array(maxBytes);
  let size=0;
  try{
   for(;;){
    const {done,value}=await reader.read();
    if(done)break;
    if(size+value.byteLength>maxBytes)throw Error('About avatar too large');
    buffer.set(value,size);size+=value.byteLength;
   }
  }catch(err){void reader.cancel().catch(()=>{});throw err}
  const bytes=buffer.subarray(0,size);
  jpegDimensions(bytes);
  const bitmap=await createImageBitmap(new Blob([bytes],{type:'image/jpeg'}));
  try{
   const scale=Math.min(1,192/Math.max(bitmap.width,bitmap.height));
   const canvas=document.createElement('canvas');
   canvas.width=Math.max(1,Math.round(bitmap.width*scale));canvas.height=Math.max(1,Math.round(bitmap.height*scale));
   const context=canvas.getContext('2d');
   if(!context)throw Error('About avatar canvas unavailable');
   context.drawImage(bitmap,0,0,canvas.width,canvas.height);
   const data=cachedAvatar(canvas.toDataURL('image/jpeg',0.86));
   if(!data)throw Error('About avatar encoding failed');
   return data;
  }finally{bitmap.close()}
 }finally{clearTimeout(timer)}
}
let refreshingAvatar:Promise<string|undefined>|undefined;
function refreshSharedAvatar(cached:string|undefined){
 // About can remount in the same document when the language changes. Share
 // the in-flight public image request while each view keeps its own fallback.
 return refreshingAvatar??=(async()=>{
  const local=chrome.storage.local;
  try{
   const data=await fetchAvatar();
   await local.set({[aboutAvatarCacheKey]:{data,checkedAt:Date.now(),error:false}}).catch(()=>{});
   return data;
  }catch{
   await local.set({[aboutAvatarCacheKey]:{data:cached??null,checkedAt:Date.now(),error:true}}).catch(()=>{});
  }
 })().finally(()=>{refreshingAvatar=undefined});
}
export function refreshAboutAvatar(img:HTMLImageElement){
 let busy=false;
 async function apply(data:string){
  const candidate=new Image();
  candidate.src=data;
  await candidate.decode();
  if(img.isConnected)img.src=data;
 }
 return async()=>{
  if(busy||!img.isConnected)return;
  busy=true;
  try{
   const local=chrome.storage.local;
   const entry=await local.get(aboutAvatarCacheKey).then(values=>values[aboutAvatarCacheKey],()=>undefined);
   let cached=cachedAvatar(entry?.data);
   if(cached&&!await apply(cached).then(()=>true,()=>false))cached=undefined;
   const elapsed=Date.now()-entry?.checkedAt;
   if(elapsed>=0&&elapsed<(cached&&!entry?.error?refreshInterval:retryInterval))return;
   const fresh=await refreshSharedAvatar(cached);
   if(fresh)await apply(fresh).catch(()=>{});
  }finally{busy=false}
 };
}
