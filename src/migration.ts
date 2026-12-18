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
export async function legacyImportCanReplace(text:string){return replacementKinds(await readLegacyImport(text)).size>0}
export async function importData(cfg:Config,text:string,overwrite=false){
 const data=await readLegacyImport(text),kinds=overwrite?replacementKinds(data):new Set<string>();
 const retained=cfg.presets.filter(p=>!kinds.has(p.kind));
 const next=mergeImport({...cfg,presets:retained},data);
 const before=new Map(cfg.presets.map(p=>[p.id,p.kind]));
 for(const p of next.presets)if(before.has(p.id)&&before.get(p.id)!==p.kind)throw Error('Preset ID is already used by another preset category');
 return next;
}
