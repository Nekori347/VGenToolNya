import {ui} from './locale/ui-language';
import type {WorkKind} from './work-presets';
export const wp=(key:string,values:Record<string,string|number>={})=>ui('workPresets.'+key,values);
export const workName=(kind:WorkKind)=>wp('kind.'+kind);