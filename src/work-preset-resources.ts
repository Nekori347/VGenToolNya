import {reactValue} from './stream-chat-adapter';
import {normalizeSchema,type DiscoveryOption,type PresetContext} from './work-presets';
import {readVGenModules} from './work-preset-site-runtime';
import {chatLauncher} from './chat-launcher';

type Store={getState:()=>any};
type Request=(path:string)=>Promise<any>;
const accountOf=(store:Store|undefined):string=>typeof store?.getState()?.session?.userID==='string'?store.getState().session.userID:'';
const accountKey=/^[A-Za-z0-9][A-Za-z0-9_-]{0,127}$/;
const list=(v:unknown)=>Array.isArray(v)?v:[];
export function workPresetResources(readModule=readVGenModules()){
 let cache:{store:Store;account:string;at:number;promise:Promise<Partial<PresetContext>>}|undefined;
 const support=(schema?:DiscoveryOption[])=>{
  const directory=normalizeSchema(readModule(604341)?.d);
  return directory.length?directory:schema??[];
 };
 function current(){return reactValue(document.querySelector(chatLauncher)??document.querySelector('.vg__sc-ab8eb32f-0 [data-slate-editor]')??document.querySelector('main [class]'),'store') as Store|undefined}
 function resources(store:Store,account:string,request:Request){
  const own=(id:unknown)=>typeof id==='string'&&!!id;
  const servicePath='/commission/services/'+encodeURIComponent(account);
  const characterPath='/character/users/'+encodeURIComponent(account)+'?excludeDraft=true';
  const ask=(path:string)=>Promise.resolve().then(()=>request(path)).catch(()=>undefined);
  return Promise.all([ask(servicePath),ask(characterPath)]).then(([serviceResponse,characterResponse])=>{
   if(account!==accountOf(store))return {};
   const result:Partial<PresetContext>={account};
   if(serviceResponse?.status===200&&Array.isArray(serviceResponse.body)){
    const rows=new Map<string,{id:string;label:string}>();
    for(const s of serviceResponse.body)if(own(s?.serviceID)&&typeof s?.serviceName==='string'&&(!s.userID||s.userID===account)&&!rows.has(s.serviceID)){
     rows.set(s.serviceID,{id:s.serviceID,label:s.serviceName});
    }
    const order=list(store.getState()?.serviceOrdering?.body?.categories).flatMap(c=>list(c.services).map(r=>r?.serviceID));
    result.services=[...new Set([...order,...rows.keys()])].flatMap(id=>rows.has(id)?[rows.get(id)]:[]);
   }
   const body=characterResponse?.body;
   if((characterResponse?.ok===true||characterResponse?.status===200)&&Array.isArray(body?.characters)&&Array.isArray(body?.characterConcepts)){
    const owned=new Map<string,any>(body.characters.filter(c=>own(c?.characterID)&&(!c.userID||c.userID===account)).map(c=>[c.characterID,c]));
    result.characters=list(body.characterConcepts).flatMap(concept=>{
     const character=owned.get(concept?.characterID);
     if(!character||!own(concept?.characterConceptID)||concept.isDraft===true)return [];
     const base=character.displayName||character.name||character.characterID;
     const name=concept.displayName||concept.name||concept.title;
     return [{characterID:concept.characterID,characterConceptID:concept.characterConceptID,label:name&&name!==base?base+' · '+name:base}];
    });
   }
   return result;
  });
 }
 return async(store=current(),metadata:PresetContext={},force=false,includeResources=true):Promise<PresetContext>=>{
  readModule(442474);
  await Promise.resolve();
  const account=accountOf(store),schema=support(metadata.discoverySchema);
  const result:PresetContext={...metadata,discoverySchema:schema};
  if(!accountKey.test(account))return result;
  result.account=account;
  const nativeAge=readModule(115457)?.f??readModule(144410)?.f;
  if(typeof nativeAge==='function')try{result.adultWarningsAllowed=nativeAge({preferences:{birthday:store.getState()?.session?.preferences?.birthday}})===true}catch{}
  if(!includeResources)return result;
  // The native 442474 f helper makes signed same-site requests, using VGen's
  // own /commission/services and My VSONA listing semantics. No tokens are copied.
  const request=readModule(442474)?.f;
  if(typeof request!=='function')return result;
  if(force||cache?.store!==store||cache?.account!==account||Date.now()-cache.at>30_000){
   const at=Date.now(),promise=resources(store,account,request);
   cache={store,account,at,promise};
   void promise.then(response=>{if(cache?.promise===promise&&(!response.services||!response.characters))cache=undefined});
  }
  const snapshot=await cache.promise;
  if(accountOf(store)!==account)return {discoverySchema:schema};
  return {...result,...snapshot};
 };
}