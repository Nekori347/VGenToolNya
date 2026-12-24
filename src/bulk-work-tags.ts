import {committedDiscoveryProps,walkAncestorProps} from './upload-adapter';
import {reactValue} from './stream-chat-adapter';
import {nativeWorkId} from './work-editor-context';
import {checkedTags,discoveryFromKeys,discoveryKeys,normalizeSchema,tagKey,type DiscoveryOption} from './work-presets';

export {workBulkSelector as bulkSelector} from './work-scan-surface';
const id=(s:unknown):s is string=>typeof s==='string'&&nativeWorkId.test(s);
const strings=(a:unknown):a is string[]=>Array.isArray(a)&&a.every(x=>typeof x==='string');
const same=(a:unknown,b:unknown)=>JSON.stringify(a)===JSON.stringify(b);
function requireValid(condition:unknown):asserts condition{if(!condition)throw Error('unavailable')}

// VGen owns both drafts. We only use the callbacks on the native field children,
// never the modal's submit callback, Redux state or any request endpoint.
export function bulkSearchPlan(current:string[],individual:string[][],limit:number,target:unknown){
 requireValid(strings(target));
 const next=checkedTags(target,limit);
 requireValid(same(next,target));
 const added=next.filter(t=>!current.some(c=>tagKey(c)===t));
 const removed=current.filter(t=>!next.includes(tagKey(t)));
 const kept=current.filter(t=>!removed.includes(t));
 for(const row of individual){
  if(new Set([...kept,...row,...added]).size>limit)throw Error('limitTags');
 }
 return {added,removed};
}
export function bulkDiscoveryPlan(raw:unknown,schema:DiscoveryOption[]){
 requireValid(raw&&typeof raw==='object');
 if(Array.isArray(raw)){
  requireValid(strings(raw)&&raw.length&&new Set(raw).size===raw.length);
  const incoming=raw;
  for(const key of incoming)requireValid(schema.flatMap(o=>o.variants.filter(v=>o.optionID+'_'+v.variantID===key)).length===1);
  const decoded=discoveryFromKeys(incoming,schema);
  requireValid(discoveryKeys(decoded).length===incoming.length);
  raw=decoded;
 }
 const entries=Object.entries(raw);
 requireValid(entries.length);
 for(const [key,value] of entries){
  const option=schema.find(o=>o.optionID===key);
  requireValid(option&&(option.allowMultipleSelections?strings(value)&&value.length&&new Set(value).size===value.length:typeof value==='string'));
  for(const variant of Array.isArray(value)?value:[value])requireValid(option.variants.some(v=>v.variantID===variant));
 }
 return entries;
}
/** Inspect only the current modal's declared React children, not DOM text or
 * rendered descendants. Field props belong to the installed native editor. */
function fieldProps(children:any[]){
 const matches:any[]=[],seen=new Set<object>();
 function visit(value:any,depth:number){
  if(depth>6||!value||typeof value!=='object'||seen.has(value))return;
  seen.add(value);
  if(Array.isArray(value)){for(const child of value)visit(child,depth);return;}
  const props=value.props;
  if(!props||typeof props!=='object')return;
  matches.push(props);
  visit(props.children,depth+1);
 }
 visit(children,0);
 return matches;
}
function search(fields:any[],ids:string[]){
 const inputs=fields.filter(input=>input.showSelectedTags===false&&typeof input.onChange==='function'&&Number.isInteger(input.tagLimit)&&input.tagLimit>0&&input.tagLimit<=20&&strings(input.initialTags));
 const rows=fields.filter(row=>id(row.showcaseID)&&strings(row.individualTags));
 const pills=fields.filter(p=>typeof p.tag==='string'&&typeof p.onRemoveTag==='function');
 requireValid(inputs.length===1&&same(rows.map(row=>row.showcaseID).sort(),ids));
 const input=inputs[0],limit=input.tagLimit,shared:string[]=input.initialTags;
 const unique=rows.map(row=>row.individualTags);
 const byTag=new Map(pills.map(p=>[p.tag,p]));
 requireValid(pills.length===shared.length&&byTag.size===pills.length&&new Set(shared).size===shared.length&&shared.every(tag=>byTag.has(tag)));
 return {kind:'tags' as const,limit,value:JSON.stringify(shared),apply(raw:unknown){
  const {added,removed}=bulkSearchPlan(shared,unique,limit,raw);
  for(const tag of removed)byTag.get(tag).onRemoveTag(tag);
  if(added.length)input.onChange(added);
  return (value:string)=>same(JSON.parse(value).map(tagKey).sort(),[...raw as string[]].sort());
 }};
}
function discovery(children:any[]){
 const fields=children.filter(field=>typeof field.onFormValueChange==='function'&&field.option!=null);
 requireValid(fields.length);
 const options=fields.map(field=>field.option);
 requireValid(options.every(o=>id(o?.optionID)&&Array.isArray(o.variants)&&o.variants.every(v=>id(v?.variantID))&&new Set(o.variants.map(v=>v.variantID)).size===o.variants.length));
 const schema=normalizeSchema(options);
 requireValid(schema.length===fields.length);
 const draft=Object.fromEntries(fields.map(f=>[f.option.optionID,f.selectedVariants]));
 return {kind:'discovery' as const,schema,value:JSON.stringify(draft),apply(raw:unknown){
  const changes=bulkDiscoveryPlan(raw,schema);
  for(const [key,value] of changes)fields.find(f=>f.option.optionID===key).onFormValueChange(key,value);
  return (value:string)=>{const result=JSON.parse(value);return changes.every(([key,v])=>same(result[key],v))};
 }};
}
export function bulkDraft(body:HTMLElement){
 try{
  if(!/^\/creator\/portfolio\/?$/.test(location.pathname)||!body.isConnected||!body.getClientRects().length||getComputedStyle(body).visibility==='hidden')return;
  const modal=body.closest('.ReactModal__Content,[class*="ModalBase__StyledReactModal"],.vg__sc-cf8b5bd2-0');
  if(!modal?.querySelector('[class*="BaseBulkEditShowcasesModal__FooterContainer"] button,.vg__sc-6475ca63-2 button'))return;
  const account=(reactValue(body,'store')??reactValue(document.querySelector('[class*="Navbar__"],[class*="NavBar__"],[class*="Header__"]'),'store'))?.getState?.()?.session?.userID;
  if(!id(account))return;
  const owner=walkAncestorProps(body,(_p,f)=>{
   const p=committedDiscoveryProps(f);
   return p?.showcases&&typeof p.onRequestClose==='function'?p:null;
  });
  if(owner?.isOpen!==true||!Array.isArray(owner.showcases)||!owner.showcases.length)return;
  if(owner.showcases.some(w=>!id(w?.showcaseID)||(w.userID&&w.userID!==account)))return;
  const ids:string[]=owner.showcases.map(w=>w.showcaseID).sort();
  if(new Set(ids).size!==ids.length)return;
  const fields:Array<ReturnType<typeof search>|ReturnType<typeof discovery>>=[];
  const seen=new Set<object>();
  walkAncestorProps(body,(_p,f)=>{
   const p=committedDiscoveryProps(f);
   if(p?.isOpen!==true||typeof p.onSave!=='function'||!Array.isArray(p.children)||seen.has(p))return;
   seen.add(p);
   const props=fieldProps(p.children);
   try{fields.push(search(props,ids));}catch{/* Not the search-tag field contract. */}
   try{fields.push(discovery(props));}catch{/* Not the discovery-tag field contract. */}
  });
  if(fields.length===1)return {...fields[0],account,ids};
 }catch{/* During initialization or unknown site versions, leave native fields alone. */}
}
