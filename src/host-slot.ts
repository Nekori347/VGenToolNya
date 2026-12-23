/** Detect relevant mutations for a replaceable native slot within a stable
 * render owner. Layout changes in unrelated siblings do not renew the binding. */
export function changesHostSlot(root:HTMLElement,slot:HTMLElement|null,selector:string,records:MutationRecord[],watch:HTMLElement|null=slot){
 if(!slot||!root.contains(slot)||!slot.matches(selector))return true;
 return records.some(record=>watch?.contains(record.target)||
  (record.type==='childList'&&[...record.addedNodes].some(node=>node instanceof Element&&
   (node.matches(selector)||node.querySelector(selector)))));
}
