import {build} from 'esbuild';
import {fileURLToPath} from 'node:url';

const runners={
 'virtual:nya-trusted-work-executor':['../src/trusted-native-work.ts','executeTrustedWorkWrite'],
 'virtual:nya-trusted-block-list':['../src/trusted-native-block-list.ts','executeNativeBlockList'],
 'virtual:nya-trusted-profile-executor':['../src/trusted-native-profile-runner.ts','applyNativeProfileOpen'],
} as const;
export function trustedNativeWorkPlugin(){
 const prefix='\0vgentoolnya-injection:';
 return {
  name:'vgentoolnya-native-injection',
  transform(_source:string,id:string){
   if(!id.split('?')[0].replace(/\\/g,'/').endsWith('/src/trusted-native-executors.ts'))return null;
   return "export {default as trustedNativeWork} from 'virtual:nya-trusted-work-executor';\nexport {default as trustedNativeProfile} from 'virtual:nya-trusted-profile-executor';\nexport {default as trustedNativeBlockList} from 'virtual:nya-trusted-block-list';";
  },
  resolveId(id:string){return Object.hasOwn(runners,id)?prefix+id:null},
  async load(id:string){
   if(!id.startsWith(prefix))return null;
   const runner=runners[id.slice(prefix.length) as keyof typeof runners];
   if(!runner)return null;
   const [target,entry]=runner;
   const bundled=await build({entryPoints:[fileURLToPath(new URL(target,import.meta.url))],bundle:true,write:false,
    platform:'browser',format:'iife',globalName:'__nyaInjectedRunner',target:'es2022',minify:true,legalComments:'none'});
   return 'export default async function(request){\n'+bundled.outputFiles[0].text+'\nreturn __nyaInjectedRunner.'+entry+'(request);\n}';
  },
 };
}

