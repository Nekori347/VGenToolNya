export type ProfileChatResult='opened'|'identity'|'signIn'|'self'|'restricted'|'unavailable'|'verification'|'denied'|'failed';

type ProfileChatFlow={
 account:string;target:string;current:()=>boolean;
 query:()=>Promise<any[]>;
 initiate:()=>Promise<true|ProfileChatResult>;
 open:(channel:any)=>boolean;
};

export function belongsToPair(channel:any,account:string,target:string){
 const members=channel?.state?.members;
 return !!members&&Object.keys(members).length===2&&Object.hasOwn(members,account)&&Object.hasOwn(members,target);
}

export async function openProfileConversation(flow:ProfileChatFlow):Promise<ProfileChatResult>{
 const find=async()=>(await flow.query()).find(channel=>belongsToPair(channel,flow.account,flow.target));
 if(!flow.current())return 'unavailable';
 let channel=await find();
 if(!flow.current())return 'unavailable';
 if(!channel){
  const result=await flow.initiate();
  if(result!==true)return result;
  if(!flow.current())return 'unavailable';
  channel=await find();
 }
 if(!flow.current())return 'unavailable';
 return channel&&flow.open(channel)?'opened':'failed';
}
