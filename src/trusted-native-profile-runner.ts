import {profileSlug,refreshProfile,freshAt,CONTACT_IDENTITY_TTL_MS} from './client-profile';
import {belongsToPair,openProfileConversation,type ProfileChatResult} from './profile-chat';
import {channelCid,reactValue,streamSelfId} from './stream-chat-adapter';
import {waitFor} from './chat-native';
import {chatLauncher} from './chat-launcher';
import {runtimeReader} from './native-chat-runtime-reader';

export type NativeProfileOpen={identityCheckedAt?:number;userID?:string;username?:string;expectedAccount?:string;contact?:{row:string;revision:string;handle:string;userID:string}};
const PROFILE_ID=/^[-\w]{1,160}$/;
export function parseNativeProfileOpen(value:unknown):NativeProfileOpen|null{
 if(!value||typeof value!=='object')return null;
 const {userID,username,expectedAccount,contact}=value as Record<string,any>;
 if(expectedAccount!==undefined||contact!==undefined){
  if(typeof expectedAccount!=='string'||!PROFILE_ID.test(expectedAccount)||typeof userID!=='string'||!PROFILE_ID.test(userID)||username!==undefined||
     !contact||typeof contact.row!=='string'||!contact.row||contact.row.length>240||typeof contact.revision!=='string'||!contact.revision||contact.revision.length>512||
     typeof contact.handle!=='string'||!/^[-\w]{1,100}$/.test(contact.handle)||contact.userID!==userID)return null;
  return {userID,expectedAccount,contact:{row:contact.row,revision:contact.revision,handle:contact.handle,userID}};
 }
 if(userID!==undefined&&username!==undefined)return null;
 if(typeof userID==='string'&&PROFILE_ID.test(userID))return {userID};
 if(typeof username!=='string'||username.length>100||!/^@?[-\w]+$/.test(username))return null;
 try{return {username:profileSlug(username)}}catch{return null}
}
export function isProfileChatResult(value:unknown):value is ProfileChatResult{
 return typeof value==='string'&&['opened','identity','signIn','self','restricted','unavailable','verification','denied','failed'].includes(value);
}

export async function applyNativeProfileOpen(input:NativeProfileOpen):Promise<ProfileChatResult>{
   if(location.origin!=='https://vgen.co'||window.top!==window)return 'unavailable';
   const parsed=parseNativeProfileOpen(input);if(!parsed)return 'identity';
   const read=runtimeReader();
   const module=(id:number,load=false)=>{
    const runtime=read(),cached=runtime?.c.get(id);
    if(cached&&!cached.error)return cached.namespaceObject||cached.exports;
    if(load)try{return runtime?.i(id)}catch{}
   };
   const sync=()=>{
    const source=document.querySelector(chatLauncher)||document.querySelector('.str-chat__channel');
    const redux=reactValue(source,'store'),state=redux?.getState?.(),account=state?.session?.userID;
    const candidate=state?.chat?.client||module(144887)?.v?._instance;
    const client=account&&streamSelfId(candidate)===account&&!candidate?.anonymous&&typeof candidate?.queryChannels==='function'?candidate:null;
    return {source,redux,state,account,client};
   };
   const initial=sync();
   if(initial.account&& !PROFILE_ID.test(initial.account))return 'unavailable';
   if(!initial.account||!initial.redux)return 'signIn';
   const timely=()=>!parsed.contact||freshAt(input.identityCheckedAt,Date.now(),CONTACT_IDENTITY_TTL_MS);
   if(!timely()||parsed.expectedAccount&&parsed.expectedAccount!==initial.account)return 'identity';
   let target=parsed.userID;
   if(!target&&parsed.username)try{target=(await refreshProfile({username:parsed.username},fetch,true)).userID}catch{return 'identity'}
   if(typeof target!=='string'||!PROFILE_ID.test(target))return 'identity';
   if(sync().account!==initial.account||sync().redux!==initial.redux)return 'unavailable';
   if(initial.account===target)return 'self';
   const moderation=(state:any)=>state.session?.moderation||state.session?.user?.moderation||state.session;
   if(moderation(initial.state)?.restriction?.status==='SUSPENDED')return 'restricted';
   const ctx=await waitFor(()=>{
    const value=sync();
    return value.account===initial.account&&value.redux===initial.redux&&value.client&&typeof module(274426,true)?.f==='function'?value:undefined;
   },7000);
   if(!ctx)return 'unavailable';
   const open=module(274426,true)?.f;
   const lookup=module(237466,true)?.f;
   if(typeof open!=='function')return 'unavailable';
   const current=()=>{
    const value=sync();
    return timely()&&value.account===ctx.account&&value.client===ctx.client&&streamSelfId(ctx.client)===ctx.account&&value.redux===ctx.redux&&moderation(value.state)?.restriction?.status!=='SUSPENDED';
   };
   const selected=()=>ctx.redux.getState()?.chat;
   const expanded=(channel:any)=>{
    const state=selected();
    return state?.isModalOpen===true&&state.isMinimized===false&&channelCid(state.selectedChannel)===channelCid(channel)&&
     belongsToPair(state.selectedChannel,ctx.account,target);
   };
   if(!timely())return 'identity';
   if(current()&&expanded(selected()?.selectedChannel))return 'opened';
   try{
    return await openProfileConversation({
     account:ctx.account,target,current,
     query:()=>typeof lookup==='function'
      ?lookup(ctx.client,[ctx.account,target],{includeArchived:true})
      :ctx.client.queryChannels({$and:[{members:{$in:[ctx.account]}},{members:{$in:[target]}}]},undefined,{watch:true,state:true}),
     initiate:async()=>{
      // Current VGen profile trigger uses the authenticated request helper with a per-attempt CAPTCHA.
      const request=module(442474,true)?.f, hasRole=module(111406,true)?.f;
      if(typeof request!=='function'||typeof hasRole!=='function')return 'unavailable';
      const basic=hasRole(moderation(ctx.redux.getState())?.role,'BASIC');
      const execute=reactValue(ctx.source,'executeRecaptcha');
      if(!basic&&typeof execute!=='function')return 'verification';
      let failure:ProfileChatResult='failed';
      try{
       const response=await request('/user/chats/initiate',{method:'POST',signal:AbortSignal.timeout(15000),getBody:async()=>{
        const recaptchaToken=basic?undefined:await execute('chat_initiate');
        if(!basic&&!recaptchaToken){failure='verification';throw Error('verification')}
        if(!current()){failure='unavailable';throw Error('account changed')}
        return {userID:ctx.account,otherUserID:target,recaptchaToken};
       }});
       if(response?.ok)return true;
       return [400,403,404,429].includes(response?.status)?'denied':'failed';
      }catch{return failure}
     },
     open:channel=>{
      if(channel.getClient?.()!==ctx.client||!channelCid(channel))return false;
      if(!expanded(channel)){
       if(channel.state.membership?.archived_at)channel.data.isArchived=true;
       open({channel,userID:ctx.account,dispatch:ctx.redux.dispatch,isMinimized:false,
        isChatDataPreloaded:selected()?.chatData?.user?.userID===target});
      }
      return expanded(channel);
     },
    });
   }catch{return 'failed'}
}
