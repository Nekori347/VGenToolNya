import {clientRating,type ClientRating} from './client-review-data';

type RoleCheck=(role:string,minimum:string)=>boolean;
type QueryState=()=>any;
type QueryArgs={chatPartnerID?:string};
type QueryAPI={getState?:QueryState;endpoint?:string;type?:string;signal?:AbortSignal};
type EarlyRating={rating:ClientRating;role:string;roles?:RoleCheck};
type Capture={account:string;peer:string;request:string;signal?:AbortSignal;rating?:ClientRating;role?:string;allow?:boolean;roles?:RoleCheck};
type Query=(arg:QueryArgs,api:QueryAPI,options:any,base:(input:any)=>any)=>any;
const captured=new WeakMap<QueryState,Capture>();
const listeners=new Set<()=>void>();
export function observeEarlyChatReview(update:()=>void){listeners.add(update);return ()=>{listeners.delete(update)}}
const notify=()=>{for(const update of listeners){try{update()}catch{}}};
function visible(state:any,c:Capture){
 const chat=state?.chat;
 return !c.signal?.aborted&&state?.session?.userID===c.account&&chat?.latestChatPartnerID===c.peer&&chat.latestRequestId===c.request&&chat.isLoadingData===true;
}
export function earlyChatReview(getState:QueryState,peer:string):EarlyRating|undefined{
 const c=captured.get(getState);
 if(!c||c.peer!==peer||!c.allow||!c.rating||!c.role||!visible(getState(),c))return;
 return {rating:c.rating,role:c.role,roles:c.roles};
}

// A VGen chat query requests both the verified customer and the block relation in its
// own Promise.all. Listen only to those two results, without changing the query, routing,
// final native data, or request count. Keep no profile payload, only the displayed facts.
export function observeChatReviewQuery(original:Query,roles:()=>RoleCheck|undefined):Query{
 return function(this:any,arg,api,options,base){
  const get=api?.getState,peer=arg?.chatPartnerID;
  if(typeof get!=='function'||!peer||api.endpoint!=='fetchChatData'||api.type!=='query'||typeof base!=='function')return original.call(this,arg,api,options,base);
  let c:Capture|undefined;
  try{
   const state=get(),account=state?.session?.userID,request=state?.chat?.latestRequestId;
   if(typeof account==='string'&&account&&account!==peer&&typeof request==='string'&&request){
    const candidate={account,peer,request,signal:api.signal};
    if(visible(state,candidate))c=candidate;
   }
  }catch{}
  if(!c)return original.call(this,arg,api,options,base);
  const userPath='/user/'+peer,blockPath='/user/blocks/'+peer;
  const watch=(input:any)=>{
   const response=base(input);
   if(input!==userPath&&input!==blockPath)return response;
   return Promise.resolve(response).then(result=>{
    try{
     // Configuration can arrive after document-start requests have begun. Observe
     // their completion only when the feature is enabled; don't restart a request.
     if(!listeners.size||!visible(get(),c))return result;
     const existing=captured.get(get);
     if(existing&&existing!==c&&existing.request===c.request)return result;
     if(existing!==c)captured.set(get,c);
     const data=result?.data;
     if(!data||typeof data!=='object'||result?.error)return result;
     if(input===userPath){
      const r=clientRating(data);
      if(r?.id===peer&&typeof data.moderation?.role==='string'){c.rating=r;c.role=data.moderation.role}
     }else c.allow=!data.isSelfBlocked&&!data.isOtherBlocked;
     if(c.rating&&c.role&&c.allow){try{c.roles=roles()}catch{}notify()}
    }catch{}
    return result;
   });
  };
  return original.call(this,arg,api,options,watch)
 };
}
const matchesQuery=(fn:Function)=>['chatPartnerID','/user/blocks/','/commission/all/','/discoverability/reviews/client/','clientReviewStats'].every(k=>Function.prototype.toString.call(fn).includes(k));
const wrapped=new WeakMap<Function,Function>();

// Only the audited fetchChatData definition at its native RTK injection seam. Other
// endpoint definitions, shared query API objects and global network methods are unchanged.
export function tapClientReviewChatChunk(record:any[]){
 if(!Array.isArray(record))return record;
 const at=record.indexOf(397672,1);if(at<1)return record;
 let j=at+1;while(typeof record[j]==='number')j++;
 const factory=record[j];if(typeof factory!=='function')return record;
 const src=Function.prototype.toString.call(factory);
 if(!['132208','injectEndpoints','fetchChatData','matchPending','latestChatPartnerID','latestRequestId','/user/blocks/','/commission/all/','/discoverability/reviews/client/'].every(k=>src.includes(k)))return record;
 let hook=wrapped.get(factory);
 if(!hook){
  hook=function(this:any,ctx:any,...args:any[]){
   let proxy:any;
   return factory.call(this,new Proxy(ctx,{get(target,key){
    if(key==='i')return (id:number,...rest:any[])=>{
     const module=target.i(id,...rest);
     if(id!==132208||typeof module?.U?.injectEndpoints!=='function')return module;
     if(!proxy){
      const api=module.U,apiView=Object.create(api);proxy=Object.create(module);
      Object.defineProperty(proxy,'U',{value:apiView});
      Object.defineProperty(apiView,'injectEndpoints',{value:(options:any)=>{
       const original=options?.endpoints;
       if(typeof original!=='function')return api.injectEndpoints(options);
       return api.injectEndpoints({...options,endpoints(this:any,...builder:any[]){
        const defs=original.apply(this,builder),load=defs?.fetchChatData?.queryFn;
        if(typeof load!=='function'||!matchesQuery(load))return defs;
        return {...defs,fetchChatData:{...defs.fetchChatData,queryFn:observeChatReviewQuery(load,()=>target.i(111406)?.f)}}
       }});
      }});
     }
     return proxy
    };
    const value=Reflect.get(target,key);return typeof value==='function'?value.bind(target):value;
   }}),...args);
  };
  wrapped.set(factory,hook);
 }
 const copy=record.slice();copy[j]=hook;return copy;
}
