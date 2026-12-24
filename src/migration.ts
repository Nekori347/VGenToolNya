import {newImportedClient} from './client-binding';
import {parseWorkPreset,adaptLegacyWorkPreset} from './work-preset-backup';
import {workKinds,type WorkKind} from './work-presets';
import {inspectUserBackup,userDataFormat} from './user-data';
import {isActivePreset,mergeImport,Config} from './core';
function stable(value:any):string{if(Array.isArray(value))return '['+value.map(stable).join(',')+']';if(value&&typeof value==='object')return '{'+Object.keys(value).sort().map(k=>JSON.stringify(k)+':'+stable(value[k])).join(',')+'}';return JSON.stringify(value)}
async function readLegacyImport(text:string){
 const data=JSON.parse(text);if(data?.format!=='vgen-nya.legacy-export')return data;
 if(data.schemaVersion!==1||!data.payload||!['vgen-toolkit','vgen-tag-quick'].includes(data.source?.id))throw Error('旧导出文件版本或来源不支持');
 const unsigned={format:data.format,schemaVersion:data.schemaVersion,source:data.source,bridgeVersion:data.bridgeVersion,exportedAt:data.exportedAt,payload:data.payload};const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(stable(unsigned)));const digest=[...new Uint8Array(bytes)].map(b=>b.toString(16).padStart(2,'0')).join('');if(data.integrity?.algorithm!=='SHA-256'||data.integrity.digest!==digest)throw Error('旧导出文件校验失败，尚未修改当前数据');
 const payload=Object.fromEntries(Object.entries(data.payload).map(([key,value])=>[key,typeof value==='string'?JSON.parse(value):value]));return payload;
}

function replacementKinds(data:any){
 const kinds=new Set<string>();
 if(Array.isArray(data?.presets))for(const p of data.presets)if(isActivePreset(p))kinds.add(p.kind);
 if(!data||data.config)return kinds;
 const legacy=data.legacy||{};
 const source=(alias:string,key:string)=>data[alias]||(Object.hasOwn(data,key)?data[key]:legacy[key]);
 for(const [alias,key,kind]of [['groups','vgen-tag-presets-v1','tags'],['discoveryPresets','vgen-discovery-presets-v1','discovery'],['globalPresets','vgen-global-presets-v1','global']])if(Array.isArray(source(alias,key)))kinds.add(kind);
 const copies=source('copyPresets','vgen-copy-presets-v1');
 for(const kind of ['title','description'])if(Array.isArray(copies?.[kind]))kinds.add(kind);
 return kinds;
}
const record=(x:unknown):x is Record<string,any>=>!!x&&typeof x==='object'&&!Array.isArray(x);
const aliases={groups:'vgen-tag-presets-v1',discoveryPresets:'vgen-discovery-presets-v1',globalPresets:'vgen-global-presets-v1',copyPresets:'vgen-copy-presets-v1'} as const;
const legacyKeys=[...Object.values(aliases),'vgen-toolkit-frequent-clients-v1','vgen-toolkit-settings-v2','vgen-tag-quick-v3-settings'];
const invalid=()=>{throw Error('请检查旧备份格式或版本，未写入任何数据')};
function validateLegacy(data:any){
 if(!record(data)||data.format!==undefined||data.type!==undefined||data.schemaVersion!==undefined||
 !['clients','presets','config','settings',...Object.keys(aliases),...legacyKeys].some(k=>Object.hasOwn(data,k))&&!(record(data.legacy)&&legacyKeys.some(k=>Object.hasOwn(data.legacy,k))))invalid();
 for(const key of ['legacy','config','settings'])if(data[key]!==undefined&&!record(data[key]))invalid();
 if(data.presets!==undefined)inspectUserBackup({format:userDataFormat,schemaVersion:1,presets:data.presets});
 const legacy={...data.legacy};
 for(const k of legacyKeys)if(Object.hasOwn(data,k))legacy[k]=data[k];
 for(const [alias,k]of Object.entries(aliases))if(data[alias]!==undefined)legacy[k]=data[alias];
 let unstable=0;
 const seen=new Set<string>();
 const checkRows=(kind:WorkKind,value:unknown)=>{
  if(value===undefined||value===null)return;
  if(!Array.isArray(value))return invalid();
  for(const row of value){
   if(!record(row)||row.id!==undefined&&typeof row.id!=='string')return invalid();
   const id=row.id?.trim();
   if(id){if(seen.has(id))invalid();seen.add(id)}else unstable++;
   parseWorkPreset(adaptLegacyWorkPreset(kind,{...row,id:id||'missing-legacy-id'}));
  }
 };
 if(!data.config){
  for(const [alias,kind] of [['groups','tags'],['discoveryPresets','discovery'],['globalPresets','global']] as const)checkRows(kind,legacy[aliases[alias]]);
  const copies=legacy[aliases.copyPresets];if(copies!=null&&!record(copies))invalid();
  for(const kind of ['title','description'] as const)checkRows(kind,copies?.[kind]);
 }
 const clients=data.clients??(!data.config?legacy['vgen-toolkit-frequent-clients-v1']:undefined);
 if(clients!==undefined&&(!Array.isArray(clients)||clients.some(c=>!record(c)||typeof(c.username||c.handle||c.slug)!=='string'||c.id!==undefined&&typeof c.id!=='string')))invalid();
 return unstable;
}
export async function legacyImportCanReplace(text:string){const d=await readLegacyImport(text);validateLegacy(d);return replacementKinds(d).size>0}
export async function previewLegacyImport(cfg:Config,text:string){
 const data=await readLegacyImport(text),unstable=validateLegacy(data);
 adapt(cfg,data,false);return {unstable,allowOverwrite:replacementKinds(data).size>0};
}
export async function importData(cfg:Config,text:string,overwrite=false){
 const data=await readLegacyImport(text);validateLegacy(data);const next=adapt(cfg,data,overwrite);
 const key='vgen-toolkit-frequent-clients-v1';
 if(Array.isArray(data.clients)||!data.config&&Array.isArray(Object.hasOwn(data,key)?data[key]:data.legacy?.[key]))next.clients=next.clients.map(newImportedClient);
 return next;
}
function adapt(cfg:Config,data:any,overwrite:boolean){
 const kinds=overwrite?replacementKinds(data):new Set<string>();
 const retained=cfg.presets.filter(p=>!kinds.has(p.kind));
 const next=mergeImport({...cfg,presets:retained},data);
 const before=new Map(cfg.presets.map(p=>[p.id,p.kind]));
 for(const p of next.presets)if(before.has(p.id)&&before.get(p.id)!==p.kind)throw Error('Preset ID is already used by another preset category');
 // Only normalize resources supplied by this migration; an unrelated historical row is not an import failure.
 const retainedById=new Map(retained.map(p=>[p.id,p]));
 next.presets=next.presets.map(p=>(workKinds as readonly string[]).includes(p.kind)&&JSON.stringify(p)!==JSON.stringify(retainedById.get(p.id))?parseWorkPreset(p):p);
 return next;
}
