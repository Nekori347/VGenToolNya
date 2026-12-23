type Runtime={c:Map<number,{exports?:any;namespaceObject?:any;error?:unknown}>;i:(id:number)=>any};
// Register a local module against the deployed Turbopack protocol to access
// the current runtime cache. This never requests a chunk or instantiates Stream.
export function runtimeReader(){
 let runtime:Runtime|undefined, registered:unknown;
 return ()=>{
  const loader=(window as any).TURBOPACK;
  if(loader&&loader!==registered&&!Array.isArray(loader)&&typeof loader.push==='function'){
   registered=loader;runtime=undefined;
   const id='vgentoolnya/chat/'+crypto.randomUUID();
   const path='/_next/static/chunks/'+id+'.js';
   try{
    Promise.resolve(loader.push([path,id,(context:Runtime)=>{
     if(context.c instanceof Map&&typeof context.i==='function')runtime=context;
    }])).catch(()=>{});
    Promise.resolve(loader.push([path,{otherChunks:[],runtimeModuleIds:[id]}])).catch(()=>{});
   }catch{ /* Incompatible runtime. The launcher can fall back to VGen. */ }
  }
  return runtime;
 };
}
