const preferredId=584631;
const masonryMarkers=['getVirtualItems()','getTotalSize()','getDimensions','getExtraHeight','estimateSize','getItemKey','columnCount','scrollMargin','renderItem','forwardRef','.i(463044)','.measure()'];

type MasonryFactory={id:number;index:number;factory:Function;groupIndex?:number};

function findExactExport(factory:Function,id:number){
 const code=Function.prototype.toString.call(factory);
 return masonryMarkers.every(marker=>code.includes(marker))&&
  new RegExp(`\\.s\\(\\s*\\[\\s*["']f["']\\s*,\\s*0\\s*,\\s*[\\w$]+\\s*\\]\\s*,\\s*${id}\\s*\\)`).test(code);
}


/** Turbopack emits both flat registrations and packed module groups.
 * Keep the wire shape so the native loader receives its original metadata. */
export function chunkModuleGroups(entry:unknown[]){
 const groups:{values:unknown[];start:number;groupIndex?:number}[]=[{values:entry,start:1}];
 for(let i=1;i<entry.length;i++){
  const value=entry[i];
  if(Array.isArray(value)&&typeof value[0]==='number')
   groups.push({values:value,start:0,groupIndex:i});
 }
 return groups;
}

/** Identify the exact layout export without invoking any page factory. */
export function findMasonryFactory(entry:unknown[]):MasonryFactory|undefined{
 const matches:MasonryFactory[]=[];
 for(const {values,start,groupIndex} of chunkModuleGroups(entry)){
  for(let i=start;i<values.length-1;i++){
   const id=values[i],factory=values[i+1];
   if(typeof id!=='number'||!Number.isSafeInteger(id)||id<0||typeof factory!=='function'||!findExactExport(factory,id))continue;
   matches.push({id,index:i+1,factory,...(groupIndex===undefined?{}:{groupIndex})});
  }
 }
 const preferred=matches.filter(item=>item.id===preferredId);
 return preferred.length===1?preferred[0]:matches.length===1?matches[0]:undefined;
}

export function replaceMasonryFactory(entry:unknown[],slot:MasonryFactory,replacement:Function){
 const copy=entry.slice();
 if(slot.groupIndex===undefined)copy[slot.index]=replacement;
 else{
  const group=(entry[slot.groupIndex] as unknown[]).slice();
  group[slot.index]=replacement;
  copy[slot.groupIndex]=group;
 }
 return copy;
}
