// Chrome revokes the old content world's APIs before WXT aborts its script.
export function detachExtensionListener(remove:()=>void){
 if(!globalThis.chrome?.runtime?.id)return;
 try{remove()}catch(error){
  const message=error instanceof Error?error.message:String(error);
  if(!/^Extension context invalidated\.?$/i.test(message))throw error;
 }
}
