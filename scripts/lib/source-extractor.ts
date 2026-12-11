export type SourceEvidence={asset:string;property:string;component?:string;owners?:string[];module?:string;offset?:number};
/** Extract UI literal properties from public static JS. Never evaluate page code. */
export function decodeLiteral(raw:string){try{if(raw[0]==='"')return JSON.parse(raw);const body=raw.slice(1,-1);if(raw[0]==='`'&&body.includes('${'))return null;return body.replace(/\\(u[0-9a-fA-F]{4}|x[0-9a-fA-F]{2}|[nrt'"`\\])/g,(_,s)=>s[0]==='u'?String.fromCharCode(parseInt(s.slice(1),16)):s[0]==='x'?String.fromCharCode(parseInt(s.slice(1),16)):({n:'\n',r:'\r',t:'\t'}[s]||s))}catch{return null}}
export function extractUILiterals(code:string){
 const modules=[...code.matchAll(/(?:^|[,\[}])\s*((?:\d+\s*,\s*)+)[A-Za-z_$][\w$]*\s*=>\s*\{/g)].map(m=>({start:m.index,id:m[1].replace(/[,\s]+$/,''),owners:[] as string[],aliases:new Map<string,{text:string;offset:number}>()}));
 if(!modules.length)modules.push({start:0,id:'unscoped',owners:[],aliases:new Map()});
 for(let i=0;i<modules.length;i++){const body=code.slice(modules[i].start,modules[i+1]?.start??code.length);modules[i].owners=[...new Set([...body.matchAll(/displayName\s*:\s*["']([A-Za-z][A-Za-z0-9_]*)__[^"']+["']/g)].map(m=>m[1]))];const assignments=new Map<string,number>();for(const m of body.matchAll(/(?<![\w$.])([A-Za-z_$][\w$]*)\s*=(?!=|>)/g))assignments.set(m[1],(assignments.get(m[1])||0)+1);for(const m of body.matchAll(/(?:\b(?:let|const|var)\s+|,)\s*([A-Za-z_$][\w$]*)\s*=\s*("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`)/g)){const text=decodeLiteral(m[2]);if(assignments.get(m[1])===1&&typeof text==='string'&&text.length>=2&&text.length<=350&&/[A-Za-z]/.test(text)&&!/^https?:|^data:/.test(text))modules[i].aliases.set(m[1],{text,offset:modules[i].start+m.index})}}
 const entries=new Map<string,{text:string;property:string;offset:number;module:string;owners:string[]}>();
 // Stream's published English resource is a semantic source, not an English-text heuristic.
 for(const match of code.matchAll(/JSON\.parse\(("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')\)/g)){try{const raw=decodeLiteral(match[1]);if(typeof raw!=='string')continue;const resource=JSON.parse(raw);if(resource['Message deleted']!=='Message deleted'||resource['Add a comment']!=='Add a comment')continue;const owner=[...modules].reverse().find(m=>m.start<=match.index)||modules[0];for(const [key,text]of Object.entries(resource)){if(typeof text!=='string'||text.length>350||!text.trim())continue;entries.set('stream|'+key,{text,property:'Stream-English-resource:'+key,offset:match.index,module:owner.id,owners:['StreamUI']})}}catch{}}

 const props=/(?:\b(text|label|placeholder|title|children|heading|subtitle|bannerCopy|emptyText|buttonText|description|TITLE|DESCRIPTION|NOTE|NOTIFICATION_TAGLINE|BUTTON_TEXT|LABEL|PLACEHOLDER)|["'](text|label|placeholder|title|children|heading|subtitle|bannerCopy|emptyText|buttonText|description|aria-label|TITLE|DESCRIPTION|NOTE|NOTIFICATION_TAGLINE)["'])\s*:\s*/g;
 let moduleIndex=0;
 for(const match of code.matchAll(props)){
  while(modules[moduleIndex+1]?.start<=match.index)moduleIndex++;
  const owner=modules[moduleIndex],start=match.index+match[0].length,first=code[start],array=first==='[';
  const alias=code.slice(start,start+100).match(/^([A-Za-z_$][\w$]*)\s*(?=[,}])/),definition=alias?owner.aliases.get(alias[1]):null;if(definition){const property=(match[1]||match[2])+'(alias:'+alias[1]+')';entries.set(owner.start+'|'+property+'|'+definition.text,{text:definition.text,property,offset:definition.offset,module:owner.id,owners:owner.owners});continue}
  let depth=0;
  for(let i=start;i<Math.min(code.length,start+5000);i++){
   const c=code[i];if(depth===0&&',;}'.includes(c))break;if(depth===0&&c==='='&&code[i+1]==='>')break;
   if(c==='"'||c==="'"||c==='`'){const offset=i;let end=i+1;for(;end<code.length;end++){if(code[end]==='\\'){end++;continue}if(code[end]===c)break}const value=decodeLiteral(code.slice(i,end+1));i=end;
    if(depth!==(array?1:0)||typeof value!=='string')continue;const text=value.replace(/\s+/g,' ').trim();if(text.length>=2&&text.length<=350&&/[A-Za-z]/.test(text)&&!/^https?:|^data:/.test(text)){const property=match[1]||match[2];entries.set(owner.start+'|'+property+'|'+text,{text,property,offset,module:owner.id,owners:owner.owners})}continue;
   }
   if('([{'.includes(c))depth++;if(')]}'.includes(c)){if(!depth)break;depth--}
  }
 }
 // NotificationNavMenu builds its native category list with concat, outside JSX children.
 for(const match of code.matchAll(/filters:\([^]{0,800}?\.concat\(\[((?:[^\]\\]|\\.)*)\]\)/g)){const owner=[...modules].reverse().find(m=>m.start<=match.index)||modules[0];if(!owner.owners.some(name=>['NotificationNavMenu','NotificationList'].includes(name)))continue;for(const literal of match[1].matchAll(/"(?:[^"\\]|\\.)*"/g)){const text=decodeLiteral(literal[0]);if(typeof text==='string')entries.set(owner.start+'|notification-category|'+text,{text,property:'NotificationNavMenu.filters',offset:match.index+literal.index,module:owner.id,owners:['NotificationNavMenu']})}}
 // ServiceStatusSelect renders a public computed-key caption map, rather than JSX literal children.
 for(const match of code.matchAll(/\[[A-Za-z_$][\w$.]*\.STATUSES\.[A-Z_]+\]\s*:\s*("(?:[^"\\]|\\.)*")/g)){const text=decodeLiteral(match[1]);if(typeof text!=='string'||!text.startsWith('Status: '))continue;const owner=[...modules].reverse().find(m=>m.start<=match.index)||modules[0];entries.set(owner.start+'|status|'+text,{text,property:'enum:STATUSES-caption',offset:match.index,module:owner.id,owners:owner.owners})}
 // Settings native tabs are an enum map passed to a parser, rather than JSX literals.
 for(const match of code.matchAll(/\b(ACCOUNT|INVOICES|NOTIFICATIONS|PAYMENTS|SAFETY):("(?:[^"\\]|\\.)*")/g)){const owner=[...modules].reverse().find(m=>m.start<=match.index)||modules[0];if(!owner.owners.includes('settings'))continue;const text=decodeLiteral(match[2]);if(typeof text==='string')entries.set(owner.start+'|settings-tab|'+text,{text,property:'SettingsTabs.enum:'+match[1],offset:match.index,module:owner.id,owners:['settings']})}
 return [...entries.values()];
}
export function publicAssetURL(value:string){try{const u=new URL(value);return !u.search&&!u.hash&&((u.origin==='https://vgen.co'&&/^\/_next\/static\/.+\.(?:js|json)$/.test(u.pathname))||(u.origin==='https://assets.vgen.co'&&/^\/[a-zA-Z0-9_-]+\/_next\/static\/.+\.(?:js|json)$/.test(u.pathname)))?u.href:null}catch{return null}}
