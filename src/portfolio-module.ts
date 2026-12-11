const preferredId=584631;
const masonryMarkers=['getVirtualItems()','getTotalSize()','getDimensions','getExtraHeight','estimateSize','getItemKey','columnCount','scrollMargin','renderItem','forwardRef','.i(463044)','.measure()'];

type MasonryFactory={id:number;index:number;factory:Function};

function findExactExport(factory:Function,id:number){
 const code=Function.prototype.toString.call(factory);
 return masonryMarkers.every(marker=>code.includes(marker))&&
  new RegExp(`\\.s\\(\\s*\\[\\s*["']f["']\\s*,\\s*0\\s*,\\s*[\\w$]+\\s*\\]\\s*,\\s*${id}\\s*\\)`).test(code);
}

/** Select one exact, side-effect-free candidate. This only discovers the layout
 * factory: it cannot authorize a route, account, or ordering operation. */
export function findMasonryFactory(entry:unknown[]):MasonryFactory|undefined{
 const match=(position:number):MasonryFactory|undefined=>{
  if(position<1)return;
  const id=entry[position],factory=entry[position+1];
  if(typeof id!=='number'||!Number.isSafeInteger(id)||id<0||typeof factory!=='function')return;
  if(findExactExport(factory,id))return {id,index:position+1,factory};
 };
 // Keep the known production ID as a cheap location hint, not a requirement.
 const known=match(entry.indexOf(preferredId,1));
 if(known)return known;
 let candidate:MasonryFactory|undefined;
 for(let position=1;position<entry.length-1;position++){
  if(entry[position]===preferredId)continue;
  const next=match(position);
  if(!next)continue;
  if(candidate)return;
  candidate=next;
 }
 return candidate;
}
