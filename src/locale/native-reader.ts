/** Synchronous, read-only DOM source queries across Chrome MAIN/ISOLATED worlds. No storage or network. */
let sequence=0;
export function readUI<T=any>(element:Element,kind:string,extra:Record<string,unknown>={}):T|undefined{
 if(!element?.isConnected||location.hostname==='vsona.vgen.co')return;const request=++sequence;let result:T,answered=false;
 const receive=(event:CustomEvent)=>{if(event.detail?.request===request){answered=true;result=event.detail.result}};
 document.addEventListener('nya-ui-source-result',receive as EventListener);
 try{element.dispatchEvent(new CustomEvent('nya-ui-source-read',{bubbles:true,composed:true,detail:{request,kind,...extra}}))}finally{document.removeEventListener('nya-ui-source-result',receive as EventListener)}
 return answered?result:undefined;
}
