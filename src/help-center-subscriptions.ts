/** Help has a narrowly scoped public content script but deliberately no host
 * permission. tabs.query({url}) cannot enumerate its URLs. Register only after
 * the worker verifies the sender's top-level public Help route. Keep opaque
 * tab/document handles in trusted session storage across worker restarts. */
export function createHelpSubscriptions(){
 const key='helpPublicDocuments';let loaded:Promise<Map<number,string>>|undefined,tail:Promise<unknown>=Promise.resolve();
 const index=()=>loaded??=chrome.storage.session.get(key).then(value=>{
  const m=new Map<number,string>();
  for(const p of Array.isArray(value[key])?value[key]:[])if(Array.isArray(p)&&Number.isInteger(p[0])&&typeof p[1]==='string')m.set(p[0],p[1]);
  return m;
 }).catch(err=>{loaded=undefined;throw err});
 const write=<T>(fn:(m:Map<number,string>)=>T)=>{
  const run=tail.then(async()=>{const m=await index(),next=new Map(m),result=fn(next);
   if(result){await chrome.storage.session.set({[key]:[...next]});loaded=Promise.resolve(next)}
   return result;
  });tail=run.catch(()=>{});return run;
 };
 const forget=(id:number,doc?:string)=>write(m=>m.has(id)&&(!doc||m.get(id)===doc)&&m.delete(id));
 chrome.tabs.onRemoved.addListener(id=>{if(loaded)void forget(id).catch(()=>{})});
 return {
  remember:(id:number,doc?:string)=>!doc?Promise.resolve(false):write(m=>{if(m.get(id)===doc)return false;m.set(id,doc);return true}),
  async invalidate(){await tail;const registrations=[...await index()];
   await Promise.all(registrations.map(async([tab,documentId])=>{
    try{await chrome.tabs.sendMessage(tab,{type:'help-center-locale-invalidated'},{documentId})}
    catch{await forget(tab,documentId)}
   }));
  }
 };
}
