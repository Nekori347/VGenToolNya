type SiteRuntime={c:Map<number,{exports?:any;namespaceObject?:any;error?:unknown}>;i:(id:number)=>any};

/** Observe only current-page, already-instantiated VGen modules. */
export function readVGenModules(){
 let runtime:SiteRuntime|undefined, registered:unknown;
 return (moduleId:number)=>{
  const loader=(window as any).TURBOPACK;
  if(loader&&loader!==registered&&!Array.isArray(loader)&&typeof loader.push==='function'){
   registered=loader;runtime=undefined;
   const id='vgentoolnya/work/'+crypto.randomUUID(),path='/_next/static/chunks/'+id+'.js';
   try{
    Promise.resolve(loader.push([path,id,(context:SiteRuntime)=>{if(context.c instanceof Map)runtime=context}])).catch(()=>{});
    Promise.resolve(loader.push([path,{otherChunks:[],runtimeModuleIds:[id]}])).catch(()=>{});
   }catch{/* Native runtime is unavailable. */}
  }
  const mod=runtime?.c.get(moduleId);
  return mod&&!mod.error?(mod.namespaceObject||mod.exports):undefined;
 };
}