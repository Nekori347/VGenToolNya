import type {BlockIdentity} from './block-list-data';
export const blockBatchSize=40;
export type BlockListRow={handle?:string;userID?:string;state:string};
export type BlockListReply={proof?:string;actor?:string;result:BlockListRow[];halt?:boolean;writeAvailable?:boolean};
export type BlockListExecutor=(payload:{kind:'plan'|'apply'|'cancel';identities:readonly BlockIdentity[];proof?:string})=>Promise<BlockListReply>;
export type BlockListPlan={identities:readonly BlockIdentity[];proof?:string;actor:string;result:BlockListRow[];writeAvailable:boolean;paused:boolean};
export async function previewBlockSession(identities:readonly BlockIdentity[],run:BlockListExecutor,expectedActor?:string):Promise<BlockListPlan>{
 if(!identities.length)return {identities,actor:expectedActor??'',result:[],writeAvailable:false,paused:false};
 const plan=await run({kind:'plan',identities});
 if(!plan.actor||!Array.isArray(plan.result)||plan.result.length!==identities.length||(expectedActor&&expectedActor!==plan.actor)){
  if(plan.proof)void run({kind:'cancel',identities:[],proof:plan.proof}).catch(()=>{});
  throw Error('accountChanged');
 }
 const writeAvailable=plan.writeAvailable===true&&typeof plan.proof==='string'&&!!plan.proof;
 return {identities,proof:writeAvailable?plan.proof:undefined,actor:plan.actor,result:plan.result,writeAvailable,paused:!!plan.halt};
}
export async function applyBlockSession(plan:BlockListPlan,run:BlockListExecutor){
 if(!plan.writeAvailable||!plan.proof)throw Error('writeUnavailable');
 const applied=await run({kind:'apply',identities:plan.identities,proof:plan.proof});
 if(applied.result.length!==plan.result.length)throw Error('incomplete');
 return {result:applied.result,paused:!!applied.halt};
}
export function retryBlockIdentities(identities:readonly BlockIdentity[],rows:readonly BlockListRow[]){
 return identities.filter((_,index)=>['failed','unverified','deferred'].includes(rows[index]?.state));
}
