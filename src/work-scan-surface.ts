export const workModalSelector='.ReactModal__Content[role="dialog"], .ReactModal__Content, [role="dialog"][aria-modal="true"], [role="dialog"]';
export const workBulkSelector='[class*="BaseBulkEditShowcasesModal__Container"],.vg__sc-6475ca63-1';
export const workCandidateSelector=workModalSelector+','+workBulkSelector;

/** Without a candidate the native side cannot bind any field. A previously
 * observed surface still needs one scan after close/disable to release native leases. */
export function shouldScanNativeWork(active:boolean,previouslyActive:boolean){
 return active||previouslyActive;
}