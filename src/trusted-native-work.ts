import {WorkUploadAdapter} from './work-upload-adapter';
import {workPresetResources} from './work-preset-resources';

export const nativeWorkKinds=['global','title','description','tags','discovery'] as const;
type NativeWorkKind=typeof nativeWorkKinds[number];
export type NativeWorkIdentity={account:string;showcaseId:string|null;stamp:string};
export type TrustedWorkWrite={fieldId:string;scopeId:string;kind:NativeWorkKind;value:string;expected:NativeWorkIdentity};
export type NativeWorkResult=string|{applied:string[];skipped:{field:string;reason:string}[]};
const nativeId=/^[\w-]{1,128}$/;
const fieldId=/^\d{1,12}$/;
const stamp=/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const unavailable=()=>Error('unavailable');

export function checkedTrustedWorkWrite(raw:unknown):TrustedWorkWrite|null{
 if(!raw||typeof raw!=='object')return null;
 const r=raw as Partial<TrustedWorkWrite>, e=r.expected;
 if(typeof r.fieldId!=='string'||!fieldId.test(r.fieldId)||typeof r.scopeId!=='string'||!fieldId.test(r.scopeId)
  ||!nativeWorkKinds.includes(r.kind)||typeof r.value!=='string'||r.value.length>(r.kind==='title'?250:r.kind==='global'?320000:100000)
  ||!e||typeof e.account!=='string'||!nativeId.test(e.account)||(e.showcaseId!==null&&(typeof e.showcaseId!=='string'||!nativeId.test(e.showcaseId)))
  ||typeof e.stamp!=='string'||!stamp.test(e.stamp)||(r.kind==='global')!==(r.fieldId===r.scopeId))return null;
 return {fieldId:r.fieldId,scopeId:r.scopeId,kind:r.kind,value:r.value,expected:{account:e.account,showcaseId:e.showcaseId,stamp:e.stamp}};
}

/** The stamp binds a mounted native editor, never authorizes writing on its own. */
export function trustedWorkIdentity(adapter:WorkUploadAdapter,store=adapter.store()):Omit<NativeWorkIdentity,'stamp'>|undefined{
 const state=store?.getState?.(),showcase=state?.showcase,body=showcase?.body,account=state?.session?.userID,id=body?.showcaseID;
 if(showcase?.isModalOpen!==true||!body||!adapter.isOpen()||typeof account!=='string'||!nativeId.test(account)
  ||(body.userID&&body.userID!==account)||(id&&(!body.userID||typeof id!=='string'||!nativeId.test(id))))return;
 return {account,showcaseId:id||null};
}
function fieldFor(adapter:WorkUploadAdapter,kind:NativeWorkKind):HTMLElement|null{
 if(kind==='global')return adapter.surface;
 if(kind==='title')return adapter.findTitleInput();
 if(kind==='description')return adapter.findDescriptionEditor();
 if(kind==='tags')return adapter.findTagInput();
 return adapter.findDiscoverySection();
}
function writable(element:HTMLElement){
 if(!element?.isConnected||element.matches(':disabled,[readonly],[aria-disabled=true],[data-slate-readonly=true]')
  ||element.closest('fieldset[disabled],[aria-disabled=true],[aria-readonly=true],[inert]'))return false;
 const root=element.getRootNode();
 if(root instanceof ShadowRoot&&root.host.closest('fieldset[disabled],[aria-disabled=true],[aria-readonly=true],[inert]'))return false;
 return !element.hasAttribute('contenteditable')||element.getAttribute('contenteditable')!=='false';
}
function structure(value:string,which:'tags'|'discovery'|'global'){
 const parsed=JSON.parse(value);
 if(which==='tags'? !Array.isArray(parsed)||parsed.some(x=>typeof x!=='string'):which==='discovery'?
  !parsed||typeof parsed!=='object':!parsed||typeof parsed!=='object'||Array.isArray(parsed))throw unavailable();
 return parsed;
}
/** Bundled into a self-contained MV3 executeScript function; no persistent write listeners. */
export async function executeTrustedWorkWrite(raw:unknown):Promise<NativeWorkResult>{
 const request=checkedTrustedWorkWrite(raw);
 if(!request||window!==window.top||location.origin!=='https://vgen.co')throw unavailable();
 const {fieldId,scopeId,kind,value,expected}=request;
 const found=Array.from(document.querySelectorAll<HTMLElement>(WorkUploadAdapter.modalSelector))
  .filter(n=>n.dataset.nyaField===scopeId&&n.dataset.nyaKind==='global'&&n.dataset.nyaWorkStamp===expected.stamp);
 if(found.length!==1)throw unavailable();
 const adapter=new WorkUploadAdapter(found[0]),store=adapter.store(),outer=fieldFor(adapter,kind);
 function sameEditor(){
  const identity=trustedWorkIdentity(adapter);
  return !!store&&adapter.store()===store&&!!identity&&identity.account===expected.account&&identity.showcaseId===expected.showcaseId
   &&adapter.surface.dataset.nyaWorkStamp===expected.stamp&&adapter.surface.dataset.nyaField===scopeId
   &&adapter.surface.getClientRects().length>0&&getComputedStyle(adapter.surface).visibility!=='hidden'&&outer===fieldFor(adapter,kind)&&outer?.dataset.nyaField===fieldId
   &&outer.dataset.nyaKind===kind&&writable(outer);
 }
 if(!sameEditor())throw unavailable();
 if(kind==='global'){
  const parsed=structure(value,'global');
  const fieldWritable=(key:string)=>{
   if(!sameEditor())throw unavailable();
   const n=fieldFor(adapter,key==='title'||key==='description'||key==='tags'||key==='discovery'?key:'global');
   return writable(n);
  };
  const result=await adapter.applyCombination(parsed,workPresetResources(),fieldWritable); if(!sameEditor())throw unavailable(); return result;
 }
 if(kind==='title')await adapter.applyText('title',value);
 else if(kind==='description')await adapter.applyText('description',value.startsWith('[')?value:JSON.stringify([{type:'paragraph',children:[{text:value}]}]));
 else if(kind==='tags')await adapter.setTags(structure(value,'tags'));
 else await adapter.applyDiscovery({values:structure(value,'discovery')});
 await new Promise(resolve=>setTimeout(resolve,0));
 if(!sameEditor())throw unavailable();
 const current=adapter.read({includeDiscovery:kind==='discovery'});
 if(kind==='title'&&current.title!==value&&!outer.isContentEditable)throw Error('unavailable');
 return kind==='discovery'?JSON.stringify(current.discoveryValues):kind==='tags'?JSON.stringify(current.tags):current[kind];
}

