export const blockListURL='https://vgen.co/settings?section=safety';
export const blockListFileSpec={format:'VGenToolNya-block-list',schemaVersion:2,entryLimit:5000,handleCodePoints:64,encoding:'UTF-8',indent:2} as const;
export const blockListFormat=blockListFileSpec.format;
export const blockListEntryLimit=blockListFileSpec.entryLimit;
export const blockListHandleLimit=blockListFileSpec.handleCodePoints;
// Bound the UTF-8 bytes of the existing formatted share format, not just row count.
const worstLabel='\u{10400}'.repeat(blockListHandleLimit);
const worstRow={userID:'00000000-0000-0000-0000-000000000000',handle:worstLabel};
const utf8=new TextEncoder();
const serialize=(identities:readonly BlockIdentity[])=>JSON.stringify({format:blockListFormat,schemaVersion:blockListFileSpec.schemaVersion,identities,scope:'complete'},null,blockListFileSpec.indent);
const oneRowBytes=utf8.encode(serialize([worstRow])).length;
const eachAdditionalRowBytes=utf8.encode(serialize([worstRow,worstRow])).length-oneRowBytes;
export const blockListByteLimit=oneRowBytes+(blockListEntryLimit-1)*eachAdditionalRowBytes+3; // optional UTF-8 BOM
const handlePattern=/^[\p{L}\p{N}][\p{L}\p{N}\p{M}_-]*$/u;
export type BlockIdentity={userID:string;handle?:string};
export const isBlockUserID=(value:unknown):value is string=>typeof value==='string'&&/^[a-f\d]{8}-(?:[a-f\d]{4}-){3}[a-f\d]{12}$/i.test(value);
export function blockDisplayHandle(value:unknown){
 return typeof value==='string'&&value.length<=blockListHandleLimit*2&&[...value].length<=blockListHandleLimit&&handlePattern.test(value)?value:undefined;
}
export function identityBlockListFile(source:unknown){
 if(!Array.isArray(source)||source.length>blockListEntryLimit)throw Error('Invalid VGen block-list format');
 const byID=new Map<string,BlockIdentity>();
 for(const value of source){
  if(!isBlockUserID(value?.userID))throw Error('Invalid VGen block-list identity');
  const userID=value.userID.toLowerCase(),handle=blockDisplayHandle(value.handle);
  if(!byID.has(userID))byID.set(userID,handle?{userID,handle}:{userID});
 }
 return {format:blockListFormat,schemaVersion:blockListFileSpec.schemaVersion,identities:[...byID.values()]} as const;
}
export type BlockListFile=ReturnType<typeof identityBlockListFile>;
export function inspectBlockList(value:any):BlockListFile{
 if(value?.format!==blockListFormat||value.schemaVersion!==blockListFileSpec.schemaVersion)throw Error('Invalid VGen block-list format');
 return identityBlockListFile(value.identities);
}
export function blockListShareJSON(value:unknown){
 const file=inspectBlockList(value);
 const text=serialize(file.identities);
 if(utf8.encode(text).length>blockListByteLimit)throw Error('Invalid VGen block-list file size');
 return text;
}
export function inspectBlockListForPreview(value:any){
 if(value?.format!==blockListFormat||value.schemaVersion!==blockListFileSpec.schemaVersion||!Array.isArray(value.identities)||value.identities.length>blockListEntryLimit)throw Error('Invalid VGen block-list format');
 const valid:unknown[]=[];
 const invalid:{handle?:string;state:'invalid'}[]=[];
 for(const row of value.identities){
  if(isBlockUserID(row?.userID))valid.push(row);
  else invalid.push({handle:blockDisplayHandle(row?.handle),state:'invalid'});
 }
 return {file:identityBlockListFile(valid),invalid};
}
export function isNativeBlockListURL(input:URL|string){
 try{
  const url=typeof input==='string'?new URL(input):input;
  if(url.origin!=='https://vgen.co'||url.username||url.password||url.pathname!=='/settings'||(url.hash&&url.hash!=='#block-list'))return false;
  const sections=url.searchParams.getAll('section');
  if(sections.length!==1||sections[0]!=='safety')return false;
  // Destination semantics are set solely by the section. VGen's campaign tags
  // and a local jump to the block-list accordion are equivalent navigation.
  return [...url.searchParams.keys()].every(key=>key==='section'||/^(utm_(source|medium|campaign|id|content|term))$/.test(key));
 }catch{return false}
}
export function findNativeBlockList(doc:Document){
 if(!isNativeBlockListURL(doc.URL))return;
 // The installed panel identifies the current UI instance. This is only a
 // locator: the injected stage still authenticates the committed native root.
 let current:HTMLElement|undefined;
 for(const section of doc.querySelectorAll<HTMLElement>('[class*="settings__Container"] #block-list')){
  if(!section.isConnected||!section.checkVisibility({checkVisibilityCSS:true}))continue;
  const panel=section.querySelector(':scope > .accordionSectionHeader > [data-nya-block-panel]');
  if(!panel?.shadowRoot)continue;
  if(current)return;
  current=section;
 }
 return current;
}
export type BlockListFailure='unavailable'|'incomplete'|'accountChanged'|'writeUnavailable'|'expired';
export function blockListFailure(value:unknown):BlockListFailure{
 return value==='incomplete'||value==='accountChanged'||value==='writeUnavailable'||value==='expired'?value:'unavailable';
}
