import {tagNames,sameDraftField,type WorkValues} from './work-presets';
import {bulkDraft,bulkSelector} from './bulk-work-tags';
import {WorkUploadAdapter} from './work-upload-adapter';
import {workPresetResources} from './work-preset-resources';
import {nativeWorkId,sameWorkEditor,workEditorContext,type WorkEditorContext} from './work-editor-context';

export const nativeWorkKinds=['global','title','description','tags','discovery'] as const;
type NativeWorkKind=typeof nativeWorkKinds[number];
export type NativeWorkIdentity=WorkEditorContext&{stamp:string;bulk?:{ids:string[];before:string}};
export type TrustedWorkWrite={fieldId:string;scopeId:string;kind:NativeWorkKind;value:string;tagBefore?:string;expected:NativeWorkIdentity};
export type NativeWorkResult=string|{applied:string[];skipped:{field:string;reason:string}[]};
const fieldId=/^\d{1,12}$/;
const stamp=/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const unavailable=()=>Error('unavailable');

export function checkedTrustedWorkWrite(raw:unknown):TrustedWorkWrite|null{
 if(!raw||typeof raw!=='object')return null;
 const r=raw as Partial<TrustedWorkWrite>, e=r.expected;
 if(typeof r.fieldId!=='string'||!fieldId.test(r.fieldId)||typeof r.scopeId!=='string'||!fieldId.test(r.scopeId)
  ||!nativeWorkKinds.includes(r.kind)||typeof r.value!=='string'||r.value.length>(r.kind==='title'?250:r.kind==='global'?320000:100000)
  ||!e||typeof e.account!=='string'||!nativeWorkId.test(e.account)||(e.showcaseId!==null&&e.showcaseId!==''&&(typeof e.showcaseId!=='string'||!nativeWorkId.test(e.showcaseId)))
  ||(e.commissionId!==undefined&&(typeof e.commissionId!=='string'||!nativeWorkId.test(e.commissionId)))
  ||typeof e.stamp!=='string'||!stamp.test(e.stamp)||(r.kind==='global'||e.bulk!==undefined)!==(r.fieldId===r.scopeId))return null;
 if(r.tagBefore!==undefined&&(r.kind!=='tags'||typeof r.tagBefore!=='string'||r.tagBefore.length>100000||!validTagList(r.tagBefore)))return null;
 if(e.bulk!==undefined){
  const b=e.bulk;
  if(!b||!['tags','discovery'].includes(r.kind)||e.showcaseId!==''||e.commissionId!==undefined
   ||typeof b.before!=='string'||b.before.length>100000||!Array.isArray(b.ids)||!b.ids.length||b.ids.length>10000
   ||!b.ids.every(id=>typeof id==='string'&&nativeWorkId.test(id))||new Set(b.ids).size!==b.ids.length)return null;
 }
 return {fieldId:r.fieldId,scopeId:r.scopeId,kind:r.kind,value:r.value,...(typeof r.tagBefore==='string'?{tagBefore:r.tagBefore}:{}),expected:{...(e.bulk?{bulk:{ids:[...e.bulk.ids],before:e.bulk.before}}:{}),account:e.account,showcaseId:e.showcaseId??'',stamp:e.stamp,...(e.commissionId?{commissionId:e.commissionId}:{})}};
}

/** The stamp binds a mounted native editor, never authorizes writing on its own. */
export function trustedWorkIdentity(adapter:WorkUploadAdapter,store=adapter.store()):Omit<NativeWorkIdentity,'stamp'>|undefined{
 return workEditorContext(adapter,store?.getState?.());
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
function validTagList(text:string){try{const v=JSON.parse(text);return Array.isArray(v)&&v.every(x=>typeof x==='string')}catch{return false}}
/** Both editors share the before-state contract for relative tag gestures. Explicit preset replacement is separate. */
export function sameTagMembers(before:string,current:string){
 if(!validTagList(before)||!validTagList(current))return false;
 return JSON.stringify(tagNames(JSON.parse(before)).sort())===JSON.stringify(tagNames(JSON.parse(current)).sort());
}
/** Bundled into a self-contained MV3 executeScript function; no persistent write listeners. */
export async function executeTrustedWorkWrite(raw:unknown):Promise<NativeWorkResult>{
 const request=checkedTrustedWorkWrite(raw);
 if(!request||window!==window.top||location.origin!=='https://vgen.co')throw unavailable();
 const {fieldId,scopeId,kind,value,expected}=request;
 if(expected.bulk){
  const {ids,before}=expected.bulk;
  const find=()=>Array.from(document.querySelectorAll<HTMLElement>(bulkSelector))
   .filter(n=>n.dataset.nyaField===fieldId&&n.dataset.nyaKind===kind&&n.dataset.nyaWorkStamp===expected.stamp&&writable(n));
  const [body,extra]=find();
  if(!body||extra)throw unavailable();
  const read=()=>{
   const draft=bulkDraft(body);
   if(find()[0]!==body||draft?.kind!==kind||draft.account!==expected.account||JSON.stringify(ids)!==JSON.stringify(draft.ids))throw unavailable();
   return draft;
  };
  const draft=read();
  if(kind==='tags'?!sameTagMembers(request.tagBefore??before,draft.value):draft.value!==before)return 'fieldChanged';
  let verified:(value:string)=>boolean;
  try{verified=draft.apply(JSON.parse(value))}
  catch(error){if(error instanceof Error&&error.message==='limitTags')return 'limitTags';throw unavailable()}
  await new Promise(resolve=>setTimeout(resolve,16));
  const current=read();
  if(!verified(current.value))throw unavailable();
  return current.value;
 }
 const found=Array.from(document.querySelectorAll<HTMLElement>(WorkUploadAdapter.modalSelector))
  .filter(n=>n.dataset.nyaField===scopeId&&n.dataset.nyaKind==='global'&&n.dataset.nyaWorkStamp===expected.stamp);
 if(found.length!==1)throw unavailable();
 const adapter=new WorkUploadAdapter(found[0]),store=adapter.store(),outer=fieldFor(adapter,kind);
 function sameEditor(){
  const identity=trustedWorkIdentity(adapter);
  return !!store&&adapter.store()===store&&sameWorkEditor(identity,expected)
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
 else if(kind==='tags'){
  if(request.tagBefore!==undefined&&!sameTagMembers(request.tagBefore,JSON.stringify(adapter.read().tags)))return 'fieldChanged';
  await adapter.setTags(structure(value,'tags'));
 }
 else await adapter.applyDiscovery({values:structure(value,'discovery')});
 await new Promise(resolve=>setTimeout(resolve,0));
 if(!sameEditor())throw unavailable();
 const current=adapter.read({includeDiscovery:kind==='discovery'});
 const prop=kind==='discovery'?'discoveryValues':kind;
 const wanted:WorkValues=kind==='tags'?{tags:JSON.parse(value)}:kind==='discovery'?{discoveryValues:JSON.parse(value)}:{[kind]:value};
 if(!sameDraftField(prop,wanted,current))throw unavailable();
 return kind==='discovery'?JSON.stringify(current.discoveryValues):kind==='tags'?JSON.stringify(current.tags):current[kind];
}

