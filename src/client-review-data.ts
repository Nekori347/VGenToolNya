export type ClientRating={id:string;percent:number;count:number};
export type NegativeReview={id:string;text:string;date:string;service:string;reasons:string[]};
type Transport=(path:string)=>Promise<{status:number;body:any}>;
type Reader={get:Transport;size:number;basic?:(role:string,minimum:string)=>boolean};
let source:Reader;
export function nativeClientReviewReader(){return source}
// Capture the GET function and page size imported by VGen's own client review modal.
// No session credentials, synthetic clicks or access to the separate artist review endpoint.
export function tapClientReviewChunk(record:any[]){
 const idx=record.indexOf(408225,1);if(idx<1)return record;
 let n=idx+1;while(typeof record[n]==='number')n++;
 const f=record[n];if(typeof f!=='function')return record;
 const str=Function.prototype.toString.call(f);
 if(!['ClientReviewsModal__Container','/discoverability/reviews/client/','clientUserID','REVIEW_PAGE_SIZE','442474','880683'].every(k=>str.includes(k)))return record;
 const copy=record.slice();copy[n]=function(ctx:any,...rest:any[]){
  const result=f.call(this,ctx,...rest);
  try{const get=ctx.i(442474).f,size=ctx.i(880683).U.REVIEW_PAGE_SIZE;
   if(typeof get==='function'&&Number.isInteger(size)&&size>0&&size<=100){
    let basic:Reader['basic'];try{basic=ctx.i(111406).f}catch{}
    source={get,size,basic:typeof basic==='function'?basic:undefined};
   }
  }catch{}return result;
 };return copy;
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