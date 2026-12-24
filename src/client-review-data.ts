import {chunkFactoryCode,chunkImportBinding,findUniqueChunkModule,replaceChunkModuleFactory} from './site-chunk-modules';

export type ClientRating={id:string;percent:number;count:number};
export type NegativeReview={id:string;text:string;date:string;service:string;reasons:string[]};
type Transport=(path:string)=>Promise<{status:number;body:any}>;
type Reader={get:Transport;size:number};
let source:Reader;
export function nativeClientReviewReader(){return source}
function reviewImports(factory:Function){
 const src=chunkFactoryCode(factory);
 if(!['ClientReviewsModal__Container','clientUserID','REVIEW_PAGE_SIZE','/discoverability/reviews/client/'].every(s=>src.includes(s)))return;
 const calls=[...src.matchAll(/\(\s*0\s*,\s*([\w$]+)\.f\s*\)\s*\(\s*["'\x60]\/discoverability\/reviews\/client\//g)];
 const lengths=new Set([...src.matchAll(/([\w$]+)\.U\.REVIEW_PAGE_SIZE/g)].map(m=>m[1]));
 if(calls.length!==1||lengths.size!==1)return;
 const getId=chunkImportBinding(src,calls[0][1]),pageId=chunkImportBinding(src,[...lengths][0]);
 if(getId!==undefined&&pageId!==undefined&&getId!==pageId)return {getId,pageId};
}
const hooked=new WeakMap<Function,Function>();
// Retain only the two imports VGen's own modal uses. Observe native registration;
// do not load any module especially for the extension.
export function tapClientReviewChunk(record:unknown[]){
 const slot=findUniqueChunkModule(record,({factory})=>!!reviewImports(factory));
 if(!slot)return record;
 const {factory}=slot,{getId,pageId}=reviewImports(factory)!;
 let hook=hooked.get(factory);
 if(!hook){
  hook=function(this:any,context:any,...rest:any[]){
   let get:Transport|undefined,size:number|undefined;
   const result=factory.call(this,new Proxy(context,{get(base,key){
    if(key==='i')return (id:number,...args:any[])=>{
     const value=base.i(id,...args);
     if(id===getId&&typeof value?.f==='function')get=value.f;
     else if(id===pageId&&Number.isInteger(value?.U?.REVIEW_PAGE_SIZE)){size=value.U.REVIEW_PAGE_SIZE}
     return value;
    };
    const value=Reflect.get(base,key);return typeof value==='function'?value.bind(base):value;
   }}),...rest);
   if(get&&size&&size<=100&&size>0)source={get,size};
   return result;
  };
  hooked.set(factory,hook);
 }
 return replaceChunkModuleFactory(record,slot,hook);
}
export function clientRating(user:any):ClientRating|undefined{
 const {totalReviews:count,percentagePositive:percent}=user?.clientReviewStats??{};
 if(typeof user?.userID==='string'&&user.userID&&Number.isInteger(count)&&count>0&&Number.isFinite(percent)&&percent>=0&&percent<=100)return {id:user.userID,count,percent};
}
export const clientRatingThresholds=[
 {min:0,tone:'red'},{min:80,tone:'orange'},{min:90,tone:'yellow'},{min:100,tone:'positive'},
] as const;
export function toneFor(percent:number){
 if(!Number.isFinite(percent)||percent>100)return '';
 for(let i=clientRatingThresholds.length-1;i>=0;i--)if(percent>=clientRatingThresholds[i].min)return clientRatingThresholds[i].tone;
 return '';
}
const text=(s:unknown)=>typeof s==='string'?s:'';
// Read only fields the client-review branch can display. Star ratings, moderation data,
// anonymous reviewer identities and any draft/unlisted service titles are never copied.
export async function readNegativeReviews(owner:ClientRating,reader:Reader,current:()=>boolean){
 const seen=new Set<string>(),items:NegativeReview[]=[];
 for(let offset=0;offset<owner.count;offset+=reader.size){
  if(!current())throw Error('changed');
  const res=await reader.get('/discoverability/reviews/client/'+encodeURIComponent(owner.id)+'?offset='+offset+'&limit='+reader.size);
  if(!current())throw Error('changed');
  if(res?.status!==200||!Array.isArray(res.body))throw Error('unavailable');
  const rows=res.body;if(rows.length===0){if(offset<owner.count)throw Error('incomplete');break}
  for(const row of rows){
   if(typeof row?.clientReviewID!=='string'||!row.clientReviewID||row.clientUserID&&row.clientUserID!==owner.id||typeof row.wouldRecommend!=='boolean'||seen.has(row.clientReviewID))throw Error('unconfirmed');
   seen.add(row.clientReviewID);if(row.wouldRecommend)continue;
   const service=row.service&&!['UNLISTED','DRAFT'].includes(row.service.status)?text(row.service.serviceName):'';
   items.push({id:row.clientReviewID,text:text(row.reviewText),date:text(row.created),service,reasons:Array.isArray(row.difficulties)?row.difficulties.filter((v:any)=>typeof v==='string'):[]});
  }
  if(rows.length<reader.size){if(offset+rows.length<owner.count)throw Error('incomplete');break}
 }
 return items;
}