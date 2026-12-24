import {chunkFactoryCode,chunkModuleSlots,replaceChunkModuleFactory} from './site-chunk-modules';
export {chunkModuleGroups} from './site-chunk-modules';
const preferredId=584631;
const masonryMarkers=['getVirtualItems()','getTotalSize()','getDimensions','getExtraHeight','estimateSize','getItemKey','columnCount','scrollMargin','renderItem','forwardRef','.i(463044)','.measure()'];
type MasonryFactory={id:number;index:number;factory:Function;groupIndex?:number};

function findExactExport(factory:Function,id:number){
 const code=chunkFactoryCode(factory);
 return masonryMarkers.every(marker=>code.includes(marker))&&
  new RegExp('\\.s\\(\\s*\\[\\s*["\']f["\']\\s*,\\s*0\\s*,\\s*[\\w$]+\\s*\\]\\s*,\\s*'+id+'\\s*\\)').test(code);
}

/** Identify the exact layout export without invoking any page factory. */
export function findMasonryFactory(entry:unknown[]):MasonryFactory|undefined{
 const matches:MasonryFactory[]=[];
 for(const {ids,index,factory,groupIndex} of chunkModuleSlots(entry)){
  for(const alias of ids){
   if(!findExactExport(factory,alias))continue;
   matches.push({id:alias,index,factory,...(groupIndex===undefined?{}:{groupIndex})});
  }
 }
 const preferred=matches.filter(item=>item.id===preferredId);
 return preferred.length===1?preferred[0]:matches.length===1?matches[0]:undefined;
}

export const replaceMasonryFactory=replaceChunkModuleFactory;
