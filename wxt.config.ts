import {defineConfig} from 'wxt';
import {execFileSync} from 'node:child_process';
import {writeFileSync} from 'node:fs';
import {join} from 'node:path';
import pkg from './package.json';
import identity from './extension-identity.json';
import {trustedNativeWorkPlugin} from './build/trusted-native-work-plugin';
import {releaseInstallOrigins} from './src/release-install-download';
const info={version:pkg.version,manifestVersion:pkg.version.split("-")[0]+"."+pkg.config.manifestBuild,channel:pkg.config.channel,commit:execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim(),dirty:!!execFileSync('git',['status','--porcelain'],{encoding:'utf8'}).trim()};
export default defineConfig({
 manifest:{key:identity.key,name:'VGenToolNya',description:'__MSG_extensionDescription__',default_locale:'en',icons:{16:'icons/icon-16.png',32:'icons/icon-32.png',48:'icons/icon-48.png',128:'icons/icon-128.png'},permissions:['storage','alarms','scripting'],optional_permissions:['downloads'],optional_host_permissions:['https://api.deepseek.com/*','https://api.openai.com/*','https://api.x.ai/*','https://dashscope.aliyuncs.com/*',...releaseInstallOrigins],host_permissions:['https://vgen.co/*','https://api.vgen.co/*','https://vsona.vgen.co/*'],version:info.manifestVersion,version_name:info.version,web_accessible_resources:[{resources:['options.html','fonts/*'],matches:['https://vgen.co/*']},{resources:['fonts/SarasaUiSC-Regular.woff2','fonts/SarasaUiSC-SemiBold.woff2','fonts/SarasaUiSC-Bold.woff2','fonts/NyaHelpSansSC-Regular.woff2','fonts/NyaHelpSansSC-SemiBold.woff2','fonts/NyaHelpSansSC-Bold.woff2'],matches:['https://help.vgen.co/*']}]},
 vite:()=>({plugins:[trustedNativeWorkPlugin()],json:{stringify:true},define:{__BUILD_INFO__:JSON.stringify(info)}}),
 hooks:{
  // Keep the extension ID and store unchanged while giving every release a
  // distinct MV3 service worker URL, so an update cannot run the previous code.
  'entrypoints:resolved':(wxt,entries)=>{
   if(wxt.config.command==='build')for(const entry of entries)if(entry.type==='background')entry.name='background-'+pkg.config.manifestBuild;
  },
  'build:done':wxt=>{writeFileSync(join(wxt.config.outDir,'build-info.json'),JSON.stringify(info,null,2)+'\n')}}
});
