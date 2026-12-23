import {chunkModuleGroups} from '../portfolio-module';

// The verified VGen caller passes 400 pixels as 400 virtual items per lane from
// ContestSubmissionsList. Remove this adapter once the native caller is fixed.
// The exact factory fingerprint below comes from Function source, not network.
// The asset address establishes official provenance, not a supported deployment.
// A new release directory alone must not disable an identical caller.
const officialChunk=/^https:\/\/assets\.vgen\.co\/[a-f0-9]{7,40}\/_next\/static\/chunks\/[\w.-]+\.js$/;
const callerId=604100,masonryId=584631,legacy=400,normal=15;
const marker='submissions:ah,overscanByPixels:400,isDoneInitialLoad:aD';
const wrappers=new WeakMap<Function,Function>();
const registered=new WeakSet<Function>();
const source=(f:Function)=>Function.prototype.toString.call(f);
function provenFactory(factory:Function){
 const code=source(factory);
 if(code.length!==32381||code.split(marker).length!==2||!code.includes('P=a.i(584631)'))return false;
 let hash=2166136261;
 for(let i=0;i<code.length;i++)hash=Math.imul(hash^code.charCodeAt(i),16777619);
 return (hash>>>0)===0x2ab5b2eb;
}
export function shouldNormalizeChallengeHall(path:string,props:any){
 if(path!=='/challenge'&&path!=='/challenge/')return false;
 if(props?.className!=='masonryContainer'||props.overscan!==legacy||props.rowGap!==24
   ||!Array.isArray(props.items)||typeof props.items[0]?.contestSubmissionID!=='string'
   ||typeof props.getItemKey!=='function'||typeof props.getDimensions!=='function'
   ||typeof props.getExtraHeight!=='function'||typeof props.renderItem!=='function')return false;
 return /=>\s*[\w$]+\.contestSubmissionID\b/.test(source(props.getItemKey));
}
function scopedCaller(factory:Function){
 let wrapped=wrappers.get(factory);
 if(wrapped)return wrapped;
 wrapped=function(this:unknown,context:any,...rest:unknown[]){
  let previous:any,local:any;
  const proxy=new Proxy(context,{get(base,key){
   if(key!=='i'){const v=Reflect.get(base,key,base);return typeof v==='function'?v.bind(base):v}
   return (id:number)=>{
    const native=base.i(id);
    if(id!==masonryId)return native;
    if(native===previous)return local;
    previous=local=native;
    try{
     const component=native?.f;
     if(component?.$$typeof!==Symbol.for('react.forward_ref')||typeof component.render!=='function')return native;
     const react=base.i(191788),jsx=base.i(391398)?.jsx;
     if(typeof react?.forwardRef!=='function'||typeof jsx!=='function')return native;
     const normalized=react.forwardRef((props:any,ref:unknown)=>jsx(component,{
      ...props,...(shouldNormalizeChallengeHall(location.pathname,props)?{overscan:normal}:{}),ref,
     }));
     local=new Proxy(Object.create(null),{get(_target,k){return k==='f'?normalized:Reflect.get(native,k,native)}});
    }catch{}
    return local;
   };
  }});
  return factory.call(this,proxy,...rest);
 };
 wrappers.set(factory,wrapped);registered.add(wrapped);
 return wrapped;
}
/** Hook only the verified Hall caller's own import; never alter the shared factory export. */
export function adaptChallengeHallChunk(entry:unknown[]){
 const first=entry[0],url=typeof HTMLScriptElement!=='undefined'&&first instanceof HTMLScriptElement?first.src:first;
 if(typeof url!=='string'||!officialChunk.test(url))return entry;
 const matches=[];
 for(const {values,start,groupIndex} of chunkModuleGroups(entry))for(let i=start;i<values.length-1;i++){
  const factory=values[i+1];
  if(values[i]===callerId&&typeof factory==='function'&&(registered.has(factory)||provenFactory(factory)))matches.push({values,groupIndex,index:i+1,factory});
 }
 if(matches.length!==1||registered.has(matches[0].factory))return entry;
 const {values,groupIndex,index,factory}=matches[0],out=entry.slice();
 if(groupIndex===undefined)out[index]=scopedCaller(factory);
 else{const group=values.slice();group[index]=scopedCaller(factory);out[groupIndex]=group;}
 return out;
}

