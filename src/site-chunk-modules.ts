/** Structure only: this does not load modules or authorize any page capability.
 * Callers must identify the business operation and validate the current page and object. */
export type ChunkModuleSlot={id:number;ids:readonly number[];index:number;factory:Function;groupIndex?:number};
const moduleID=(v:unknown):v is number=>typeof v==='number'&&Number.isSafeInteger(v)&&v>=0;
export function chunkModuleGroups(entry:unknown[]){
 const groups:{values:unknown[];start:number;groupIndex?:number}[]=[];
 if(!Array.isArray(entry))return groups;
 groups.push({values:entry,start:1});
 for(let i=1;i<entry.length;i++){
  const value=entry[i];
  if(Array.isArray(value)&&moduleID(value[0]))groups.push({values:value,start:0,groupIndex:i});
 }
 return groups;
}
export function chunkModuleSlots(entry:unknown[]):ChunkModuleSlot[]{
 const slots:ChunkModuleSlot[]=[];
 for(const {values,start,groupIndex} of chunkModuleGroups(entry)){
  let ids:number[]=[];
  for(let i=start;i<values.length;i++){
   const value=values[i];
   if(moduleID(value)){ids.push(value);continue}
   if(ids.length&&typeof value==='function')slots.push({id:ids[ids.length-1],ids,index:i,factory:value,...(groupIndex===undefined?{}:{groupIndex})});
   ids=[];
  }
 }
 return slots;
}
const code=new WeakMap<Function,string>();
export function chunkFactoryCode(factory:Function){
 let native=code.get(factory);
 if(native===undefined){native=Function.prototype.toString.call(factory);code.set(factory,native)}
 return native;
}
export function findUniqueChunkModule(entry:unknown[],matches:(slot:ChunkModuleSlot)=>boolean){
 let found:ChunkModuleSlot|undefined;
 for(const slot of chunkModuleSlots(entry))if(matches(slot)){if(found)return;found=slot}
 return found;
}
export function replaceChunkModuleFactory(entry:unknown[],slot:Pick<ChunkModuleSlot,'factory'|'index'|'groupIndex'>,replacement:Function){
 const root=slot.groupIndex===undefined?entry:entry[slot.groupIndex];
 if(!Array.isArray(root)||root[slot.index]!==slot.factory||replacement===slot.factory)return entry;
 const copy=entry.slice();
 if(slot.groupIndex===undefined)copy[slot.index]=replacement;
 else{
  const group=root.slice();group[slot.index]=replacement;
  copy[slot.groupIndex]=group;
 }
 return copy;
}
const escaped=(id:string)=>id.replace(/\$/g,'\\$');
/** Recognize a direct import already used by a proven native operation. This is
 * deliberately narrow: an unknown transpiler shape must not be guessed or executed. */
export function chunkContextName(source:string){
 return /^\s*(?:function(?:\s+[\w$]+)?\s*\(\s*([\w$]+)\s*[,)]|\(?\s*([\w$]+)\s*(?:[,)][^=]*)?=>)/.exec(source)?.slice(1).find(Boolean);
}
export function chunkImportBinding(source:string,binding:string){
 const ctx=chunkContextName(source);
 if(!ctx||!/^[$\w]+$/.test(binding))return;
 const match=[...source.matchAll(new RegExp('(?:^|[^\\w$])'+escaped(binding)+'\\s*=\\s*'+escaped(ctx)+'\\.i\\(\\s*(\\d+)\\s*\\)','g'))];
 const id=match.length===1?Number(match[0][1]):undefined;
 return moduleID(id)?id:undefined;
}
