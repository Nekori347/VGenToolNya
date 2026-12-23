export const scriptLanguages={
 latin:['Latin',/\p{Script=Latin}/u],
 chinese:['Chinese',/\p{Script=Han}/u],
 japanese:['Japanese',/[\p{Script=Hiragana}\p{Script=Katakana}]/u],
 korean:['Korean',/\p{Script=Hangul}/u],
 cyrillic:['Cyrillic',/\p{Script=Cyrillic}/u],
 greek:['Greek',/\p{Script=Greek}/u],
 arabic:['Arabic',/\p{Script=Arabic}/u],
 hebrew:['Hebrew',/\p{Script=Hebrew}/u],
 thai:['Thai',/\p{Script=Thai}/u],
 devanagari:['Devanagari',/\p{Script=Devanagari}/u],
 bengali:['Bengali',/\p{Script=Bengali}/u],
 armenian:['Armenian',/\p{Script=Armenian}/u],
 georgian:['Georgian',/\p{Script=Georgian}/u],
} as const;
export type ScriptLanguage=keyof typeof scriptLanguages;
export type ChatLanguageMode='allow'|'block';
export const defaultAllowedScripts:ScriptLanguage[]=['latin'];
export const defaultBlockedScripts:ScriptLanguage[]=[];
export function configuredScripts(value:unknown,fallback:ScriptLanguage[]):ScriptLanguage[]{
 return Array.isArray(value)?[...new Set(value.filter((name):name is ScriptLanguage=>typeof name==='string'&&Object.hasOwn(scriptLanguages,name)))]:[...fallback];
}
const letter=/\p{Letter}/u;
const neutral=/[\p{Emoji}]/u;
const script=/\p{Script=Common}|\p{Script=Inherited}/u;
export function detectedScripts(value:string):Set<ScriptLanguage|'other'>{
 const result=new Set<ScriptLanguage|'other'>();
 const kana=scriptLanguages.japanese[1].test(value);
 for(const character of value){
  if(!letter.test(character)||neutral.test(character)||script.test(character))continue;
  const match=(Object.entries(scriptLanguages) as [ScriptLanguage,readonly [string,RegExp]][]).find(([,pattern])=>pattern[1].test(character))?.[0]??'other';
  result.add(kana&&match==='chinese'?'japanese':match);
 }
 return result;
}
export function needsLanguageWarning(value:string,mode:ChatLanguageMode,expected:ScriptLanguage[]):boolean{
 const actual=detectedScripts(value);
 return mode==='allow'?(actual.size>0&&[...actual].some(language=>language==='other'||!expected.includes(language))):
  expected.some(language=>actual.has(language));
}


export type ScriptMemberIntent={field:'chatAllowedScripts'|'chatBlockedScripts';op:'add'|'remove';member:ScriptLanguage};
export function applyScriptMember(current:{chatAllowedScripts:ScriptLanguage[];chatBlockedScripts:ScriptLanguage[]},intent:ScriptMemberIntent){
 if(!intent||!['chatAllowedScripts','chatBlockedScripts'].includes(intent.field)||!['add','remove'].includes(intent.op)||!Object.hasOwn(scriptLanguages,intent.member))throw Error('请检查语种变更');
 const previous=current[intent.field];return {[intent.field]:intent.op==='add'?[...new Set([...previous,intent.member])]:previous.filter(value=>value!==intent.member)};
}
