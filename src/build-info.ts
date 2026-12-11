import pkg from '../package.json';
export type BuildInfo={version:string;commit:string;channel:string;dirty:boolean};
declare const __BUILD_INFO__:BuildInfo;
// Source-only component tests have no WXT define; installed builds always use the injected object.
export const buildInfo:BuildInfo=typeof __BUILD_INFO__==='undefined'?{version:pkg.version,commit:'source-preview',channel:pkg.config.channel,dirty:true}:__BUILD_INFO__;
export const buildLabel=buildInfo.version;
