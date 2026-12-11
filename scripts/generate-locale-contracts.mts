import {mkdir,writeFile} from 'node:fs/promises';
import {componentCatalog,layoutModes,layoutProperties} from '../src/locale/contracts';
import {chinesePack,dateOptions,englishPack,fontPattern,formatKeys,formatVersion,idPattern,makeTemplate,numberOptions,sizePattern,versionPattern} from '../src/locale/packs';

const size={type:'string',pattern:sizePattern,description:'0 or px/em/rem/ch/%; maximum 1440 px or 100 of other units'};
const scale={type:'number',minimum:.55,maximum:2};
const lineHeight={type:'number',minimum:.8,maximum:3};
const shape=(properties:object)=>({type:'object',additionalProperties:false,properties});
const modes=(properties:readonly string[])=>shape(Object.fromEntries(layoutModes.map(mode=>[
 mode,shape(Object.fromEntries(properties.map(key=>[key,key==='displayMode'||key==='secondaryFontScale'?mode==='bilingual'?rules[key]:false:rules[key]]))),
])));
const rules=Object.fromEntries(Object.entries(layoutProperties).map(([key,rule])=>[key,typeof rule!=='string'?{enum:rule}:rule==='size'?size:rule==='scale'?scale:lineHeight]));
const role=shape({families:{type:'array',maxItems:8,items:{type:'string',pattern:fontPattern}},scale,lineHeight,synthesis:{const:'none'}});
const dateEnums:Record<string,string[]>={
 year:['numeric','2-digit'],day:['numeric','2-digit'],month:['numeric','2-digit','long','short','narrow'],
 weekday:['long','short','narrow'],era:['long','short','narrow'],hour:['numeric','2-digit'],
 minute:['numeric','2-digit'],second:['numeric','2-digit'],hourCycle:['h11','h12','h23','h24'],
 dateStyle:['full','long','medium','short'],timeStyle:['full','long','medium','short'],
};
const dateProps=Object.fromEntries(dateOptions.map(key=>[key,key==='hour12'?{type:'boolean'}:dateEnums[key]?{enum:dateEnums[key]}:{type:'string'}]));
const numberProps=Object.fromEntries(numberOptions.map(key=>[key,key==='useGrouping'?{anyOf:[{type:'boolean'},{enum:['auto','always','min2']}] }:key.startsWith('minimum')||key.startsWith('maximum')?{type:'integer',minimum:0}:key==='notation'?{enum:['standard','scientific','engineering','compact']}:key==='signDisplay'?{enum:['auto','never','always','exceptZero','negative']}:key==='compactDisplay'?{enum:['short','long']}:{type:'string'}]));
const manifest={
 ...shape({formatVersion:{const:formatVersion},id:{type:'string',pattern:idPattern},locale:{type:'string',description:'BCP 47 language tag validated by Intl'},name:{type:'string',minLength:1,maxLength:100},version:{type:'string',pattern:versionPattern,maxLength:60},catalogRevision:{type:'integer',minimum:1},author:{type:'string',maxLength:200},direction:{enum:['ltr','rtl']}}),
 required:['formatVersion','id','locale','name','version','catalogRevision','direction'],
};
const optionSchemas:Record<string,object>={};
const componentSchemas=Object.fromEntries(Object.entries(componentCatalog).map(([id,item])=>{
 const key=item.properties.join(',');
 if(!optionSchemas[key])optionSchemas[key]=modes(item.properties);
 return [id,{description:item.target,$ref:'#/$defs/'+key}];
}));
const schema={
 $schema:'https://json-schema.org/draft/2020-12/schema',
 title:'VGenToolNya language pack',type:'object',additionalProperties:false,$defs:optionSchemas,
 required:['manifest','messages','formats','typography','layout'],
 properties:{
  manifest,
  messages:{type:'object',additionalProperties:{type:['string','null'],maxLength:8000}},
  formats:shape(Object.fromEntries(formatKeys.map(key=>[key,shape(key==='number'?numberProps:dateProps)]))),
  typography:shape({native:role,secondary:role,extension:role}),
  layout:{type:'object',properties:componentSchemas,additionalProperties:{type:'object',description:'Unrecognized IDs are ignored for backward compatibility'}},
  reference:{type:'object',description:'Authoring hints. Ignored by the extension.'},
 },
};
const json=(value:unknown)=>JSON.stringify(value,null,2)+'\n';
await mkdir('schemas',{recursive:true});
await mkdir('locales/templates',{recursive:true});
await writeFile('schemas/locale-pack.schema.json',json(schema));
await writeFile('locales/templates/VGenToolNya.en-US.json',json(makeTemplate(englishPack)));
for(const id of Object.keys(chinesePack.layout))if(!Object.hasOwn(componentCatalog,id))throw Error('Unknown built-in component: '+id);
