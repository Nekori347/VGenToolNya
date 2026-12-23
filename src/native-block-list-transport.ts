type NativeBlockRequestOptions={
 method:'GET'|'POST'; signal:AbortSignal; skipAuthRefresh:true;
 getBody?:()=>Promise<{userID:string}>;
};
export type NativeBlockRequest=(path:string,options:NativeBlockRequestOptions)=>Promise<any>;
type ModuleRecord={exports?:unknown;namespaceObject?:unknown;error?:unknown};

const source=(value:Function)=>Function.prototype.toString.call(value).replace(/\s+/g,'');
const transportShape=(raw:string)=>{
 // Recognize only the loaded VGen fetch wrapper's request/response contract.
 // These are behaviors of 12614a2 and 06d5031, not resource names or module IDs.
 return raw.length<2600&&/^asyncfunction(?:[$\w]+)?\(/.test(raw)&&
  /\bmethod:[$\w]+="GET"/.test(raw)&&/\bskipAuthRefresh:[$\w]+=(?:!1|false)/.test(raw)&&
  /\bbaseUrl:[$\w]+=[\w.$]+\.API_URL/.test(raw)&&/\bcredentials:"include"/.test(raw)&&
  raw.includes('fetch(')&&/\bstatus:[$\w.]+\.status/.test(raw)&&
  /\bheaders:[$\w.]+\.headers/.test(raw)&&raw.includes('"application/json"')&&raw.includes('.json()');
};
const ownData=(record:object,key:PropertyKey)=>{
 const descriptor=Object.getOwnPropertyDescriptor(record,key);
 return descriptor&&'value' in descriptor?descriptor.value:undefined;
};
const writeShape=(raw:string)=>/\bgetBody:[$\w]+[,}]/.test(raw)&&raw.includes('body:JSON.stringify(')&&
 /"GET"!==[$\w]+/.test(raw)&&raw.includes('"Content-Type"');
export function discoverBlockTransport(cache:ReadonlyMap<number,ModuleRecord>|undefined){
 if(!cache||cache.size>5000)return;
 const matches=new Map<NativeBlockRequest,boolean>();
 for(const item of cache.values()){
  if(!item||ownData(item,'error'))continue;
  // VGen publishes the reviewed wrapper as Turbopack's literal-value ESM export (tag 0). Do not inspect broad application
  // namespaces, instantiate a factory, or try any callable during discovery.
  for(const namespace of new Set([ownData(item,'namespaceObject'),ownData(item,'exports')])){
   if(!namespace||typeof namespace!=='object')continue;
   try{
    const keys=Object.keys(namespace);
    if(keys.length!==1)continue;
    const fn=ownData(namespace,keys[0]);
    if(typeof fn!=='function'||matches.has(fn))continue;
    const raw=source(fn);
    if(transportShape(raw))matches.set(fn,writeShape(raw));
   }catch{ /* A wrapper or namespace changed. It cannot prove any operation. */ }
  }
 }
 if(matches.size!==1)return;
 const [request,writeTransport]=matches.entries().next().value!;
 return {request,writeTransport};
}
export function nativeBlockWriteSurface(value:unknown){
 if(typeof value!=='function')return false;
 try{
  const raw=source(value);
  return raw.length<150000&&raw.includes('id:"block-list"')&&raw.includes('title:"Blocked"')&&
   raw.includes('"/user/blocks/all"')&&raw.includes('.blockedUsers.map(')&&
   raw.includes('text:"Unblock"')&&raw.includes('openBlockModal:');
 }catch{return false}
}
