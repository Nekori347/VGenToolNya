import type {DisplayMode} from './contracts';
import {activePack,chinesePack,englishPack,fontPattern,fontStack,validateLayoutValue,type LocalePreferences,type TypographyRole} from './packs';
import {renderMessage} from './resources';

const names={trigger:'language.menu',settings:'settings.title',original:'language.original',localized:'language.localized',bilingual:'language.bilingual'} as const;
export type HelpRole={family:string;scale?:number;lineHeight?:number;synthesis?:'none'};
export type HelpDisplay={displayMode:DisplayMode;locale:string;dir?:'ltr'|'rtl';labels?:Record<keyof typeof names,string>;roles?:Partial<Record<'native'|'secondary'|'extension',HelpRole>>};
const validFont=new RegExp(fontPattern,'u');
export function helpLocaleProjection(config:LocalePreferences):HelpDisplay{
 const pack=activePack(config),locale=pack.manifest.locale;
 const role=(input:TypographyRole|undefined,helpFallback=false):HelpRole|undefined=>{
  if(!input||typeof input!=='object')return {family:'inherit'};
  const families=Array.isArray(input.families)?input.families.filter(x=>typeof x==='string'&&validFont.test(x)).slice(0,8):[];
  // The bundled fallback covers CJK glyphs absent from the project's ordinary UI
  // subset. Only the stock Chinese pack opts into this extra face. Custom
  // packs own the order of their fallbacks, even when they also use Sarasa.
  if(helpFallback&&pack===chinesePack&&families.includes('Nya Sarasa UI SC')&&!families.includes('Nya Help Sans SC'))families.splice(families.indexOf('Nya Sarasa UI SC')+1,0,'Nya Help Sans SC');
  return {family:fontStack({families})||'inherit',...(validateLayoutValue('fontScale',input.scale)?{scale:input.scale}:{}),...(validateLayoutValue('lineHeight',input.lineHeight)?{lineHeight:input.lineHeight}:{}),...(input.synthesis==='none'?{synthesis:'none' as const}:{})};
 };
 const labels=Object.fromEntries(Object.entries(names).map(([key,id])=>{
  const k='extension.'+id;
  const label=key==='localized'&&/^zh(?:-|$)/i.test(locale)?pack.manifest.name:renderMessage(pack,k)??renderMessage(englishPack,k)??id;
  return [key,String(label).slice(0,160)];
 })) as NonNullable<HelpDisplay['labels']>;
 return {displayMode:config.displayMode,locale,dir:pack.manifest.direction==='rtl'?'rtl':'ltr',labels,roles:{
  native:role(pack.typography.native,true),secondary:role(pack.typography.secondary,true),extension:role(pack.typography.extension??englishPack.typography.extension)
 }};
}
