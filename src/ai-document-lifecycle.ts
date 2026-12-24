// Loading invalidates prior document jobs even when pagehide/cancel did not arrive.
// Same-document route and conversation changes are owned by the content entry.
export function onAiDocumentExit(invalidate:(tab:number)=>void,closed?:(tab:number)=>void){
 chrome.tabs?.onUpdated?.addListener((tab,change)=>{if(change.status==='loading')invalidate(tab)});
 chrome.tabs?.onRemoved?.addListener(tab=>{invalidate(tab);closed?.(tab)});
}
