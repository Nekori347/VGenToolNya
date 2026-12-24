import {defineContentScript} from 'wxt/utils/define-content-script';
import {chatLauncher} from '../src/chat-launcher';
import {registerReleasePageVersion} from '../src/release-runtime-status';

export default defineContentScript({
 matches:['https://vgen.co/*'],
 runAt:'document_start',
 async main(ctx){
  registerReleasePageVersion(ctx);
  let open:(trigger:HTMLElement)=>boolean;
  let replay=false;
  ctx.addEventListener(window,'click',event=>{
   const trigger=event.composedPath().find(item=>item instanceof HTMLElement&&item.matches(chatLauncher)) as HTMLElement|undefined;
   if(event.isTrusted&&!replay&&trigger&&!event.defaultPrevented&&open?.(trigger)){
    event.preventDefault();
    event.stopImmediatePropagation();
   }
  },{capture:true});
  const fallback=(trigger:HTMLElement)=>{
   replay=true;
   try{if(trigger.isConnected)trigger.click()}finally{replay=false}
  };
  await (await import('../src/content-runtime')).installContent(ctx,handler=>{open=handler},fallback);
 },
});
